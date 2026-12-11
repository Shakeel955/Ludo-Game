import 'dart:math';
import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart' show MissingPluginException;

import '../services/local_match_store.dart';
import '../services/pending_room_store.dart';
import '../services/deep_link_source.dart';
import '../services/account_gateway.dart';
import '../features/auth/account_screen.dart';
import '../features/profile/profile_screen.dart';
import '../services/profile_gateway.dart';
import '../services/room_gateway.dart';
import '../features/rooms/private_room_screen.dart';
import '../features/matchmaking/random_match_screen.dart';
import '../services/matchmaking_gateway.dart';
import '../features/settings/settings_screen.dart';
import '../services/result_ads.dart';

import '../core/rules/rules_engine.dart';
import '../core/rules/board_geometry.dart';
import '../core/rules/match_state.dart';
import '../features/game_board/board_view.dart';
import '../features/game_board/game_screen.dart';

typedef MatchFactory = MatchState Function(String red, String yellow);

class MainApp extends StatefulWidget {
  const MainApp({
    super.key,
    this.nextInt,
    this.rollDice,
    this.matchFactory,
    this.snapshotStore,
    this.accounts = const UnavailableAccounts(),
    this.profiles,
    this.rooms,
    this.matchmaking,
    this.resultAds,
    this.pendingRooms,
    this.deepLinks,
    this.partyFriendId,
    this.partyFriendName,
    this.splashDuration = const Duration(milliseconds: 800),
  });
  final int Function(int upperBound)? nextInt;
  final int Function()? rollDice;
  final MatchFactory? matchFactory;
  final LocalMatchStore? snapshotStore;
  final AccountGateway accounts;
  final ProfileGateway? profiles;
  final RoomGateway? rooms;
  final MatchmakingGateway? matchmaking;
  final ResultAds? resultAds;

  /// AT-05: pending invite-code store and deep-link source. Both are
  /// optional so tests can inject fakes; production passes an
  /// [AppLinksSource] from `main.dart` (no source = no link listening).
  final PendingRoomStore? pendingRooms;
  final DeepLinkSource? deepLinks;

  /// Initial Sathi party (invited friend) for Random Match, when one
  /// was already chosen. The friend picker on the Random Match screen
  /// updates it through `onPartyChanged`; the app keeps the latest
  /// choice so leaving and re-entering Random Match keeps the party.
  /// Consent is mutual-enqueue (see matchmaking_service.dart).
  final String? partyFriendId;
  final String? partyFriendName;

  /// FR-049: how long the branded splash covers Welcome on cold start
  /// before fading away. Injectable so tests can shorten it.
  final Duration splashDuration;
  @override
  State<MainApp> createState() => _MainAppState();
}

class _MainAppState extends State<MainApp> {
  RoomGateway? get rooms =>
      widget.rooms ??
      (widget.accounts is SupabaseAccounts
          ? SupabaseRooms((widget.accounts as SupabaseAccounts).client)
          : null);
  ProfileGateway? get profiles =>
      widget.profiles ??
      (widget.accounts is SupabaseAccounts
          ? SupabaseProfiles((widget.accounts as SupabaseAccounts).client)
          : null);

  /// Random matchmaking transport: the live Supabase gateway when
  /// Supabase env is configured, otherwise the local/dev gateway
  /// (see selectMatchmakingGateway). Cached per signed-in user so an
  /// in-flight search survives rebuilds; recreated on account switch.
  MatchmakingGateway? _matchmakingGateway;
  String? _matchmakingUserId;
  MatchmakingGateway get matchmaking {
    if (widget.matchmaking != null) return widget.matchmaking!;
    final userId = widget.accounts.userId;
    if (_matchmakingGateway == null || _matchmakingUserId != userId) {
      _matchmakingUserId = userId;
      _matchmakingGateway = selectMatchmakingGateway(widget.accounts);
    }
    return _matchmakingGateway!;
  }

  final Random random = Random.secure();
  late final store = widget.snapshotStore ?? LocalMatchStore();
  late final pendingRooms = widget.pendingRooms ?? PendingRoomStore();
  final saved = ValueNotifier<MatchState?>(null);
  late final Future<void> storageReady;
  bool storageAvailable = true;
  PlayerProfile? publicProfile;

  /// AT-05: invite code waiting to prefill the Join form. Loaded from
  /// [pendingRooms] at startup and set when a join deep link arrives;
  /// cleared once the Join form has consumed it.
  String? pendingRoomCode;
  String? _lastDeepLink;
  DateTime? _lastDeepLinkAt;

  /// Current Sathi party for Random Match (see [MainApp.partyFriendId]).
  String? _partyFriendId;
  String? _partyFriendName;
  final navigator = GlobalKey<NavigatorState>();
  StreamSubscription<bool>? accountChanges;
  StreamSubscription<Uri>? deepLinkSub;
  @override
  void initState() {
    super.initState();
    _partyFriendId = widget.partyFriendId;
    _partyFriendName = widget.partyFriendName;
    storageReady = _load();
    accountChanges = widget.accounts.changes.listen((recovery) {
      if (!mounted) return;
      if (widget.accounts.userId == null) publicProfile = null;
      if (recovery) navigator.currentState?.pushNamed('/password-update');
      setState(() {});
    });
    unawaited(_loadPendingRoom());
    final deepLinks = widget.deepLinks;
    if (deepLinks != null) {
      deepLinkSub = deepLinks.links.listen(_handleDeepLink, onError: (_) {});
      WidgetsBinding.instance.addPostFrameCallback((_) async {
        final initial = await deepLinks.initialLink();
        if (initial != null) _handleDeepLink(initial);
      });
    }
  }

  @override
  void dispose() {
    widget.resultAds?.dispose();
    if (widget.matchmaking == null &&
        _matchmakingGateway is LocalMatchmakingGateway) {
      (_matchmakingGateway as LocalMatchmakingGateway).dispose();
    }
    saved.dispose();
    accountChanges?.cancel();
    deepLinkSub?.cancel();
    super.dispose();
  }

  Future<void> _loadPendingRoom() async {
    final code = await pendingRooms.load();
    if (mounted && code != null) setState(() => pendingRoomCode = code);
  }

  /// AT-05: an invite link (`ludogame://join/<CODE>` or
  /// `https://…/join/<CODE>`) carries a room code. Signed-out players
  /// have the code persisted and are sent to sign-in first (the
  /// `/friends` auth gate), returning to the Join form prefilled after
  /// auth; signed-in players go straight to the Join form prefilled.
  /// Links without a valid six-character code are ignored.
  void _handleDeepLink(Uri uri) {
    final code = roomCodeFromLink(uri);
    if (code == null || !mounted) return;
    // app_links can deliver the cold-start link via both the initial
    // link and the stream; ignore an immediate repeat of the same link.
    final now = DateTime.now();
    final lastAt = _lastDeepLinkAt;
    if (uri.toString() == _lastDeepLink &&
        lastAt != null &&
        now.difference(lastAt) < const Duration(seconds: 2)) {
      return;
    }
    _lastDeepLink = uri.toString();
    _lastDeepLinkAt = now;
    setState(() => pendingRoomCode = code);
    if (widget.accounts.userId == null) {
      unawaited(pendingRooms.save(code));
    }
    navigator.currentState?.pushNamed('/friends');
  }

  void _clearPendingRoom() {
    if (pendingRoomCode != null && mounted) {
      setState(() => pendingRoomCode = null);
    }
    unawaited(pendingRooms.clear());
  }

