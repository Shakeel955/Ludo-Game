// Owner 2026-12-11: a forced move (one goti, one number) plays itself;
// one goti with several numbers shows the numbers on the goti; a choice
// between goti waits for the player.
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show stateOf, tap;

Future<void> pumpGame(
  WidgetTester tester,
  List<int> red,
  List<int> dice, {
  bool captured = false,
}) async {
  final base = LudoRules.start(startingSeat: 0);
  final fixture = base.copyWith(
    players: [
      base.players[0].copyWith(progress: red, hasCaptured: captured),
      base.players[1],
    ],
  );
  await tester.pumpWidget(
    MaterialApp(
      home: GameScreen(
        initial: fixture,
        newMatch: () => fixture,
        rollDice: () => dice.removeAt(0),
      ),
    ),
  );
  await tester.pump();
}

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 30; i++) {
    await tester.pump(const Duration(milliseconds: 100));
  }
}

void main() {
  testWidgets('One goti on the board and one number: it moves by itself', (
    tester,
  ) async {
    await pumpGame(tester, [10, -1, -1, -1], [4]);
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await settle(tester);
    expect(stateOf(tester).players[0].progress, [14, -1, -1, -1]);
    expect(stateOf(tester).active.color, PlayerColor.yellow);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Two goti on the same square count as one choice', (
    tester,
  ) async {
    await pumpGame(tester, [10, 10, -1, -1], [4]);
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await settle(tester);
    final progress = stateOf(tester).players[0].progress;
    expect(progress.where((p) => p == 14), hasLength(1));
    expect(progress.where((p) => p == 10), hasLength(1));
    expect(tester.takeException(), isNull);
  });

  testWidgets('Two goti that can move: waits for the player', (tester) async {
    await pumpGame(tester, [10, 20, -1, -1], [4]);
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await settle(tester);
    expect(stateOf(tester).players[0].progress, [10, 20, -1, -1]);
    expect(stateOf(tester).phase, TurnPhase.movement);
    await tap(tester, find.byKey(const ValueKey('board-token-R2')));
    expect(stateOf(tester).players[0].progress, [10, 24, -1, -1]);
    expect(tester.takeException(), isNull);
  });

  testWidgets('One goti with two numbers: the numbers pop up on it', (
    tester,
  ) async {
    // 56 is home; a goti at 40 with all others finished can take 6 or 3.
    await pumpGame(tester, [40, 56, 56, 56], [6, 3], captured: true);
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await settle(tester);
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);
    final picker = find.byKey(const ValueKey('token-choice'));
    expect(picker, findsOneWidget);
    final six = stateOf(tester).pending.firstWhere((r) => r.value == 6);
    await tap(tester, find.byKey(ValueKey('token-choice-${six.id}')));
    // The 6 is spent; the 3 is then forced and plays itself.
    await settle(tester);
    expect(stateOf(tester).players[0].progress.first, 49);
    expect(tester.takeException(), isNull);
  });
}
