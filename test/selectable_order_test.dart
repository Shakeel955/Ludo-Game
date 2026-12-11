import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show tap, stateOf;

/// Owner-reported bug: with a six plus another number pending, tapping a
/// goti auto-spent the six first — there was no choice of which number
/// moves which goti first. OD-09: the player chooses the application
/// order. A token tap with several numbers waiting must do nothing
/// until the player picks a pending-number chip; the picked number —
/// not the six — is the one spent.
void main() {
  testWidgets('Token tap never auto-spends the six; picked number is spent',
      (tester) async {
    final dice = [6, 3].iterator;
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);

    // No number picked yet: tapping the goti must not move it (and must
    // not auto-spend the six).
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    expect(stateOf(tester).players[0].progress, [0, -1, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);

    // Pick the 3 first ON the goti: R1 moves exactly 3, the six stays.
    final three = stateOf(tester).pending.firstWhere((r) => r.value == 3);
    await tap(tester, find.byKey(ValueKey('token-choice-${three.id}')));
    expect(stateOf(tester).players[0].progress, [3, -1, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [6]);

    // One number left: already selected, a yard goti comes out with it.
    await tap(tester, find.byKey(const ValueKey('board-token-R2')));
    expect(stateOf(tester).players[0].progress, [3, 0, -1, -1]);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Picked six moves the chosen goti, not the first tappable one',
      (tester) async {
    final dice = [6, 3].iterator;
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [10, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () {
            dice.moveNext();
            return dice.current;
          },
        ),
      ),
    );
    await tester.pump();
    // Batch [6, 3]: two pending numbers, player chooses the order.
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).pending.map((r) => r.value), [6, 3]);

    // Pick the six (first chip) and bring a yard goti out with it,
    // leaving the track goti untouched for the 3.
    await tap(tester, find.byKey(const ValueKey('number-0')));
    await tap(tester, find.byKey(const ValueKey('board-token-R2')));
    expect(stateOf(tester).players[0].progress, [10, 0, -1, -1]);
    expect(stateOf(tester).pending.map((r) => r.value), [3]);

    // The remaining 3 moves R1 by exactly 3.
    await tap(tester, find.byKey(const ValueKey('board-token-R1')));
    expect(stateOf(tester).players[0].progress, [13, 0, -1, -1]);
    expect(tester.takeException(), isNull);
  });
}