  Future<void> _load() async {
    try {
      final state = await store.load();
      if (mounted) saved.value = state;
    } on MissingPluginException {
      storageAvailable = false;
    } catch (_) {
      storageAvailable = false;
    }
  }

  Future<void> _save(MatchState state) async {
    await storageReady;
    if (!storageAvailable) return;
    await store.save(state);
    if (mounted) saved.value = state.phase == TurnPhase.finished ? null : state;
  }

  Future<void> _clear() async {
    await storageReady;
    if (storageAvailable) await store.clear();
    if (mounted) saved.value = null;
  }

  void _resume(BuildContext context, MatchState state) {
    Navigator.push(
      context,
      MaterialPageRoute<void>(
        settings: const RouteSettings(name: '/game'),
        builder: (_) => GameScreen(
          initial: state,
          newMatch: () => _create([
            for (final p in state.players)
              PlayerState(
                color: p.color,
                name: p.name,
                seatType: p.seatType,
                difficulty: p.difficulty,
              ),
          ], state.mode),
          rollDice: widget.rollDice ?? () => random.nextInt(6) + 1,
          onStateChanged: _save,
          onLeave: _clear,
          resultAds: widget.resultAds,
          // A resumed match with AI seats is a Vs Computer game.
          computer: state.players.any((p) => p.seatType == SeatType.ai),
        ),
      ),
    );
  }

  /// Opens a bridged random-match room as an online game: the server
  /// owns dice, rules and AI seats; this device only renders snapshots
  /// and sends the local player's actions (same path as private rooms).
  Future<void> _openOnlineMatch(BuildContext context, String roomId) async {
    final gateway = rooms;
    if (gateway == null) return;
    try {
      final snapshot = await gateway.get(roomId);
      if (!context.mounted || snapshot.state == null) return;
      final session = RoomSession(gateway, snapshot);
      await Navigator.push(
        context,
        MaterialPageRoute<void>(
          settings: const RouteSettings(name: '/online-game'),
          builder: (_) => GameScreen(
            initial: snapshot.state!,
            newMatch: () => snapshot.state!,
            rollDice: () => throw StateError('Online dice are server-only'),
            online: session,
            resultAds: widget.resultAds,
          ),
        ),
      );
    } catch (_) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Could not open the online match. Please retry.'),
          ),
        );
      }
    }
  }

  MatchState _create(List<PlayerState> players, MatchMode mode) =>
      (players.length == 2
          ? widget.matchFactory?.call(players[0].name, players[1].name)
          : null) ??
      LudoRules.start(
        startingSeat: LudoRules.chooseStarter(
          widget.nextInt ?? random.nextInt,
          playerCount: players.length,
        ),
        players: players,
        mode: mode,
      );
  @override
  Widget build(BuildContext context) => MaterialApp(
    navigatorKey: navigator,
    // G-NAME decided by owner 2026-11-29: display name is 'RollDice'
    // (package/bundle IDs and the ludogame://join scheme unchanged).
    title: 'RollDice',
    debugShowCheckedModeBanner: false,
    theme: ThemeData(
      fontFamily: 'Roboto',
      colorScheme: ColorScheme.fromSeed(
        seedColor: navy,
        primary: navy,
        secondary: gold,
        surface: ivory,
      ),
      scaffoldBackgroundColor: ivory,
      textTheme: const TextTheme(
        headlineSmall: TextStyle(
          color: navy,
          fontSize: 22,
          fontWeight: FontWeight.w800,
        ),
        titleLarge: TextStyle(
          color: navy,
          fontSize: 20,
          fontWeight: FontWeight.w800,
        ),
        titleMedium: TextStyle(
          color: navy,
          fontSize: 17,
          fontWeight: FontWeight.w700,
        ),
        bodyMedium: TextStyle(color: navy, fontSize: 16, height: 1.45),
        bodySmall: TextStyle(color: navy, fontSize: 14, height: 1.4),
      ),
      segmentedButtonTheme: SegmentedButtonThemeData(
        style: ButtonStyle(
          minimumSize: const WidgetStatePropertyAll(Size(0, 52)),
          backgroundColor: WidgetStateProperty.resolveWith(
            (states) =>
                states.contains(WidgetState.selected) ? navy : Colors.white,
          ),
          foregroundColor: WidgetStateProperty.resolveWith(
            (states) => states.contains(WidgetState.selected) ? ivory : navy,
          ),
          side: const WidgetStatePropertyAll(
            BorderSide(color: gold, width: 1.5),
          ),
          shape: WidgetStatePropertyAll(
            RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
          textStyle: const WidgetStatePropertyAll(
            TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
          ),
        ),
      ),
      switchTheme: SwitchThemeData(
        thumbColor: WidgetStateProperty.resolveWith(
          (states) =>
              states.contains(WidgetState.selected) ? gold : Colors.white,
        ),
        trackColor: WidgetStateProperty.resolveWith(
          (states) => states.contains(WidgetState.selected)
              ? navy
              : const Color(0xFFC9C2B4),
        ),
      ),
      snackBarTheme: const SnackBarThemeData(
        backgroundColor: navy,
        contentTextStyle: TextStyle(color: ivory, fontSize: 15),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.all(Radius.circular(12)),
        ),
      ),
      appBarTheme: const AppBarTheme(
        backgroundColor: navy,
        foregroundColor: ivory,
        centerTitle: true,
        elevation: 0,
        scrolledUnderElevation: 0,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: navy,
          foregroundColor: ivory,
          minimumSize: const Size(48, 52),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: const BorderSide(color: gold, width: 1.5),
          ),
          textStyle: const TextStyle(
            fontFamily: 'Roboto',
            fontSize: 17,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          minimumSize: const Size(48, 48),
          foregroundColor: navy,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Color(0xFFD8D1C5)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: gold, width: 2),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Color(0xFFB3261E)),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Color(0xFFB3261E), width: 2),
        ),
        labelStyle: const TextStyle(color: navy),
        floatingLabelStyle: const TextStyle(
          color: navy,
          fontWeight: FontWeight.w700,
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 18,
          vertical: 20,
        ),
        filled: true,
        fillColor: Colors.white,
      ),
    ),
    routes: {
      // AT-05: guests are sent to sign-in first and return here after
      // auth; a pending invite code (deep link, kept in pendingRooms
      // across sign-in) prefills the Join form and is then cleared.
      '/friends': (_) => widget.accounts.userId == null
          ? AccountScreen(accounts: widget.accounts, successRoute: '/friends')
          : rooms != null
          ? PrivateRoomScreen(
              rooms: rooms!,
              resultAds: widget.resultAds,
              initialCode: pendingRoomCode,
              onInitialCodeConsumed: _clearPendingRoom,
            )
          : const PageShell(
              title: 'With Friends',
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text(
                  'Online rooms are unavailable right now. Offline play is available.',
                ),
              ),
            ),
      // FR-010/017/018 (UI-09): Random Match. Guests are sent to sign-in
      // first and return here after auth (FR-058 / AT-58, same pattern as
      // With Friends). The gateway is the live Supabase one when Supabase
      // env is configured, otherwise local/dev (selectMatchmakingGateway).
      // A live match is bridged server-side into an online room and
      // starts via GameScreen(online: RoomSession); a local match starts
      // on the existing GameScreen path as an on-device preview.
      '/random': (context) => widget.accounts.userId == null
          ? AccountScreen(accounts: widget.accounts, successRoute: '/random')
          : RandomMatchScreen(
              gateway: matchmaking,
              // Sathi party chosen via the friend picker (or handed in
              // at startup): passed through so hasParty is real and
              // the search carries the mutual-enqueue friendId.
              partyFriendId: _partyFriendId,
              partyFriendName: _partyFriendName,
              onPartyChanged: (friendId, friendName) => setState(() {
                _partyFriendId = friendId;
                _partyFriendName = friendName;
              }),
              onStartOnlineMatch: (roomId) => _openOnlineMatch(context, roomId),
              onStartMatch: (roster, mode) {
                Navigator.push(
                  context,
                  MaterialPageRoute<void>(
                    settings: const RouteSettings(name: '/game'),
                    builder: (_) => GameScreen(
                      initial: _create(roster, mode),
                      newMatch: () => _create(roster, mode),
                      rollDice: widget.rollDice ?? () => random.nextInt(6) + 1,
                      onStateChanged: _save,
                      onLeave: _clear,
                      resultAds: widget.resultAds,
                      computer: roster.any((p) => p.seatType == SeatType.ai),
                    ),
                  ),
                );
              },
            ),
      '/profile': (context) =>
          widget.accounts.userId != null && profiles != null
          ? ProfileScreen(
              profiles: profiles!,
              accounts: widget.accounts,
              onSaved: (profile) {
                if (mounted) setState(() => publicProfile = profile);
              },
              // FR-045: after deletion, clear the saved match on this
              // phone and return to Welcome signed out.
              onDeleted: () async {
                final navigator = Navigator.of(context);
                await _clear();
                if (mounted) {
                  setState(() => publicProfile = null);
                  navigator.pushNamedAndRemoveUntil('/', (route) => false);
                }
              },
            )
          : AccountScreen(accounts: widget.accounts),
      // FR-049: Welcome, briefly covered by the branded splash on cold
      // start (the splash then fades away; Welcome is underneath).
      '/': (_) => Stack(
        children: [
          const _Welcome(),
          _SplashOverlay(duration: widget.splashDuration),
        ],
      ),
      '/account': (_) => AccountScreen(accounts: widget.accounts),
      '/settings': (_) => const SettingsScreen(),
      '/password-update': (_) => AccountScreen(
        accounts: widget.accounts,
        initial: AccountForm.updatePassword,
      ),
      '/modes': (context) => ValueListenableBuilder<MatchState?>(
        valueListenable: saved,
        builder: (context, state, _) => _ModeHub(
          saved: state,
          onResume: () => _resume(context, state!),
          recoveryNotice: store.corrupt
              ? 'The saved match could not be recovered. You can start a new match.'
              : store.recoveredBackup
              ? 'Your match was recovered from its last valid save.'
              : null,
          accounts: widget.accounts,
          profile: publicProfile,
        ),
      ),
      '/setup': (_) => _Setup(
        create: _create,
        rollDice: widget.rollDice ?? () => random.nextInt(6) + 1,
        save: _save,
        leave: _clear,
        resultAds: widget.resultAds,
      ),
      '/computer': (_) => _Setup(
        create: _create,
        computer: true,
        rollDice: widget.rollDice ?? () => random.nextInt(6) + 1,
        save: _save,
        leave: _clear,
        resultAds: widget.resultAds,
      ),
    },
  );
}

