import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../../core/rules/board_geometry.dart';
import '../../core/rules/match_state.dart';

const navy = Color(0xFF10233F);
const ivory = Color(0xFFFAF7F1);
const gold = Color(0xFFD8AD61);
const playerColors = {
  PlayerColor.red: Color(0xFFEE304C),
  PlayerColor.green: Color(0xFF00B875),
  PlayerColor.yellow: Color(0xFFFFC62C),
  PlayerColor.blue: Color(0xFF0787ED),
};

/// Avatar initials fallback (FR-045): the first letters of the first two
/// words of [name], uppercased — the same rule the profile screen uses,
/// shared here so every avatar fallback in the game agrees. A blank name
/// falls back to 'P' (for 'Player'), as on the profile screen.
String avatarInitials(String name) {
  final trimmed = name.trim();
  final parts = (trimmed.isEmpty ? 'Player' : trimmed).split(RegExp(r'\s+'));
  return parts
      .take(2)
      .map((part) => String.fromCharCode(part.runes.first))
      .join()
      .toUpperCase();
}

/// Rendering only. Tokens are drawn by [BoardArtPainter] and tapped through
/// transparent overlays in [BoardView] that sit exactly on the drawn tokens,
/// so a tap on the board moves the token itself (FR-032/034/070).
///
/// A token move also plays a slow, readable step-by-step hop along its
/// path ([TokenMoveAnimation]): the token hops cell by cell instead of
/// jumping, grows ~25% with a gold glow while travelling, leaves a faint
/// trail of dots on the cells it crosses, a captured token flies back
/// to its yard with a flash on the capture cell, and a token arriving
/// home gets a gold pulse.
/// The animation is purely visual — the match state is already committed,
/// so it never blocks input, rolls or the next move — and it is skipped
/// entirely when reduced motion is on (FR-043). The AI turn waits for the
/// hop to finish (see `GameScreen._scheduleAi`), so no step cuts it short.
class BoardView extends StatefulWidget {
  const BoardView({
    super.key,
    required this.state,
    this.legalTokens = const {},
    this.onTokenTap,
    this.reducedMotion = false,
    this.moveAnimation,
    this.onMoveAnimationCompleted,
    this.choice,
    this.onChoice,
    this.quarterTurns = 0,
  });

  /// Clockwise quarter turns to show the board at (0 = Red top-left).
  /// Online each phone turns the board so its own colour is bottom-right.
  final int quarterTurns;

  /// Number picker shown on a tapped token that several pending numbers
  /// could move: one chip per number, drawn just above the token. Null
  /// hides it.
  final TokenChoice? choice;

  /// Called with the pending roll id the player picked from [choice].
  final void Function(int rollId)? onChoice;
  final MatchState state;
  final Set<int> legalTokens;

  /// FR-043: when true the legal-token pop animation is skipped. Legal
  /// tokens still grow ~18% and glow statically, so they stay findable
  /// without motion.
  final bool reducedMotion;

  /// Step-by-step hop for the token that just moved. While it plays, the
  /// token is hidden at its (already committed) destination and drawn
  /// travelling along [TokenMoveAnimation.path] instead.
  final TokenMoveAnimation? moveAnimation;
  final VoidCallback? onMoveAnimationCompleted;

  /// Called with the tapped token's owner and index. Only legal tokens
  /// report a tap; tapping any other token is a deliberate no-op.
  final void Function(PlayerColor color, int token)? onTokenTap;
  @override
  State<BoardView> createState() => _BoardViewState();
}

class _BoardViewState extends State<BoardView> with TickerProviderStateMixin {
  late final _BoardGame game = _BoardGame(widget.state, widget.legalTokens);

