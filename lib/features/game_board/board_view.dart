import 'dart:math' as math;

import 'package:flame/game.dart';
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

/// Rendering only. Tokens are drawn by [BoardArtPainter] and tapped through
/// transparent overlays in [BoardView] that sit exactly on the drawn tokens,
/// so a tap on the board moves the token itself (FR-032/034/070).
class BoardView extends StatefulWidget {
  const BoardView({
    super.key,
    required this.state,
    this.legalTokens = const {},
    this.onTokenTap,
    this.reducedMotion = false,
  });
  final MatchState state;
  final Set<int> legalTokens;

  /// FR-043: when true the legal-token pop animation is skipped. Legal
  /// tokens still grow ~18% and glow statically, so they stay findable
  /// without motion.
  final bool reducedMotion;

  /// Called with the tapped token's owner and index. Only legal tokens
  /// report a tap; tapping any other token is a deliberate no-op.
  final void Function(PlayerColor color, int token)? onTokenTap;
  @override
  State<BoardView> createState() => _BoardViewState();
}

class _BoardViewState extends State<BoardView>
    with SingleTickerProviderStateMixin {
  late final _BoardGame game = _BoardGame(widget.state, widget.legalTokens);

  /// One-shot pop played when a fresh set of legal tokens appears, so the
  /// grown tokens draw the eye without a ticker that never settles.
  late final _pop = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 380),
  );

  @override
  void initState() {
    super.initState();
    if (widget.legalTokens.isNotEmpty && !widget.reducedMotion) {
      _pop.forward();
    }
  }

  @override
  void didUpdateWidget(BoardView oldWidget) {
    super.didUpdateWidget(oldWidget);
    game.state = widget.state;
    game.legalTokens = widget.legalTokens;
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
          child: Stack(
            fit: StackFit.expand,
            children: [
              GameWidget(game: game),
              if (widget.onTokenTap != null)
                LayoutBuilder(
                  builder: (context, constraints) {
                    final size = Size(
                      constraints.maxWidth,
                      constraints.maxHeight,
                    );
                    final placements = BoardArtPainter.tokenPlacements(
                      widget.state,
                      widget.legalTokens,
                      size,
                    );
                    return Stack(
                      children: [
                        for (final placement in placements)
                          _tokenHit(placement),
                      ],
                    );
                  },
                ),
            ],
          ),
        ),
      ),
    ),
  );

  Widget _tokenHit(BoardTokenPlacement placement) {
    // FR-070: the tap target never changes with legality — only the drawn
    // token grows. One uniform target per token, sized from its base radius.
    final baseRadius = placement.radius /
        (placement.legal ? BoardArtPainter.legalScale : 1);
    final hit = (baseRadius * 2 * 1.9).clamp(28.0, 44.0);
    return Positioned(
      left: placement.center.dx - hit / 2,
      top: placement.center.dy - hit / 2,
      width: hit,
      height: hit,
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

class _BoardGame extends FlameGame {
  _BoardGame(this.state, this.legalTokens);
  MatchState state;
  Set<int> legalTokens;
  @override
  Color backgroundColor() => ivory;
  @override
  void render(Canvas canvas) {
    super.render(canvas);
    BoardArtPainter(
      state: state,
      legalTokens: legalTokens,
    ).paint(canvas, Size(size.x, size.y));
  }
}

class BoardArtPainter extends CustomPainter {
  BoardArtPainter({
    required this.state,
    this.legalTokens = const {},
    this.hero = false,
  });
  final MatchState state;
  final Set<int> legalTokens;
  final bool hero;

  /// How much bigger a legal token is drawn (FR-070: modest size emphasis).
  static const legalScale = 1.18;

  /// Every visible token with its board position, visual radius and
  /// legality, in draw order (yard tokens first, then on-track tokens).
  /// The painter and the board tap overlay both use this, so a tap lands
  /// exactly on the token the player sees.
  static List<BoardTokenPlacement> tokenPlacements(
    MatchState state,
    Set<int> legalTokens,
    Size size, {
    bool hero = false,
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
        final progress = player.progress[t];
        final legal =
            state.movementOwner.color == color && legalTokens.contains(t);
        if (progress == 56) continue;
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
              radius: u * .35 * (legal ? legalScale : 1),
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
            radius: u * .35 / columns * (legal ? legalScale : 1),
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
    for (final placement in tokenPlacements(state, legalTokens, size, hero: hero)) {
      ring(
        canvas,
        placement.center,
        placement.radius,
        playerColors[placement.color]!,
        placement.legal,
        label: hero ? null : '${placement.token + 1}',
      );
    }
    if (state.mode == MatchMode.sathi) {
      final byCell = <Cell, List<BoardTokenPlacement>>{};
      for (final placement in tokenPlacements(state, legalTokens, size)) {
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
          if (n <= 4) {
            final x = (c.col + .5) * u, y = (c.row + .015) * u;
            final shield = Path()
              ..moveTo(x - .08 * u, y)
              ..lineTo(x + .08 * u, y)
              ..lineTo(x + .08 * u, y + .1 * u)
              ..lineTo(x, y + .18 * u)
              ..lineTo(x - .08 * u, y + .1 * u)
              ..close();
            canvas.drawPath(shield, Paint()..color = navy);
            canvas.drawPath(
              shield,
              Paint()
                ..style = PaintingStyle.stroke
                ..strokeWidth = .025 * u
                ..color = gold,
            );
          }
        }
      }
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
    canvas.drawCircle(
      center + Offset(0, radius * .07),
      radius,
      p..color = const Color(0x66000000),
    );
    canvas.drawCircle(center, radius, p..color = const Color(0xFFB78327));
    // A narrow metallic rim, with a flat colored inset. The outer radius and
    // token centers retain the approved 70%-of-cell footprint and stack positions.
    canvas.drawCircle(
      center,
      radius * .91,
      p
        ..shader = const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFFFFF5CE), Color(0xFFF4CF68), Color(0xFFB78327)],
          stops: [0, .55, 1],
        ).createShader(Rect.fromCircle(center: center, radius: radius)),
    );
    p.shader = null;
    canvas.drawCircle(center, radius * .76, p..color = color);
    canvas.drawCircle(
      center,
      radius * .72,
      p
        ..style = PaintingStyle.stroke
        ..strokeWidth = radius * .06
        ..color = Color.lerp(color, navy, .25)!,
    );
    p.style = PaintingStyle.fill;
    canvas.drawCircle(
      center,
      radius * (label == null ? .45 : .56),
      p..color = const Color(0xFFFFF4CF),
    );
    if (label == null) {
      canvas.drawCircle(
        center,
        radius * .29,
        p..color = Color.lerp(color, navy, .18)!,
      );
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
      text.paint(canvas, center - Offset(text.width / 2, text.height / 2));
      text.dispose();
    }
  }

  @override
  bool shouldRepaint(BoardArtPainter oldDelegate) => true;
}