class PageShell extends StatelessWidget {
  const PageShell({
    super.key,
    required this.title,
    required this.child,
    this.dark = false,
    this.leading,
    this.actions,
    this.titleWidget,
    this.brand = false,
    this.maxWidth = 480,
  });
  final String title;
  final Widget child;
  final bool dark;
  final Widget? leading;
  final List<Widget>? actions;
  final Widget? titleWidget;
  final bool brand;

  /// Page width cap. Menus and forms stay phone-width (480); the game
  /// board passes a wider cap so wide windows get a bigger board.
  final double maxWidth;
  @override
  Widget build(BuildContext context) => ColoredBox(
    color: const Color(0xFF07172E),
    child: Center(
      child: SizedBox(
        width: maxWidth,
        child: Scaffold(
          appBar: AppBar(
            toolbarHeight: brand
                ? 76 + MediaQuery.textScalerOf(context).scale(36)
                : 64,
            title:
                titleWidget ??
                Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (brand)
                      const Icon(Icons.casino_rounded, color: gold, size: 28),
                    Text(
                      title,
                      style: TextStyle(
                        fontSize: brand ? 30 : 21,
                        fontWeight: FontWeight.w800,
                        letterSpacing: brand ? .6 : .1,
                      ),
                    ),
                  ],
                ),
            leading: leading,
            actions: actions,
            // Deep navy gradient with a faint gold sheen at the top edge.
            flexibleSpace: const DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF1B3B6B), navy, Color(0xFF0A1B36)],
                  stops: [0, .55, 1],
                ),
              ),
            ),
            bottom: PreferredSize(
              preferredSize: const Size.fromHeight(18),
              child: SizedBox(
                height: 18,
                width: double.infinity,
                child: CustomPaint(painter: _HeaderEdge(dark: dark)),
              ),
            ),
          ),
          // FR-043: a ListTile paints its background and ink splashes on
          // its nearest Material ancestor. The old body was a DecoratedBox
          // (ivory in light mode, a navy gradient in dark mode) sitting
          // between every ListTile under PageShell and the Scaffold's
          // Material, so Flutter 3.44+ reported "ListTile background color
          // or ink splashes may be invisible" for the Settings toggles.
          // The background is now painted by a Material instead, so no
          // opaque DecoratedBox sits between a ListTile and its Material:
          // light mode is the same flat ivory, dark mode keeps the same
          // gradient behind a transparent Material (the documented
          // pattern for a coloured/gradient ancestor).
          body: dark
              ? DecoratedBox(
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF123566), Color(0xFF07172E)],
                    ),
                  ),
                  child: Material(
                    type: MaterialType.transparency,
                    child: SafeArea(
                      child: Align(
                        alignment: Alignment.topCenter,
                        child: ConstrainedBox(
                          constraints: BoxConstraints(maxWidth: maxWidth),
                          child: child,
                        ),
                      ),
                    ),
                  ),
                )
              : Material(
                  color: ivory,
                  // The backdrop is a sibling painted under the page (not
                  // an opaque box between ListTiles and this Material), so
                  // ink splashes stay visible (see the note above).
                  child: Stack(
                    children: [
                      const Positioned.fill(
                        child: IgnorePointer(
                          child: CustomPaint(painter: LuxuryBackdrop()),
                        ),
                      ),
                      SafeArea(
                        child: Align(
                          alignment: Alignment.topCenter,
                          child: ConstrainedBox(
                            constraints: BoxConstraints(maxWidth: maxWidth),
                            child: child,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
        ),
      ),
    ),
  );
}

/// Light-page backdrop: a warm champagne glow from the top and a faint
/// gold diamond lattice, so pages read as a crafted surface rather than
/// a flat fill. Purely decorative and very low contrast.
class LuxuryBackdrop extends CustomPainter {
  const LuxuryBackdrop();
  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    canvas.drawRect(
      rect,
      Paint()
        ..shader = const RadialGradient(
          center: Alignment(0, -1.1),
          radius: 1.25,
          colors: [Color(0xFFFFFBF1), ivory, Color(0xFFF1E7D3)],
          stops: [0, .55, 1],
        ).createShader(rect),
    );
    final lattice = Paint()
      ..color = gold.withValues(alpha: .07)
      ..strokeWidth = 1;
    const step = 36.0;
    for (var x = -size.height; x < size.width; x += step) {
      canvas.drawLine(
        Offset(x, 0),
        Offset(x + size.height, size.height),
        lattice,
      );
      canvas.drawLine(
        Offset(x + size.height, 0),
        Offset(x, size.height),
        lattice,
      );
    }
  }

  @override
  bool shouldRepaint(LuxuryBackdrop oldDelegate) => false;
}