  /// One-shot pop played when a fresh set of legal tokens appears, so the
  /// grown tokens draw the eye without a ticker that never settles.
  late final _pop = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 380),
  );

  /// Drives a token-move hop ([TokenMoveAnimation.duration]).
  late final _move = AnimationController(vsync: this);

  /// Reduced-motion capture flash: the controller runs only the capture
  /// phase (flash ring), mapped into [moverPhase]..1 progress.
  bool _flashOnly = false;

  @override
  void initState() {
    super.initState();
    game.reducedMotion = widget.reducedMotion;
    _move.addListener(() {
      final anim = game.moveAnimation;
      game.moveProgress = _flashOnly && anim != null
          ? anim.moverPhase + _move.value * (1 - anim.moverPhase)
          : _move.value;
    });
    _move.addStatusListener((status) {
      if (status == AnimationStatus.completed) {
        widget.onMoveAnimationCompleted?.call();
      }
    });
    if (widget.legalTokens.isNotEmpty && !widget.reducedMotion) {
      _pop.forward();
    }
    _startMove(widget.moveAnimation);
  }

  void _startMove(TokenMoveAnimation? animation) {
    _flashOnly = false;
    if (animation == null) {
      game.moveAnimation = null;
      game.moveProgress = 0;
      return;
    }
    if (widget.reducedMotion) {
      // No hop/flight with reduced motion. A capture still gets its
      // flash ring (victim already in its yard); anything else is
      // instant, exactly as before.
      if (animation.capturedVictims.isEmpty) {
        game.moveAnimation = null;
        game.moveProgress = 0;
        return;
      }
      _flashOnly = true;
      game.moveAnimation = animation;
      game.moveProgress = animation.moverPhase;
      _move.duration = const Duration(milliseconds: 450);
      _move.forward(from: 0);
      return;
    }
    game.moveAnimation = animation;
    game.moveProgress = 0;
    _move.duration = animation.duration;
    _move.forward(from: 0);
  }

  @override
  void didUpdateWidget(BoardView oldWidget) {
    super.didUpdateWidget(oldWidget);
    game.state = widget.state;
    game.legalTokens = widget.legalTokens;
    game.reducedMotion = widget.reducedMotion;
    if (!identical(widget.moveAnimation, oldWidget.moveAnimation)) {
      _startMove(widget.moveAnimation);
    }
    if (widget.reducedMotion) {
      _pop.value = 0;
    } else if (widget.legalTokens.isNotEmpty &&
        oldWidget.legalTokens.isEmpty) {
      _pop.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _pop.dispose();
    _move.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Semantics(
    image: true,
    label:
        '15 by 15 Ludo board. Red upper left, Yellow lower right. '
        'Tap a glowing token on the board to move it.',
    child: AspectRatio(
      aspectRatio: 1,
      child: Container(
        decoration: BoxDecoration(
          border: Border.all(color: const Color(0xFFF0CB76), width: 3),
          borderRadius: BorderRadius.circular(12),
          boxShadow: const [
            BoxShadow(
              color: Color(0x66040C1C),
              blurRadius: 18,
              offset: Offset(0, 7),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(9),
          child: LayoutBuilder(
            builder: (context, constraints) {
              final size = Size(constraints.maxWidth, constraints.maxHeight);
              final placements = widget.onTokenTap == null
                  ? const <BoardTokenPlacement>[]
                  : BoardArtPainter.tokenPlacements(
                      widget.state,
                      widget.legalTokens,
                      size,
                    );
              final chosen = widget.choice == null
                  ? null
                  : placements
                        .where(
                          (p) =>
                              p.color == widget.choice!.color &&
                              p.token == widget.choice!.token,
                        )
                        .firstOrNull;
              return Stack(
                fit: StackFit.expand,
                clipBehavior: Clip.none,
                children: [
                  // The board and its tap targets turn together, so taps
                  // still land on the drawn goti.
                  RotatedBox(
                    quarterTurns: widget.quarterTurns,
                    child: Stack(
                      fit: StackFit.expand,
                      children: [
                        // Drawn only when something changes (a new state, a
                        // hop, a pop) — the old game loop repainted 60 times
                        // a second even while nothing moved.
                        RepaintBoundary(
                          child: ColoredBox(
                            color: ivory,
                            child: AnimatedBuilder(
                              animation: _move,
                              builder: (_, _) => CustomPaint(
                                painter: BoardArtPainter(
                                  state: game.state,
                                  legalTokens: game.legalTokens,
                                  moveAnimation: game.moveAnimation,
                                  moveProgress: game.moveProgress,
                                  reducedMotion: game.reducedMotion,
                                  quarterTurns: widget.quarterTurns,
                                ),
                                child: const SizedBox.expand(),
                              ),
                            ),
                          ),
                        ),
                        for (final placement in placements)
                          _tokenHit(placement),
                      ],
                    ),
                  ),
                  // The number picker stays upright, placed over where the
                  // goti appears on the turned board.
                  if (chosen != null)
                    _choiceChips(
                      BoardTokenPlacement(
                        color: chosen.color,
                        token: chosen.token,
                        center: _turn(chosen.center, size),
                        radius: chosen.radius,
                        legal: chosen.legal,
                      ),
                      size,
                    ),
                ],
              );
            },
          ),
        ),
      ),
    ),
  );

  /// Where [point] (unturned board pixels) appears after the board is
  /// turned [BoardView.quarterTurns] times clockwise.
  Offset _turn(Offset point, Size size) {
    var p = point;
    for (var i = 0; i < widget.quarterTurns % 4; i++) {
      p = Offset(size.height - p.dy, p.dx);
    }
    return p;
  }

  Widget _tokenHit(BoardTokenPlacement placement) {
    // FR-070: the tap target never changes with legality — only the drawn
    // token grows. One uniform target per token, sized from its base radius.
    final baseRadius = placement.radius /
        (placement.legal ? BoardArtPainter.legalScale : 1);
    final hit = (baseRadius * 2 * 1.9).clamp(28.0, 44.0);
    // SRS §9.1: every game piece is an individually labelled interactive
    // node — colour + token number + place + legal/illegal state.
    final progress = widget.state.players
        .firstWhere((p) => p.color == placement.color)
        .progress[placement.token];
    final place = switch (progress) {
      -1 => 'in yard',
      56 => 'finished',
      >= 51 => 'in home lane',
      _ => 'on track',
    };
    final colorName =
        '${placement.color.name[0].toUpperCase()}${placement.color.name.substring(1)}';
    return Positioned(
      left: placement.center.dx - hit / 2,
      top: placement.center.dy - hit / 2,
      width: hit,
      height: hit,
      child: Semantics(
        button: true,
        enabled: placement.legal,
        label:
            '$colorName token ${placement.token + 1}, $place, '
            '${placement.legal ? 'legal to move' : 'not movable'}',
        onTap: placement.legal
            ? () => widget.onTokenTap!(placement.color, placement.token)
            : null,
        child: GestureDetector(
        key: ValueKey('board-token-${placement.id}'),
        behavior: HitTestBehavior.opaque,
        onTap: placement.legal
            ? () => widget.onTokenTap!(placement.color, placement.token)
            : null,
        child: Center(
          child: placement.legal
              ? _legalRing(placement)
              : const SizedBox.shrink(),
        ),
        ),
      ),
    );
  }

  /// The number chips above a token (one per pending number that can
  /// move it). Kept inside the board: near the top edge they sit below
  /// the token instead, and they are clamped to the board's sides.
  Widget _choiceChips(BoardTokenPlacement placement, Size size) {
    final rolls = widget.choice!.rolls;
    const chip = 36.0, gap = 6.0;
    final width = rolls.length * chip + (rolls.length - 1) * gap + 12;
    const height = chip + 12;
    final above = placement.center.dy - placement.radius - height - 4;
    final top = above >= 0
        ? above
        : placement.center.dy + placement.radius + 4;
    final left = (placement.center.dx - width / 2)
        .clamp(0.0, math.max(0.0, size.width - width))
        .toDouble();
    return Positioned(
      key: const ValueKey('token-choice'),
      left: left,
      top: top.clamp(0.0, math.max(0.0, size.height - height)).toDouble(),
      child: TweenAnimationBuilder<double>(
        tween: Tween(begin: widget.reducedMotion ? 1 : .6, end: 1),
        duration: const Duration(milliseconds: 160),
        curve: Curves.easeOutBack,
        builder: (_, scale, child) =>
            Transform.scale(scale: scale, child: child),
        child: Container(
          padding: const EdgeInsets.all(6),
          decoration: BoxDecoration(
            color: const Color(0xF20B1A33),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: gold, width: 1.5),
            boxShadow: const [
              BoxShadow(
                color: Color(0x99000000),
                blurRadius: 10,
                offset: Offset(0, 4),
              ),
            ],
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              for (var i = 0; i < rolls.length; i++) ...[
                if (i > 0) const SizedBox(width: gap),
                Semantics(
                  button: true,
                  label: 'Move with ${rolls[i].value}',
                  child: GestureDetector(
                    key: ValueKey('token-choice-${rolls[i].id}'),
                    behavior: HitTestBehavior.opaque,
                    onTap: () => widget.onChoice?.call(rolls[i].id),
                    child: Container(
                      width: chip,
                      height: chip,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(9),
                        gradient: const LinearGradient(
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                          colors: [Color(0xFFFFF4D6), Color(0xFFF0CB76)],
                        ),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x55000000),
                            blurRadius: 3,
                            offset: Offset(0, 2),
                          ),
                        ],
                      ),
                      child: Text(
                        '${rolls[i].value}',
                        style: const TextStyle(
                          color: Color(0xFF0B1A33),
                          fontSize: 19,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }

  /// The gold ring + glow around a legal token. With reduced motion it is
  /// drawn statically; otherwise it pops once via [_pop].
  Widget _legalRing(BoardTokenPlacement placement) {
    final ring = Container(
      key: ValueKey('legal-ring-${placement.id}'),
      width: placement.radius * 2 * 1.12,
      height: placement.radius * 2 * 1.12,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        border: Border.all(color: gold, width: 2),
        boxShadow: [
          BoxShadow(
            color: gold.withValues(alpha: .45),
            blurRadius: 8,
            spreadRadius: 1,
          ),
        ],
      ),
    );
    if (widget.reducedMotion) return ring;
    return AnimatedBuilder(
      animation: _pop,
      builder: (_, child) {
        final pop = 1 + .18 * math.sin(_pop.value * math.pi);
        return Transform.scale(scale: pop, child: child);
      },
      child: ring,
    );
  }
}

/// The numbers offered on a tapped token: its owner, index and the
/// pending rolls (id + face value) that can legally move it.
class TokenChoice {
  const TokenChoice({
    required this.color,
    required this.token,
    required this.rolls,
  });
  final PlayerColor color;
  final int token;
  final List<({int id, int value})> rolls;
}

/// One token exactly as [BoardArtPainter] draws it: board position, visual
/// radius (already grown ~18% when legal) and legality. Shared by the
/// painter and the tap overlay so taps land on the drawn token.
class BoardTokenPlacement {
  const BoardTokenPlacement({
    required this.color,
    required this.token,
    required this.center,
    required this.radius,
    required this.legal,
    this.cell,
  });
  final PlayerColor color;
  final int token;
  final Offset center;
  final double radius;
  final bool legal;

  /// Track cell for on-track tokens; null while the token is in its yard.
  final Cell? cell;
  String get id => '${color.name[0].toUpperCase()}${token + 1}';
}

/// What the board paints: the committed state, legal tokens and the hop
/// in progress. (It used to be a Flame game loop; a plain painter driven
/// by the hop animation does the same with no idle repaints.)
class _BoardGame {
  _BoardGame(this.state, this.legalTokens);
  MatchState state;
  Set<int> legalTokens;

  /// FR-043: reduced motion — captures show the flash ring only.
  bool reducedMotion = false;

  /// The token currently hopping, if any, and how far along its path it is
  /// (0..1). Set from the widget; the Flame loop repaints every frame.
  TokenMoveAnimation? moveAnimation;
  double moveProgress = 0;
}

/// A token that was captured by the moving token: it sits on the
/// destination cell until the mover lands, then visibly flies back to
/// its yard slot (owner 2026-11-29: capture motion must be seen, not a
/// teleport/shrink). It is already back in its yard in the committed
/// state; this only drives the return flight.
class CapturedTokenAnimation {
  const CapturedTokenAnimation({
    required this.color,
    required this.token,
    required this.center,
    required this.yardCenter,
  });
  final PlayerColor color;
  final int token;

  /// Board-unit center of the cell it was captured on.
  final Offset center;

  /// Board-unit center of its yard slot — where the return flight ends.
  final Offset yardCenter;
}

/// Step-by-step movement for one token: the board-unit centers it hops
/// through, from its old square to its new one. Pure data — [describe]
/// derives it from the two states around a move, so it is unit-testable
/// without a widget.
class TokenMoveAnimation {
  const TokenMoveAnimation({
    required this.color,
    required this.token,
    required this.path,
    this.capturedVictims = const [],
    this.homeEntry = false,
  });
  final PlayerColor color;
  final int token;

  /// Board-unit centers, first = start square, last = destination.
  final List<Offset> path;

  /// Every token captured by this move (a landing can capture several
  /// exposed enemies at once, OD-13). Empty when nothing was captured.
  final List<CapturedTokenAnimation> capturedVictims;

  /// The first captured token, if any — kept for callers that only care
  /// whether a capture happened.
  CapturedTokenAnimation? get captured =>
      capturedVictims.isEmpty ? null : capturedVictims.first;

  /// True when the token finishes (progress 56) on this move.
  final bool homeEntry;
  int get steps => path.length - 1;

  /// ~190ms per cell, at least ~400ms for a one-step hop and at most
  /// ~1140ms for a full six — slow enough to follow cell by cell, so the
  /// route reads instead of flashing past.
  Duration get moverDuration =>
      Duration(milliseconds: (steps * 190).clamp(400, 1140));

  /// Extra time after the mover lands for captured tokens to fly back
  /// to their yard (owner 2026-11-29: the capture must be visible).
  static const captureDuration = Duration(milliseconds: 550);

  /// Total animation length: the hop, plus the capture return flight
  /// when this move captured anyone.
  Duration get duration =>
      moverDuration +
      (capturedVictims.isEmpty ? Duration.zero : captureDuration);

  /// Fraction of [duration] spent hopping (1 when nothing was
  /// captured). The capture return flight plays in the remainder.
  double get moverPhase {
    final total = duration.inMilliseconds;
    return total == 0 ? 1 : moverDuration.inMilliseconds / total;
  }

  /// Board-unit center of a token at [progress]: the yard slot, a track
  /// or lane cell, or the home triangle at 56. Mirrors the centers
  /// [BoardArtPainter.tokenPlacements] draws.
  static Offset tokenCenter(PlayerColor color, int progress, int token) {
    if (progress == -1) {
      // Yard slot centers, exactly as tokenPlacements draws them.
      final origin = BoardArtPainter.yards[color]!;
      return Offset(
        origin.dx + (token.isEven ? 2 : 4),
        origin.dy + (token < 2 ? 2 : 4),
      );
    }
    if (progress == 56) return finishedCenter(color, token);
    final cell = BoardGeometry.cell(color, progress);
    return Offset(cell.col + .5, cell.row + .5);
  }

  /// Board-unit center of a finished token (progress 56): stacked small
  /// inside its own centre triangle, one slot per token, so finished
  /// goti stay visible instead of vanishing at the centre. Mirrors the
  /// finished placements [BoardArtPainter.tokenPlacements] draws.
  static Offset finishedCenter(PlayerColor color, int token) {
    const centroids = {
      PlayerColor.red: Offset(6.5, 7.5),
      PlayerColor.green: Offset(7.5, 6.5),
      PlayerColor.yellow: Offset(8.5, 7.5),
      PlayerColor.blue: Offset(7.5, 8.5),
    };
    const offsets = [
      Offset(-.18, -.18),
      Offset(.18, -.18),
      Offset(-.18, .18),
      Offset(.18, .18),
    ];
    return centroids[color]! + offsets[token];
  }

  /// Returns the animation for a single-token move, or null when the
  /// transition is not one (rolls, handoffs, forfeits, multi-token
  /// changes, or a state that jumped more than one version, e.g. a
  /// reconnect refresh — animating that could misplace tokens).
  static TokenMoveAnimation? describe({
    required MatchState before,
    required MatchState after,
  }) {
    // Online snapshots can skip versions (two actions between polls);
    // the token diff below still finds the single mover, and anything
    // more ambiguous returns null.
    if (after.version <= before.version) return null;
    ({PlayerColor color, int token, int old, int next})? mover;
    final captured = <({PlayerColor color, int token, int old})>[];
    for (final player in before.players) {
      final nextPlayer = after.players.firstWhere(
        (p) => p.color == player.color,
      );
      for (var t = 0; t < 4; t++) {
        final old = player.progress[t];
        final next = nextPlayer.progress[t];
        if (old == next) continue;
        if (next == -1 && old >= 0) {
          // One landing can capture several exposed enemies (OD-13);
          // collect every victim instead of giving up on the hop.
          captured.add((color: player.color, token: t, old: old));
        } else if (next > old || (old == -1 && next == 0)) {
          if (mover != null) return null;
          mover = (color: player.color, token: t, old: old, next: next);
        } else {
          return null;
        }
      }
    }
    if (mover == null) return null;
    if (captured.any((victim) => victim.color == mover!.color)) return null;
    final path = <Offset>[
      tokenCenter(mover.color, mover.old, mover.token),
      for (var p = (mover.old == -1 ? 0 : mover.old + 1);
          p <= mover.next;
          p++)
        tokenCenter(mover.color, p, mover.token),
    ];
    return TokenMoveAnimation(
      color: mover.color,
      token: mover.token,
      path: path,
      capturedVictims: [
        for (final victim in captured)
          CapturedTokenAnimation(
            color: victim.color,
            token: victim.token,
            center: tokenCenter(victim.color, victim.old, victim.token),
            yardCenter: tokenCenter(victim.color, -1, victim.token),
          ),
      ],
      homeEntry: mover.next == 56,
    );
  }
}

class BoardArtPainter extends CustomPainter {
  BoardArtPainter({
    required this.state,
    this.legalTokens = const {},
    this.hero = false,
    this.moveAnimation,
    this.moveProgress = 0,
    this.reducedMotion = false,
    this.quarterTurns = 0,
  });
  final MatchState state;
  final Set<int> legalTokens;
  final bool hero;

  /// Clockwise quarter turns the board is shown rotated by (online: the
  /// player's own colour sits bottom-right). Token numbers are drawn
  /// counter-rotated so they always read upright.
  final int quarterTurns;

  /// FR-043: with reduced motion a capture shows no flight — the victim
  /// is already in its yard and only the capture flash ring plays.
  final bool reducedMotion;

  /// While a move hop plays, the moving token (and a captured token) are
  /// hidden from their committed spots and drawn travelling instead.
  final TokenMoveAnimation? moveAnimation;
  final double moveProgress;

  /// How much bigger a legal token is drawn (FR-070: modest size emphasis).
  static const legalScale = 1.18;

  /// Scale for the Sathi pair shield glyph on a cell holding [count]
  /// tokens: full size while the cell is uncrowded, smaller on crowded
  /// cells — the shield is always drawn, never omitted.
  static double shieldScale(int count) =>
      count <= 4 ? 1 : count <= 8 ? .7 : .5;

  /// Safe squares (FR-069: start squares + star squares) that currently
  /// hold at least one token. The painter draws an on-top badge on
  /// these cells so the stop stays visible under a goti (owner
  /// 2026-11-29: the star disappeared under the token). Pure data so
  /// tests can verify the badge set without painting.
  static Set<Cell> safeBadgeCells(MatchState state) {
    final cells = <Cell>{};
    for (final player in state.players) {
      for (final progress in player.progress) {
        if (progress < 0 || progress > 50) continue;
        final square = BoardGeometry.outerIndex(player.color, progress);
        if (BoardGeometry.safe.contains(square)) {
          cells.add(BoardGeometry.outer[square]);
        }
      }
    }
    return cells;
  }

  /// Every visible token with its board position, visual radius and
  /// legality, in draw order (yard tokens first, then on-track tokens).
  /// The painter and the board tap overlay both use this, so a tap lands
  /// exactly on the token the player sees. Tokens in [hiddenTokens] are
  /// skipped — they are drawn travelling by the move animation instead.
  static List<BoardTokenPlacement> tokenPlacements(
    MatchState state,
    Set<int> legalTokens,
    Size size, {
    bool hero = false,
    Set<(PlayerColor, int)> hiddenTokens = const {},
  }) {
    final u = size.shortestSide / 15;
    final placements = <BoardTokenPlacement>[];
    final occupied = <Cell, List<(PlayerColor, int, bool)>>{};
    for (final color in PlayerColor.values) {
      final matches = state.players.where((p) => p.color == color);
      if (matches.isEmpty && !hero) continue;
      final player = matches.isEmpty
          ? PlayerState(color: color, name: color.name)
          : matches.first;
      for (var t = 0; t < 4; t++) {
        if (hiddenTokens.contains((color, t))) continue;
        final progress = player.progress[t];
        final legal =
            state.movementOwner.color == color && legalTokens.contains(t);
        if (progress == 56) {
          // Finished goti stay visible: drawn small and stacked inside
          // their own centre triangle instead of disappearing.
          final center = TokenMoveAnimation.finishedCenter(color, t);
          placements.add(
            BoardTokenPlacement(
              color: color,
              token: t,
              center: Offset(center.dx * u, center.dy * u),
              radius: u * .20,
              legal: false,
            ),
          );
          continue;
        }
        if (progress == -1) {
          final origin = yards[color]!;
          placements.add(
            BoardTokenPlacement(
              color: color,
              token: t,
              center: Offset(
                (origin.dx + (t.isEven ? 2 : 4)) * u,
                (origin.dy + (t < 2 ? 2 : 4)) * u,
              ),
              radius: u * .44 * (legal ? legalScale : 1),
              legal: legal,
            ),
          );
        } else {
          occupied
              .putIfAbsent(BoardGeometry.cell(color, progress), () => [])
              .add((color, t, legal));
        }
      }
    }
    for (final entry in occupied.entries) {
      final n = entry.value.length,
          columns = math.sqrt(entry.value.length).ceil();
      for (var i = 0; i < n; i++) {
        final c = entry.key;
        final center = n == 1
            ? Offset((c.col + .5) * u, (c.row + .5) * u)
            : Offset(
                (c.col + (i % columns + .5) / columns) * u,
                (c.row + (i ~/ columns + .5) / columns) * u,
              );
        final legal = entry.value[i].$3;
        placements.add(
          BoardTokenPlacement(
            color: entry.value[i].$1,
            token: entry.value[i].$2,
            center: center,
            radius: u * .44 / columns * (legal ? legalScale : 1),
            legal: legal,
            cell: c,
          ),
        );
      }
    }
    return placements;
  }
  static const yards = {
    PlayerColor.red: Offset(0, 0),
    PlayerColor.green: Offset(9, 0),
    PlayerColor.blue: Offset(0, 9),
    PlayerColor.yellow: Offset(9, 9),
  };
  @override
  void paint(Canvas canvas, Size size) {
    final u = size.shortestSide / 15;
    final p = Paint()..isAntiAlias = true;
    canvas.drawRect(Offset.zero & size, p..color = ivory);
    for (final color in PlayerColor.values) {
      final rect = (yards[color]! * u) & Size(6 * u, 6 * u);
      canvas.drawRect(
        rect,
        p
          ..shader = LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              playerColors[color]!,
              Color.lerp(playerColors[color]!, navy, .18)!,
            ],
          ).createShader(rect),
      );
      p.shader = null;
      final inner = RRect.fromRectAndRadius(
        rect.deflate(u),
        Radius.circular(u * .5),
      );
      canvas.drawRRect(
        inner,
        p..color = Color.lerp(playerColors[color]!, Colors.white, .85)!,
      );
      canvas.drawRRect(
        inner,
        p
          ..style = PaintingStyle.stroke
          ..strokeWidth = u * .09
          ..color = Colors.white,
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          inner.outerRect.deflate(u * .12),
          Radius.circular(u * .38),
        ),
        p
          ..strokeWidth = u * .05
          ..color = playerColors[color]!,
      );
      p.style = PaintingStyle.fill;
    }
    void tile(Cell c, Color color) {
      final rect = Rect.fromLTWH(c.col * u, c.row * u, u, u);
      canvas.drawRect(rect, p..color = color);
      canvas.drawRect(
        rect,
        p
          ..style = PaintingStyle.stroke
          ..strokeWidth = u * .025
          ..color = const Color(0xFF8290A4),
      );
      p.style = PaintingStyle.fill;
    }

    for (var i = 0; i < 52; i++) {
      final starts = BoardGeometry.starts.entries.where((e) => e.value == i);
      tile(
        BoardGeometry.outer[i],
        starts.isEmpty
            ? const Color(0xFFF8FBFF)
            : Color.lerp(playerColors[starts.first.key]!, Colors.white, .8)!,
      );
    }
    for (final color in PlayerColor.values) {
      for (final c in BoardGeometry.lanes[color]!) {
        tile(c, playerColors[color]!);
      }
    }
    final triangles = {
      PlayerColor.red: [const Offset(6, 6), const Offset(6, 9)],
      PlayerColor.green: [const Offset(6, 6), const Offset(9, 6)],
      PlayerColor.yellow: [const Offset(9, 6), const Offset(9, 9)],
      PlayerColor.blue: [const Offset(6, 9), const Offset(9, 9)],
    };
    for (final entry in triangles.entries) {
      final a = entry.value[0] * u, b = entry.value[1] * u;
      final path = Path()
        ..moveTo(7.5 * u, 7.5 * u)
        ..lineTo(a.dx, a.dy)
        ..lineTo(b.dx, b.dy)
        ..close();
      canvas.drawPath(path, p..color = playerColors[entry.key]!);
      canvas.drawPath(
        path,
        p
          ..style = PaintingStyle.stroke
          ..strokeWidth = u * .035
          ..color = Colors.white,
      );
      p.style = PaintingStyle.fill;
    }
    // Keep a safe marker visible within its own fixture cell under occupancy.
    int occupancy(int square) => state.players.fold(
      0,
      (sum, player) =>
          sum +
          player.progress
              .where(
                (v) =>
                    v >= 0 &&
                    v <= 50 &&
                    BoardGeometry.outerIndex(player.color, v) == square,
              )
              .length,
    );
    Offset markerCenter(Cell c, int count) => Offset(
      (c.col +
              (count == 0
                  ? .5
                  : count == 1
                  ? .85
                  : count == 2
                  ? .5
                  : .96)) *
          u,
      (c.row +
              (count == 0
                  ? .5
                  : count == 1
                  ? .85
                  : count == 2
                  ? .82
                  : .04)) *
          u,
    );
    double markerScale(int count) => count == 0
        ? 1
        : count == 1
        ? .38
        : count == 2
        ? .45
        : .08;
    for (final color in PlayerColor.values) {
      final c = BoardGeometry.outer[BoardGeometry.starts[color]!];
      final count = occupancy(BoardGeometry.starts[color]!);
      final center = markerCenter(c, count);
      canvas.save();
      canvas.translate(center.dx, center.dy);
      canvas.rotate(color.index * math.pi / 2);
      canvas.scale(markerScale(count));
      final path = Path()
        ..moveTo(-u * .28, -u * .10)
        ..lineTo(u * .04, -u * .10)
        ..lineTo(u * .04, -u * .25)
        ..lineTo(u * .30, 0)
        ..lineTo(u * .04, u * .25)
        ..lineTo(u * .04, u * .10)
        ..lineTo(-u * .28, u * .10)
        ..close();
      canvas.drawPath(
        path,
        p..color = Color.lerp(playerColors[color]!, navy, .35)!,
      );
      canvas.restore();
    }
    final starColors = [
      PlayerColor.green,
      PlayerColor.yellow,
      PlayerColor.blue,
      PlayerColor.red,
    ];
    for (var i = 0; i < 4; i++) {
      final c = BoardGeometry.outer[BoardGeometry.stars.elementAt(i)];
      final count = occupancy(BoardGeometry.stars.elementAt(i));
      final center = markerCenter(c, count);
      final path = Path();
      for (var k = 0; k < 10; k++) {
        final angle = -math.pi / 2 + k * math.pi / 5,
            radius = u * markerScale(count) * (k.isEven ? 0.30 : 0.13);
        final x = center.dx + math.cos(angle) * radius,
            y = center.dy + math.sin(angle) * radius;
        if (k == 0) {
          path.moveTo(x, y);
        } else {
          path.lineTo(x, y);
        }
      }
      path.close();
      canvas.drawPath(
        path,
        p..color = Color.lerp(playerColors[starColors[i]]!, navy, .2)!,
      );
    }
    // Legal tokens are drawn grown with a gold halo (FR-032/070); the tap
    // overlay in BoardView uses these same placements.
    final hidden = <(PlayerColor, int)>{};
    if (moveAnimation != null) {
      hidden.add((moveAnimation!.color, moveAnimation!.token));
      for (final victim in moveAnimation!.capturedVictims) {
        hidden.add((victim.color, victim.token));
      }
    }
    for (final placement
        in tokenPlacements(
          state,
          legalTokens,
          size,
          hero: hero,
          hiddenTokens: hidden,
        )) {
      ring(
        canvas,
        placement.center,
        placement.radius,
        playerColors[placement.color]!,
        placement.legal,
        label: hero ? null : '${placement.token + 1}',
        labelTurns: quarterTurns,
      );
    }
    _paintMoveAnimation(canvas, u);
    // Safe-stop badges ON TOP of tokens (owner 2026-11-29): when a goti
    // sits on a star/start square the centred marker is covered, so a
    // small badge in the cell's top-right corner keeps the stop
    // visible. Empty safe cells keep their centred marker only.
    for (final c in safeBadgeCells(state)) {
      final square = BoardGeometry.outer.indexOf(c);
      final center = Offset((c.col + .80) * u, (c.row + .20) * u);
      if (BoardGeometry.stars.contains(square)) {
        final star = Path();
        for (var k = 0; k < 10; k++) {
          final angle = -math.pi / 2 + k * math.pi / 5,
              radius = u * (k.isEven ? 0.17 : 0.075);
          final x = center.dx + math.cos(angle) * radius,
              y = center.dy + math.sin(angle) * radius;
          if (k == 0) {
            star.moveTo(x, y);
          } else {
            star.lineTo(x, y);
          }
        }
        star.close();
        canvas.drawPath(star, Paint()..color = gold);
        canvas.drawPath(
          star,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = u * .03
            ..color = navy,
        );
      } else {
        // Start square: mini arrow badge pointing along the track.
        final color = BoardGeometry.starts.entries
            .firstWhere((e) => e.value == square)
            .key;
        canvas.save();
        canvas.translate(center.dx, center.dy);
        canvas.rotate(color.index * math.pi / 2);
        final arrow = Path()
          ..moveTo(-u * .13, -u * .05)
          ..lineTo(u * .02, -u * .05)
          ..lineTo(u * .02, -u * .12)
          ..lineTo(u * .15, 0)
          ..lineTo(u * .02, u * .12)
          ..lineTo(u * .02, u * .05)
          ..lineTo(-u * .13, u * .05)
          ..close();
        canvas.drawPath(
          arrow,
          Paint()..color = Color.lerp(playerColors[color]!, navy, .35)!,
        );
        canvas.drawPath(
          arrow,
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = u * .025
            ..color = Colors.white,
        );
        canvas.restore();
      }
    }
    if (state.mode == MatchMode.sathi) {
      final byCell = <Cell, List<BoardTokenPlacement>>{};
      for (final placement
          in tokenPlacements(
            state,
            legalTokens,
            size,
            hiddenTokens: hidden,
          )) {
        if (placement.cell != null) {
          byCell.putIfAbsent(placement.cell!, () => []).add(placement);
        }
      }
      for (final entry in byCell.entries) {
        final n = entry.value.length;
        final colors = entry.value.map((piece) => piece.color).toSet();
        final protected =
            (colors.contains(PlayerColor.red) &&
                colors.contains(PlayerColor.yellow)) ||
            (colors.contains(PlayerColor.green) &&
                colors.contains(PlayerColor.blue));
        if (protected) {
          final c = entry.key;
          final rect = Rect.fromLTWH(
            c.col * u + .05 * u,
            c.row * u + .05 * u,
            .90 * u,
            .90 * u,
          );
          canvas.drawRRect(
            RRect.fromRectAndRadius(rect, Radius.circular(.12 * u)),
            Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = .055 * u
              ..color = navy,
          );
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              rect.deflate(.045 * u),
              Radius.circular(.08 * u),
            ),
            Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = .035 * u
              ..color = gold,
          );
          // The shield glyph is always drawn; on crowded cells it
          // scales down instead of being omitted, so pair protection
          // stays visible however many tokens share the square.
          final shieldScale = BoardArtPainter.shieldScale(n);
          final x = (c.col + .5) * u, y = (c.row + .015) * u;
          final shield = Path()
            ..moveTo(x - .08 * u * shieldScale, y)
            ..lineTo(x + .08 * u * shieldScale, y)
            ..lineTo(x + .08 * u * shieldScale, y + .1 * u * shieldScale)
            ..lineTo(x, y + .18 * u * shieldScale)
            ..lineTo(x - .08 * u * shieldScale, y + .1 * u * shieldScale)
            ..close();
          canvas.drawPath(shield, Paint()..color = navy);
          canvas.drawPath(
            shield,
            Paint()
              ..style = PaintingStyle.stroke
              ..strokeWidth = .025 * u * shieldScale
              ..color = gold,
          );
        }
      }
    }
  }

  /// Draws the token that just moved hopping cell by cell along its path,
  /// with a big bounce per cell, grown ~25% with a gold glow while it
  /// travels, and a faint trail of dots on the cells it crosses so the
  /// route stays visible. After the mover lands, every captured token
  /// visibly flies back to its yard slot along an arc while a gold flash
  /// ring expands on the capture cell (owner 2026-11-29: capture motion
  /// must be seen). With reduced motion the victim is already in its
  /// yard and only the flash ring plays. A token arriving home gets a
  /// gold pulse. No-op when no move is animating.
  void _paintMoveAnimation(Canvas canvas, double u) {
    final anim = moveAnimation;
    if (anim == null || anim.steps < 1) return;
    final total = anim.steps;
    // The hop plays in the first [moverPhase] of the timeline; the
    // capture return flight plays in the rest.
    final moverProgress = (moveProgress / anim.moverPhase).clamp(0.0, 1.0);
    final scaled = (moverProgress * total).clamp(0.0, total.toDouble());
    var step = scaled.floor();
    double frac;
    if (step >= total) {
      step = total - 1;
      frac = 1;
    } else {
      frac = scaled - step;
    }
    // Trail: faint gold dots on every cell of the route (start excluded —
    // the token just left it), so the eye can follow where it went.
    for (var i = 1; i < anim.path.length; i++) {
      final cell = anim.path[i];
      canvas.drawCircle(
        Offset(cell.dx * u, cell.dy * u),
        u * .11,
        Paint()..color = gold.withValues(alpha: .38),
      );
    }
    canvas.drawPath(
      Path()
        ..moveTo(anim.path.first.dx * u, anim.path.first.dy * u)
        ..addPolygon(
          anim.path.map((c) => Offset(c.dx * u, c.dy * u)).toList(),
          false,
        ),
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = u * .05
        ..color = gold.withValues(alpha: .22),
    );
    final from = anim.path[step];
    final to = anim.path[step + 1];
    final centerUnits = Offset(
      from.dx + (to.dx - from.dx) * frac,
      from.dy + (to.dy - from.dy) * frac,
    );
    // One hop per cell: rise mid-cell, land on the next square. The hop is
    // half a cell high and the token is grown ~25% with a gold glow while
    // travelling, so it cannot be mistaken for a token sitting still.
    final hop = math.sin(frac * math.pi) * u * .50;
    final travellingCenter = Offset(
      centerUnits.dx * u,
      centerUnits.dy * u - hop,
    );
    const travellingScale = 1.25;
    canvas.drawCircle(
      travellingCenter,
      u * .44 * travellingScale * 1.45,
      Paint()..color = gold.withValues(alpha: .30),
    );
    canvas.drawCircle(
      travellingCenter,
      u * .44 * travellingScale * 1.22,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = u * .07
        ..color = gold,
    );
    ring(
      canvas,
      travellingCenter,
      u * .44 * travellingScale,
      playerColors[anim.color]!,
      false,
      label: '${anim.token + 1}',
      labelTurns: quarterTurns,
    );
    // Captured tokens wait on the destination cell while the mover
    // hops, then fly back to their yard slots along an arc (each is
    // already back in its yard in the committed state) while a gold
    // flash ring expands on the capture cell. Several victims on one
    // cell are nudged apart so each flight stays visible. Reduced
    // motion: no flight — the victim sits in its yard at once and only
    // the flash ring plays.
    final victims = anim.capturedVictims;
    if (victims.isNotEmpty) {
      final captureT = moveProgress < anim.moverPhase
          ? 0.0
          : ((moveProgress - anim.moverPhase) / (1 - anim.moverPhase))
                .clamp(0.0, 1.0);
      if (captureT > 0) {
        // Flash ring on the capture cell (all victims share the cell).
        final flashCenter = Offset(
          victims.first.center.dx * u,
          victims.first.center.dy * u,
        );
        canvas.drawCircle(
          flashCenter,
          u * (.35 + .45 * captureT),
          Paint()
            ..style = PaintingStyle.stroke
            ..strokeWidth = u * .07
            ..color = gold.withValues(alpha: .9 * (1 - captureT)),
        );
      }
      for (var i = 0; i < victims.length; i++) {
        final victim = victims[i];
        final nudge = (i - (victims.length - 1) / 2) * u * .22;
        final from = Offset(victim.center.dx * u + nudge, victim.center.dy * u);
        final to = Offset(victim.yardCenter.dx * u, victim.yardCenter.dy * u);
        Offset pos;
        double radiusScale;
        if (captureT == 0) {
          pos = from;
          radiusScale = 1;
        } else if (reducedMotion) {
          pos = to;
          radiusScale = 1;
        } else {
          final eased = captureT < .5
              ? 2 * captureT * captureT
              : 1 - math.pow(-2 * captureT + 2, 2) / 2;
          final lift = math.sin(captureT * math.pi) * u * 1.1;
          pos = Offset(
            from.dx + (to.dx - from.dx) * eased,
            from.dy + (to.dy - from.dy) * eased - lift,
          );
          radiusScale = 1 - .25 * captureT;
        }
        ring(
          canvas,
          pos,
          u * .44 * radiusScale,
          playerColors[victim.color]!,
          false,
          label: '${victim.token + 1}',
          labelTurns: quarterTurns,
        );
      }
    }
    if (anim.homeEntry && moverProgress > (total - 1) / total) {
      final homeFrac = (moverProgress - (total - 1) / total) * total;
      canvas.drawCircle(
        Offset(7.5 * u, 7.5 * u),
        u * (.55 + .35 * homeFrac),
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = u * .08
          ..color = gold.withValues(alpha: .8 * (1 - homeFrac * .5)),
      );
    }
  }

  /// Flat, top-down concentric counter; no sphere highlight or pawn silhouette.
  static void ring(
    Canvas canvas,
    Offset center,
    double radius,
    Color color,
    bool legal, {
    String? label,
    int labelTurns = 0,
  }) {
    final p = Paint()..isAntiAlias = true;
    if (legal) {
      // Gold halo and glow behind the grown token (FR-032/070). The radius
      // passed in is already ~18% larger for legal tokens.
      canvas.drawCircle(
        center,
        radius * 1.32,
        p
          ..style = PaintingStyle.fill
          ..color = gold.withValues(alpha: .30),
      );
      canvas.drawCircle(
        center,
        radius * 1.19,
        p
          ..style = PaintingStyle.stroke
          ..strokeWidth = radius * .13
          ..color = gold,
      );
      p.style = PaintingStyle.fill;
    }
    // Soft contact shadow, offset down so the goti sits ON the board.
    canvas.drawCircle(
      center + Offset(0, radius * .12),
      radius * 1.02,
      p
        ..color = const Color(0x73000000)
        ..maskFilter = MaskFilter.blur(BlurStyle.normal, radius * .12),
    );
    p.maskFilter = null;
    // Polished gold rim: a dark outer bevel, then a bright sweep.
    canvas.drawCircle(center, radius, p..color = const Color(0xFF8C5E14));
    // A narrow metallic rim, with a coloured enamel inset. The outer
    // radius and token centers retain the 88%-of-cell footprint (owner
    // 2026-11-29: gotis must nearly fill their cell) and stack positions.
    canvas.drawCircle(
      center,
      radius * .93,
      p
        ..shader = const SweepGradient(
          colors: [
            Color(0xFFFFF5CE),
            Color(0xFFE2B04A),
            Color(0xFFB78327),
            Color(0xFFF7D77C),
            Color(0xFFFFF5CE),
          ],
          stops: [0, .3, .55, .8, 1],
          transform: GradientRotation(-math.pi * .75),
        ).createShader(Rect.fromCircle(center: center, radius: radius)),
    );
    // Enamel body: lit from the top-left, deeper toward the edge.
    canvas.drawCircle(
      center,
      radius * .77,
      p
        ..shader = RadialGradient(
          center: const Alignment(-.35, -.4),
          radius: 1.05,
          colors: [
            Color.lerp(color, Colors.white, .32)!,
            color,
            Color.lerp(color, navy, .38)!,
          ],
          stops: const [0, .55, 1],
        ).createShader(Rect.fromCircle(center: center, radius: radius * .77)),
    );
    p.shader = null;
    canvas.drawCircle(
      center,
      radius * .75,
      p
        ..style = PaintingStyle.stroke
        ..strokeWidth = radius * .05
        ..color = Color.lerp(color, navy, .45)!,
    );
    p.style = PaintingStyle.fill;
    // Ivory crown with a jewel centre.
    canvas.drawCircle(
      center,
      radius * (label == null ? .45 : .56),
      p
        ..shader = RadialGradient(
          center: const Alignment(-.3, -.35),
          colors: const [Color(0xFFFFFDF2), Color(0xFFF3DFA6)],
        ).createShader(Rect.fromCircle(center: center, radius: radius * .56)),
    );
    p.shader = null;
    if (label == null) {
      canvas.drawCircle(
        center,
        radius * .29,
        p
          ..shader = RadialGradient(
            center: const Alignment(-.35, -.4),
            colors: [
              Color.lerp(color, Colors.white, .45)!,
              Color.lerp(color, navy, .22)!,
            ],
          ).createShader(Rect.fromCircle(center: center, radius: radius * .29)),
      );
      p.shader = null;
      // Specular glint on the jewel and a shine arc on the enamel.
      canvas.drawCircle(
        center + Offset(-radius * .1, -radius * .11),
        radius * .07,
        p..color = const Color(0xCCFFFFFF),
      );
      canvas.drawArc(
        Rect.fromCircle(center: center, radius: radius * .64),
        math.pi * 1.08,
        math.pi * .42,
        false,
        p
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeWidth = radius * .08
          ..color = const Color(0x66FFFFFF),
      );
      p.style = PaintingStyle.fill;
    } else {
      final text = TextPainter(
        text: TextSpan(
          text: label,
          style: TextStyle(
            fontFamily: 'Roboto',
            color: navy,
            fontSize: radius * 1.32,
            height: 1,
            fontWeight: FontWeight.w900,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      canvas.save();
      canvas.translate(center.dx, center.dy);
      if (labelTurns % 4 != 0) canvas.rotate(-labelTurns * math.pi / 2);
      text.paint(canvas, Offset(-text.width / 2, -text.height / 2));
      canvas.restore();
      text.dispose();
    }
  }

  @override
  bool shouldRepaint(BoardArtPainter oldDelegate) => true;
}
