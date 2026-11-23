import 'dart:math';
import 'dart:async';

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart' show MissingPluginException;

import '../services/local_match_store.dart';
import '../services/account_gateway.dart';
import '../features/auth/account_screen.dart';
import '../features/profile/profile_screen.dart';
import '../services/profile_gateway.dart';
import '../services/room_gateway.dart';
import '../features/rooms/private_room_screen.dart';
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
    this.resultAds,
  });
  final int Function(int upperBound)? nextInt;
  final int Function()? rollDice;
  final MatchFactory? matchFactory;
  final LocalMatchStore? snapshotStore;
  final AccountGateway accounts;
  final ProfileGateway? profiles;
  final RoomGateway? rooms;
  final ResultAds? resultAds;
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
  final Random random = Random.secure();
  late final store = widget.snapshotStore ?? LocalMatchStore();
  final saved = ValueNotifier<MatchState?>(null);
  late final Future<void> storageReady;
  bool storageAvailable = true;
  PlayerProfile? publicProfile;
  final navigator = GlobalKey<NavigatorState>();
  StreamSubscription<bool>? accountChanges;
  @override
  void initState() {
    super.initState();
    storageReady = _load();
    accountChanges = widget.accounts.changes.listen((recovery) {
      if (!mounted) return;
      if (widget.accounts.userId == null) publicProfile = null;
      if (recovery) navigator.currentState?.pushNamed('/password-update');
      setState(() {});
    });
  }

  @override
  void dispose() {
    widget.resultAds?.dispose();
    saved.dispose();
    accountChanges?.cancel();
    super.dispose();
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
        ),
      ),
    );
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
    // G-NAME: owner uses 'ludogame' for now (2026-11-23); final brand still pending.
    title: 'Ludo — local preview',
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
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 18,
          vertical: 20,
        ),
        filled: true,
        fillColor: Colors.white,
      ),
    ),
    routes: {
      '/friends': (_) => widget.accounts.userId == null
          ? AccountScreen(accounts: widget.accounts, successRoute: '/friends')
          : rooms != null
          ? PrivateRoomScreen(rooms: rooms!, resultAds: widget.resultAds)
          : const PageShell(
              title: 'With Friends',
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text(
                  'Online rooms are unavailable right now. Offline play is available.',
                ),
              ),
            ),
      '/profile': (_) => widget.accounts.userId != null && profiles != null
          ? ProfileScreen(
              profiles: profiles!,
              onSaved: (profile) {
                if (mounted) setState(() => publicProfile = profile);
              },
            )
          : AccountScreen(accounts: widget.accounts),
      '/': (_) => const _Welcome(),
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
  });
  final String title;
  final Widget child;
  final bool dark;
  final Widget? leading;
  final List<Widget>? actions;
  final Widget? titleWidget;
  final bool brand;
  @override
  Widget build(BuildContext context) => ColoredBox(
    color: const Color(0xFF07172E),
    child: Center(
      child: SizedBox(
        width: 480,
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
                          constraints: const BoxConstraints(maxWidth: 480),
                          child: child,
                        ),
                      ),
                    ),
                  ),
                )
              : Material(
                  color: ivory,
                  child: SafeArea(
                    child: Align(
                      alignment: Alignment.topCenter,
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 480),
                        child: child,
                      ),
                    ),
                  ),
                ),
        ),
      ),
    ),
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
  const _SectionMark({
    this.icon = Icons.casino_rounded,
    this.verticalSpace = 18,
  });
  final IconData icon;
  final double verticalSpace;
  @override
  Widget build(BuildContext context) => Padding(
    padding: EdgeInsets.symmetric(vertical: verticalSpace),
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

class _Welcome extends StatelessWidget {
  const _Welcome();
  @override
  Widget build(BuildContext context) => PageShell(
    title: 'ludogame',
    brand: true,
    dark: false,
    child: LayoutBuilder(
      builder: (context, constraints) {
        final compact = constraints.maxHeight < 600;
        final preferredSize = (constraints.maxWidth * .70).clamp(210.0, 284.0);
        // Reserve vertical space for the primary action on short phones.
        final illustrationSize = compact
            ? (constraints.maxHeight - 290).clamp(140.0, preferredSize)
            : preferredSize;
        return SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(24, compact ? 12 : 18, 24, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                'Every move brings us closer.',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: navy,
                  fontSize: 23,
                  height: 1.2,
                  fontWeight: FontWeight.w800,
                  fontStyle: FontStyle.italic,
                ),
              ),
              _SectionMark(
                icon: Icons.people_alt_rounded,
                verticalSpace: compact ? 10 : 18,
              ),
              Padding(
                padding: EdgeInsets.fromLTRB(
                  0,
                  compact ? 6 : 10,
                  0,
                  compact ? 18 : 32,
                ),
                child: Center(
                  child: Transform(
                    alignment: Alignment.center,
                    transform: Matrix4.identity()
                      ..setEntry(3, 2, .0008)
                      ..rotateX(.38)
                      ..rotateZ(-.08),
                    child: Container(
                      width: illustrationSize,
                      height: illustrationSize,
                      decoration: BoxDecoration(
                        border: Border.all(color: gold, width: 3),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x3310233F),
                            blurRadius: 24,
                            offset: Offset(0, 12),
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
                ),
              ),
              FilledButton.icon(
                style: FilledButton.styleFrom(
                  backgroundColor: navy,
                  foregroundColor: ivory,
                  side: const BorderSide(color: gold, width: 2),
                ),
                onPressed: () => Navigator.pushNamed(context, '/modes'),
                icon: const Icon(Icons.play_arrow_rounded),
                label: const Text('Play as Guest'),
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () => Navigator.pushNamed(context, '/account'),
                icon: const Icon(Icons.person_outline),
                style: OutlinedButton.styleFrom(
                  disabledForegroundColor: Color(0xFF8A929D),
                  side: const BorderSide(color: Color(0xFFB6BDC7)),
                ),
                label: const Text('Sign In'),
              ),
              TextButton.icon(
                onPressed: () => showRules(context),
                style: TextButton.styleFrom(
                  foregroundColor: navy,
                  minimumSize: const Size(48, 48),
                ),
                icon: const Icon(Icons.menu_book_outlined),
                label: const Text('How to Play'),
              ),
              TextButton.icon(
                onPressed: () => Navigator.pushNamed(context, '/settings'),
                style: TextButton.styleFrom(
                  foregroundColor: navy,
                  minimumSize: const Size(48, 48),
                ),
                icon: const Icon(Icons.settings_outlined),
                label: const Text('Settings'),
              ),
            ],
          ),
        );
      },
    ),
  );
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
    title: 'Welcome, Guest',
    titleWidget: Row(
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
        SizedBox(width: 12),
        Flexible(
          child: Text(
            accounts.displayName == null
                ? 'Welcome, Guest'
                : 'Welcome, ${profile?.username ?? accounts.displayName}',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w800),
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
            OutlinedButton.icon(
              onPressed: () => Navigator.pushNamed(context, '/profile'),
              icon: const Icon(Icons.person_outline),
              label: const Text('My Profile'),
            ),
            OutlinedButton(
              onPressed: () async {
                await accounts.signOut();
              },
              child: const Text('Sign Out'),
            ),
          ],
          if (recoveryNotice != null)
            Padding(
              padding: const EdgeInsets.only(bottom: 16),
              child: Text(recoveryNotice!),
            ),
          if (saved != null) ...[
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
      elevation: onTap == null ? 0 : 3,
      shadowColor: const Color(0x2210233F),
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
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: color.withValues(alpha: .12),
                      borderRadius: BorderRadius.circular(16),
                    ),
                    child: Icon(icon, color: color, size: 30),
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
            mode == MatchMode.sathi ? 'Sathi Sathi' : 'Individual',
            textAlign: TextAlign.center,
            style: TextStyle(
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
          const Text(
            'Players',
            style: TextStyle(color: navy, fontWeight: FontWeight.w700),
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
            const SizedBox(height: 16),
            SegmentedButton<MatchMode>(
              key: const ValueKey('match-mode'),
              segments: [
                ButtonSegment(
                  value: MatchMode.individual,
                  label: Text('Individual'),
                ),
                ButtonSegment(
                  value: MatchMode.sathi,
                  label: Text('Sathi Sathi'),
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
                child: Text(
                  'Teams: Red + Yellow • Green + Blue',
                  textAlign: TextAlign.center,
                ),
              ),
            if (humans != 4) const Text('Sathi requires four humans.'),
          ],
          const SizedBox(height: 24),
          for (final color in colors) ...[
            TextField(
              controller: names[color],
              key: ValueKey('${color.name}-name'),
              textCapitalization: TextCapitalization.words,
              decoration: InputDecoration(
                labelText:
                    '${color.name[0].toUpperCase()}${color.name.substring(1)} player',
                prefixIcon: Padding(
                  padding: const EdgeInsets.all(12),
                  child: CircleAvatar(
                    radius: 18,
                    backgroundColor: playerColors[color],
                    child: const Icon(
                      Icons.person_outline,
                      color: Colors.white,
                      size: 24,
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 18),
            if (mode == MatchMode.individual) ...[
              DropdownButtonFormField<SeatType>(
                initialValue: types[color],
                key: ValueKey('${color.name}-type'),
                decoration: const InputDecoration(labelText: 'Seat type'),
                items: const [
                  DropdownMenuItem(value: SeatType.human, child: Text('Human')),
                  DropdownMenuItem(value: SeatType.ai, child: Text('AI')),
                ],
                onChanged: (value) => setState(() => types[color] = value!),
              ),
              if (types[color] == SeatType.ai) ...[
                const SizedBox(height: 12),
                DropdownButtonFormField<AiDifficulty>(
                  initialValue: difficulties[color],
                  key: ValueKey('${color.name}-difficulty'),
                  decoration: const InputDecoration(labelText: 'AI difficulty'),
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
              const SizedBox(height: 18),
            ],
          ],
          if (!valid)
            Text(
              widget.computer
                  ? 'Select at least one human and one AI.'
                  : 'Same Phone requires at least two humans.',
            ),
          const Text(
            'The starting player is chosen at random.\nOccupied colors then take turns clockwise.',
            style: TextStyle(fontSize: 15, height: 1.5, color: navy),
          ),
          const SizedBox(height: 24),
          FilledButton.icon(
            style: FilledButton.styleFrom(
              backgroundColor: gold,
              foregroundColor: navy,
            ),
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
            const Text(
              'Roll first, then move\n\n'
              'Finish all rolls in a batch before moving. Every six gives another roll. Three consecutive sixes cancel that batch and end the turn; earlier completed moves stay.\n\n'
              'Choose a pending number, then one of your legal tokens. Use the whole number on one token. A six can bring a token out or move an active token. Use available legal numbers before unusable ones are discarded.\n\n'
              'Capture and unlock Home\n\n'
              'Land exactly on an enemy on an ordinary square to capture it. Arrows and stars are safe. You must personally capture once before entering Home. Without a capture, stop at the entrance; do not take another lap.\n\n'
              'Bonuses and finishing\n\n'
              'One capture movement earns one bonus roll. Each finished token earns one finish bonus. Roll all earned bonuses before moving again. Finish with the exact number.\n\n'
              'Individual rankings\n\nFinish your four tokens to earn a place, then stop taking turns. Remaining players continue. The final unfinished player is ranked LOSER without artificially finishing their tokens.\n\n'
              'Sathi Sathi\n\nRed + Yellow and Green + Blue are teams. Both partners must finish all four tokens. Each needs a personal capture. Allied colors sharing a square are protected. If one allied color leaves while enemies remain, all exposed allied tokens are captured, even on a safe square; the earliest enemy still present gets credit without a bonus roll.\n\n'
              'Finished-player assistance\n\nA finished player keeps rolling. Their first six is consumed to unlock assistance. Later results in that successfully completed rolling batch can move the teammate’s tokens, chosen by the teammate. Three sixes cancel an unlocking batch and its new unlock. Once a batch establishes the unlock, later cancellations preserve it. Assisted bonuses belong to the scheduled roller.\n\n'
              'Computer players\n\nAI uses the same legal moves and fair dice. Easy chooses a random legal action; Medium favors captures, Home eligibility and safe progress; Hard also evaluates threats, exact finishes and future squares. Sathi requires four humans.\n\n'
              'Blocked matches\n\nIf no remaining player can ever make a legal move with any dice result, the match ends as a DRAW. Tokens and personal capture flags stay unchanged.\n\n'
              'Online timeouts and forfeits\n\nA 30-second action timeout cancels the current unconsumed batch and ends that scheduled turn. Earlier completed moves stay. Three consecutive missed turns cause a forfeit. In Individual, the forfeiter receives the lowest available place and their tokens are removed; other seats continue. In Sathi, a forfeit loses the team.',
              style: TextStyle(fontSize: 16, height: 1.55, color: navy),
            ),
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