/// Metallic gold call-to-action style (primary actions only).
ButtonStyle luxuryGoldButtonStyle() =>
    FilledButton.styleFrom(
      foregroundColor: navy,
      backgroundColor: const Color(0xFFD9A93E),
      minimumSize: const Size(48, 56),
      elevation: 0,
      textStyle: const TextStyle(
        fontFamily: 'Roboto',
        fontSize: 18,
        fontWeight: FontWeight.w800,
        letterSpacing: .4,
      ),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: const BorderSide(color: Color(0xFF9A6B14), width: 1.5),
      ),
    ).copyWith(
      backgroundBuilder: (context, states, child) => DecoratedBox(
        decoration: BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: states.contains(WidgetState.disabled)
                ? const [Color(0xFFE5DCC6), Color(0xFFD3C8AE)]
                : states.contains(WidgetState.pressed)
                ? const [Color(0xFFD9A93E), Color(0xFFB98322)]
                : const [
                    Color(0xFFF8E7A8),
                    Color(0xFFE2B552),
                    Color(0xFFC08A26),
                  ],
          ),
          boxShadow: states.contains(WidgetState.disabled)
              ? null
              : const [
                  BoxShadow(
                    color: Color(0x55B98322),
                    blurRadius: 16,
                    offset: Offset(0, 6),
                  ),
                ],
        ),
        child: child,
      ),
    );

/// Shared premium UI helpers (Prototype #2, UI-00..22): one card style,
/// one section-title style and one banner style for every screen, so the
/// whole game looks like one product instead of a set of forms.
class LudogameCard extends StatelessWidget {
  const LudogameCard({super.key, required this.child, this.padding});
  final Widget child;
  final EdgeInsetsGeometry? padding;
  @override
  Widget build(BuildContext context) => Material(
    color: Colors.white,
    elevation: 2,
    shadowColor: const Color(0x2210233F),
    clipBehavior: Clip.antiAlias,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(18),
      side: const BorderSide(color: gold, width: 1.5),
    ),
    child: Padding(padding: padding ?? const EdgeInsets.all(16), child: child),
  );
}

class LudogameSectionTitle extends StatelessWidget {
  const LudogameSectionTitle(this.text, {super.key, this.icon});
  final String text;
  final IconData? icon;
  @override
  Widget build(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      Row(
        children: [
          if (icon != null) ...[
            Icon(icon, color: gold, size: 22),
            const SizedBox(width: 8),
          ],
          Expanded(
            child: Text(
              text,
              style: const TextStyle(
                color: navy,
                fontSize: 19,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
      const SizedBox(height: 6),
      Container(height: 3, width: 44, color: gold),
    ],
  );
}

class _LudogameBanner extends StatelessWidget {
  const _LudogameBanner({
    required this.icon,
    required this.color,
    required this.background,
    required this.text,
  });
  final IconData icon;
  final Color color;
  final Color background;
  final String text;
  @override
  Widget build(BuildContext context) => Semantics(
    liveRegion: true,
    child: Container(
      decoration: BoxDecoration(
        color: background,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withValues(alpha: .45)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, color: color, size: 22),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              text,
              style: TextStyle(color: color, fontSize: 15, height: 1.4),
            ),
          ),
        ],
      ),
    ),
  );
}

class LudogameInfoBanner extends StatelessWidget {
  const LudogameInfoBanner(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => _LudogameBanner(
    icon: Icons.info_outline,
    color: navy,
    background: const Color(0xFFF6EEDD),
    text: text,
  );
}

class LudogameErrorBanner extends StatelessWidget {
  const LudogameErrorBanner(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => _LudogameBanner(
    icon: Icons.error_outline,
    color: const Color(0xFFB3261E),
    background: const Color(0xFFFDECEA),
    text: text,
  );
}

class LudogameSuccessBanner extends StatelessWidget {
  const LudogameSuccessBanner(this.text, {super.key});
  final String text;
  @override
  Widget build(BuildContext context) => _LudogameBanner(
    icon: Icons.check_circle_outline,
    color: const Color(0xFF1B5E20),
    background: const Color(0xFFE6F4EA),
    text: text,
  );
}

class _HeaderEdge extends CustomPainter {
  const _HeaderEdge({required this.dark});
  final bool dark;
  @override
  void paint(Canvas canvas, Size size) {
    final edge = Path()
      ..moveTo(0, 9)
      ..cubicTo(size.width * .25, -9, size.width * .48, 30, size.width, 2);
    final fill = Path.from(edge)
      ..lineTo(size.width, size.height)
      ..lineTo(0, size.height)
      ..close();
    canvas.drawPath(
      fill,
      Paint()..color = dark ? const Color(0xFF123566) : ivory,
    );
    canvas.drawPath(
      edge,
      Paint()
        ..color = gold
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2,
    );
  }

  @override
  bool shouldRepaint(_HeaderEdge oldDelegate) => oldDelegate.dark != dark;
}

class _SectionMark extends StatelessWidget {
  const _SectionMark({this.icon = Icons.casino_rounded});
  final IconData icon;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 18),
    child: Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        const SizedBox(width: 52, child: Divider(color: gold, thickness: 1.5)),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14),
          child: Icon(icon, color: const Color(0xFFB78120), size: 24),
        ),
        const SizedBox(width: 52, child: Divider(color: gold, thickness: 1.5)),
      ],
    ),
  );
}

/// FR-049 opening splash: navy background, the RollDice title and a
/// gold rule — existing colours and fonts only, no new artwork. It
/// covers Welcome briefly on cold start, then fades away. It never
/// blocks input (IgnorePointer), so Welcome stays usable underneath.
class _SplashOverlay extends StatefulWidget {
  const _SplashOverlay({required this.duration});
  final Duration duration;
  @override
  State<_SplashOverlay> createState() => _SplashOverlayState();
}

class _SplashOverlayState extends State<_SplashOverlay> {
  Timer? _timer;
  bool _visible = true;
  bool _gone = false;

