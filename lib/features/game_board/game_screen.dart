import 'dart:async';
import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart'
    show
        LudogameCard,
        LudogameErrorBanner,
        LudogameInfoBanner,
        PageShell,
        showRules;
import '../../core/rules/match_state.dart';
import '../../core/rules/board_geometry.dart';
import '../../core/rules/rules_engine.dart';
import '../../core/rules/ludo_ai.dart';
import '../../services/room_gateway.dart';
import '../../services/result_ads.dart';
import '../../services/game_feedback.dart';
import '../../services/match_communication.dart';
import '../../services/social_session.dart';
import 'match_chat_sheet.dart';
import 'board_view.dart';

/// The one actionable die. It sits beside the current player's round photo
/// only (FR-033) and is the roll control: tapping it rolls — there is no
/// separate roll button. Pips are large and high-contrast so the result is
/// readable at a glance, and a tap plays a short tumble before the face
/// settles on the rolled value.
class _DiePips extends CustomPainter {
  const _DiePips(this.value);
  final int value;
  @override
  void paint(Canvas canvas, Size size) {
    final points = <Offset>[
      if (value.isOdd) const Offset(.5, .5),
      if (value >= 2) ...[const Offset(.22, .22), const Offset(.78, .78)],
      if (value >= 4) ...[const Offset(.78, .22), const Offset(.22, .78)],
      if (value == 6) ...[const Offset(.22, .5), const Offset(.78, .5)],
    ];
    for (final point in points) {
      canvas.drawCircle(
        Offset(point.dx * size.width, point.dy * size.height),
        size.width * .105,
        Paint()..color = navy,
      );
    }
  }

  @override
  bool shouldRepaint(_DiePips oldDelegate) => oldDelegate.value != value;
}

class GameScreen extends StatefulWidget {
  const GameScreen({
    super.key,
    required this.initial,
    required this.newMatch,
    required this.rollDice,
    this.aiDelay = const Duration(milliseconds: 350),
    this.aiNextInt,
    this.onStateChanged,
    this.onLeave,
    this.online,
    this.resultAds,
    this.social,
    this.feedback,
  });
  final MatchState initial;
  final MatchState Function() newMatch;
  final int Function() rollDice;
  final Duration aiDelay;
  final int Function(int)? aiNextInt;
  final Future<void> Function(MatchState)? onStateChanged;
  final Future<void> Function()? onLeave;
  final RoomSession? online;
  final ResultAds? resultAds;
  final SocialSession? social;

