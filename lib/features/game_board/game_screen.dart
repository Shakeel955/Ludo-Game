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
import '../../services/settings_store.dart';
import '../../services/match_communication.dart';
import '../../services/social_session.dart';
import 'match_chat_sheet.dart';
import 'board_view.dart';

/// The one actionable die. It sits beside the current player's round photo
/// only (FR-033) and is the roll control: tapping it rolls — there is no
/// separate roll button. Prototype #2 look: a white/ivory face with a gold
/// ring and border, soft shadow, 14dp rounding and large navy pips, so the
/// result is readable at a glance. A roll plays a visible tumble — the face
/// cycles while the die wobbles, shakes and bounces, then settles on the
/// rolled value with a short landing pop. Human and AI rolls use the same
/// path ([_startTumble]); the roll itself is applied immediately, so the
/// tumble never delays the game, but the AI turn waits for the tumble and
/// a short reading pause before its next step (see [_scheduleAi]).
/// Pip centres (in 0..1 face coordinates) for a dice face 1–6. Returns an
/// empty list for 0 or any out-of-range value. Kept top-level so tests can
/// verify every face renders the correct number of pips.
List<Offset> diePipPoints(int value) => <Offset>[
  if (value.isOdd) const Offset(.5, .5),
  if (value >= 2) ...[const Offset(.22, .22), const Offset(.78, .78)],
  if (value >= 4) ...[const Offset(.78, .22), const Offset(.22, .78)],
  if (value == 6) ...[const Offset(.22, .5), const Offset(.78, .5)],
];

/// The one die size, everywhere: top and bottom rows, human and AI
/// (owner 2026-11-29: the die changed size between sides and looked
/// blurry). Player rows are fixed-height with NO scaling, so the die
/// always renders at exactly this size, crisp. 50 dp since 2026-12-11
/// (owner: 64 was too big); 50 keeps >= 44 px even where scaled.
const double dieSizeDp = 50;

/// Face shown before the first roll (and whenever no roll is in play).
/// The die must always read as a real die ready to tap — never a blank
/// square — so the idle state shows a full 6 in a muted tone instead of
/// the old pip-less `_DiePips(0)`.
const int idleDieFace = 6;

/// True when [rolledFace] is not a real rolled face (idle / not rolled).
bool dieIsIdle(int rolledFace) => rolledFace < 1 || rolledFace > 6;

/// Face to paint for [rolledFace]: the rolled face itself, or
/// [idleDieFace] (painted muted) while idle.
int dieDisplayFace(int rolledFace) =>
    dieIsIdle(rolledFace) ? idleDieFace : rolledFace;

class _DiePips extends CustomPainter {
  const _DiePips(this.value, {this.muted = false});
  final int value;

  /// Idle placeholder styling: pips in a softer grey-navy so the face
  /// reads as "ready to roll" rather than a rolled result.
  final bool muted;
  @override
  void paint(Canvas canvas, Size size) {
    final points = diePipPoints(value);
    final radius = size.width * .14;
    final pipColor = muted ? const Color(0xFF64748F) : navy;
    // Crisp pips (owner 2026-11-29: "dice blur ho rha h"): one hard-edged
    // filled circle per pip — no soft shadow, no specular highlight,
    // nothing that smears the edge. Painted at exact widget size (the
    // die is never scaled), so edges stay sharp.
    final pipPaint = Paint()
      ..isAntiAlias = true
      ..color = pipColor;
    for (final point in points) {
      final center = Offset(point.dx * size.width, point.dy * size.height);
      canvas.drawCircle(center, radius, pipPaint);
    }
  }

  @override
  bool shouldRepaint(_DiePips oldDelegate) =>
      oldDelegate.value != value || oldDelegate.muted != muted;
}

class GameScreen extends StatefulWidget {
  /// How long the AI visibly "thinks" before it rolls (or accepts a
  /// handoff): the thinking ring + "AI is thinking…" label show for this
  /// long, so an AI turn no longer snaps past unseen.
  static const aiThinkingDelayDefault = Duration(milliseconds: 1000);

  /// Reading pause after an AI die settles, before the AI moves — the
  /// rolled number stays readable instead of the token moving at once.
  static const aiReadDelayDefault = Duration(milliseconds: 600);

  /// How long the "AI has no move — turn passes" banner stays up.
  static const aiNoMoveDelayDefault = Duration(milliseconds: 900);

  /// Die tumble length, human and AI alike: face cycles + wobble/shake +
  /// bounce, then a landing pop on the final face.
  static const tumbleDurationDefault = Duration(milliseconds: 650);

  /// Extra hold AFTER the tumble settles when a roll passes the turn at
  /// once (no legal move, three sixes): the settled face stays readable
  /// on the ROLLER'S die for this long before the pass is applied, so
  /// the die never appears to jump to the opposite side mid-roll.
  static const passHoldDelayDefault = Duration(milliseconds: 800);

  /// Total hold for an instant pass under reduced motion (no tumble):
  /// the final face is shown at once and held this long.
  static const reducedPassHoldDefault = Duration(milliseconds: 600);

  /// Pause before a forced move (one goti, one number) plays itself.
  static const autoMoveDelay = Duration(milliseconds: 450);

  const GameScreen({
    super.key,
    required this.initial,
    required this.newMatch,
    required this.rollDice,
    this.aiDelay = const Duration(milliseconds: 350),
    this.aiThinkingDelay,
    this.aiReadDelay,
    this.aiNoMoveDelay,
    this.tumbleDuration,
    this.passHoldDelay,
    this.aiNextInt,
    this.onStateChanged,
    this.onLeave,
    this.online,
    this.resultAds,
    this.social,
    this.feedback,
    this.computer = false,
    this.settingsStore,
  });
  final MatchState initial;
  final MatchState Function() newMatch;
  final int Function() rollDice;
  final Duration aiDelay;

  /// Injectable AI pacing (tests pass ~1ms so they stay fast; production
  /// uses the defaults above).
  final Duration? aiThinkingDelay;
  final Duration? aiReadDelay;
  final Duration? aiNoMoveDelay;
  final Duration? tumbleDuration;
  final Duration? passHoldDelay;
  final int Function(int)? aiNextInt;
  final Future<void> Function(MatchState)? onStateChanged;
  final Future<void> Function()? onLeave;
  final RoomSession? online;
  final ResultAds? resultAds;
  final SocialSession? social;

  /// Settings-driven feedback (FR-043). When null the screen creates its
  /// own [GameFeedback] backed by [settingsStore] (the real saved
  /// settings by default) and loads them, so the construction sites in
  /// `ludo_app.dart` need no change. Tests inject a recording instance
  /// instead.
  final GameFeedback? feedback;

  /// True for Vs Computer games (offline Individual with AI seats): the
  /// mode header then reads "VS COMPUTER • INDIVIDUAL" instead of
  /// "SAME PHONE • INDIVIDUAL". Same Phone and online games leave this
  /// false. Sathi is always four humans, so it never applies there.
  final bool computer;