  @override
  void initState() {
    super.initState();
    _timer = Timer(widget.duration, () {
      if (!mounted) return;
      setState(() => _visible = false);
      _timer = Timer(const Duration(milliseconds: 200), () {
        if (mounted) setState(() => _gone = true);
      });
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (_gone) return const SizedBox.shrink();
    return Positioned.fill(
      child: IgnorePointer(
        child: AnimatedOpacity(
          opacity: _visible ? 1 : 0,
          duration: const Duration(milliseconds: 200),
          child: ColoredBox(
            key: const ValueKey('splash-screen'),
            color: navy,
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.casino_rounded, color: gold, size: 40),
                  const SizedBox(height: 12),
                  const Text(
                    'RollDice',
                    style: TextStyle(
                      color: ivory,
                      fontSize: 30,
                      fontWeight: FontWeight.w800,
                      letterSpacing: .6,
                    ),
                  ),
                  const SizedBox(height: 10),
                  Container(height: 3, width: 44, color: gold),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// The first page a player sees (owner 2026-12-11: "latest, luxury and
/// unique"). Midnight-navy stage with a soft spotlight and gold dust, a
/// gold-foil RollDice mark, the board floating as a tilted showpiece and
/// gold/glass actions. Everything enters once (fade + rise) and then
/// stays still, so the page never keeps the device busy.
class _Welcome extends StatefulWidget {
  const _Welcome();
  @override
  State<_Welcome> createState() => _WelcomeState();
}

class _WelcomeState extends State<_Welcome>
    with SingleTickerProviderStateMixin {
  late final _intro = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  );

  @override
  void initState() {
    super.initState();
    _intro.forward();
  }

  @override
  void dispose() {
    _intro.dispose();
    super.dispose();
  }

  /// Fade + rise for one element, starting at [start] (0..1) of the intro.
  Widget _enter(double start, Widget child) {
    final curve = CurvedAnimation(
      parent: _intro,
      curve: Interval(start, min(1, start + .55), curve: Curves.easeOutCubic),
    );
    return AnimatedBuilder(
      animation: curve,
      builder: (_, child) => Opacity(
        opacity: curve.value,
        child: Transform.translate(
          offset: Offset(0, 18 * (1 - curve.value)),
          child: child,
        ),
      ),
      child: child,
    );
  }

  @override
  Widget build(BuildContext context) => ColoredBox(
    color: const Color(0xFF050F20),
    child: Center(
      child: SizedBox(
        width: 480,
        child: Scaffold(
          backgroundColor: Colors.transparent,
          body: CustomPaint(
            painter: const _WelcomeBackdrop(),
            child: SafeArea(
              child: LayoutBuilder(
                builder: (context, constraints) {
                  final compact = constraints.maxHeight < 720;
                  final boardSize = (min(
                    constraints.maxWidth * .66,
                    constraints.maxHeight * (compact ? .27 : .36),
                  )).clamp(150.0, 290.0);
                  return SingleChildScrollView(
                    padding: EdgeInsets.fromLTRB(26, compact ? 8 : 18, 26, 16),
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        minHeight: max(0, constraints.maxHeight - 34),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              _enter(0, _brand(compact)),
                              SizedBox(height: compact ? 14 : 26),
                              _enter(.15, _board(boardSize)),
                              // Very short phones keep the actions in view
                              // instead of the feature badges.
                              if (constraints.maxHeight >= 680) ...[
                                SizedBox(height: compact ? 18 : 30),
                                _enter(.3, _features()),
                              ],
                            ],
                          ),
                          SizedBox(height: compact ? 16 : 26),
                          _enter(.42, _actions(context)),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
        ),
      ),
    ),
  );

  Widget _brand(bool compact) => Column(
    children: [
      Container(
        width: compact ? 54 : 64,
        height: compact ? 54 : 64,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          gradient: const RadialGradient(
            colors: [Color(0xFF24477D), Color(0xFF0C1E3C)],
          ),
          border: Border.all(color: gold, width: 1.6),
          boxShadow: [
            BoxShadow(
              color: gold.withValues(alpha: .35),
              blurRadius: 22,
              spreadRadius: 1,
            ),
          ],
        ),
        child: ShaderMask(
          shaderCallback: _goldFoil,
          child: Icon(
            Icons.casino_rounded,
            color: Colors.white,
            size: compact ? 30 : 36,
          ),
        ),
      ),
      const SizedBox(height: 12),
      ShaderMask(
        shaderCallback: _goldFoil,
        child: Text(
          'RollDice',
          style: TextStyle(
            color: Colors.white,
            fontSize: compact ? 38 : 46,
            height: 1,
            fontWeight: FontWeight.w900,
            letterSpacing: 1.2,
            shadows: const [
              Shadow(
                color: Color(0x66000000),
                offset: Offset(0, 3),
                blurRadius: 6,
              ),
            ],
          ),
        ),
      ),
      const SizedBox(height: 8),
      Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(width: 26, height: 1.4, color: gold.withValues(alpha: .7)),
          const Flexible(
            child: Padding(
              padding: EdgeInsets.symmetric(horizontal: 10),
              child: FittedBox(
                fit: BoxFit.scaleDown,
                child: Text(
                  'THE ROYAL LUDO TABLE',
                  maxLines: 1,
                  style: TextStyle(
                    color: gold,
                    fontSize: 11.5,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 2.6,
                  ),
                ),
              ),
            ),
          ),
          Container(width: 26, height: 1.4, color: gold.withValues(alpha: .7)),
        ],
      ),
      const SizedBox(height: 10),
      Text(
        'Every move brings us closer.',
        textAlign: TextAlign.center,
        style: TextStyle(
          color: ivory.withValues(alpha: .78),
          fontSize: 15,
          fontStyle: FontStyle.italic,
          fontWeight: FontWeight.w500,
        ),
      ),
    ],
  );

  Widget _board(double size) => Center(
    child: SizedBox(
      width: size * 1.2,
      height: size * 1.02,
      child: Stack(
        alignment: Alignment.center,
        children: [
          // Spotlight pool under the board.
          Positioned(
            bottom: 0,
            child: Container(
              width: size * 1.05,
              height: size * .22,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.all(
                  Radius.elliptical(size, size * .2),
                ),
                gradient: RadialGradient(
                  colors: [
                    Colors.black.withValues(alpha: .55),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
          ),
          Transform(
            alignment: Alignment.center,
            transform: Matrix4.identity()
              ..setEntry(3, 2, .0009)
              ..rotateX(.5)
              ..rotateZ(-.12),
            child: Container(
              width: size,
              height: size,
              clipBehavior: Clip.antiAlias,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: const Color(0xFFF2D383), width: 4),
                boxShadow: [
                  BoxShadow(
                    color: gold.withValues(alpha: .5),
                    blurRadius: 40,
                    spreadRadius: 1,
                  ),
                  const BoxShadow(
                    color: Color(0xAA000000),
                    blurRadius: 30,
                    offset: Offset(0, 22),
                  ),
                ],
              ),
              child: CustomPaint(
                painter: BoardArtPainter(
                  state: LudoRules.start(startingSeat: 0),
                  hero: true,
                ),
              ),
            ),
          ),
        ],
      ),
    ),
  );

  Widget _features() => const Wrap(
    alignment: WrapAlignment.center,
    spacing: 8,
    runSpacing: 8,
    children: [
      _WelcomeBadge(icon: Icons.public_rounded, label: 'Online rooms'),
      _WelcomeBadge(icon: Icons.mic_rounded, label: 'Voice chat'),
      _WelcomeBadge(icon: Icons.smart_toy_outlined, label: 'Vs computer'),
      _WelcomeBadge(icon: Icons.groups_rounded, label: 'Team play'),
    ],
  );

  Widget _actions(BuildContext context) => Column(
    crossAxisAlignment: CrossAxisAlignment.stretch,
    children: [
      FilledButton.icon(
        style: luxuryGoldButtonStyle(),
        onPressed: () => Navigator.pushNamed(context, '/modes'),
        icon: const Icon(Icons.play_arrow_rounded, size: 28),
        label: const Text('Play as Guest'),
      ),
      const SizedBox(height: 12),
      OutlinedButton.icon(
        onPressed: () => Navigator.pushNamed(context, '/account'),
        icon: const Icon(Icons.person_outline),
        style: OutlinedButton.styleFrom(
          foregroundColor: ivory,
          backgroundColor: Colors.white.withValues(alpha: .06),
          minimumSize: const Size(48, 54),
          side: BorderSide(color: gold.withValues(alpha: .75), width: 1.4),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(18),
          ),
          textStyle: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700,
            letterSpacing: .3,
          ),
        ),
        label: const Text('Sign In'),
      ),
      const SizedBox(height: 6),
      Row(
        children: [
          Expanded(
            child: TextButton.icon(
              onPressed: () => showRules(context),
              style: TextButton.styleFrom(
                foregroundColor: ivory.withValues(alpha: .85),
                minimumSize: const Size(48, 48),
              ),
              icon: const Icon(Icons.menu_book_outlined, color: gold),
              label: const Text('How to Play'),
            ),
          ),
          Container(width: 1, height: 20, color: gold.withValues(alpha: .35)),
          Expanded(
            child: TextButton.icon(
              onPressed: () => Navigator.pushNamed(context, '/settings'),
              style: TextButton.styleFrom(
                foregroundColor: ivory.withValues(alpha: .85),
                minimumSize: const Size(48, 48),
              ),
              icon: const Icon(Icons.settings_outlined, color: gold),
              label: const Text('Settings'),
            ),
          ),
        ],
      ),
    ],
  );
}

/// Gold-foil gradient for the RollDice mark and its icon.
Shader _goldFoil(Rect bounds) => const LinearGradient(
  begin: Alignment.topLeft,
  end: Alignment.bottomRight,
  colors: [
    Color(0xFFFFF3C4),
    Color(0xFFF0C95E),
    Color(0xFFB98322),
    Color(0xFFF7DD8E),
  ],
  stops: [0, .4, .7, 1],
).createShader(bounds);

class _WelcomeBadge extends StatelessWidget {
  const _WelcomeBadge({required this.icon, required this.label});
  final IconData icon;
  final String label;
  @override
  Widget build(BuildContext context) => Container(
    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
    decoration: BoxDecoration(
      color: Colors.white.withValues(alpha: .06),
      borderRadius: BorderRadius.circular(999),
      border: Border.all(color: gold.withValues(alpha: .38)),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 15, color: gold),
        const SizedBox(width: 6),
        Text(
          label,
          style: TextStyle(
            color: ivory.withValues(alpha: .9),
            fontSize: 12.5,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    ),
  );
}

/// Midnight stage: a navy gradient, a soft spotlight behind the board,
/// two faint gold light rays and a seeded scatter of gold dust.
class _WelcomeBackdrop extends CustomPainter {
  const _WelcomeBackdrop();
  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    canvas.drawRect(
      rect,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF0B1F40), Color(0xFF081831), Color(0xFF040C1A)],
          stops: [0, .55, 1],
        ).createShader(rect),
    );
    final spot = Offset(size.width / 2, size.height * .36);
    canvas.drawCircle(
      spot,
      size.width * .8,
      Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFF2B5596).withValues(alpha: .55),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCircle(center: spot, radius: size.width * .8)),
    );
    final ray = Paint()
      ..shader = LinearGradient(
        colors: [gold.withValues(alpha: .10), Colors.transparent],
      ).createShader(rect);
    for (final x in [.18, .78]) {
      final path = Path()
        ..moveTo(size.width * x, 0)
        ..lineTo(size.width * (x + .14), 0)
        ..lineTo(size.width * (x - .1), size.height * .7)
        ..lineTo(size.width * (x - .22), size.height * .7)
        ..close();
      canvas.drawPath(path, ray);
    }
    final random = Random(7);
    final dust = Paint();
    for (var i = 0; i < 46; i++) {
      final p = Offset(
        random.nextDouble() * size.width,
        random.nextDouble() * size.height,
      );
      final r = .6 + random.nextDouble() * 1.6;
      dust.color = gold.withValues(alpha: .15 + random.nextDouble() * .45);
      canvas.drawCircle(p, r, dust);
    }
  }

