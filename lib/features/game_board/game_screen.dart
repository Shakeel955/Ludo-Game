import 'dart:async';
import 'dart:math';

import 'package:material_ui/material_ui.dart';

import '../../app/ludo_app.dart' show PageShell, showRules;
import '../../core/rules/match_state.dart';
import '../../core/rules/board_geometry.dart';
import '../../core/rules/rules_engine.dart';
import '../../core/rules/ludo_ai.dart';
import '../../services/room_gateway.dart';
import '../../services/result_ads.dart';
import '../../services/match_communication.dart';
import '../../services/social_session.dart';
import 'match_chat_sheet.dart';
import 'board_view.dart';

/// Conventional flat die face. The button and engine retain their existing flow.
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
        size.width * .075,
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
  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> with WidgetsBindingObserver {
  late MatchState state = widget.initial;
  int? selectedRoll;
  final _dieAnchor = GlobalKey();
  final _scrollViewport = GlobalKey();
  final _aiRandom = Random.secure();
  Timer? _aiTimer;
  bool _suspended = false;
  late String _adMatchId = widget.online?.snapshot.matchId ?? _actionId();
  String? _adRecordedFor;
  bool _resultLeaving = false;
  SocialSession? _social;
  bool _chatOpen = false;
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
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) {
        _save();
        _recordResult();
      }
    });
  }

  @override
  void dispose() {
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
      if (!mounted || !state.canRoll) return;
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

  void _move(int token, int version) {
    if (state.version != version ||
        selectedRoll == null ||
        !legalTokens.contains(token)) {
      return;
    }
    if (widget.online != null) {
      if (_canMove) {
        widget.online!.send(
          'move',
          actionId: _actionId(),
          rollId: selectedRoll,
          token: token,
        );
      }
      return;
    }
    _apply(
      LudoRules.move(
        state,
        rollId: selectedRoll!,
        token: token,
        actor: state.movementOwner.color,
      ),
    );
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
  Widget _localSocialControls() => Row(mainAxisSize: MainAxisSize.min,
    key: ValueKey('local-controls-${widget.online!.localColor.name}'), children: [
      SizedBox.square(dimension: 44, child: IconButton(
        tooltip: _social!.micOn ? 'Mic On' : 'Mic Off',
        onPressed: _social!.voiceBusy ? null : _social!.toggleMic,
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

  Set<int> get legalTokens => selectedRoll == null || !_canMove
      ? {}
      : LudoRules.legalTokens(state, selectedRoll!).toSet();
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
    setState(() {
      state = next;
      if (!state.pending.any((r) => r.id == selectedRoll) ||
          (selectedRoll != null &&
              LudoRules.legalTokens(state, selectedRoll!).isEmpty)) {
        selectedRoll = null;
      }
    });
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
                    if (state.canRoll) _revealRollControl();
                    final width = constraints.maxWidth - 32;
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
                              ),
                            ),
                          ),
                          const SizedBox(height: 6),
                          _playerRow([
                            PlayerColor.blue,
                            PlayerColor.yellow,
                          ], showRollHint: constraints.maxHeight < 600),
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: ivory,
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(
                                color: gold.withValues(alpha: .7),
                              ),
                              boxShadow: const [
                                BoxShadow(
                                  color: Colors.black26,
                                  blurRadius: 14,
                                  offset: Offset(0, 5),
                                ),
                              ],
                            ),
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
    final maxIdentityWidth = compactSeats ? (paneWidth - 44) / 2 - 56 : 112.0;
    final isLocal = widget.online?.localColor == player.color;
    final identityWidth = isLocal ? 132.0 : MediaQuery.textScalerOf(context)
        .scale(66).clamp(widget.online == null ? 66.0 : 82.0, maxIdentityWidth);
    final identity = SizedBox(
      width: identityWidth,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(height:46, child:Stack(alignment:Alignment.center, clipBehavior:Clip.none, children:[Container(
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
              boxShadow: const [
                BoxShadow(
                  color: Colors.black26,
                  offset: Offset(0, 3),
                  blurRadius: 5,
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
          ), if (widget.online != null && !isLocal) Positioned(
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
    final die = Semantics(
      key: active ? _dieAnchor : null,
      button: true,
      enabled: state.canRoll,
      label:
          'Roll for ${player.name}. ${state.lastRoll == 0 ? 'Not rolled' : 'Die ${state.lastRoll}'}',
      child: Tooltip(
        message: state.canRoll ? 'Roll dice' : 'Current die',
        child: SizedBox(
          width: 48,
          height: 48,
          child: FilledButton(
            key: const ValueKey('roll-die'),
            style: FilledButton.styleFrom(
              padding: EdgeInsets.zero,
              backgroundColor: ivory,
              foregroundColor: navy,
              disabledBackgroundColor: ivory,
              disabledForegroundColor: navy,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
                side: const BorderSide(color: gold, width: 2),
              ),
            ),
            onPressed: _canRoll && player.seatType == SeatType.human
                ? () => _roll(actionVersion)
                : null,
            child: state.lastRoll == 0
                ? const Icon(Icons.casino_outlined, size: 28)
                : CustomPaint(
                    size: const Size(32, 32),
                    painter: _DiePips(state.lastRoll),
                  ),
          ),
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
              fontSize: 12,
              height: 1.4,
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
          if(active)Positioned(left:localWidth - 48,top:0,child:die),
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
      // Same Phone — a privacy cue before that player rolls. Rules behaviour
      // is unchanged; only this state's presentation changed.
      final next = state.active;
      final nextColor = playerColors[next.color]!;
      return Column(
        key: const ValueKey('handoff-card'),
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                key: const ValueKey('handoff-avatar'),
                width: 48,
                height: 48,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: nextColor,
                  border: Border.all(color: gold, width: 2),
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
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: navy,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${next.color.name[0].toUpperCase()}${next.color.name.substring(1)} \u2022 ${next.finishedCount}/4 home \u2022 ${next.hasCaptured ? 'Home unlocked' : '1 kill to unlock Home'}',
                      style: const TextStyle(
                        color: navy,
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.info_outline, color: navy, size: 18),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  state.message,
                  style: const TextStyle(
                    color: navy,
                    fontSize: 14,
                    height: 1.35,
                  ),
                ),
              ),
            ],
          ),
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
          const SizedBox(height: 12),
          FilledButton(
            key: const ValueKey('ready-turn'),
            style: FilledButton.styleFrom(
              minimumSize: const Size.fromHeight(52),
              backgroundColor: navy,
              foregroundColor: ivory,
              side: const BorderSide(color: gold, width: 2),
            ),
            onPressed: state.active.seatType == SeatType.ai
                ? null
                : () {
                    if (state.version == actionVersion &&
                        state.phase == TurnPhase.turnComplete) {
                      _apply(LudoRules.ready(state, actor: state.active.color));
                    }
                  },
            child: const Text(
              'Ready to roll',
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
            ),
          ),
        ],
      );
    }
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (widget.online?.reconnecting == true)
          const Text(
            'Reconnecting… Waiting for the authoritative match state.',
            style: TextStyle(color: navy, fontWeight: FontWeight.w700),
          ),
        if (widget.online?.error != null) Text(widget.online!.error!),
        if (_social?.notice != null) Text(_social!.notice!, style: const TextStyle(color: navy, fontSize: 13)),
        Semantics(
          liveRegion: true,
          child: Text(
            state.canRoll
                ? '${state.active.name} • ${state.phase == TurnPhase.bonuses ? 'Bonus rolls' : 'Roll first'}'
                : '${state.movementOwner.name} • Choose a number',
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
        Text(
          state.canRoll
              ? state.active.seatType == SeatType.ai
                    ? 'Computer is rolling.'
                    : 'Tap your die. Finish all rolls before moving.'
              : state.message,
          style: const TextStyle(color: navy, fontSize: 13, height: 1.35),
        ),
        if (state.pending.isNotEmpty) ...[
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: state.pending.map((roll) {
              final legal = LudoRules.legalTokens(state, roll.id).isNotEmpty;
              return SizedBox(
                width: 52,
                height: 48,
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
        if (state.phase == TurnPhase.movement) ...[
          const SizedBox(height: 10),
          const Text(
            'Choose your token',
            style: TextStyle(
              color: navy,
              fontWeight: FontWeight.w700,
              fontSize: 14,
            ),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: List.generate(
              4,
              (token) => SizedBox(
                width: 64,
                height: 48,
                child: FilledButton(
                  key: ValueKey('token-${state.movementOwner.tokenId(token)}'),
                  style: FilledButton.styleFrom(padding: EdgeInsets.zero),
                  onPressed:
                      _canMove &&
                          legalTokens.contains(token) &&
                          state.movementOwner.seatType == SeatType.human
                      ? () => _move(token, actionVersion)
                      : null,
                  child: Text(
                    state.movementOwner.tokenId(token),
                    semanticsLabel:
                        '${state.movementOwner.tokenId(token)}, ${_position(state.movementOwner.progress[token])}',
                  ),
                ),
              ),
            ),
          ),
        ],
      ],
    );
  }

  String _position(int p) => p == -1
      ? 'in yard'
      : p == 56
      ? 'finished'
      : p > 50
      ? 'in home lane'
      : 'on track';
  Widget _results() => SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Icon(Icons.emoji_events_rounded, color: gold, size: 70),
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
        const SizedBox(height: 28),
        if (state.isDraw)
          const Text(
            'DRAW — No remaining player can ever move.',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: ivory,
              fontSize: 20,
              fontWeight: FontWeight.w700,
            ),
          ),
        if (state.mode == MatchMode.sathi && !state.isDraw)
          for (final team in [state.winningTeam, 1 - state.winningTeam])
            Container(
              margin: const EdgeInsets.only(bottom: 14),
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: ivory,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: gold),
              ),
              child: Text(
                '${state.players.where((p) => p.color.index % 2 == team).map((p) => p.name).join(' + ')} — ${team == state.winningTeam ? 'WINNER' : 'LOSER'}',
                style: const TextStyle(
                  color: navy,
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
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
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: playerColors[player.color]!, width: 2),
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