  /// Settings-driven feedback (FR-043). When null the screen creates its
  /// own [GameFeedback] and loads the saved settings, so the construction
  /// sites in `ludo_app.dart` need no change. Tests inject a recording
  /// instance instead.
  final GameFeedback? feedback;
  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen>
    with WidgetsBindingObserver, TickerProviderStateMixin {
  late MatchState state = widget.initial;
  int? selectedRoll;
  final _dieAnchor = GlobalKey();
  final _scrollViewport = GlobalKey();
  final _aiRandom = Random.secure();
  Timer? _aiTimer;

  /// Short die tumble (one-shot, ~240ms): the face cycles while the die
  /// wobbles, then settles on the rolled value. The roll itself is applied
  /// immediately on tap, so the tumble never delays the game or a test.
  late final AnimationController _tumble = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 240),
  );
  Timer? _tumbleTimer;
  Timer? _faceTimer;
  int? _dieFace;
  bool _rolling = false;

  /// One-shot pulse on the avatar of the player whose turn just started.
  late final AnimationController _turnPulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 500),
  );
  bool _suspended = false;
  late String _adMatchId = widget.online?.snapshot.matchId ?? _actionId();
  String? _adRecordedFor;
  bool _resultLeaving = false;
  SocialSession? _social;
  bool _chatOpen = false;

  /// Settings-driven sound, vibration, motion and mic gating (FR-043).
  /// Created here when the caller did not inject one; loaded once in
  /// [initState] so the toggles take effect for this match.
  late final GameFeedback _feedback;

  /// The token currently hopping along its path, if any. Purely visual:
  /// the state is already committed when this is set, so it never blocks
  /// input; cleared when the hop finishes.
  TokenMoveAnimation? _moveAnimation;

  void _onMoveAnimationCompleted() {
    if (_moveAnimation == null || !mounted) return;
    setState(() => _moveAnimation = null);
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    widget.online?.addListener(_serverChanged);
    if (widget.online != null) {
      final gateway = widget.online!.gateway;
      _social = widget.social ?? SocialSession(gateway is SupabaseRooms
          ? SupabaseCommunication(gateway.client, widget.online!.snapshot.matchId!) : null);
      _social!.addListener(_socialChanged);
    }
    if (widget.feedback != null) {
      _feedback = widget.feedback!;
    } else {
      _feedback = GameFeedback();
      _loadFeedback();
    }
    _social?.micAllowed = _feedback.microphoneAllowed;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        _save();
        _recordResult();
      }
    });
  }

  /// Loads the saved settings for a screen-owned [GameFeedback], then
  /// applies the mic gate and the music gate. A load failure falls back
  /// to the settings defaults inside [GameFeedback.load].
  Future<void> _loadFeedback() async {
    await _feedback.load();
    if (!mounted) return;
    _social?.micAllowed = _feedback.microphoneAllowed;
    if (_feedback.musicOn) _feedback.startMusic();
    setState(() {});
  }

  @override
  void dispose() {
    _feedback.stopMusic();
    _tumbleTimer?.cancel();
    _faceTimer?.cancel();
    _tumble.dispose();
    _turnPulse.dispose();
    _social?.removeListener(_socialChanged);
    _social?.dispose();
    widget.online?.removeListener(_serverChanged);
    widget.online?.dispose();
    _aiTimer?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState lifecycle) {
    if (widget.online != null) {
      if (lifecycle == AppLifecycleState.resumed) {
        widget.online!.start();
        widget.online!.reconnect();
      } else {
        widget.online!.pause();
        _social?.closeVoice();
      }
    }
    _suspended = lifecycle != AppLifecycleState.resumed;
    if (_suspended) {
      _aiTimer?.cancel();
      _aiTimer = null;
    } else if (mounted) {
      setState(() {});
    }
  }

  void _scheduleAi() {
    if (widget.online != null ||
        _suspended ||
        _aiTimer != null ||
        state.active.seatType != SeatType.ai ||
        state.phase == TurnPhase.finished) {
      return;
    }
    final version = state.version;
    _aiTimer = Timer(widget.aiDelay, () {
      _aiTimer = null;
      if (!mounted ||
          _suspended ||
          state.version != version ||
          ModalRoute.of(context)?.isCurrent == false) {
        return;
      }
      if (state.phase == TurnPhase.turnComplete) {
        _apply(LudoRules.ready(state, actor: state.active.color));
      } else if (state.canRoll) {
        _roll(version);
      } else {
        final action = LudoAi.choose(
          state,
          state.active.difficulty,
          nextInt: widget.aiNextInt ?? _aiRandom.nextInt,
        );
        if (action != null) {
          _apply(
            LudoRules.move(
              state,
              actor: state.active.color,
              rollId: action.rollId,
              token: action.token,
            ),
          );
        }
      }
    });
  }

  void _revealRollControl() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted ||
          (!state.canRoll && state.phase != TurnPhase.turnComplete)) {
        return;
      }
      final dieContext = _dieAnchor.currentContext;
      final die = dieContext?.findRenderObject();
      final viewport = _scrollViewport.currentContext?.findRenderObject();
      if (dieContext == null || die is! RenderBox || viewport is! RenderBox) {
        return;
      }
      final visible = (viewport.localToGlobal(Offset.zero) & viewport.size)
          .deflate(8);
      final dieRect = die.localToGlobal(Offset.zero) & die.size;
      if (visible.contains(dieRect.topLeft) &&
          visible.contains(dieRect.bottomRight)) {
        return;
      }
      Scrollable.ensureVisible(
        dieContext,
        alignment: .5,
        // Reposition between actions; never move the die during a tap.
        duration: Duration.zero,
      );
    });
  }

  void _roll(int version) {
    if (state.version != version || !state.canRoll) return;
    if (widget.online != null) {
      if (_canRoll) widget.online!.send('roll', actionId: _actionId());
      return;
    }
    _apply(LudoRules.roll(state, widget.rollDice(), actor: state.active.color));
  }

  /// A human tapping the die: the roll is consumed and applied at once, and
  /// the die only tumbles visually for ~240ms. The `_rolling` guard makes a
  /// queued double-tap consume exactly one roll.
  void _rollHuman(int version) {
    if (_rolling || state.version != version || !state.canRoll) return;
    if (widget.online != null) {
      if (_canRoll) widget.online!.send('roll', actionId: _actionId());
      return;
    }
    final value = widget.rollDice();
    _startTumble();
    _apply(LudoRules.roll(state, value, actor: state.active.color));
  }

  /// Tap-the-die handoff (FR-062): one tap on the next player's die accepts
  /// the handoff and rolls for them. The handoff card stays visible until
  /// the tap, so the next human is still identified before they roll; AI
  /// seats are never accepted by tap — the AI timer handles them.
  void _acceptAndRollHuman(int version) {
    if (_rolling ||
        state.version != version ||
        state.phase != TurnPhase.turnComplete) {
      return;
    }
    if (state.active.seatType == SeatType.ai) return;
    if (widget.online != null) {
      if (!_onlineAvailable ||
          widget.online!.localColor != state.active.color) {
        return;
      }
      // Mirror the old Ready action: accept the handoff locally, then ask
      // the server to roll. The server stays authoritative for the result.
      _apply(LudoRules.ready(state, actor: state.active.color));
      widget.online!.send('roll', actionId: _actionId());
      return;
    }
    final value = widget.rollDice();
    _startTumble();
    final readied = LudoRules.ready(state, actor: state.active.color);
    _apply(LudoRules.roll(readied, value, actor: state.active.color));
  }

  void _startTumble() {
    // Reduced motion (FR-043): the roll is applied immediately and the
    // die shows its face at once — no tumble, no cycling face.
    if (_feedback.reduceMotion) return;
    _tumbleTimer?.cancel();
    _faceTimer?.cancel();
    setState(() {
      _rolling = true;
      _dieFace = 1 + _aiRandom.nextInt(6);
    });
    _tumble.forward(from: 0);
    _faceTimer = Timer.periodic(const Duration(milliseconds: 60), (_) {
      if (!mounted) return;
      setState(() => _dieFace = 1 + _aiRandom.nextInt(6));
    });
    _tumbleTimer = Timer(const Duration(milliseconds: 240), () {
      _faceTimer?.cancel();
      _faceTimer = null;
      if (!mounted) return;
      setState(() {
        _rolling = false;
        _dieFace = null;
      });
    });
  }

  /// The die beside a player, when it is actionable for that player.
  /// Returns null for AI seats (the AI timer rolls for them) and for anyone
  /// whose turn it is not. In a handoff the die is the accept-and-roll
  /// control; while rolling it is the roll control.
  VoidCallback? _dieAction(PlayerState player, int actionVersion) {
    if (player.seatType != SeatType.human ||
        state.active.color != player.color ||
        !_onlineAvailable) {
      return null;
    }
    if (state.phase == TurnPhase.turnComplete) {
      if (widget.online != null &&
          widget.online!.localColor != state.active.color) {
        return null;
      }
      return () => _acceptAndRollHuman(actionVersion);
    }
    if (!state.canRoll || !_canRoll) return null;
    return () => _rollHuman(actionVersion);
  }

  void _move(int token, int version, {int? rollId}) {
    final effectiveRoll = rollId ?? selectedRoll;
    if (state.version != version ||
        effectiveRoll == null ||
        !LudoRules.legalTokens(state, effectiveRoll).contains(token)) {
      return;
    }
    if (widget.online != null) {
      if (_canMove) {
        widget.online!.send(
          'move',
          actionId: _actionId(),
          rollId: effectiveRoll,
          token: token,
        );
      }
      return;
    }
    _apply(
      LudoRules.move(
        state,
        rollId: effectiveRoll,
        token: token,
        actor: state.movementOwner.color,
      ),
    );
  }

  /// A tap on a board token (FR-032/070). The token moves with the selected
  /// pending number when it can, otherwise with the first pending number it
  /// can legally use; a token that cannot move with any pending number does
  /// nothing — no error, no popup.
  void _moveToken(PlayerColor color, int token, int version) {
    if (state.version != version ||
        state.phase != TurnPhase.movement ||
        color != state.movementOwner.color) {
      return;
    }
    final rollId =
        selectedRoll != null &&
            LudoRules.legalTokens(state, selectedRoll!).contains(token)
        ? selectedRoll!
        : state.pending
              .where(
                (roll) =>
                    LudoRules.legalTokens(state, roll.id).contains(token),
              )
              .map((roll) => roll.id)
              .firstOrNull;
    if (rollId == null) return;
    _move(token, version, rollId: rollId);
  }

  bool get _onlineAvailable =>
      widget.online == null ||
      (!widget.online!.busy && !widget.online!.reconnecting);
  bool get _canRoll =>
      _onlineAvailable &&
      state.canRoll &&
      (widget.online == null ||
          widget.online!.localColor == state.active.color);
  bool get _canMove =>
      _onlineAvailable &&
      (widget.online == null ||
          widget.online!.localColor == state.movementOwner.color);
  String _actionId() {
    final bytes = List.generate(16, (_) => _aiRandom.nextInt(256));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    final hex = bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join();
    return '${hex.substring(0, 8)}-${hex.substring(8, 12)}-${hex.substring(12, 16)}-${hex.substring(16, 20)}-${hex.substring(20)}';
  }

  void _serverChanged() {
    if (!mounted) return;
    final next = widget.online!.state;
    if (next?.phase == TurnPhase.finished) {
      _social?.closeVoice();
      if (_chatOpen) { _chatOpen = false; Navigator.pop(context); }
    }
    if (next != null && next.version >= state.version) {
      _apply(next);
    } else {
      setState(() {});
    }
  }
  void _socialChanged() { if (mounted) { setState(() {}); } }
  Future<void> _openChat() async {
    if (_chatOpen || _social == null || state.phase == TurnPhase.finished) return;
    _chatOpen = true;
    await showModalBottomSheet<void>(context: context, isScrollControlled: true,
      showDragHandle: true, backgroundColor: ivory,
      builder: (_) => MatchChatSheet(social: _social!, room: widget.online!, actionId: _actionId));
    _chatOpen = false;
  }
  Widget _localSocialControls() {
    // FR-043: the microphone toggle gates transmitting. When it is off in
    // Settings the mic button is disabled and says so; the speaker and
    // chat controls are unaffected.
    final micAllowed = _feedback.microphoneAllowed;
    return Row(mainAxisSize: MainAxisSize.min,
    key: ValueKey('local-controls-${widget.online!.localColor.name}'), children: [
      SizedBox.square(dimension: 44, child: IconButton(
        tooltip: !micAllowed
            ? 'Microphone is off in Settings'
            : _social!.micOn
            ? 'Mic On'
            : 'Mic Off',
        onPressed: !micAllowed || _social!.voiceBusy
            ? null
            : _social!.toggleMic,
        color: _social!.micOn ? gold : ivory, iconSize: 22,
        icon: Icon(_social!.micOn ? Icons.mic : Icons.mic_off))),
      SizedBox.square(dimension: 44, child: IconButton(
        tooltip: 'Open Match Chat', onPressed: _openChat,
        color: ivory, iconSize: 22, icon: const Icon(Icons.chat_bubble_outline))),
      SizedBox.square(dimension: 44, child: IconButton(
        tooltip: _social!.speakerOn ? 'Speaker On' : 'Speaker Off',
        onPressed: _social!.voiceBusy ? null : _social!.toggleSpeaker,
        color: _social!.speakerOn ? gold : ivory, iconSize: 22,
        icon: Icon(_social!.speakerOn ? Icons.volume_up : Icons.volume_off))),
    ]);
  }

  /// Tokens that can legally move with any pending number (FR-032/070).
  /// The board grows and glows exactly these tokens; tapping one moves it.
  Set<int> get legalTokens {
    if (!_canMove || state.phase != TurnPhase.movement) return {};
    return {
      for (final roll in state.pending)
        ...LudoRules.legalTokens(state, roll.id),
    };
  }
  void _save() {
    if (widget.online != null) return;
    final future = widget.onStateChanged?.call(state);
    future?.catchError((Object error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('This move could not be saved. Keep the app open.'),
          ),
        );
      }
    });
  }

  void _apply(MatchState next) {
    if (state.phase == TurnPhase.finished && next.phase != TurnPhase.finished) {
      _adMatchId = _actionId();
    }
    // Token-move hop: derived from the two states around the move, before
    // the state is swapped. Purely visual — the state below is already
    // committed — and skipped when reduced motion is on (FR-043) or the
    // transition is not a single-token move.
    final move = _feedback.reduceMotion
        ? null
        : TokenMoveAnimation.describe(before: state, after: next);
    // FR-043: every local, AI and online transition feeds back here —
    // die rolls and token moves sound and vibrate per the Settings
    // toggles, and nothing else in the screen plays feedback.
    _feedback.onStateChanged(state, next);
    final seatChanged = next.activeSeat != state.activeSeat;
    setState(() {
      state = next;
      _moveAnimation = move;
      if (!state.pending.any((r) => r.id == selectedRoll) ||
          (selectedRoll != null &&
              LudoRules.legalTokens(state, selectedRoll!).isEmpty)) {
        selectedRoll = null;
      }
      // One pending number needs no picking: it is the number in play, so a
      // tap on a glowing token moves it straight away.
      if (state.phase == TurnPhase.movement && state.pending.length == 1) {
        selectedRoll = state.pending.single.id;
      }
    });
    // Reduced motion (FR-043): no one-shot turn pulse on the new
    // player's avatar; the gold glow and the turn text still name them.
    if (seatChanged && !_feedback.reduceMotion) {
      _turnPulse.forward(from: 0);
    }
    _save();
    _recordResult();
  }

  void _recordResult() {
    if (state.phase != TurnPhase.finished || _adRecordedFor == _adMatchId) {
      return;
    }
    _adRecordedFor = _adMatchId;
    widget.resultAds?.complete(_adMatchId).catchError((Object _) {});
  }

  Future<void> _exitResults(FutureOr<void> Function() navigate) async {
    if (_resultLeaving || state.phase != TurnPhase.finished) return;
    setState(() => _resultLeaving = true);
    await _social?.closeVoice();
    try {
      try {
        await widget.resultAds?.exitResults();
      } catch (_) {}
      if (mounted) await navigate();
    } finally {
      if (mounted) setState(() => _resultLeaving = false);
    }
  }

  Future<void> _leave() async {
    final leave = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Leave this match?'),
        content: Text(
          widget.online == null
              ? 'Your current match will end on this phone.'
              : 'Leaving forfeits your seat. In Sathi, your team loses.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Keep Playing'),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Leave'),
          ),
        ],
      ),
    );
    if (leave == true && mounted) {
      try {
        await _social?.closeVoice();
        if (widget.online != null) {
          await widget.online!.send('forfeit', actionId: _actionId());
          await widget.online!.leave();
        }
        await widget.onLeave?.call();
      } catch (_) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('The saved match could not be cleared.'),
            ),
          );
        }
        return;
      }
      if (mounted) Navigator.pop(context);
    }
  }

  @override
  Widget build(BuildContext context) {
    _scheduleAi();
    return PopScope(
      canPop: state.phase == TurnPhase.finished && widget.resultAds == null,
      onPopInvokedWithResult: (didPop, result) {
        if (!didPop) {
          if (state.phase == TurnPhase.finished) {
            _exitResults(() => Navigator.pop(context));
          } else {
            _leave();
          }
        }
      },
      child: PageShell(
        title: 'ludogame',
        dark: true,
        leading: IconButton(
          tooltip: 'Back',
          onPressed: state.phase == TurnPhase.finished
              ? () => _exitResults(() => Navigator.pop(context))
              : _leave,
          icon: const Icon(Icons.arrow_back),
        ),
        actions: [
          IconButton(
            tooltip: 'Rules',
            onPressed: () => showRules(context),
            icon: const Icon(Icons.menu_book_outlined),
          ),
        ],
        child: state.phase == TurnPhase.finished
            ? _results()
            : RepaintBoundary(
                key: const ValueKey('gameplay-capture'),
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    if (state.canRoll ||
                        state.phase == TurnPhase.turnComplete) {
                      _revealRollControl();
                    }
                    final width = constraints.maxWidth - 32;
                    // The board version is captured at build time so a
                    // queued double-tap on a token cannot spend two rolls.
                    final boardVersion = state.version;
                    // Reserve space for both profiles and a normal movement batch.
                    // Larger text and unusually long batches remain scrollable.
                    final minimumBoardFraction = constraints.maxHeight < 600
                        ? .86
                        : .72;
                    final boardSize =
                        MediaQuery.textScalerOf(context).scale(14) > 21
                        ? width
                        : (constraints.maxHeight - 432).clamp(
                            width * minimumBoardFraction,
                            width,
                          );
                    return SingleChildScrollView(
                      key: _scrollViewport,
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            widget.online != null
                                ? 'PRIVATE ROOM  •  ${state.mode == MatchMode.sathi ? 'SATHI 2V2' : 'INDIVIDUAL'}'
                                : state.mode == MatchMode.sathi
                                ? 'SAME PHONE  •  SATHI 2V2'
                                : 'SAME PHONE  •  INDIVIDUAL',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              color: gold,
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 1,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Center(
                            child: Container(
                              height: 3,
                              width: 44,
                              color: gold,
                            ),
                          ),
                          const SizedBox(height: 8),
                          _playerRow([
                            PlayerColor.red,
                            PlayerColor.green,
                          ], showRollHint: constraints.maxHeight < 600),
                          const SizedBox(height: 6),
                          Center(
                            child: SizedBox(
                              width: boardSize,
                              child: BoardView(
                                key: const ValueKey('ludo-board'),
                                state: state,
                                legalTokens: legalTokens,
                                // FR-043: reduced motion stops the
                                // legal-token pop; the tokens still grow
                                // and glow statically so they stay findable.
                                reducedMotion: _feedback.reduceMotion,
                                moveAnimation: _moveAnimation,
                                onMoveAnimationCompleted:
                                    _onMoveAnimationCompleted,
                                onTokenTap: (color, token) =>
                                    _moveToken(color, token, boardVersion),
                              ),
                            ),
                          ),
                          const SizedBox(height: 6),
                          _playerRow([
                            PlayerColor.blue,
                            PlayerColor.yellow,
                          ], showRollHint: constraints.maxHeight < 600),
                          const SizedBox(height: 12),
                          LudogameCard(
                            padding: const EdgeInsets.all(16),
                            child: _controls(),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
      ),
    );
  }

  Widget _playerRow(List<PlayerColor> colors, {required bool showRollHint}) {
    final players = [
      for (final color in colors)
        ...state.players.where((p) => p.color == color),
    ];
    if (players.isEmpty) return const SizedBox.shrink();
    if (players.length == 1) {
      return _profile(
        players.single,
        bottom:
            players.single.color == PlayerColor.green ||
            players.single.color == PlayerColor.yellow,
        showRollHint: showRollHint,
      );
    }
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        for (var i = 0; i < players.length; i++) ...[
          if (i > 0) const SizedBox(width: 12),
          Expanded(
            child: _profile(
              players[i],
              bottom: i == 1,
              showRollHint: showRollHint,
              compactSeats: true,
            ),
          ),
        ],
      ],
    );
  }

  Widget _profile(
    PlayerState player, {
    bool bottom = false,
    bool showRollHint = false,
    bool compactSeats = false,
  }) {
    RoomMember? member;
    for (final candidate in widget.online?.snapshot.members ?? <RoomMember>[]) {
      if (candidate.color == player.color) member = candidate;
    }
    final displayName = member?.username ?? player.name;
    final actionVersion = state.version;
    final active = state.active.color == player.color;
    final paneWidth = MediaQuery.sizeOf(context).width.clamp(0.0, 480.0);
    // Compact rows hold the identity, the gap and the die side by side, so
    // the identity may take at most the half-row minus the 56dp die, the
    // 8dp gap and a 2dp slack. (The die grew 48 -> 56 in the tap-die change.)
    final maxIdentityWidth = compactSeats ? (paneWidth - 44) / 2 - 66 : 112.0;
    final isLocal = widget.online?.localColor == player.color;
    final identityWidth = isLocal ? 132.0 : MediaQuery.textScalerOf(context)
        .scale(66).clamp(widget.online == null ? 66.0 : 82.0, maxIdentityWidth);
    final identity = SizedBox(
      width: identityWidth,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(height:46, child:Stack(alignment:Alignment.center, clipBehavior:Clip.none, children:[AnimatedBuilder(
            animation: _turnPulse,
            builder: (_, child) => Transform.scale(
              scale: active
                  ? 1 + .09 * sin(_turnPulse.value * pi)
                  : 1,
              child: child,
            ),
            child: Container(
            width: 46,
            height: 46,
            alignment: Alignment.center,
            padding: const EdgeInsets.all(6),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: [
                  playerColors[player.color]!,
                  Color.lerp(playerColors[player.color], navy, .18)!,
                ],
              ),
              border: Border.all(
                color: active ? const Color(0xFFFFE7A4) : gold,
                width: 2,
              ),
              boxShadow: [
                const BoxShadow(
                  color: Colors.black26,
                  offset: Offset(0, 3),
                  blurRadius: 5,
                ),
                // The player whose turn it is carries a gold glow, so the
                // turn is visible without relying on colour alone (FR-034).
                if (active)
                  BoxShadow(
                    color: gold.withValues(alpha: .55),
                    blurRadius: 10,
                    spreadRadius: 1,
                  ),
              ],
            ),
            child: member?.avatarUrl != null
                ? ClipOval(
                    child: Image.network(
                      member!.avatarUrl!,
                      fit: BoxFit.cover,
                      errorBuilder: (_, _, _) => Text(
                        displayName.characters.first.toUpperCase(),
                        style: const TextStyle(color: navy),
                      ),
                    ),
                  )
                : FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      displayName.characters.first.toUpperCase(),
                      style: const TextStyle(
                        fontSize: 21,
                        fontWeight: FontWeight.w800,
                        color: navy,
                      ),
                    ),
                  ),
          )), if (widget.online != null && !isLocal) Positioned(
            left: identityWidth / 2 + 25, top:15,
            child:Tooltip(message:member?.micOn == true ? 'Mic On' : 'Mic Off',
              child:Icon(member?.micOn == true ? Icons.mic : Icons.mic_off,
                key:ValueKey('mic-status-${player.color.name}'), size:16,
                color:member?.micOn == true ? gold : ivory)))])),
          const SizedBox(height: 4),
          Text(
            '$displayName${player.seatType == SeatType.ai ? ' • AI' : ''}',
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: ivory,
              fontSize: 14,
              height: 1.15,
              fontWeight: FontWeight.w700,
            ),
          ),
          if (active && widget.online?.remainingSeconds != null)
            Text(
              '${widget.online!.remainingSeconds}s',
              style: const TextStyle(color: gold, fontSize: 12),
            ),
        ],
      ),
    );
    // The die is the roll control (FR-032/033/062): it sits beside the
    // current player's round photo only, and tapping it rolls — in a
    // handoff it accepts the handoff and rolls in the same tap. AI seats
    // never get a tappable die; the AI timer rolls for them.
    final dieAction = _dieAction(player, actionVersion);
    final dieFace = _dieFace ?? state.lastRoll;
    final dieButton = SizedBox(
      width: 56,
      height: 56,
      child: FilledButton(
        key: const ValueKey('roll-die'),
        style: FilledButton.styleFrom(
          padding: EdgeInsets.zero,
          backgroundColor: ivory,
          foregroundColor: navy,
          disabledBackgroundColor: ivory,
          disabledForegroundColor: navy,
          elevation: 4,
          shadowColor: const Color(0x66040C1C),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
            side: BorderSide(
              color: dieAction != null ? const Color(0xFFFFE7A4) : gold,
              width: dieAction != null ? 3 : 2,
            ),
          ),
        ),
        onPressed: dieAction,
        child: dieFace == 0
            ? const Icon(Icons.casino_outlined, size: 34)
            : CustomPaint(
                size: const Size(44, 44),
                painter: _DiePips(dieFace),
              ),
      ),
    );
    final die = AnimatedBuilder(
      animation: _tumble,
      builder: (_, child) {
        final t = _tumble.value;
        return Transform.rotate(
          angle: sin(t * pi * 2) * .35 * (1 - t),
          child: Transform.scale(
            scale: 1 + .12 * sin(t * pi),
            child: child,
          ),
        );
      },
      child: Semantics(
        key: active ? _dieAnchor : null,
        button: true,
        enabled: dieAction != null,
        label: dieAction != null
            ? 'Tap the die to roll for ${player.name}'
            : 'Die for ${player.name}. ${state.lastRoll == 0 ? 'Not rolled' : 'Die ${state.lastRoll}'}',
        child: Tooltip(
          message: dieAction != null ? 'Tap the die to roll' : 'Current die',
          child: dieButton,
        ),
      ),
    );
    final rank = state.ranks.indexOf(player.color);
    final statusContent = Padding(
      padding: const EdgeInsets.only(top: 5),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: bottom
            ? CrossAxisAlignment.start
            : CrossAxisAlignment.end,
        children: [
          if (showRollHint && active && state.canRoll)
            Semantics(
              liveRegion: true,
              child: Text(
                state.phase == TurnPhase.bonuses ? 'Bonus rolls' : 'Roll first',
                key: const ValueKey('profile-roll-hint'),
                style: const TextStyle(
                  color: gold,
                  fontSize: 12,
                  height: 1.4,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          Text(
            rank >= 0
                ? '${_place(rank + 1)} place • Finished'
                : '${player.finishedCount}/4 home${active ? ' \u2022 Your turn' : ''}\n${player.hasCaptured ? 'Home unlocked' : '1 kill to unlock Home'}',
            textAlign: bottom ? TextAlign.left : TextAlign.right,
            style: const TextStyle(
              color: Color(0xFFDFE6F2),
              fontSize: 13,
              height: 1.45,
            ),
          ),
        ],
      ),
    );
    final avatarAndDie = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: bottom
          ? [
              if (active) ...[die, const SizedBox(width: 8)],
              identity,
            ]
          : [
              identity,
              if (active) ...[const SizedBox(width: 8), die],
            ],
    );
    if (isLocal) {
      final localWidth = compactSeats ? min(145.0, (paneWidth - 44) / 2) : 145.0;
      return Column(crossAxisAlignment:bottom ? CrossAxisAlignment.end : CrossAxisAlignment.start,children:[
        SizedBox(width:localWidth,child:Stack(clipBehavior:Clip.none,children:[
          SizedBox(width:132,child:identity),
          if(active)Positioned(left:localWidth - 56,top:0,child:die),
        ])),
        SizedBox(width:localWidth,child:Align(alignment:Alignment.centerLeft,child:_localSocialControls())),
        statusContent,
      ]);
    }
    if (compactSeats) {
      return Column(
        crossAxisAlignment: bottom
            ? CrossAxisAlignment.end
            : CrossAxisAlignment.start,
        children: [avatarAndDie, statusContent],
      );
    }
    final status = Flexible(child: statusContent);
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: bottom
          ? [status, const SizedBox(width: 8), avatarAndDie]
          : [avatarAndDie, const SizedBox(width: 8), status],
    );
  }

  String _place(int rank) => switch (rank) {
    1 => '1st',
    2 => '2nd',
    3 => '3rd',
    _ => '4th',
  };

  Widget _controls() {
    final actionVersion = state.version;
    if (state.phase == TurnPhase.turnComplete) {
      // FR-032 / FR-062 / UI-19: the handoff names the next player with a
      // round colour avatar and initial, their home/kill status in words
      // (never colour alone), the reason no move was possible, and — in
      // Same Phone — a privacy cue before that player rolls. There is no
      // separate Ready button: the next player taps the die beside their
      // own photo (or this card) and the handoff is accepted and the die
      // rolled in that one tap. AI seats are never accepted by tap.
      final next = state.active;
      final nextColor = playerColors[next.color]!;
      final nextHuman = next.seatType == SeatType.human &&
          (widget.online == null ||
              widget.online!.localColor == next.color);
      return GestureDetector(
        key: const ValueKey('handoff-card'),
        behavior: HitTestBehavior.opaque,
        onTap: nextHuman ? () => _acceptAndRollHuman(actionVersion) : null,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  key: const ValueKey('handoff-avatar'),
                  width: 56,
                  height: 56,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: nextColor,
                    border: Border.all(color: gold, width: 3),
                    boxShadow: const [
                      BoxShadow(
                        color: Colors.black26,
                        offset: Offset(0, 3),
                        blurRadius: 6,
                      ),
                    ],
                  ),
                  child: Text(
                    next.name.characters.first.toUpperCase(),
                    style: TextStyle(
                      color: next.color == PlayerColor.yellow ? navy : ivory,
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Pass to ${next.name}',
                        style: const TextStyle(
                          fontSize: 21,
                          fontWeight: FontWeight.w800,
                          color: navy,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        '${next.color.name[0].toUpperCase()}${next.color.name.substring(1)} \u2022 ${next.finishedCount}/4 home \u2022 ${next.hasCaptured ? 'Home unlocked' : '1 kill to unlock Home'}',
                        style: const TextStyle(
                          color: navy,
                          fontSize: 14,
                          height: 1.4,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            LudogameInfoBanner(state.message),
            if (widget.online == null) ...[
              const SizedBox(height: 8),
              Text(
                'Pass the phone to ${next.name} \u2014 only ${next.name} rolls next.',
                key: const ValueKey('handoff-privacy-cue'),
                style: const TextStyle(
                  color: navy,
                  fontSize: 13,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ],
            if (nextHuman) ...[
              const SizedBox(height: 10),
              Row(
                children: [
                  const Icon(Icons.casino_outlined, color: navy, size: 18),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      'Tap the die beside ${next.name} \u2014 or tap this card \u2014 to roll.',
                      style: const TextStyle(
                        color: navy,
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ],
        ),
      );
    }
    // FR-032/034/070: tokens are moved by tapping them on the board — the
    // legal ones grow and glow there. No token list is shown below the
    // board. Pending numbers are only offered as a choice when more than
    // one is waiting; a single pending number is already the number in play.
    final inMovement = state.phase == TurnPhase.movement;
    final captured = inMovement && state.message.startsWith('Capture!');
    final finished = inMovement && state.message.startsWith('Token finished');
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (widget.online?.reconnecting == true) ...[
          const LudogameInfoBanner(
            'Reconnecting… Waiting for the authoritative match state.',
          ),
          const SizedBox(height: 8),
        ],
        if (widget.online?.error != null) ...[
          LudogameErrorBanner(widget.online!.error!),
          const SizedBox(height: 8),
        ],
        if (_social?.notice != null) ...[
          LudogameInfoBanner(_social!.notice!),
          const SizedBox(height: 8),
        ],
        Semantics(
          liveRegion: true,
          child: Text(
            state.canRoll
                ? '${state.active.name} • ${state.phase == TurnPhase.bonuses ? 'Bonus rolls' : 'Roll first'}'
                : inMovement && state.pending.length == 1
                ? '${state.movementOwner.name} • Rolled ${state.pending.single.value} — tap a glowing token'
                : '${state.movementOwner.name} • Choose a number, then tap a glowing token',
            style: const TextStyle(
              color: navy,
              fontSize: 16,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
        const SizedBox(height: 6),
        if (state.movementOwner.color != state.active.color)
          Text(
            '${state.active.name} rolls • ${state.movementOwner.name} chooses their tokens.',
            style: const TextStyle(
              color: navy,
              fontSize: 14,
              fontWeight: FontWeight.w700,
            ),
          ),
        if (captured || finished)
          Padding(
            padding: const EdgeInsets.only(bottom: 6),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 10,
                    vertical: 4,
                  ),
                  decoration: BoxDecoration(
                    color: gold,
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        captured
                            ? Icons.flash_on_rounded
                            : Icons.flag_rounded,
                        color: navy,
                        size: 16,
                      ),
                      const SizedBox(width: 4),
                      Text(
                        captured ? 'Captured!' : 'Token home!',
                        style: const TextStyle(
                          color: navy,
                          fontSize: 13,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        Text(
          state.canRoll
              ? state.active.seatType == SeatType.ai
                    ? 'Computer is rolling.'
                    : 'Tap your die to roll. Finish all rolls before moving.'
              : inMovement
              ? 'Tap a glowing token on the board to move it.'
              : state.message,
          style: const TextStyle(color: navy, fontSize: 13, height: 1.35),
        ),
        if (state.pending.length > 1) ...[
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: state.pending.map((roll) {
              final legal = LudoRules.legalTokens(state, roll.id).isNotEmpty;
              return SizedBox(
                width: 56,
                height: 52,
                child: OutlinedButton(
                  key: ValueKey('number-${roll.id}'),
                  style: OutlinedButton.styleFrom(
                    padding: EdgeInsets.zero,
                    backgroundColor: selectedRoll == roll.id
                        ? gold.withValues(alpha: .35)
                        : Colors.white,
                    side: BorderSide(
                      color: selectedRoll == roll.id ? navy : gold,
                      width: selectedRoll == roll.id ? 2 : 1,
                    ),
                  ),
                  onPressed:
                      legal &&
                          _canMove &&
                          state.movementOwner.seatType == SeatType.human
                      ? () => setState(() => selectedRoll = roll.id)
                      : null,
                  child: Text(
                    '${roll.value}',
                    semanticsLabel:
                        'Pending ${roll.value}, result ${roll.id + 1}',
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ],
    );
  }

  Widget _results() => SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Center(
          child: Container(
            width: 96,
            height: 96,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: ivory,
              border: Border.all(color: gold, width: 3),
              boxShadow: const [
                BoxShadow(
                  color: Colors.black26,
                  offset: Offset(0, 4),
                  blurRadius: 10,
                ),
              ],
            ),
            child: const Icon(
              Icons.emoji_events_rounded,
              color: gold,
              size: 56,
            ),
          ),
        ),
        const SizedBox(height: 16),
        const Text(
          'Match Results',
          textAlign: TextAlign.center,
          style: TextStyle(
            color: ivory,
            fontSize: 28,
            fontWeight: FontWeight.w800,
          ),
        ),
        const SizedBox(height: 8),
        Center(
          child: Container(height: 3, width: 44, color: gold),
        ),
        const SizedBox(height: 28),
        if (state.isDraw)
          const LudogameInfoBanner(
            'DRAW — No remaining player can ever move.',
          ),
        if (state.mode == MatchMode.sathi && !state.isDraw)
          for (final team in [state.winningTeam, 1 - state.winningTeam])
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: LudogameCard(
                child: Text(
                  '${state.players.where((p) => p.color.index % 2 == team).map((p) => p.name).join(' + ')} — ${team == state.winningTeam ? 'WINNER' : 'LOSER'}',
                  style: const TextStyle(
                    color: navy,
                    fontSize: 20,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ),
        ...state.ranks.indexed.map((entry) {
          final player = state.players.firstWhere((p) => p.color == entry.$2);
          return Container(
            margin: const EdgeInsets.only(bottom: 14),
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: ivory,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(color: playerColors[player.color]!, width: 2),
              boxShadow: const [
                BoxShadow(
                  color: Colors.black26,
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Text(
              '${entry.$1 + 1}. ${player.name} — ${entry.$1 == 0
                  ? 'WINNER'
                  : entry.$1 == state.ranks.length - 1 && !state.isDraw
                  ? 'LOSER'
                  : '${_place(entry.$1 + 1)} PLACE'}${state.forfeitRanks.containsKey(player.color) ? ' • FORFEITED' : ''}',
              style: const TextStyle(
                fontSize: 20,
                fontWeight: FontWeight.w800,
                color: navy,
              ),
            ),
          );
        }),
        const SizedBox(height: 20),
        FilledButton(
          style: FilledButton.styleFrom(
            backgroundColor: gold,
            foregroundColor: navy,
          ),
          onPressed: _resultLeaving
              ? null
              : () => _exitResults(() async {
                  if (widget.online != null) {
                    await widget.online!.leave();
                    if (!mounted) return;
                    final navigation = Navigator.of(context);
                    navigation.popUntil(ModalRoute.withName('/modes'));
                    navigation.pushNamed('/friends');
                    return;
                  }
                  if (state.phase == TurnPhase.finished) {
                    _apply(widget.newMatch());
                  }
                }),
          child: const Text('Play Again'),
        ),
        const SizedBox(height: 12),
        OutlinedButton(
          style: OutlinedButton.styleFrom(
            foregroundColor: ivory,
            side: const BorderSide(color: gold),
          ),
          onPressed: _resultLeaving
              ? null
              : () => _exitResults(
                  () => Navigator.popUntil(
                    context,
                    ModalRoute.withName('/modes'),
                  ),
                ),
          child: const Text('Home'),
        ),
      ],
    ),
  );
}