  @override
  bool shouldRepaint(_WelcomeBackdrop oldDelegate) => false;
}

class _ModeHub extends StatelessWidget {
  const _ModeHub({
    this.saved,
    this.onResume,
    this.recoveryNotice,
    required this.accounts,
    this.profile,
  });
  final AccountGateway accounts;
  final PlayerProfile? profile;
  final MatchState? saved;
  final VoidCallback? onResume;
  final String? recoveryNotice;
  @override
  Widget build(BuildContext context) => PageShell(
    title: 'Choose Your Game',
    titleWidget: Row(
      children: [
        Stack(
          clipBehavior: Clip.none,
          children: [
            CircleAvatar(
              backgroundColor: gold,
              radius: 22,
              child: CircleAvatar(
                backgroundColor: Color(0xFF285483),
                radius: 19,
                child: Icon(Icons.person_outline, color: ivory, size: 26),
              ),
            ),
            if (accounts.userId != null)
              Positioned(
                right: 0,
                bottom: 0,
                child: Container(
                  width: 13,
                  height: 13,
                  decoration: BoxDecoration(
                    color: const Color(0xFF2E9E5B),
                    shape: BoxShape.circle,
                    border: Border.all(color: navy, width: 2),
                  ),
                ),
              ),
          ],
        ),
        SizedBox(width: 12),
        Flexible(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                accounts.displayName == null
                    ? 'Welcome, Guest'
                    : 'Welcome, ${profile?.username ?? accounts.displayName}',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                ),
              ),
              Text(
                accounts.userId == null ? 'Playing as guest' : 'Online',
                style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: Color(0xFFD8E4F0),
                ),
              ),
            ],
          ),
        ),
      ],
    ),
    child: SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text(
            'Choose Your Game',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.w800,
              color: navy,
            ),
          ),
          const _SectionMark(),
          if (accounts.userId != null) ...[
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => Navigator.pushNamed(context, '/profile'),
                    icon: const Icon(Icons.person_outline),
                    label: const Text('My Profile'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: OutlinedButton(
                    onPressed: () async {
                      await accounts.signOut();
                    },
                    child: const Text('Sign Out'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
          ],
          // Prototype #2 hero: Sathi Mode 2v2. Tapping it opens Game Setup,
          // where the player picks four humans and the Sathi 2v2 mode.
          Padding(
            padding: const EdgeInsets.only(bottom: 16),
            child: Material(
              color: Colors.transparent,
              clipBehavior: Clip.antiAlias,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(18),
                side: const BorderSide(color: gold, width: 2),
              ),
              child: InkWell(
                onTap: () => Navigator.pushNamed(context, '/setup'),
                borderRadius: BorderRadius.circular(18),
                child: Ink(
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF0E7C6B), Color(0xFF0A5C50)],
                    ),
                  ),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 16,
                      vertical: 20,
                    ),
                    child: Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: gold.withValues(alpha: .2),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Icon(
                            Icons.shield_outlined,
                            color: gold,
                            size: 32,
                          ),
                        ),
                        const SizedBox(width: 14),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Sathi Mode 2v2',
                                style: TextStyle(
                                  fontSize: 21,
                                  fontWeight: FontWeight.w800,
                                  color: Colors.white,
                                ),
                              ),
                              SizedBox(height: 4),
                              Text(
                                'Team up. Protect your partner.',
                                style: TextStyle(
                                  fontSize: 14,
                                  color: Color(0xFFD8F0E8),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(
                          Icons.chevron_right,
                          color: Colors.white,
                          size: 28,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
          if (recoveryNotice != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: LudogameInfoBanner(recoveryNotice!),
            ),
          if (saved != null) ...[
            const Text(
              'Saved match found — pick up where you left off.',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 14, color: navy),
            ),
            const SizedBox(height: 8),
            FilledButton.icon(
              onPressed: onResume,
              icon: const Icon(Icons.play_arrow),
              label: const Text('Resume Match'),
            ),
            const SizedBox(height: 16),
          ],
          _mode(
            'Vs Computer',
            'Play offline against AI',
            Icons.computer,
            playerColors.values.first,
            () => Navigator.pushNamed(context, '/computer'),
          ),
          _mode(
            'Same Phone',
            'Pass & play on this device',
            Icons.phone_android,
            const Color(0xFFE0A52A),
            () => Navigator.pushNamed(context, '/setup'),
          ),
          _mode(
            'With Friends',
            'Private room',
            Icons.people_outline,
            const Color(0xFF00A46C),
            () => Navigator.pushNamed(context, '/friends'),
          ),
          _mode(
            'Random Match',
            'Find players online',
            Icons.shuffle,
            const Color(0xFF7C4DBE),
            () => Navigator.pushNamed(context, '/random'),
          ),
          OutlinedButton.icon(
            onPressed: () => Navigator.pushNamed(context, '/settings'),
            icon: const Icon(Icons.settings_outlined),
            label: const Text('Settings'),
          ),
        ],
      ),
    ),
  );
  Widget _mode(
    String title,
    String subtitle,
    IconData icon,
    Color color,
    VoidCallback? onTap,
  ) => Padding(
    padding: const EdgeInsets.only(bottom: 16),
    child: Material(
      color: Colors.white,
      elevation: onTap == null ? 0 : 6,
      shadowColor: const Color(0x4010233F),
      clipBehavior: Clip.antiAlias,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: onTap == null ? const Color(0xFFE5DFD5) : gold),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(18),
        child: Ink(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              colors: [
                color.withValues(alpha: onTap == null ? .45 : 1),
                color.withValues(alpha: onTap == null ? .45 : 1),
                const Color(0xFFFFFDFA),
                const Color(0xFFFFFDFA),
              ],
              stops: const [0, .018, .018, 1],
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 20),
            child: Opacity(
              opacity: onTap == null ? 0.58 : 1,
              child: Row(
                children: [
                  // Jewel tile: a glossy gradient in the mode's colour.
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topLeft,
                        end: Alignment.bottomRight,
                        colors: [
                          Color.lerp(color, Colors.white, .25)!,
                          Color.lerp(color, navy, .25)!,
                        ],
                      ),
                      borderRadius: BorderRadius.circular(16),
                      border: Border.all(
                        color: gold.withValues(alpha: .8),
                        width: 1.5,
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: color.withValues(alpha: .35),
                          blurRadius: 10,
                          offset: const Offset(0, 4),
                        ),
                      ],
                    ),
                    child: Icon(icon, color: Colors.white, size: 30),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          title,
                          style: const TextStyle(
                            fontSize: 19,
                            fontWeight: FontWeight.w800,
                            color: navy,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          subtitle,
                          style: const TextStyle(fontSize: 14, color: navy),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.chevron_right, color: navy),
                ],
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

