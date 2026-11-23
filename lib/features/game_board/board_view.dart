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

/// Rendering only. The labelled 48dp token controls avoid ambiguous cell taps.
class BoardView extends StatefulWidget {
  const BoardView({
    super.key,
    required this.state,
    this.legalTokens = const {},
  });
  final MatchState state;
  final Set<int> legalTokens;
  @override
  State<BoardView> createState() => _BoardViewState();
}

class _BoardViewState extends State<BoardView> {
  late final _BoardGame game = _BoardGame(widget.state, widget.legalTokens);
  @override
  void didUpdateWidget(BoardView oldWidget) {
    super.didUpdateWidget(oldWidget);
    game.state = widget.state;
    game.legalTokens = widget.legalTokens;
  }

  @override
  Widget build(BuildContext context) => Semantics(
    image: true,
    label:
        '15 by 15 Ludo board. Red upper left, Yellow lower right. '
        'Choose legal tokens with the labelled controls below.',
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
          child: GameWidget(game: game),
        ),
      ),
    ),
  );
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
          ring(
            canvas,
            Offset(
              (origin.dx + (t.isEven ? 2 : 4)) * u,
              (origin.dy + (t < 2 ? 2 : 4)) * u,
            ),
            u * .35,
            playerColors[color]!,
            legal,
            label: hero ? null : '${t + 1}',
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
        ring(
          canvas,
          center,
          u * .35 / columns,
          playerColors[entry.value[i].$1]!,
          entry.value[i].$3,
          label: '${entry.value[i].$2 + 1}',
        );
      }
      if (state.mode == MatchMode.sathi) {
        final colors = entry.value.map((piece) => piece.$1).toSet();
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
      canvas.drawCircle(
        center,
        radius * 1.19,
        p
          ..style = PaintingStyle.stroke
          ..strokeWidth = radius * .13
          ..color = navy,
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