  /// Where the screen-owned [GameFeedback] reads the saved Settings
  /// (FR-043). Null uses the real [SettingsStore]; tests pass one backed
  /// by in-memory storage to prove saved settings reach the game
  /// without injecting a [GameFeedback] itself.
  final SettingsStore? settingsStore;
  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen>
    with WidgetsBindingObserver, TickerProviderStateMixin {
  late MatchState state = widget.initial;
  int? selectedRoll;
  final _aiRandom = Random.secure();
  Timer? _aiTimer;

  /// Held instant pass: when a local roll would pass the turn at once
  /// (no legal move with every goti in the yard, three sixes, or a roll
  /// with no movable goti), the already-computed next state waits here
  /// while the tumble settles and the result is held readable on the
  /// roller's die. Only then is it applied. This is presentation only —
  /// [LudoRules] semantics are unchanged. Online matches are excluded:
  /// the server state is authoritative and is never delayed locally.
  MatchState? _heldNext;
  Timer? _heldTimer;
  int _heldRollValue = 0;

  /// Finisher die hold: when a move finishes a player's last goti and
  /// the turn passes, the die stays beside the finisher until the goti
  /// hop home completes, instead of teleporting mid-hop.
  PlayerColor? _dieHoldColor;
  Timer? _dieHoldTimer;

  /// AI pacing (readable turns, not instant ones). [_aiThinking] shows the
  /// pulsing gold ring + "AI is thinking…" label while the AI pauses
  /// before it rolls; [_aiReadUntil] holds the next AI step until the
  /// rolled number has been readable for [aiReadDelay] after the tumble
  /// settles; [_aiNoMove] shows the no-move banner; [_aiStepKey] resets
  /// the thinking flag whenever the turn step changes (version/phase).
  bool _aiThinking = false;
  bool _aiThinkDone = false;
  int _aiStepKey = -1;
  DateTime? _aiReadUntil;
  bool _aiNoMove = false;
  String _aiNoMoveName = '';
  Timer? _aiNoMoveTimer;

  Duration get _aiThinkingDelay =>
      widget.aiThinkingDelay ?? GameScreen.aiThinkingDelayDefault;
  Duration get _aiReadDelay =>
      widget.aiReadDelay ?? GameScreen.aiReadDelayDefault;
  Duration get _aiNoMoveDelay =>
      widget.aiNoMoveDelay ?? GameScreen.aiNoMoveDelayDefault;
  Duration get _tumbleDuration =>
      widget.tumbleDuration ?? GameScreen.tumbleDurationDefault;
  Duration get _passHoldDelay =>
      widget.passHoldDelay ?? GameScreen.passHoldDelayDefault;

  /// Die tumble (~650ms): the face cycles while the die wobbles, shakes
  /// and bounces, then settles on the rolled value with a landing pop.
  /// A roll that keeps the turn is applied at once; a roll that would
  /// pass the turn at once is held (see [_heldNext]) so the result
  /// settles on the roller's die first. [_rolling] is the visual tumble
  /// only; the double-tap guard is the short [_rollGuard] below, so a
  /// legit second (bonus) roll a moment later is not swallowed.
  late final AnimationController _tumble = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 650),
  );

  /// Short landing pop played when the tumble settles on the final face.
  late final AnimationController _settle = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 180),
  );

  /// Pulsing ring on the AI avatar while it is thinking.
  late final AnimationController _aiThinkPulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  );
  Timer? _tumbleTimer;
  Timer? _faceTimer;
  Timer? _rollGuardTimer;
  int? _dieFace;
  bool _rolling = false;
  bool _rollGuard = false;

  /// One-shot pulse on the avatar of the player whose turn just started.
  late final AnimationController _turnPulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 500),
  );
  bool _suspended = false;
  late String _adMatchId = widget.online?.snapshot.matchId ?? _actionId();
  String? _adRecordedFor;
  bool _resultLeaving = false;

  /// Width of the gameplay pane (board-hugging), set during layout.
  double? _paneWidth;
  SocialSession? _social;
  bool _chatOpen = false;

  /// Settings-driven sound, vibration, motion and mic gating (FR-043).
  /// Created here when the caller did not inject one; loaded once in
  /// [initState] so the toggles take effect for this match.
  late final GameFeedback _feedback;

  /// True when this screen created [_feedback] itself (production): only
  /// then are the saved settings (re)loaded here — an injected feedback
  /// keeps the settings its caller set.
  bool get _ownsFeedback => widget.feedback == null;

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
    // The turn-timer ring counts down once a second for every player.
    if (widget.online != null) {
      _clockTimer = Timer.periodic(const Duration(seconds: 1), (_) {
        if (mounted && state.phase != TurnPhase.finished) setState(() {});
      });
    }
    if (widget.online != null) {
      final gateway = widget.online!.gateway;
      _social =
          widget.social ??
          SocialSession(
            gateway is SupabaseRooms
                ? SupabaseCommunication(
                    gateway.client,
                    widget.online!.snapshot.matchId!,
                  )
                : null,
          );
      _social!.addListener(_socialChanged);
    }
    if (widget.feedback != null) {
      _feedback = widget.feedback!;
    } else {
      // Production wiring (FR-043): the screen-owned feedback reads the
      // real saved Settings, so the toggles actually reach the game
      // instead of silently falling back to defaults.
      _feedback = GameFeedback(store: widget.settingsStore ?? SettingsStore());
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
    _clockTimer?.cancel();
    _feedback.stopMusic();
    _feedback.cancelPending();
    _autoMoveTimer?.cancel();
    _tumbleTimer?.cancel();
    _faceTimer?.cancel();
    _rollGuardTimer?.cancel();
    _tumble.dispose();
    _settle.dispose();
    _aiThinkPulse.dispose();
    _turnPulse.dispose();
    _social?.removeListener(_socialChanged);
    _social?.dispose();
    widget.online?.removeListener(_serverChanged);
    widget.online?.dispose();
    _aiTimer?.cancel();
    _aiNoMoveTimer?.cancel();
    _heldTimer?.cancel();
    _dieHoldTimer?.cancel();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState lifecycle) {
    if (widget.online != null) {
      if (lifecycle == AppLifecycleState.resumed) {
        widget.online!.start();
        widget.online!.reconnect();
      } else if (lifecycle != AppLifecycleState.inactive) {
        // Focus loss (`inactive`: window blur, notification shade) keeps
        // presence and voice; only a real background disconnects.
        widget.online!.pause();
        _social?.closeVoice();
      }
    }
    _suspended = lifecycle != AppLifecycleState.resumed;
    if (_suspended) {
      // Nothing may fire while suspended: cancel every presentation
      // timer, and apply a held instant pass right away so the pass is
      // saved with the match instead of living only in memory (where
      // process death would lose the roll). The finisher die hold is
      // purely visual, so it is simply dropped.
      if (_heldNext != null) _applyHeldPass();
      _aiTimer?.cancel();
      _aiTimer = null;
      _aiNoMoveTimer?.cancel();
      _aiNoMoveTimer = null;
      _aiNoMove = false;
      _rollGuardTimer?.cancel();
      _rollGuardTimer = null;
      _rollGuard = false;
      _dieHoldTimer?.cancel();
      _dieHoldTimer = null;
      _dieHoldColor = null;
      _stopTumble();
    } else if (mounted) {
      // Back in the foreground: pick up any Settings changed while the
      // game was away, then repaint (which also reschedules the AI).
      if (_ownsFeedback) {
        _loadFeedback();
      } else {
        setState(() {});
      }
    }
  }

  /// The AI turn, staged so it reads stage by stage instead of snapping:
  /// 1. think (~1s, pulsing gold ring + "AI is thinking…" on the AI avatar)
  ///    before it rolls or accepts a handoff;
  /// 2. roll with the same ~650ms tumble a human gets;
  /// 3. read the settled die for ~600ms;
  /// 4. move — but only after the goti hop has finished, never cutting it
  ///    short. While a hop is playing or the die is tumbling, the next step
  ///    is deferred, not dropped. Human input stays disabled throughout:
  ///    the die is only tappable for a human seat (see [_dieAction]).
  /// Reduced motion (FR-043) skips the tumble/hop visuals, but the
  /// thinking and reading pauses stay, so the AI is still not instant.
  void _scheduleAi() {
    if (widget.online != null ||
        _suspended ||
        _aiTimer != null ||
        _heldNext != null ||
        _dieHoldColor != null ||
        state.active.seatType != SeatType.ai ||
        state.phase == TurnPhase.finished) {
      return;
    }
    final version = state.version;
    final stepKey = version * 4 + state.phase.index;
    if (stepKey != _aiStepKey) {
      _aiStepKey = stepKey;
      _aiThinkDone = false;
      if (_aiThinking) _setThinking(false);
    }
    // Never cut a goti hop short: wait for it, then continue.
    if (_moveAnimation != null) {
      final wait = _moveAnimation!.duration + const Duration(milliseconds: 80);
      _aiTimer = Timer(wait, () {
        _aiTimer = null;
        if (mounted) _scheduleAi();
      });
      return;
    }
    // Never move while the die is still tumbling: wait out the tumble,
    // then the reading pause set when it settles.
    if (_rolling) {
      _aiTimer = Timer(_aiReadDelay, () {
        _aiTimer = null;
        if (mounted) _scheduleAi();
      });
      return;
    }
    if (_aiReadUntil != null) {
      final remaining = _aiReadUntil!.difference(DateTime.now());
      if (remaining > Duration.zero) {
        _aiTimer = Timer(remaining, () {
          _aiTimer = null;
          _aiReadUntil = null;
          if (mounted) _scheduleAi();
        });
        return;
      }
      _aiReadUntil = null;
    }
    final needsThinking =
        state.canRoll || state.phase == TurnPhase.turnComplete;
    if (needsThinking && !_aiThinkDone) {
      // Set the flag now (no setState during build — _scheduleAi runs
      // from build); the post-frame setState paints the thinking state.
      _aiThinking = true;
      _aiThinkPulse.repeat();
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) setState(() {});
      });
      _aiTimer = Timer(_aiThinkingDelay, () {
        _aiTimer = null;
        _setThinking(false);
        _aiThinkDone = true;
        if (mounted) _doAiStep(version);
      });
      return;
    }
    _aiTimer = Timer(widget.aiDelay, () {
      _aiTimer = null;
      if (mounted) _doAiStep(version);
    });
  }

  void _setThinking(bool value) {
    if (_aiThinking == value && !value) return;
    if (value) {
      _aiThinkPulse.repeat();
    } else {
      _aiThinkPulse.stop();
      _aiThinkPulse.reset();
    }
    if (mounted) {
      setState(() => _aiThinking = value);
    } else {
      _aiThinking = value;
    }
  }

  /// One AI step, after the thinking/reading/hop waits in [_scheduleAi].
  void _doAiStep(int version) {
    if (!mounted ||
        _suspended ||
        state.version != version ||
        state.active.seatType != SeatType.ai ||
        state.phase == TurnPhase.finished ||
        ModalRoute.of(context)?.isCurrent == false) {
      return;
    }
    if (_moveAnimation != null || _rolling) {
      _scheduleAi();
      return;
    }
    if (state.phase == TurnPhase.turnComplete) {
      _apply(LudoRules.ready(state, actor: state.active.color));
    } else if (state.canRoll) {
      _rollAi(version);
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
      } else {
        // No legal move for the AI: say so clearly for ~900ms instead of
        // an instant, invisible skip. The rules engine normally ends the
        // turn itself on a dead roll; this covers the move-phase case.
        _showAiNoMove(state.active.name);
        _aiTimer = Timer(_aiNoMoveDelay, () {
          _aiTimer = null;
          if (mounted) _scheduleAi();
        });
      }
    }
  }

  /// The AI roll: same tumble as a human roll, same rolled value, never
  /// biased. A roll that keeps the turn is applied at once (the tumble +
  /// reading pause are enforced by [_scheduleAi] before the AI moves);
  /// a roll that passes at once is held on the AI's die (see
  /// [_applyRollResult]).
  void _rollAi(int version) {
    if (state.version != version || !state.canRoll) return;
    final value = widget.rollDice();
    _startTumble();
    _applyRollResult(
      LudoRules.roll(state, value, actor: state.active.color),
      value,
      isAi: true,
    );
  }

  /// Applies a just-rolled local result. If the roll keeps the turn
  /// (extra roll after a six, or a movement phase), it applies at once
  /// and the die stays beside the roller. If the roll passes the turn
  /// at once — no legal move, three sixes, no movable goti — the next
  /// state is HELD: the roller stays the displayed active player, the
  /// tumble settles on their die, the settled face + "No move" banner
  /// are held readable ([_passHoldDelay] after the tumble, or
  /// [GameScreen.reducedPassHoldDefault] under reduced motion), and
  /// only then is the pass applied. The die therefore never jumps to
  /// the opposite side mid-roll. Online rolls never come here (the
  /// server is authoritative and its state is never delayed).
  void _applyRollResult(MatchState next, int value, {bool isAi = false}) {
    final passesAtOnce =
        widget.online == null &&
        next.activeSeat != state.activeSeat &&
        next.phase != TurnPhase.movement;
    if (!passesAtOnce) {
      if (isAi && _feedback.reduceMotion) {
        // No tumble under reduced motion (FR-043) — still keep the
        // reading pause so the result is not instantly followed by a
        // move.
        _aiReadUntil = DateTime.now().add(_aiReadDelay);
      }
      _apply(next);
      return;
    }
    setState(() {
      _heldNext = next;
      _heldRollValue = value;
    });
    final hold = _feedback.reduceMotion
        ? GameScreen.reducedPassHoldDefault
        : _tumbleDuration + _passHoldDelay;
    _heldTimer?.cancel();
    _heldTimer = Timer(hold, _applyHeldPass);
  }

  /// Applies the held instant pass once its hold has elapsed. Guards
  /// against disposal and against a stale held state (a newer state
  /// already applied supersedes it — see [_apply]).
  void _applyHeldPass() {
    _heldTimer = null;
    final held = _heldNext;
    if (held == null) return;
    _heldNext = null;
    _heldRollValue = 0;
    if (!mounted) return;
    if (held.version <= state.version) return;
    _apply(held);
  }

  /// Drops any held pass / finisher die hold. Called whenever a newer
  /// state is applied directly (server update, move, new match), so a
  /// stale hold can never resurrect an old turn.
  void _cancelHolds() {
    _heldTimer?.cancel();
    _heldTimer = null;
    _heldNext = null;
    _heldRollValue = 0;
    _dieHoldTimer?.cancel();
    _dieHoldTimer = null;
    _dieHoldColor = null;
  }

  /// Shows "X has no move — turn passes" for [_aiNoMoveDelay], then hides
  /// it. The banner never blocks play; it only makes the pass visible.
  void _showAiNoMove(String name) {
    _aiNoMoveTimer?.cancel();
    setState(() {
      _aiNoMove = true;
      _aiNoMoveName = name;
    });
    _aiNoMoveTimer = Timer(_aiNoMoveDelay, () {
      if (mounted) setState(() => _aiNoMove = false);
    });
  }

  /// A human tapping the die: the die tumbles visually for ~650ms (face
  /// cycles, wobbles, shakes, bounces, then a landing pop on the final
  /// face). A roll that keeps the turn applies at once; a roll that
  /// passes at once is held on this die first (see [_applyRollResult]).
  /// The short [_rollGuard] — not the tumble — stops a queued
  /// double-tap consuming two rolls, so a legit second (bonus) roll a
  /// moment later still works.
  void _rollHuman(int version) {
    if (_rollGuard ||
        _heldNext != null ||
        _dieHoldColor != null ||
        state.version != version ||
        !state.canRoll) {
      return;
    }
    if (widget.online != null) {
      if (_canRoll) {
        // Tumble at once on tap; the server's number lands when it
        // answers (online rolls used to show no motion at all).
        _startTumble();
        widget.online!.send('roll', actionId: _actionId());
      }
      return;
    }
    final value = widget.rollDice();
    _armRollGuard();
    _startTumble();
    _applyRollResult(
      LudoRules.roll(state, value, actor: state.active.color),
      value,
    );
  }

  void _armRollGuard() {
    _rollGuard = true;
    _rollGuardTimer?.cancel();
    _rollGuardTimer = Timer(const Duration(milliseconds: 250), () {
      _rollGuard = false;
    });
  }

  /// Tap-the-die handoff (FR-062): one tap on the next player's die accepts
  /// the handoff and rolls for them. The handoff card stays visible until
  /// the tap, so the next human is still identified before they roll; AI
  /// seats are never accepted by tap — the AI timer handles them.
  void _acceptAndRollHuman(int version) {
    if (_rollGuard ||
        _heldNext != null ||
        _dieHoldColor != null ||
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
      _startTumble();
      widget.online!.send('roll', actionId: _actionId());
      return;
    }
    final value = widget.rollDice();
    _armRollGuard();
    _startTumble();
    final readied = LudoRules.ready(state, actor: state.active.color);
    _applyRollResult(
      LudoRules.roll(readied, value, actor: state.active.color),
      value,
    );
  }

  /// Starts the die tumble for a human or an AI roll: the face cycles
  /// every ~60ms while the die wobbles, shakes and bounces for
  /// [_tumbleDuration] (~650ms), then settles on the rolled value with a
  /// short landing pop. Reduced motion (FR-043): no tumble, no cycling
  /// face — the die shows its final face at once.
  void _startTumble() {
    if (_feedback.reduceMotion) return;
    _tumbleTimer?.cancel();
    _faceTimer?.cancel();
    setState(() {
      _rolling = true;
      _dieFace = 1 + _aiRandom.nextInt(6);
    });
    _tumble.duration = _tumbleDuration;
    _tumble.forward(from: 0);
    _faceTimer = Timer.periodic(const Duration(milliseconds: 60), (_) {
      if (!mounted) return;
      setState(() => _dieFace = 1 + _aiRandom.nextInt(6));
    });
    _tumbleTimer = Timer(_tumbleDuration, () {
      _faceTimer?.cancel();
      _faceTimer = null;
      if (!mounted) return;
      setState(() {
        _rolling = false;
        _dieFace = null;
        // After an AI roll settles, hold the result readable for the
        // reading pause before the AI moves.
        if (state.active.seatType == SeatType.ai && widget.online == null) {
          _aiReadUntil = DateTime.now().add(_aiReadDelay);
        }
      });
      _settle.forward(from: 0);
    });
  }

  /// Stops the die tumble at once: face cycling ends, the wobble/shake
  /// controllers reset, and the die shows its settled face (or the idle
  /// icon when the new turn has not rolled yet). Called when the turn
  /// passes, so a roll never appears to continue on the next player's die.
  void _stopTumble() {
    _tumbleTimer?.cancel();
    _tumbleTimer = null;
    _faceTimer?.cancel();
    _faceTimer = null;
    _tumble.stop();
    _tumble.reset();
    _settle.stop();
    _settle.reset();
    _rolling = false;
    _dieFace = null;
  }

  /// Small state label under the active player's die: whose die it is and
  /// what it is doing right now. Null when the player is not active (their
  /// die is not shown at all — FR-033, one die beside the current player).
  String? _dieLabel(PlayerState player, bool active, VoidCallback? dieAction) {
    if (!active) return null;
    final base = _dieLabelBase(player, dieAction);
    // Online turn timer rides on the die label (it used to be a separate
    // line under the avatar, which changed the row height — and with it
    // the die size — between turns).
    final seconds = widget.online?.remainingSeconds;
    if (base != null && seconds != null) return '$base • ${seconds}s';
    return base;
  }

  String? _dieLabelBase(PlayerState player, VoidCallback? dieAction) {
    if (_rolling) {
      return player.seatType == SeatType.ai
          ? '${player.name} AI rolling…'
          : 'Rolling…';
    }
    if (_heldNext != null) {
      return _heldNext!.message.contains('Three sixes')
          ? 'Three sixes — turn passes'
          : 'Rolled $_heldRollValue — No move';
    }
    if (_dieHoldColor == player.color) return 'Finished!';
    if (_aiThinking && player.seatType == SeatType.ai) {
      return '${player.name} AI is thinking…';
    }
    if (dieAction != null) return 'Tap to roll';
    if (state.canRoll && player.seatType == SeatType.ai) {
      return '${player.name} AI rolling…';
    }
    if (state.lastRoll != 0 && state.phase == TurnPhase.movement) {
      return 'Rolled ${state.lastRoll}';
    }
    return null;
  }

  /// The die beside a player, when it is actionable for that player.
  /// Returns null for AI seats (the AI timer rolls for them) and for anyone
  /// whose turn it is not. In a handoff the die is the accept-and-roll
  /// control; while rolling it is the roll control.
  VoidCallback? _dieAction(PlayerState player, int actionVersion) {
    if (_heldNext != null || _dieHoldColor != null) return null;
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
    if (_heldNext != null || _dieHoldColor != null) return;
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

  /// A tap on a board token (FR-032/070). The player chooses the order:
  /// with more than one pending number waiting, a token normally only
  /// moves with the number the player picked first (the pending-number
  /// chips) — a tap never auto-spends the six (or any other number) when
  /// another pending number could also move that token. The one
  /// exception: with no number picked yet, a token that is legal for
  /// exactly ONE pending number has nothing to choose, so that number
  /// is auto-selected and the token moves; a token legal for several
  /// numbers shows a "pick a number first" hint instead of failing
  /// silently. With exactly one pending number there is likewise
  /// nothing to choose, so that number is already selected (see
  /// [_apply]) and a tap moves at once. A token that cannot move with
  /// the chosen number does nothing — no error, no popup.
  void _moveToken(PlayerColor color, int token, int version) {
    if (state.version != version ||
        state.phase != TurnPhase.movement ||
        color != state.movementOwner.color) {
      return;
    }
    // A number already picked from the chips under the board wins.
    if (selectedRoll != null &&
        state.pending.length > 1 &&
        LudoRules.legalTokens(state, selectedRoll!).contains(token)) {
      setState(() => _choice = null);
      _move(token, version, rollId: selectedRoll);
      return;
    }
    final rolls = _rollsFor(token);
    if (rolls.isEmpty) return;
    if (rolls.length == 1) {
      setState(() => _choice = null);
      _move(token, version, rollId: rolls.single.id);
      return;
    }
    // Several different numbers can move this token: show them ON the
    // token and let the player pick (owner 2026-12-11).
    setState(
      () => _choice = TokenChoice(color: color, token: token, rolls: rolls),
    );
  }

  Timer? _clockTimer;

  /// Online, each phone turns the board so its OWN colour sits in the
  /// bottom-right corner (Yellow's corner), like a real Ludo table; the
  /// others sit around it in play order. Offline the board is fixed.
  /// PlayerColor order red, green, yellow, blue is clockwise from the
  /// top-left corner.
  int get _turns {
    final online = widget.online;
    if (online == null) return 0;
    return (PlayerColor.yellow.index - online.localColor.index + 4) % 4;
  }

  /// The colour shown in the corner that is [slot]'s on an unturned board.
  PlayerColor _at(PlayerColor slot) =>
      PlayerColor.values[(slot.index - _turns + 4) % 4];

  /// The corner (named by its unturned colour) where [color] is shown.
  PlayerColor _slotOf(PlayerColor color) =>
      PlayerColor.values[(color.index + _turns) % 4];

  /// The numbers on the token number picker.
  TokenChoice? _choice;

  /// Pending numbers that can legally move [token], one entry per
  /// distinct face value (two pending 6s are the same choice).
  List<({int id, int value})> _rollsFor(int token) {
    final seen = <int>{};
    return [
      for (final roll in state.pending)
        if (LudoRules.legalTokens(state, roll.id).contains(token) &&
            seen.add(roll.value))
          (id: roll.id, value: roll.value),
    ];
  }

  void _chooseRoll(int rollId) {
    final choice = _choice;
    if (choice == null) return;
    setState(() => _choice = null);
    _move(choice.token, state.version, rollId: rollId);
  }

  /// AUTO MOVE (owner 2026-12-11): when the player has exactly one
  /// possible move — one movable goti (tokens on the same square or all
  /// in the yard count as one) and one number — it plays by itself after
  /// a short pause. One goti with several numbers opens the number
  /// picker on it instead. Never for AI seats (they play themselves) or
  /// for another phone's seat online.
  Timer? _autoMoveTimer;

  void _maybeAutoPlay() {
    _autoMoveTimer?.cancel();
    _autoMoveTimer = null;
    if (state.phase != TurnPhase.movement || !_canMove) return;
    final owner = state.movementOwner;
    if (owner.seatType == SeatType.ai) return;
    final byPosition = <int, int>{};
    for (final roll in state.pending) {
      for (final token in LudoRules.legalTokens(state, roll.id)) {
        byPosition.putIfAbsent(owner.progress[token], () => token);
      }
    }
    if (byPosition.length != 1) return;
    final token = byPosition.values.single;
    final rolls = _rollsFor(token);
    final version = state.version;
    void fire() {
      _autoMoveTimer = null;
      if (!mounted || state.version != version) return;
      // Let the die settle and any hop finish before playing.
      if (_rolling || _moveAnimation != null) {
        _autoMoveTimer = Timer(const Duration(milliseconds: 150), fire);
        return;
      }
      if (rolls.length == 1) {
        _moveToken(owner.color, token, version);
      } else if (_choice == null) {
        setState(
          () => _choice = TokenChoice(
            color: owner.color,
            token: token,
            rolls: rolls,
          ),
        );
      }
    }

    _autoMoveTimer = Timer(GameScreen.autoMoveDelay, fire);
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
      if (_chatOpen) {
        _chatOpen = false;
        Navigator.pop(context);
      }
    }
    if (next != null && next.version >= state.version) {
      _apply(next);
    } else {
      setState(() {});
    }
  }

  void _socialChanged() {
    if (mounted) {
      setState(() {});
    }
  }

  /// FR-066/UI-11: Chat opens a right-side slide-in drawer (not a bottom
  /// sheet). The barrier blocks board taps underneath; X Close (in the
  /// drawer) returns the unoccluded board with the draft intact.
  Future<void> _openChat() async {
    if (_chatOpen || _social == null || state.phase == TurnPhase.finished) {
      return;
    }
    _chatOpen = true;
    await showGeneralDialog<void>(
      context: context,
      barrierDismissible: true,
      barrierLabel: 'Close Match Chat',
      barrierColor: Colors.black54,
      transitionDuration: const Duration(milliseconds: 250),
      pageBuilder: (dialogContext, _, _) => Align(
        alignment: Alignment.centerRight,
        child: FractionallySizedBox(
          widthFactor: .85,
          child: Material(
            color: ivory,
            elevation: 8,
            child: MatchChatSheet(
              social: _social!,
              room: widget.online!,
              actionId: _actionId,
            ),
          ),
        ),
      ),
      transitionBuilder: (_, animation, _, child) => SlideTransition(
        position: Tween<Offset>(
          begin: const Offset(1, 0),
          end: Offset.zero,
        ).animate(CurvedAnimation(parent: animation, curve: Curves.easeOut)),
        child: child,
      ),
    );
    _chatOpen = false;
  }

  Widget _localSocialControls() {
    // FR-043: the microphone toggle gates transmitting. When it is off in
    // Settings the mic button is disabled and says so; the speaker and
    // chat controls are unaffected.
    final micAllowed = _feedback.microphoneAllowed;
    return Row(
      mainAxisSize: MainAxisSize.min,
      key: ValueKey('local-controls-${widget.online!.localColor.name}'),
      children: [
        SizedBox.square(
          dimension: 44,
          child: IconButton(
            tooltip: !micAllowed
                ? 'Microphone is off in Settings'
                : _social!.micOn
                ? 'Mic On'
                : 'Mic Off',
            onPressed: !micAllowed || _social!.voiceBusy
                ? null
                : _social!.toggleMic,
            color: _social!.micOn ? gold : ivory,
            iconSize: 22,
            icon: Icon(_social!.micOn ? Icons.mic : Icons.mic_off),
          ),
        ),
        SizedBox.square(
          dimension: 44,
          child: IconButton(
            tooltip: 'Open Match Chat',
            onPressed: _openChat,
            color: ivory,
            iconSize: 22,
            icon: const Icon(Icons.chat_bubble_outline),
          ),
        ),
        SizedBox.square(
          dimension: 44,
          child: IconButton(
            tooltip: _social!.speakerOn ? 'Speaker On' : 'Speaker Off',
            onPressed: _social!.voiceBusy ? null : _social!.toggleSpeaker,
            color: _social!.speakerOn ? gold : ivory,
            iconSize: 22,
            icon: Icon(_social!.speakerOn ? Icons.volume_up : Icons.volume_off),
          ),
        ),
      ],
    );
  }

  /// Tokens that can legally move with the chosen pending number
  /// (FR-032/070). The board grows and glows exactly these tokens; once
  /// the player picks a number, only that number's tokens glow, so the
  /// choice of "which number moves which goti first" is visible before
  /// any tap. With no number picked yet, every token that could move
  /// with some pending number glows.
  Set<int> get legalTokens {
    if (!_canMove || state.phase != TurnPhase.movement) return {};
    if (selectedRoll != null) {
      return LudoRules.legalTokens(state, selectedRoll!).toSet();
    }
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
    // A directly-applied state (server update, move, new match, or the
    // held pass itself — which clears the hold before calling here)
    // supersedes any pending hold.
    _cancelHolds();
    if (state.phase == TurnPhase.finished && next.phase != TurnPhase.finished) {
      _adMatchId = _actionId();
    }
    // An AI turn that ends with no legal move passes instantly in the
    // rules engine — show that pass clearly for ~900ms instead of letting
    // it flash by unseen (the handoff card already carries the reason).
    final wasAiNoMove =
        state.active.seatType == SeatType.ai &&
        next.message.contains('No legal movement remains');
    final wasAiName = state.active.name;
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
    // Online: another player's roll arrives as a server snapshot — tumble
    // the die for everyone watching, like a local roll.
    if (widget.online != null &&
        !_rolling &&
        next.events.length > state.events.length &&
        next.events
            .sublist(state.events.length)
            .any((e) => e.type == 'DIE_ROLLED')) {
      _startTumble();
    }
    _feedback.onStateChanged(
      state,
      next,
      landing: move?.moverDuration ?? Duration.zero,
      steps: move?.steps ?? 1,
    );
    final seatChanged = next.activeSeat != state.activeSeat;
    if (seatChanged) {
      // The die belongs to the player who rolled it (FR-033). Instant
      // roll passes are held on the roller's die before they reach here
      // (see [_applyRollResult]), so by now the tumble has settled; stop
      // it defensively so it can never continue on the next player's die.
      _stopTumble();
      _aiReadUntil = null;
    }
    // Last-goti-home rank finish: the move itself applies at once (the
    // goti hops home), but the die stays beside the finisher until the
    // hop completes instead of teleporting mid-hop.
    final finisherHold =
        widget.online == null &&
        seatChanged &&
        next.ranks.length > state.ranks.length;
    final finisherColor = finisherHold ? state.movementOwner.color : null;
    final finisherHoldDuration = finisherHold
        ? (_feedback.reduceMotion
              ? GameScreen.reducedPassHoldDefault
              : (move?.duration ?? const Duration(milliseconds: 400)))
        : null;
    setState(() {
      state = next;
      _choice = null;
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
    if (finisherColor != null && finisherHoldDuration != null) {
      setState(() => _dieHoldColor = finisherColor);
      _dieHoldTimer = Timer(finisherHoldDuration, () {
        _dieHoldTimer = null;
        if (mounted) setState(() => _dieHoldColor = null);
      });
    }
    // Reduced motion (FR-043): no one-shot turn pulse on the new
    // player's avatar; the gold glow and the turn text still name them.
    if (seatChanged && !_feedback.reduceMotion) {
      _turnPulse.forward(from: 0);
    }
    if (wasAiNoMove) _showAiNoMove(wasAiName);
    _save();
    _recordResult();
    _maybeAutoPlay();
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
        title: 'RollDice',
        dark: true,
        // Gameplay may use wide windows (side-by-side layout); the
        // results screen stays phone-width.
        maxWidth: state.phase == TurnPhase.finished ? 480 : 1600,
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
                    // NO SCROLLING in gameplay (owner requirement): the
                    // whole match fits one screen. The player rows take
                    // only their intrinsic height (scaling down only if
                    // they must), the board takes ALL leftover height
                    // (shrinking on short screens only), and controls —
                    // including the Pass-to handoff card — sit in a
                    // bounded slot BELOW the board so the board is never
                    // covered. The Results screen keeps its own scroll
                    // (not gameplay).
                    final boardVersion = state.version;
                    final shortHeight = constraints.maxHeight < 560;
                    // Rows take their intrinsic height, capped so large
                    // text scales shrink the row (FittedBox) instead of
                    // starving the board of height.
                    // FIXED layout (owner requirement): player rows take
                    // a FIXED height, never intrinsic height, so the
                    // board below can never resize when the turn
                    // changes or row text changes.
                    // MAXIMUM board (owner 2026-11-29: competitor board
                    // fills the screen, "extra space ni chori hui koi"):
                    // side padding is only 2dp and the header/gaps are
                    // trimmed so the board reaches ~99% of the pane
                    // width, while the player rows, 64dp die and
                    // controls keep their fixed heights (readability and
                    // the one-fixed-size guarantee are unchanged).
                    // ONE DIE SIZE (owner 2026-11-29): rows are NOT
                    // wrapped in a scaling FittedBox any more — that
                    // scaled the whole row (die included) by a factor
                    // that varied with row content, so the die shrank
                    // on one side and grew on the other, and looked
                    // blurry. Row content now has fixed slot heights
                    // that exactly fill the row height below, so the
                    // die always renders at dieSizeDp, unscaled.
                    const sidePad = 2.0;
                    double rowHeightFor(List<PlayerColor> colors) {
                      final rowPlayers = [
                        for (final color in colors)
                          ...state.players.where((p) => p.color == color),
                      ];
                      final compact = rowPlayers.length > 1;
                      final hasLocal = rowPlayers.any(
                        (p) => widget.online?.localColor == p.color,
                      );
                      if (hasLocal && compact) return shortHeight ? 143 : 158;
                      // Local seat: identity row, then the Mic/Chat/Speaker trio (44).
      if (hasLocal) return shortHeight ? 108 : 120;
                      if (compact) return shortHeight ? 99 : 120;
                      return shortHeight ? 64 : 89;
                    }

                    // Rows hug the board (owner 2026-12-09: on a wide or
                    // short window the board is height-limited and the
                    // rows used to stretch to the window edges, leaving
                    // each player's text far from its corner). The pane
                    // is the board width — the full width on phones —
                    // but never narrower than the rows need.
                    final topColors = [_at(PlayerColor.red), _at(PlayerColor.green)];
                    final controlsHeight = shortHeight ? 44.0 : 58.0;
                    final fixedHeight =
                        2 +
                        14 +
                        1 +
                        3 +
                        2 +
                        1 +
                        1 +
                        2 +
                        2 +
                        rowHeightFor(topColors) +
                        rowHeightFor([_at(PlayerColor.blue), _at(PlayerColor.yellow)]) +
                        controlsHeight;
                    final boardFit = max(
                      0.0,
                      min(
                        constraints.maxWidth - sidePad * 2,
                        constraints.maxHeight - fixedHeight,
                      ),
                    );
                    // Fixed-height header: text scale must never change
                    // the board size below.
                    final header = SizedBox(
                      height: 14,
                      child: FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(
                          widget.online != null
                              ? 'PRIVATE ROOM  •  ${state.mode == MatchMode.sathi ? 'SATHI 2V2' : 'INDIVIDUAL'}'
                              : state.mode == MatchMode.sathi
                              ? 'SAME PHONE  •  SATHI 2V2'
                              : widget.computer
                              ? 'VS COMPUTER  •  INDIVIDUAL'
                              : 'SAME PHONE  •  INDIVIDUAL',
                          textAlign: TextAlign.center,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            color: gold,
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            letterSpacing: 1,
                          ),
                        ),
                      ),
                    );
                    final headerBar = Center(
                      child: Container(height: 3, width: 44, color: gold),
                    );
                    Widget boardStack(double size) => SizedBox(
                      width: size,
                      height: size,
                      child: Stack(
                        children: [
                          BoardView(
                            key: const ValueKey('ludo-board'),
                            state: state,
                            legalTokens: legalTokens,
                            // FR-043: reduced motion stops the legal-token
                            // pop; the tokens still grow and glow
                            // statically so they stay findable.
                            reducedMotion: _feedback.reduceMotion,
                            moveAnimation: _moveAnimation,
                            onMoveAnimationCompleted: _onMoveAnimationCompleted,
                            onTokenTap: (color, token) =>
                                _moveToken(color, token, boardVersion),
                            choice: _choice,
                            onChoice: _chooseRoll,
                            quarterTurns: _turns,
                          ),
                          // Held-pass banner overlays the board top so
                          // showing it never shifts the board or the die.
                          if (_heldNext != null)
                            Align(
                              alignment: Alignment.topCenter,
                              child: Padding(
                                padding: const EdgeInsets.only(top: 8),
                                child: _heldPassBanner(),
                              ),
                            ),
                        ],
                      ),
                    );

                    // SIDE-BY-SIDE layout for wide, short panes (desktop
                    // browser windows, phones in landscape; owner
                    // 2026-12-11: the board was tiny because the rows
                    // above and below it ate the height). Players sit in
                    // a column beside their own corner of the board —
                    // Red/Blue on the left, Green/Yellow on the right —
                    // and the board takes the full height. Used only
                    // when it gives a clearly bigger board.
                    double seatHeight(PlayerColor color) =>
                        widget.online?.localColor == color ? 178 : 140;
                    const sideMin = 140.0;
                    const landscapeChrome = 2.0 + 14 + 1 + 3 + 2 + 2 + 2 + 2;
                    final landscapeBoard = min(
                      constraints.maxHeight - landscapeChrome - controlsHeight,
                      constraints.maxWidth - 2 * sideMin - 8,
                    );
                    final tallestColumn =
                        [
                              [_at(PlayerColor.red), _at(PlayerColor.blue)],
                              [_at(PlayerColor.green), _at(PlayerColor.yellow)],
                            ]
                            .map(
                              (colors) => [
                                for (final c in colors)
                                  if (state.players.any((p) => p.color == c))
                                    seatHeight(c),
                              ].fold(0.0, (a, b) => a + b + 4),
                            )
                            .reduce(max);
                    if (landscapeBoard >= tallestColumn &&
                        landscapeBoard > boardFit * 1.1) {
                      final sideW = min(
                        230.0,
                        (constraints.maxWidth - landscapeBoard - 8) / 2 - 6,
                      );
                      // Compact seats cap the identity at
                      // (_paneWidth - 16) / 2 - 76, i.e. sideW - 76 here.
                      _paneWidth = 2 * sideW + 16;
                      Widget seat(PlayerColor color, {required bool right}) {
                        final player = state.players
                            .where((p) => p.color == color)
                            .firstOrNull;
                        if (player == null) return const SizedBox.shrink();
                        return SizedBox(
                          height: seatHeight(color),
                          child: _profile(
                            player,
                            bottom: right,
                            showRollHint: true,
                            compactSeats: true,
                            sideSeat: true,
                          ),
                        );
                      }

                      Widget side(
                        PlayerColor top,
                        PlayerColor below, {
                        required bool right,
                      }) => SizedBox(
                        width: sideW,
                        height: landscapeBoard,
                        child: Column(
                          crossAxisAlignment: right
                              ? CrossAxisAlignment.end
                              : CrossAxisAlignment.start,
                          children: [
                            seat(top, right: right),
                            const Spacer(),
                            seat(below, right: right),
                          ],
                        ),
                      );
                      final totalWidth = 2 * sideW + 8 + landscapeBoard;
                      return SizedBox(
                        height: constraints.maxHeight,
                        child: Center(
                          child: SizedBox(
                            width: totalWidth,
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const SizedBox(height: 2),
                                header,
                                const SizedBox(height: 1),
                                headerBar,
                                const SizedBox(height: 2),
                                Row(
                                  children: [
                                    side(
                                      _at(PlayerColor.red),
                                      _at(PlayerColor.blue),
                                      right: false,
                                    ),
                                    const SizedBox(width: 4),
                                    boardStack(landscapeBoard),
                                    const SizedBox(width: 4),
                                    side(
                                      _at(PlayerColor.green),
                                      _at(PlayerColor.yellow),
                                      right: true,
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 2),
                                SizedBox(
                                  height: controlsHeight,
                                  width: min(
                                    totalWidth,
                                    max(landscapeBoard, 360.0),
                                  ),
                                  child: FittedBox(
                                    fit: BoxFit.scaleDown,
                                    alignment: Alignment.topCenter,
                                    child: SizedBox(
                                      width: max(landscapeBoard, 360.0),
                                      child: _controls(),
                                    ),
                                  ),
                                ),
                                const SizedBox(height: 2),
                              ],
                            ),
                          ),
                        ),
                      );
                    }
                    // Portrait: the rows hug the board and the whole group
                    // is centred vertically, so spare height is split
                    // above and below instead of pooling under the
                    // controls (owner 2026-12-11).
                    final topGap = max(
                      0.0,
                      (constraints.maxHeight - fixedHeight - boardFit) / 2,
                    ).floorToDouble();
                    final paneWidth = min(
                      constraints.maxWidth,
                      max(boardFit + sidePad * 2, 360.0),
                    );
                    _paneWidth = min(paneWidth, 480.0);
                    Widget fittedRow(List<PlayerColor> colors) => SizedBox(
                      height: rowHeightFor(colors),
                      child: SizedBox(
                        width: paneWidth - sidePad * 2,
                        child: _playerRow(
                          colors,
                          showRollHint: shortHeight,
                          shortHeight: shortHeight,
                        ),
                      ),
                    );
                    // The top player row is laid out as a fixed-height
                    // placeholder in the Column but PAINTED after the
                    // board (Positioned in the outer Stack). On short
                    // screens the die label overlays just below the 64dp
                    // die; painting the row first hid that label under
                    // the board ("Tap to ro…", owner report 2026-12-09).
                    // Layout — and so the maximum board size — is
                    // unchanged.
                    const topRowOffset = 2.0 + 14 + 1 + 3 + 2;
                    return Center(
                      child: SizedBox(
                        width: paneWidth,
                        child: Stack(
                          children: [
                            Padding(
                              padding: const EdgeInsets.fromLTRB(
                                sidePad,
                                2,
                                sidePad,
                                2,
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  header,
                                  const SizedBox(height: 1),
                                  headerBar,
                                  const SizedBox(height: 2),
                                  SizedBox(height: topGap),
                                  SizedBox(height: rowHeightFor(topColors)),
                                  const SizedBox(height: 1),
                                  Center(child: boardStack(boardFit)),
                                  const SizedBox(height: 1),
                                  fittedRow([
                                    _at(PlayerColor.blue),
                                    _at(PlayerColor.yellow),
                                  ]),
                                  // Controls sit BELOW the board in a FIXED-
                                  // height slot that is ALWAYS present,
                                  // empty or not, so the board above never
                                  // resizes when chips/notices appear or
                                  // disappear. There is NO Pass-to card
                                  // (owner requirement): turn change shows
                                  // only in the player rows and die.
                                  const SizedBox(height: 2),
                                  SizedBox(
                                    height: controlsHeight,
                                    child: FittedBox(
                                      fit: BoxFit.scaleDown,
                                      alignment: Alignment.topCenter,
                                      child: SizedBox(
                                        width: paneWidth - sidePad * 2,
                                        child: _controls(),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Positioned(
                              top: topRowOffset + topGap,
                              left: sidePad,
                              right: sidePad,
                              child: fittedRow(topColors),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
      ),
    );
  }

  Widget _playerRow(
    List<PlayerColor> colors, {
    required bool showRollHint,
    bool shortHeight = false,
  }) {
    final players = [
      for (final color in colors)
        ...state.players.where((p) => p.color == color),
    ];
    if (players.isEmpty) return const SizedBox.shrink();
    if (players.length == 1) {
      return _profile(
        players.single,
        // Right-hand seats (the Green and Yellow corners of the shown,
        // possibly turned, board) align toward the right edge.
        bottom:
            _slotOf(players.single.color) == PlayerColor.green ||
            _slotOf(players.single.color) == PlayerColor.yellow,
        showRollHint: showRollHint,
        shortHeight: shortHeight,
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
              shortHeight: shortHeight,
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
    bool shortHeight = false,
    // Seat in a side column (wide layout): taller status slot, text
    // aligned away from the board edge toward the avatar.
    bool sideSeat = false,
  }) {
    RoomMember? member;
    for (final candidate in widget.online?.snapshot.members ?? <RoomMember>[]) {
      if (candidate.color == player.color) member = candidate;
    }
    final displayName = member?.username ?? player.name;
    final actionVersion = state.version;
    // The die (and turn glow) follow the finisher during a finisher die
    // hold, otherwise the active player (FR-033: one die beside the
    // current player).
    final dieOwnerColor = _dieHoldColor ?? state.active.color;
    final active = dieOwnerColor == player.color;
    // Fixed slot heights (owner 2026-11-29, one die size): the identity
    // is avatar + name slot + thinking slot, always the same height, so
    // the row — and the die in it — never changes size between turns.
    final avatarSize = compactSeats
        ? (shortHeight ? 30.0 : 36.0)
        : (shortHeight ? 32.0 : 40.0);
    final nameSlotHeight = shortHeight ? 14.0 : 16.0;
    final thinkingSlotHeight = shortHeight ? 12.0 : 14.0;
    final paneWidth =
        _paneWidth ?? MediaQuery.sizeOf(context).width.clamp(0.0, 480.0);
    // Compact rows hold the identity, the gap and the 64dp die side by
    // side, so the identity may take at most the half-row minus the die,
    // the 8dp gap and slack. The identity floor is low (48) and the name
    // ellipsises, so narrow (320dp) rows fit without overflow.
    // 16 = 4dp total side padding (2+2, maximum-board layout) + the
    // 12dp gap between the two seats in a compact row.
    final maxIdentityWidth = compactSeats ? (paneWidth - 16) / 2 - 76 : 112.0;
    final isLocal = widget.online?.localColor == player.color;
    final scaledIdentity = MediaQuery.textScalerOf(context).scale(66);
    final identityWidth = isLocal && compactSeats
        ? max(48.0, maxIdentityWidth)
        : scaledIdentity.clamp(48.0, max(48.0, maxIdentityWidth)).toDouble();
    final identity = SizedBox(
      width: identityWidth,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            height: avatarSize,
            child: Stack(
              alignment: Alignment.center,
              clipBehavior: Clip.none,
              children: [
                AnimatedBuilder(
                  animation: _turnPulse,
                  builder: (_, child) => Transform.scale(
                    scale: active ? 1 + .09 * sin(_turnPulse.value * pi) : 1,
                    child: child,
                  ),
                  child: Container(
                    width: avatarSize,
                    height: avatarSize,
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
                        // While the AI is thinking, its avatar pulses with a
                        // stronger gold ring, so the wait reads as "AI is thinking"
                        // instead of the game being stuck.
                        if (_aiThinking &&
                            active &&
                            player.seatType == SeatType.ai)
                          BoxShadow(
                            color: gold.withValues(alpha: .85),
                            blurRadius: 16,
                            spreadRadius: 3,
                          ),
                      ],
                    ),
                    child: member?.avatarUrl != null
                        ? ClipOval(
                            child: Image.network(
                              member!.avatarUrl!,
                              fit: BoxFit.cover,
                              errorBuilder: (_, _, _) => Text(
                                avatarInitials(displayName),
                                style: const TextStyle(color: navy),
                              ),
                            ),
                          )
                        : FittedBox(
                            fit: BoxFit.scaleDown,
                            child: Text(
                              avatarInitials(displayName),
                              style: const TextStyle(
                                fontSize: 21,
                                fontWeight: FontWeight.w800,
                                color: navy,
                              ),
                            ),
                          ),
                  ),
                ),
                // Online turn timer, seen by EVERY player: a ring around
                // the active avatar that empties as the 30s run out (gold,
                // then red in the last 10s). At zero the server passes
                // the turn.
                if (widget.online != null && active)
                  Builder(
                    builder: (_) {
                      final seconds = widget.online!.remainingSeconds;
                      if (seconds == null) return const SizedBox.shrink();
                      return SizedBox(
                        key: ValueKey('turn-timer-${player.color.name}'),
                        width: avatarSize + 10,
                        height: avatarSize + 10,
                        child: CircularProgressIndicator(
                          value: seconds / 30,
                          strokeWidth: 3.5,
                          backgroundColor: Colors.white24,
                          color: seconds <= 10
                              ? const Color(0xFFFF5A4E)
                              : gold,
                        ),
                      );
                    },
                  ),
                if (widget.online != null && !isLocal)
                  // Pinned to the avatar's lower corner (inside the
                  // identity column), so a seat at the screen edge can
                  // never push the badge off screen.
                  Positioned(
                    right: -4,
                    bottom: -4,
                    child: Tooltip(
                      message: member?.micOn == true ? 'Mic On' : 'Mic Off',
                      child: Container(
                        padding: const EdgeInsets.all(2),
                        decoration: BoxDecoration(
                          color: navy,
                          shape: BoxShape.circle,
                          border: Border.all(color: gold, width: 1),
                        ),
                        child: Icon(
                          member?.micOn == true ? Icons.mic : Icons.mic_off,
                          key: ValueKey('mic-status-${player.color.name}'),
                          size: 14,
                          color: member?.micOn == true ? gold : ivory,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(height: 4),
          // Fixed-height name slot: long names shrink inside the slot
          // (FittedBox) instead of growing the row.
          SizedBox(
            height: nameSlotHeight,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                '$displayName${player.seatType == SeatType.ai ? ' • AI' : ''}',
                textAlign: TextAlign.center,
                maxLines: 1,
                style: const TextStyle(
                  color: ivory,
                  fontSize: 14,
                  height: 1.15,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ),
          // Fixed-height thinking slot, always present: the AI-thinking
          // line appears inside it without changing the row height.
          // (The online seconds timer rides on the die label instead.)
          SizedBox(
            height: thinkingSlotHeight,
            child: _aiThinking && active && player.seatType == SeatType.ai
                ? FittedBox(
                    fit: BoxFit.scaleDown,
                    child: Text(
                      '${player.name} AI is thinking…',
                      key: const ValueKey('ai-thinking-label'),
                      textAlign: TextAlign.center,
                      maxLines: 1,
                      style: const TextStyle(
                        color: gold,
                        fontSize: 12,
                        height: 1.2,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  )
                : null,
          ),
        ],
      ),
    );
    // The die is the roll control (FR-032/033/062): it sits beside the
    // current player's round photo only, and tapping it rolls — in a
    // handoff it accepts the handoff and rolls in the same tap. AI seats
    // never get a tappable die; the AI timer rolls for them. Latest
    // premium die, 64dp: the player-row layout was fixed to fit it
    // (identity floor 48 + ellipsised name), so it no longer overflows
    // at 2.0 text scale or 320dp width.
    final dieAction = _dieAction(player, actionVersion);
    final dieFace =
        _dieFace ?? (_heldNext != null ? _heldRollValue : state.lastRoll);
    final dieButton = SizedBox(
      width: dieSizeDp,
      height: dieSizeDp,
      child: FilledButton(
        key: const ValueKey('roll-die'),
        style: FilledButton.styleFrom(
          padding: EdgeInsets.zero,
          // Transparent face: the premium ivory gradient is painted by the
          // container behind the button (see below), so the die reads as a
          // glossy physical die instead of a flat chip.
          backgroundColor: Colors.transparent,
          foregroundColor: navy,
          disabledBackgroundColor: Colors.transparent,
          disabledForegroundColor: navy,
          elevation: 0,
          shadowColor: const Color(0x99040C1C),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(dieSizeDp / 4),
            side: BorderSide(
              color: _rolling
                  ? const Color(0xFFFFE7A4)
                  : dieAction != null
                  ? const Color(0xFFFFE7A4)
                  : gold,
              width: _rolling || dieAction != null ? 3 : 2,
            ),
          ),
        ),
        onPressed: dieAction,
        // Always a real premium dice face — before the first roll the die
        // shows a muted 6 (see [idleDieFace]) on the same glossy gradient
        // container, never a blank square and never a small outline icon,
        // so it reads at a glance as a die ready to tap. A rolled face
        // paints full-strength navy pips.
        child: CustomPaint(
          size: const Size(dieSizeDp - 8, dieSizeDp - 8),
          painter: _DiePips(dieDisplayFace(dieFace), muted: dieIsIdle(dieFace)),
        ),
      ),
    );
    // Tumble: wobble + shake + bounce while the face cycles; landing pop
    // when it settles. Reduced motion skips both (FR-043) — the controllers
    // simply never run, so the die shows its final face at once.
    final die = Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        AnimatedBuilder(
          animation: _settle,
          builder: (_, child) {
            final s = _settle.value;
            return Transform.scale(scale: 1 + .15 * sin(s * pi), child: child);
          },
          child: AnimatedBuilder(
            animation: _tumble,
            builder: (_, child) {
              final t = _tumble.value;
              return Transform.translate(
                // Shake sideways while bouncing up and down, both fading
                // out as the die settles.
                offset: Offset(
                  sin(t * pi * 4) * 3 * (1 - t),
                  -sin(t * pi * 2).abs() * 4 * (1 - t),
                ),
                child: Transform.rotate(
                  angle: sin(t * pi * 2) * .45 * (1 - t),
                  child: Transform.scale(
                    scale: 1 + .14 * sin(t * pi),
                    child: child,
                  ),
                ),
              );
            },
            child: Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(dieSizeDp / 4),
                // Latest premium 3D-feel face: glossy ivory-to-champagne
                // gradient, brightest at the top-left like light falling
                // on a real die, with a soft drop shadow.
                gradient: const LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    Color(0xFFFFFFFF),
                    Color(0xFFFFFEF9),
                    Color(0xFFF7EBC8),
                    Color(0xFFEAD9A8),
                  ],
                  stops: [0, .45, .8, 1],
                ),
                boxShadow: [
                  const BoxShadow(
                    color: Color(0x80040C1C),
                    offset: Offset(0, 3),
                    blurRadius: 5,
                  ),
                  if (active)
                    BoxShadow(
                      color: gold.withValues(alpha: _rolling ? .85 : .5),
                      blurRadius: _rolling ? 18 : 12,
                      spreadRadius: 1,
                    ),
                ],
              ),
              child: Stack(
                children: [
                  // Inner gloss: a soft highlight across the top half so
                  // the face reads as a rounded physical die.
                  Positioned(
                    left: 6,
                    right: 6,
                    top: 4,
                    height: 26,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(12),
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [
                            Colors.white.withValues(alpha: .85),
                            Colors.white.withValues(alpha: 0),
                          ],
                        ),
                      ),
                    ),
                  ),
                  Semantics(
                    button: true,
                    enabled: dieAction != null,
                    label: dieAction != null
                        ? 'Tap the die to roll for ${player.name}'
                        : 'Die for ${player.name}. ${dieFace == 0 ? 'Not rolled' : 'Die $dieFace'}',
                    child: Tooltip(
                      message: dieAction != null
                          ? 'Tap the die to roll'
                          : 'Current die',
                      child: dieButton,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
        // Small state label under the die, so it is always clear whose die
        // it is and what it is doing. It is laid out by [_profile] below
        // the avatar-and-die row (see [_dieLabelWidget]), not inside the
        // die column: an OverflowBox here broke layout inside the scroll
        // view, and widening the die column would overflow the row.
      ],
    );
    // Die state label. Normal rows reserve a fixed-height slot under
    // the die (always present, so the row height never changes). Short
    // rows have no spare height, so the label overlays just below the
    // die instead (paint only — it never affects layout or die size).
    final dieLabelText = _dieLabel(player, active, dieAction);
    final dieShown = shortHeight
        ? Stack(
            clipBehavior: Clip.none,
            children: [
              die,
              if (dieLabelText != null)
                Positioned(
                  top: dieSizeDp + 1,
                  left: bottom ? 0 : null,
                  right: bottom ? null : 0,
                  width: 150,
                  // On short screens this label can sit over the board's
                  // yard edge (the top row paints after the board), so it
                  // gets a navy pill for contrast and never takes taps.
                  child: IgnorePointer(
                    child: Align(
                      alignment: bottom
                          ? Alignment.centerLeft
                          : Alignment.centerRight,
                      child: DecoratedBox(
                        decoration: BoxDecoration(
                          color: navy.withValues(alpha: .88),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 5),
                          child: Semantics(
                            liveRegion: true,
                            child: Text(
                              dieLabelText,
                              key: const ValueKey('die-label'),
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              textAlign: bottom
                                  ? TextAlign.left
                                  : TextAlign.right,
                              style: const TextStyle(
                                color: gold,
                                fontSize: 11,
                                height: 1.2,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          )
        : die;
    final rank = state.ranks.indexOf(player.color);
    // Status text reads toward its own avatar (owner 2026-12-11: in a
    // one-seat row it sat at the far edge, under nobody). One-seat rows:
    // top row (avatar on the left) aligns left, bottom row aligns right.
    // Compact two-seat rows keep their original alignment.
    final statusLeft = sideSeat ? !bottom : (compactSeats ? bottom : !bottom);
    // Fixed-height status slot: the text shrinks inside the slot
    // (FittedBox) instead of changing the row height between turns.
    final statusContent = SizedBox(
      height: sideSeat ? 54 : (compactSeats ? 35 : 43),
      child: FittedBox(
        fit: BoxFit.scaleDown,
        alignment: statusLeft ? Alignment.topLeft : Alignment.topRight,
        child: Padding(
          padding: const EdgeInsets.only(top: 5),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: statusLeft
                ? CrossAxisAlignment.start
                : CrossAxisAlignment.end,
            children: [
              if (showRollHint && active && state.canRoll)
                Semantics(
                  liveRegion: true,
                  child: Text(
                    state.phase == TurnPhase.bonuses
                        ? 'Bonus rolls'
                        : 'Roll first',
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
                    : '${player.finishedCount}/4 home${!active ? '' : (widget.online == null ? player.seatType != SeatType.ai : isLocal) ? ' \u2022 Your turn' : ' \u2022 Playing'}\n${player.hasCaptured ? 'Home unlocked' : '1 kill to unlock Home'}',
                textAlign: statusLeft ? TextAlign.left : TextAlign.right,
                style: TextStyle(
                  color: const Color(0xFFDFE6F2),
                  fontSize: sideSeat ? 12 : (compactSeats ? 11 : 13),
                  height: compactSeats ? 1.35 : 1.45,
                ),
              ),
            ],
          ),
        ),
      ),
    );
    final avatarAndDie = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: bottom
          ? [
              if (active) ...[dieShown, const SizedBox(width: 8)],
              identity,
            ]
          : [
              identity,
              if (active) ...[const SizedBox(width: 8), dieShown],
            ],
    );
    // The die's state label sits under the avatar-and-die row, aligned to
    // the die's side (left for the bottom rows, right for the top rows).
    // Its width is capped at the avatar-and-die width so a longer label
    // ("Rolled 3 — No move") can never widen the column and shift the die.
    // Normal rows always reserve the 15dp slot (empty or not) so the row
    // height — and the die size — never changes between turns. Short
    // rows overlay the label under the die instead (see dieShown).
    final dieLabel = shortHeight
        ? null
        : SizedBox(
            height: 15,
            // Local seat: the label sits in the die column beside the
            // social controls, so it is capped at die width (longer
            // labels ellipsise) instead of starving the controls row.
            width: isLocal ? dieSizeDp : identityWidth + 72,
            child: dieLabelText == null
                ? null
                : Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Semantics(
                      liveRegion: true,
                      child: Text(
                        dieLabelText,
                        key: const ValueKey('die-label'),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: bottom ? TextAlign.left : TextAlign.right,
                        style: const TextStyle(
                          color: gold,
                          fontSize: 11,
                          height: 1.2,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ),
          );
    if (isLocal) {
      // Online local seat: identity | social+status | die column. The
      // die column is never scaled, so the local die is dieSizeDp like
      // every other seat (it used to be scaled down with the column).
      final dieColumn = Column(
        mainAxisSize: MainAxisSize.min,
        children: [dieShown, ?dieLabel],
      );
      if (compactSeats) {
        return Column(
          crossAxisAlignment: bottom
              ? CrossAxisAlignment.end
              : CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                identity,
                const SizedBox(width: 8),
                if (active) dieColumn,
              ],
            ),
            _localSocialControls(),
            statusContent,
          ],
        );
      }
      // SRS: the die sits right beside the player's own avatar (like
      // every other seat) and the Mic/Chat/Speaker trio sits BELOW the
      // local player's name.
      return Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              identity,
              const SizedBox(width: 8),
              if (active) ...[dieColumn, const SizedBox(width: 10)],
              // Expanded bounds the status so its FittedBox text scales
              // inside the row instead of overflowing.
              Expanded(child: statusContent),
            ],
          ),
          _localSocialControls(),
        ],
      );
    }
    if (compactSeats) {
      return Column(
        crossAxisAlignment: bottom
            ? CrossAxisAlignment.end
            : CrossAxisAlignment.start,
        children: [
          avatarAndDie,
          if (dieLabel != null)
            Align(
              alignment: bottom ? Alignment.centerLeft : Alignment.centerRight,
              child: dieLabel,
            ),
          statusContent,
        ],
      );
    }
    final status = Flexible(child: statusContent);
    return Row(
      // Packed toward the player's corner so the status sits beside the
      // avatar instead of at the opposite edge.
      mainAxisAlignment: bottom
          ? MainAxisAlignment.end
          : MainAxisAlignment.start,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: bottom
          ? [
              status,
              const SizedBox(width: 8),
              Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [avatarAndDie, ?dieLabel],
              ),
            ]
          : [
              Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [avatarAndDie, ?dieLabel],
              ),
              const SizedBox(width: 8),
              status,
            ],
    );
  }

  String _place(int rank) => switch (rank) {
    1 => '1st',
    2 => '2nd',
    3 => '3rd',
    _ => '4th',
  };

  /// Real tracked kills for the results stats: every committed capture
  /// emits TOKEN_CAPTURED under the capturer's seat (the active player).
  int _killsFor(PlayerColor color) => state.events
      .where((e) => e.type == 'TOKEN_CAPTURED' && e.player == color)
      .length;

  /// Gold pill shown while an AI turn passes with no legal move, so the
  /// pass is seen instead of the turn silently jumping to the next player.
  Widget _aiNoMoveBanner() => Container(
    key: const ValueKey('ai-no-move-banner'),
    margin: const EdgeInsets.only(bottom: 8),
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    decoration: BoxDecoration(
      color: const Color(0xFFFFE7A4),
      borderRadius: BorderRadius.circular(999),
      border: Border.all(color: gold, width: 1.5),
    ),
    child: Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        const Icon(Icons.info_outline, color: navy, size: 18),
        const SizedBox(width: 6),
        Flexible(
          child: Text(
            '$_aiNoMoveName has no move — turn passes',
            style: const TextStyle(
              color: navy,
              fontSize: 13,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ],
    ),
  );

  /// Gold pill shown while an instant pass is held on the roller's die:
  /// the settled result and the reason the turn passes, readable before
  /// the die moves to the next player.
  Widget _heldPassBanner() {
    final threeSixes = _heldNext!.message.contains('Three sixes');
    return Container(
      key: const ValueKey('held-pass-banner'),
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: const Color(0xFFFFE7A4),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: gold, width: 1.5),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          const Icon(Icons.info_outline, color: navy, size: 18),
          const SizedBox(width: 6),
          Flexible(
            child: Text(
              threeSixes
                  ? '${state.active.name} rolled three sixes — turn passes'
                  : '${state.active.name} rolled $_heldRollValue — No move — turn passes',
              style: const TextStyle(
                color: navy,
                fontSize: 13,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        ],
      ),
    );
  }

  /// The no-move notice outlives the turn that caused it (the next player
  /// is already active), so name the player whose numbers were discarded.
  /// Without the name, a stale "No legal movement" under the next
  /// player's die read as if *their* roll had been thrown away.
  String _noMoveText() {
    final event = state.events
        .where((e) => e.type == 'ROLLS_DISCARDED')
        .lastOrNull;
    if (event == null) return 'No legal move — unusable numbers discarded.';
    final name = state.players
        .firstWhere((p) => p.color == event.player, orElse: () => state.active)
        .name;
    return '$name had no legal move — '
        '${event.detail.replaceAll(',', ', ')} discarded.';
  }

  Widget _controls() {
    // NO Pass-to card (owner requirement): on turn change nothing
    // appears or disappears below the board. The next player is shown
    // by the player rows (active glow + status text) and the die beside
    // them; tapping that die accepts the handoff and rolls (FR-062).
    // A no-move reason, when present, is small inline text inside the
    // fixed-height slot — it never changes the layout.
    final noMove = state.message.contains('No legal movement remains');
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
        if (noMove)
          Text(
            _noMoveText(),
            key: const ValueKey('no-move-inline'),
            style: const TextStyle(
              color: ivory,
              fontSize: 13,
              fontWeight: FontWeight.w700,
            ),
          ),
        if (!noMove &&
            state.phase == TurnPhase.turnComplete &&
            state.message.isNotEmpty)
          Text(
            state.message,
            style: const TextStyle(
              color: ivory,
              fontSize: 13,
              fontWeight: FontWeight.w700,
            ),
          ),
        if (_aiNoMove) _aiNoMoveBanner(),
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
        // No visible instruction text box (owner request): the turn state
        // is announced to assistive tech only, via this live-region label.
        // Sighted players read the turn from the die label, the glowing
        // legal tokens and the pending-number chips below.
        Semantics(
          liveRegion: true,
          label: state.canRoll
              ? '${state.active.name} • ${state.phase == TurnPhase.bonuses ? 'Bonus rolls' : 'Roll first'}'
              : inMovement && state.pending.length == 1
              ? '${state.movementOwner.name} • Rolled ${state.pending.single.value} — tap a glowing token'
              : '${state.movementOwner.name} • Choose a number, then tap a glowing token',
          child: const SizedBox.shrink(),
        ),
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
                        captured ? Icons.flash_on_rounded : Icons.flag_rounded,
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
        // Pending numbers are shown here for reading only (owner
        // 2026-12-11): the player picks a number by tapping the goti,
        // where the numbers pop up on the goti itself.
        if (state.pending.length > 1) ...[
          const SizedBox(height: 10),
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (final roll in state.pending) ...[
                Container(
                  key: ValueKey('number-${roll.id}'),
                  width: 34,
                  height: 34,
                  margin: const EdgeInsets.only(right: 6),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(8),
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFFFFFBF0), Color(0xFFF0E2BE)],
                    ),
                    border: Border.all(color: gold, width: 1.2),
                  ),
                  child: Text(
                    '${roll.value}',
                    semanticsLabel:
                        'Pending ${roll.value}, result ${roll.id + 1}',
                    style: const TextStyle(
                      color: navy,
                      fontSize: 17,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
              ],
              if (_canMove &&
                  state.movementOwner.seatType == SeatType.human) ...[
                const SizedBox(width: 4),
                const Flexible(
                  child: Text(
                    'Tap a goti to move',
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: ivory,
                      fontSize: 12.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ],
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
        // Winner celebration header: gold trophy over a lightweight
        // confetti burst (static sparkles when reduced motion is on).
        SizedBox(
          height: 150,
          child: Stack(
            alignment: Alignment.center,
            children: [
              Positioned.fill(
                child: _ResultsConfetti(
                  reducedMotion: _feedback.reduceMotion,
                  colors: [
                    gold,
                    ...state.players.map((p) => playerColors[p.color]!),
                  ],
                ),
              ),
              Container(
                width: 112,
                height: 112,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: ivory,
                  border: Border.all(color: gold, width: 4),
                  boxShadow: const [
                    BoxShadow(
                      color: gold,
                      offset: Offset(0, 0),
                      blurRadius: 24,
                      spreadRadius: 2,
                    ),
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
                  size: 64,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 8),
        const Text(
          'Match Results',
          textAlign: TextAlign.center,
          style: TextStyle(
            color: ivory,
            fontSize: 28,
            fontWeight: FontWeight.w800,
          ),
        ),
        if (!state.isDraw && state.ranks.isNotEmpty)
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              state.mode == MatchMode.sathi
                  ? '${state.players.where((p) => p.color.index % 2 == state.winningTeam).map((p) => p.name).join(' + ')} win the match!'
                  : '${state.players.firstWhere((p) => p.color == state.ranks.first).name} wins the match!',
              key: const ValueKey('results-winner-banner'),
              textAlign: TextAlign.center,
              style: const TextStyle(
                color: gold,
                fontSize: 18,
                fontWeight: FontWeight.w800,
              ),
            ),
          ),
        const SizedBox(height: 8),
        Center(child: Container(height: 3, width: 44, color: gold)),
        const SizedBox(height: 28),
        if (state.isDraw)
          const LudogameInfoBanner('DRAW — No remaining player can ever move.'),
        if (state.mode == MatchMode.sathi && !state.isDraw)
          for (final team in [state.winningTeam, 1 - state.winningTeam])
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: LudogameCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      '${state.players.where((p) => p.color.index % 2 == team).map((p) => p.name).join(' + ')} — ${team == state.winningTeam ? 'WINNER' : 'LOSER'}',
                      style: const TextStyle(
                        color: navy,
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 4),
                    // FR-041: each member's finished count on the card.
                    Text(
                      state.players
                          .where((p) => p.color.index % 2 == team)
                          .map((p) => '${p.name} ${p.finishedCount}/4')
                          .join('  •  '),
                      style: const TextStyle(
                        color: navy,
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ...state.ranks.indexed.map((entry) {
          final player = state.players.firstWhere((p) => p.color == entry.$2);
          final isWinner = entry.$1 == 0 && !state.isDraw;
          return Container(
            key: ValueKey('result-card-${player.color.name}'),
            margin: const EdgeInsets.only(bottom: 14),
            padding: EdgeInsets.all(isWinner ? 20 : 16),
            decoration: BoxDecoration(
              color: ivory,
              borderRadius: BorderRadius.circular(18),
              border: Border.all(
                color: isWinner ? gold : playerColors[player.color]!,
                width: isWinner ? 3 : 1.5,
              ),
              boxShadow: [
                if (isWinner)
                  const BoxShadow(
                    color: gold,
                    blurRadius: 18,
                    spreadRadius: 1,
                    offset: Offset(0, 2),
                  ),
                const BoxShadow(
                  color: Colors.black26,
                  blurRadius: 10,
                  offset: Offset(0, 4),
                ),
              ],
            ),
            child: Row(
              children: [
                Container(
                  width: 44,
                  height: 44,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: playerColors[player.color],
                    border: Border.all(
                      color: isWinner ? gold : ivory,
                      width: 2,
                    ),
                  ),
                  child: Text(
                    player.name.isEmpty ? '?' : player.name[0].toUpperCase(),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 20,
                      fontWeight: FontWeight.w900,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${entry.$1 + 1}. ${player.name} — ${entry.$1 == 0
                            ? 'WINNER'
                            : entry.$1 == state.ranks.length - 1 && !state.isDraw
                            ? 'LOSER'
                            : '${_place(entry.$1 + 1)} PLACE'}${state.forfeitRanks.containsKey(player.color) ? ' • FORFEITED' : ''}',
                        style: TextStyle(
                          fontSize: isWinner ? 22 : 19,
                          fontWeight: FontWeight.w800,
                          color: navy,
                        ),
                      ),
                      const SizedBox(height: 3),
                      Text(
                        'Gotis home ${player.finishedCount}/4 • Kills ${_killsFor(player.color)}',
                        key: ValueKey('result-stats-${player.color.name}'),
                        style: const TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: navy,
                        ),
                      ),
                    ],
                  ),
                ),
                if (isWinner)
                  const Icon(Icons.star_rounded, color: gold, size: 30),
              ],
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

/// Lightweight winner confetti for the results header. Plays once
/// (~1.8s) and stops; with reduced motion it renders static sparkles
/// and never animates.
class _ResultsConfetti extends StatefulWidget {
  const _ResultsConfetti({required this.reducedMotion, required this.colors});
  final bool reducedMotion;
  final List<Color> colors;

  @override
  State<_ResultsConfetti> createState() => _ResultsConfettiState();
}

class _ResultsConfettiState extends State<_ResultsConfetti>
    with SingleTickerProviderStateMixin {
  AnimationController? _controller;

  @override
  void initState() {
    super.initState();
    if (!widget.reducedMotion) {
      _controller = AnimationController(
        vsync: this,
        duration: const Duration(milliseconds: 1800),
      )..forward();
    }
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (widget.reducedMotion || _controller == null) {
      return CustomPaint(
        key: const ValueKey('results-confetti-static'),
        painter: _ConfettiPainter(progress: 0.35, colors: widget.colors),
        size: Size.infinite,
      );
    }
    return AnimatedBuilder(
      animation: _controller!,
      builder: (context, _) => CustomPaint(
        key: const ValueKey('results-confetti'),
        painter: _ConfettiPainter(
          progress: _controller!.value,
          colors: widget.colors,
        ),
        size: Size.infinite,
      ),
    );
  }
}

class _ConfettiPainter extends CustomPainter {
  _ConfettiPainter({required this.progress, required this.colors});
  final double progress;
  final List<Color> colors;

  @override
  void paint(Canvas canvas, Size size) {
    if (size.isEmpty || colors.isEmpty) return;
    final random = Random(7);
    final fade = progress < 0.8 ? 1.0 : (1 - progress) / 0.2;
    for (var i = 0; i < 42; i++) {
      final xFrac = random.nextDouble();
      final speed = 0.55 + random.nextDouble() * 0.7;
      final offset = random.nextDouble();
      final pieceSize = 4.0 + random.nextDouble() * 5;
      final spin = random.nextDouble() * 6.28;
      final color = colors[i % colors.length].withValues(alpha: 0.85 * fade);
      final yFrac = (offset + progress * speed) % 1.15 - 0.08;
      final x = xFrac * size.width + sin(progress * 4 + i) * 6;
      final y = yFrac * size.height;
      canvas.save();
      canvas.translate(x, y);
      canvas.rotate(spin + progress * 3);
      final paint = Paint()..color = color;
      if (i.isEven) {
        canvas.drawRect(
          Rect.fromCenter(
            center: Offset.zero,
            width: pieceSize,
            height: pieceSize * 0.55,
          ),
          paint,
        );
      } else {
        canvas.drawCircle(Offset.zero, pieceSize / 2, paint);
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_ConfettiPainter old) =>
      old.progress != progress || old.colors != colors;
}