class _Setup extends StatefulWidget {
  const _Setup({
    required this.create,
    required this.rollDice,
    this.computer = false,
    this.save,
    this.leave,
    this.resultAds,
  });
  final bool computer;
  final Future<void> Function(MatchState)? save;
  final Future<void> Function()? leave;
  final ResultAds? resultAds;
  final MatchState Function(List<PlayerState>, MatchMode) create;
  final int Function() rollDice;
  @override
  State<_Setup> createState() => _SetupState();
}

class _SetupState extends State<_Setup> {
  final names = {
    for (final color in PlayerColor.values)
      color: TextEditingController(
        text: '${color.name[0].toUpperCase()}${color.name.substring(1)}',
      ),
  };
  int playerCount = 2;
  MatchMode mode = MatchMode.individual;
  late final types = {
    for (final color in PlayerColor.values)
      color: widget.computer && color != PlayerColor.red
          ? SeatType.ai
          : SeatType.human,
  };
  final difficulties = {
    for (final color in PlayerColor.values) color: AiDifficulty.easy,
  };
  int get humans => colors.where((c) => types[c] == SeatType.human).length;
  bool get valid =>
      widget.computer ? humans >= 1 && humans < playerCount : humans >= 2;
  List<PlayerColor> get colors => playerCount == 2
      ? [PlayerColor.red, PlayerColor.yellow]
      : PlayerColor.values.take(playerCount).toList();
  @override
  void dispose() {
    for (final controller in names.values) {
      controller.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => PageShell(
    title: widget.computer ? 'Vs Computer' : 'Same Phone',
    child: SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(24, 20, 24, 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            mode == MatchMode.sathi ? 'Sathi 2v2' : 'Individual',
            textAlign: TextAlign.center,
            style: const TextStyle(
              color: navy,
              fontSize: 26,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            '$humans human${humans == 1 ? '' : 's'}${playerCount > humans ? ' • ${playerCount - humans} AI' : ''} • Offline',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 16),
          ),
          const _SectionMark(icon: Icons.people_alt_rounded),
          const LudogameSectionTitle('Players', icon: Icons.people_alt_rounded),
          const SizedBox(height: 12),
          const Text(
            'How many seats at the table?',
            style: TextStyle(fontSize: 15, color: navy),
          ),
          const SizedBox(height: 8),
          SegmentedButton<int>(
            segments: [
              for (final count in [2, 3, 4])
                ButtonSegment(
                  value: count,
                  label: Text('$count'),
                  tooltip: '$count players',
                ),
            ],
            selected: {playerCount},
            onSelectionChanged: (value) => setState(() {
              playerCount = value.single;
              if (playerCount != 4) mode = MatchMode.individual;
            }),
          ),
          if (playerCount == 4) ...[
            const SizedBox(height: 20),
            const LudogameSectionTitle(
              'Match type',
              icon: Icons.group_outlined,
            ),
            const SizedBox(height: 12),
            SegmentedButton<MatchMode>(
              key: const ValueKey('match-mode'),
              segments: [
                ButtonSegment(
                  value: MatchMode.individual,
                  label: Text('Individual'),
                ),
                ButtonSegment(
                  value: MatchMode.sathi,
                  label: Text('Sathi 2v2'),
                  enabled: humans == 4 && !widget.computer,
                ),
              ],
              selected: {mode},
              onSelectionChanged: (value) =>
                  setState(() => mode = value.single),
            ),
            if (mode == MatchMode.sathi)
              const Padding(
                padding: EdgeInsets.only(top: 12),
                child: LudogameInfoBanner('Teams: Red + Yellow • Green + Blue'),
              ),
            if (humans != 4)
              const Padding(
                padding: EdgeInsets.only(top: 12),
                child: LudogameInfoBanner(
                  'Sathi requires four humans. AI is for Individual only.',
                ),
              ),
          ],
          const SizedBox(height: 24),
          const LudogameSectionTitle('Seats', icon: Icons.event_seat_outlined),
          const SizedBox(height: 12),
          for (final color in colors) ...[
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: LudogameCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      children: [
                        CircleAvatar(
                          radius: 20,
                          backgroundColor: playerColors[color],
                          child: Text(
                            color.name[0].toUpperCase(),
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Text(
                            '${color.name[0].toUpperCase()}${color.name.substring(1)} player',
                            style: const TextStyle(
                              color: navy,
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 5,
                          ),
                          decoration: BoxDecoration(
                            color: types[color] == SeatType.ai
                                ? const Color(0xFFF6EEDD)
                                : const Color(0xFFE6F4EA),
                            borderRadius: BorderRadius.circular(20),
                            border: Border.all(color: gold),
                          ),
                          child: Text(
                            types[color] == SeatType.ai ? 'AI' : 'Human',
                            style: const TextStyle(
                              color: navy,
                              fontSize: 13,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    TextField(
                      controller: names[color],
                      key: ValueKey('${color.name}-name'),
                      textCapitalization: TextCapitalization.words,
                      decoration: const InputDecoration(
                        labelText: 'Player name',
                        prefixIcon: Icon(Icons.person_outline),
                      ),
                    ),
                    if (mode == MatchMode.individual) ...[
                      const SizedBox(height: 14),
                      DropdownButtonFormField<SeatType>(
                        initialValue: types[color],
                        key: ValueKey('${color.name}-type'),
                        decoration: const InputDecoration(
                          labelText: 'Seat type',
                        ),
                        items: const [
                          DropdownMenuItem(
                            value: SeatType.human,
                            child: Text('Human'),
                          ),
                          DropdownMenuItem(
                            value: SeatType.ai,
                            child: Text('AI'),
                          ),
                        ],
                        onChanged: (value) =>
                            setState(() => types[color] = value!),
                      ),
                      if (types[color] == SeatType.ai) ...[
                        const SizedBox(height: 12),
                        DropdownButtonFormField<AiDifficulty>(
                          initialValue: difficulties[color],
                          key: ValueKey('${color.name}-difficulty'),
                          decoration: const InputDecoration(
                            labelText: 'AI difficulty',
                          ),
                          items: [
                            for (final level in AiDifficulty.values)
                              DropdownMenuItem(
                                value: level,
                                child: Text(
                                  '${level.name[0].toUpperCase()}${level.name.substring(1)}',
                                ),
                              ),
                          ],
                          onChanged: (value) =>
                              setState(() => difficulties[color] = value!),
                        ),
                      ],
                    ],
                  ],
                ),
              ),
            ),
          ],
          if (!valid)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: LudogameErrorBanner(
                widget.computer
                    ? 'Select at least one human and one AI.'
                    : 'Same Phone requires at least two humans.',
              ),
            ),
          const LudogameInfoBanner(
            'The starting player is chosen at random. Occupied colors then take turns clockwise.',
          ),
          const SizedBox(height: 24),
          FilledButton.icon(
            style: luxuryGoldButtonStyle(),
            onPressed: !valid
                ? null
                : () {
                    FocusScope.of(context).unfocus();
                    final roster = [
                      for (final color in colors)
                        PlayerState(
                          color: color,
                          name: names[color]!.text.trim().isEmpty
                              ? '${color.name[0].toUpperCase()}${color.name.substring(1)}'
                              : names[color]!.text.trim(),
                          seatType: types[color]!,
                          difficulty: difficulties[color]!,
                        ),
                    ];
                    final selectedMode = mode;
                    Navigator.push(
                      context,
                      MaterialPageRoute<void>(
                        settings: const RouteSettings(name: '/game'),
                        builder: (_) => GameScreen(
                          initial: widget.create(roster, selectedMode),
                          newMatch: () => widget.create(roster, selectedMode),
                          rollDice: widget.rollDice,
                          onStateChanged: widget.save,
                          onLeave: widget.leave,
                          resultAds: widget.resultAds,
                          computer: widget.computer,
                        ),
                      ),
                    );
                  },
            icon: const Icon(Icons.play_arrow),
            label: const Text('Start Game'),
          ),
        ],
      ),
    ),
  );
}

