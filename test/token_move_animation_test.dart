import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/main.dart';

import 'offline_flow_test.dart' show openGame, tap;

MatchState twoPlayer({
  List<int> red = const [-1, -1, -1, -1],
  List<int> yellow = const [-1, -1, -1, -1],
  int version = 0,
  bool redCaptured = false,
}) => MatchState(
  players: [
    PlayerState(
      color: PlayerColor.red,
      name: 'Red',
      progress: red,
      hasCaptured: redCaptured,
    ),
    PlayerState(
      color: PlayerColor.yellow,
      name: 'Yellow',
      progress: yellow,
    ),
  ],
  version: version,
);

void main() {
  test('describe returns null for a roll (no token moves)', () {
    final before = twoPlayer();
    final after = LudoRules.roll(before, 6, actor: PlayerColor.red);
    expect(TokenMoveAnimation.describe(before: before, after: after), isNull);
  });

  test('describe animates a single mover even across skipped versions', () {
    // Online polls can skip versions; one moved goti still hops.
    final before = twoPlayer();
    final after = twoPlayer(red: [0, -1, -1, -1], version: 2);
    expect(TokenMoveAnimation.describe(before: before, after: after), isNotNull);
    // An older or equal version never animates.
    expect(TokenMoveAnimation.describe(before: after, after: before), isNull);
  });

  test('yard exit hops from the yard slot to the start cell in one step', () {
    final before = twoPlayer();
    var rolled = LudoRules.roll(before, 6, actor: PlayerColor.red);
    rolled = LudoRules.roll(rolled, 1, actor: PlayerColor.red);
    final after = LudoRules.move(
      rolled,
      actor: PlayerColor.red,
      rollId: rolled.pending.first.id,
      token: 0,
    );
    final anim = TokenMoveAnimation.describe(before: rolled, after: after);
    expect(anim, isNotNull);
    expect(anim!.color, PlayerColor.red);
    expect(anim.token, 0);
    expect(anim.steps, 1);
    expect(anim.path.first, const Offset(2, 2));
    expect(anim.path.last, const Offset(1.5, 6.5));
    expect(anim.duration, const Duration(milliseconds: 400));
    expect(anim.homeEntry, isFalse);
    expect(anim.captured, isNull);
  });

  test('a three-step move hops through each intermediate cell', () {
    final before = twoPlayer(
      red: [0, -1, -1, -1],
      redCaptured: true,
      version: 4,
    );
    final after = twoPlayer(
      red: [3, -1, -1, -1],
      redCaptured: true,
      version: 5,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after);
    expect(anim, isNotNull);
    expect(anim!.steps, 3);
    expect(anim.path, hasLength(4));
    expect(anim.path[1], const Offset(2.5, 6.5));
    expect(anim.path[2], const Offset(3.5, 6.5));
    expect(anim.path[3], const Offset(4.5, 6.5));
    expect(anim.duration, const Duration(milliseconds: 570));
  });

  test('a capture flies the captured token back to its yard', () {
    // Red at progress 5 moves one step onto outer[6]; Yellow sits there
    // at progress 32 ((26 + 32) % 52 == 6).
    final before = twoPlayer(
      red: [5, -1, -1, -1],
      yellow: [32, -1, -1, -1],
      redCaptured: true,
      version: 7,
    );
    final after = twoPlayer(
      red: [6, -1, -1, -1],
      yellow: [-1, -1, -1, -1],
      redCaptured: true,
      version: 8,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after);
    expect(anim, isNotNull);
    expect(anim!.captured, isNotNull);
    expect(anim.captured!.color, PlayerColor.yellow);
    expect(anim.captured!.token, 0);
    expect(anim.captured!.center, const Offset(6.5, 4.5));
    // Owner 2026-11-29: capture motion must be visible — the victim
    // flies back to its yard slot (Yellow token 1: yard origin 9,9
    // plus slot 2,2), and the animation runs longer than the hop.
    expect(anim.captured!.yardCenter, const Offset(11, 11));
    expect(anim.moverDuration, const Duration(milliseconds: 400));
    expect(anim.duration, const Duration(milliseconds: 950));
    expect(anim.moverPhase, closeTo(400 / 950, 0.001));
  });

  test('tokens nearly fill their cell (88% diameter)', () {
    // Owner 2026-11-29 vs reference image: gotis were small in cells.
    final state = twoPlayer(red: [3, -1, -1, -1], redCaptured: true);
    final placements = BoardArtPainter.tokenPlacements(
      state,
      const {},
      const Size(150, 150), // u = 10
    );
    final onTrack = placements.firstWhere(
      (p) => p.color == PlayerColor.red && p.token == 0,
    );
    expect(onTrack.radius, closeTo(4.4, 0.001)); // 0.44u radius = 88% cell
    final inYard = placements.firstWhere(
      (p) => p.color == PlayerColor.red && p.token == 1,
    );
    expect(inYard.radius, closeTo(4.4, 0.001));
  });

  test('safe badge cells: occupied star/start squares stay marked', () {
    // Owner 2026-11-29: the star vanished under a goti on a stop.
    // Red progress 8 -> outer[8] (a star square); progress 0 -> outer[0]
    // (Red start, also safe). Both must carry the on-top badge.
    final onStar = twoPlayer(red: [8, -1, -1, -1], redCaptured: true);
    expect(
      BoardArtPainter.safeBadgeCells(onStar),
      contains(BoardGeometry.outer[8]),
    );
    final onStart = twoPlayer(red: [0, -1, -1, -1], redCaptured: true);
    expect(
      BoardArtPainter.safeBadgeCells(onStart),
      contains(BoardGeometry.outer[0]),
    );
    // A token on an ordinary square needs no badge; empty board none.
    final ordinary = twoPlayer(red: [3, -1, -1, -1], redCaptured: true);
    expect(BoardArtPainter.safeBadgeCells(ordinary), isEmpty);
    expect(BoardArtPainter.safeBadgeCells(twoPlayer()), isEmpty);
  });

  test('a token finishing gets the home-entry cue at the home triangle', () {
    final before = twoPlayer(
      red: [55, -1, -1, -1],
      redCaptured: true,
      version: 9,
    );
    final after = twoPlayer(
      red: [56, -1, -1, -1],
      redCaptured: true,
      version: 10,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after);
    expect(anim, isNotNull);
    expect(anim!.homeEntry, isTrue);
    // The hop ends at the token's stacked slot in its centre triangle
    // (Red token 1: centroid 6.5,7.5 plus its slot offset).
    expect(anim.path.last, const Offset(6.32, 7.32));
  });

  test('a full six hops in at most ~1140ms', () {
    final before = twoPlayer(
      red: [0, -1, -1, -1],
      redCaptured: true,
      version: 0,
    );
    final after = twoPlayer(
      red: [6, -1, -1, -1],
      redCaptured: true,
      version: 1,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after);
    expect(anim!.steps, 6);
    expect(anim.duration, const Duration(milliseconds: 1140));
  });

  testWidgets('BoardView plays the hop and reports completion', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 360);
    addTearDown(tester.view.reset);
    final before = LudoRules.start(startingSeat: 0);
    var rolled = LudoRules.roll(before, 6, actor: PlayerColor.red);
    rolled = LudoRules.roll(rolled, 1, actor: PlayerColor.red);
    final after = LudoRules.move(
      rolled,
      actor: PlayerColor.red,
      rollId: rolled.pending.first.id,
      token: 0,
    );
    final anim = TokenMoveAnimation.describe(before: rolled, after: after)!;
    var completed = false;
    await tester.pumpWidget(
      MaterialApp(
        home: BoardView(
          state: after,
          moveAnimation: anim,
          onMoveAnimationCompleted: () => completed = true,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 50));
    expect(completed, isFalse);
    await tester.pump(const Duration(milliseconds: 500));
    expect(completed, isTrue);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('BoardView with reduced motion ignores the hop', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 360);
    addTearDown(tester.view.reset);
    final before = LudoRules.start(startingSeat: 0);
    var rolled = LudoRules.roll(before, 6, actor: PlayerColor.red);
    rolled = LudoRules.roll(rolled, 1, actor: PlayerColor.red);
    final after = LudoRules.move(
      rolled,
      actor: PlayerColor.red,
      rollId: rolled.pending.first.id,
      token: 0,
    );
    final anim = TokenMoveAnimation.describe(before: rolled, after: after)!;
    var completed = false;
    await tester.pumpWidget(
      MaterialApp(
        home: BoardView(
          state: after,
          reducedMotion: true,
          moveAnimation: anim,
          onMoveAnimationCompleted: () => completed = true,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 600));
    expect(completed, isFalse);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Capture flight runs after the hop, then completes', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 360);
    addTearDown(tester.view.reset);
    final before = twoPlayer(
      red: [5, -1, -1, -1],
      yellow: [32, -1, -1, -1],
      redCaptured: true,
      version: 7,
    );
    final after = twoPlayer(
      red: [6, -1, -1, -1],
      yellow: [-1, -1, -1, -1],
      redCaptured: true,
      version: 8,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after)!;
    var completed = false;
    await tester.pumpWidget(
      MaterialApp(
        home: BoardView(
          state: after,
          moveAnimation: anim,
          onMoveAnimationCompleted: () => completed = true,
        ),
      ),
    );
    // Hop is 400ms; at 500ms the victim is still flying home.
    await tester.pump(const Duration(milliseconds: 500));
    expect(completed, isFalse, reason: 'capture flight still playing');
    await tester.pump(const Duration(milliseconds: 600));
    expect(completed, isTrue);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Reduced motion capture plays flash only, then completes', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 360);
    addTearDown(tester.view.reset);
    final before = twoPlayer(
      red: [5, -1, -1, -1],
      yellow: [32, -1, -1, -1],
      redCaptured: true,
      version: 7,
    );
    final after = twoPlayer(
      red: [6, -1, -1, -1],
      yellow: [-1, -1, -1, -1],
      redCaptured: true,
      version: 8,
    );
    final anim = TokenMoveAnimation.describe(before: before, after: after)!;
    var completed = false;
    await tester.pumpWidget(
      MaterialApp(
        home: BoardView(
          state: after,
          reducedMotion: true,
          moveAnimation: anim,
          onMoveAnimationCompleted: () => completed = true,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 600));
    expect(completed, isTrue, reason: 'flash-only capture finished');
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('A move commits state at once; the hop never blocks play', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final dice = [6, 1];
    await openGame(
      tester,
      MainApp(nextInt: (_) => 0, rollDice: () => dice.removeAt(0)),
    );
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    // Pending [6, 1]: the player taps the goti to bring it out on the 6
    // (before the forced move would play itself).
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    // The token is already out (progress 0) without waiting for the hop.
    final state = tester
        .widget<BoardView>(find.byType(BoardView))
        .state;
    expect(state.players.first.progress.first, 0);
    await tester.pump(const Duration(milliseconds: 600));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