void showRules(BuildContext context) => showModalBottomSheet<void>(
  context: context,
  isScrollControlled: true,
  showDragHandle: true,
  backgroundColor: ivory,
  builder: (context) => SafeArea(
    child: FractionallySizedBox(
      heightFactor: .8,
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'How to Play',
              style: TextStyle(
                fontSize: 26,
                fontWeight: FontWeight.w800,
                color: navy,
              ),
            ),
            const SizedBox(height: 20),
            const SizedBox(height: 8),
            const Text(
              'Tap the die to roll, then tap one of your glowing tokens to move it.',
              style: TextStyle(fontSize: 16, height: 1.5, color: navy),
            ),
            const SizedBox(height: 20),
            for (final section in const [
              (
                'Roll first, then move',
                'Finish all rolls in a batch before moving. Every six gives another roll. Three consecutive sixes cancel that batch and end the turn; earlier completed moves stay. Choose a pending number, then one of your legal tokens. Use the whole number on one token. A six can bring a token out or move an active token. Use available legal numbers before unusable ones are discarded.',
              ),
              (
                'Capture and unlock Home',
                'Land exactly on an enemy on an ordinary square to capture it. Arrows and stars are safe. You must personally capture once before entering Home. Without a capture, stop at the entrance; do not take another lap.',
              ),
              (
                'Bonuses and finishing',
                'One capture movement earns one bonus roll. Each finished token earns one finish bonus. Roll all earned bonuses before moving again. Finish with the exact number.',
              ),
              (
                'Individual rankings',
                'Finish your four tokens to earn a place, then stop taking turns. Remaining players continue. The final unfinished player is ranked LOSER without artificially finishing their tokens.',
              ),
              (
                'Sathi 2v2',
                'Red + Yellow and Green + Blue are teams. Both partners must finish all four tokens. Each needs a personal capture. Allied colors sharing a square are protected. If one allied color leaves while enemies remain, all exposed allied tokens are captured, even on a safe square; the earliest enemy still present gets credit without a bonus roll.',
              ),
              (
                'Finished-player assistance',
                'A finished player keeps rolling. Their first six is consumed to unlock assistance. Later results in that successfully completed rolling batch can move the teammate’s tokens, chosen by the teammate. Three sixes cancel an unlocking batch and its new unlock. Once a batch establishes the unlock, later cancellations preserve it. Assisted bonuses belong to the scheduled roller.',
              ),
              (
                'Computer players',
                'AI uses the same legal moves and fair dice. Easy chooses a random legal action; Medium favors captures, Home eligibility and safe progress; Hard also evaluates threats, exact finishes and future squares. Sathi requires four humans.',
              ),
              (
                'Blocked matches',
                'If no remaining player can ever make a legal move with any dice result, the match ends as a DRAW. Tokens and personal capture flags stay unchanged.',
              ),
              (
                'Online timeouts and forfeits',
                'A 30-second action timeout cancels the current unconsumed batch and ends that scheduled turn. Earlier completed moves stay. Three consecutive missed turns cause a forfeit. In Individual, the forfeiter receives the lowest available place and their tokens are removed; other seats continue. In Sathi, a forfeit loses the team.',
              ),
            ]) ...[
              LudogameSectionTitle(section.$1),
              const SizedBox(height: 8),
              Text(
                section.$2,
                style: const TextStyle(fontSize: 16, height: 1.55, color: navy),
              ),
              const SizedBox(height: 20),
            ],
            const SizedBox(height: 24),
            FilledButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Close Rules'),
            ),
          ],
        ),
      ),
    ),
  ),
);
