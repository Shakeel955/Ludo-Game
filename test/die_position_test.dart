import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show tap, stateOf;

/// Owner-reported bug: tapping the die made it "roll on the opposite
/// side". Root cause: the tumble animation was screen-global, so when a
/// roll ended the turn at once (no legal move, three sixes, last token
/// finishing), the still-running tumble continued on the next player's
/// die. The die must stay beside the current player for the whole turn
/// (FR-033), including extra rolls after a six, and a passed turn must
/// never show a rolling die at the opposite side.
void main() {
  testWidgets('Die stays beside the roller through extra rolls after sixes',
      (tester) async {
    final dice = [6, 6, 3].iterator;
    final fixture = LudoRules.start(startingSeat: 0);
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
    final die = find.byKey(const ValueKey('roll-die'));
    final start = tester.getTopLeft(die);

    await tap(tester, die);
    await tester.pump(const Duration(milliseconds: 700));
    expect(stateOf(tester).active.name, 'Red');
    expect(stateOf(tester).phase, TurnPhase.rolling);
    expect(tester.getTopLeft(die), start);

    await tap(tester, die);
    await tester.pump(const Duration(milliseconds: 700));
    expect(stateOf(tester).active.name, 'Red');
    expect(stateOf(tester).pending.map((r) => r.value), [6, 6]);
    expect(tester.getTopLeft(die), start);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Instant turn pass does not roll the die on the opposite side',
      (tester) async {
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          // A 3 with every token in the yard: no legal move, turn passes
          // at once while the tumble would still be running.
          rollDice: () => 3,
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    // Still inside the 650ms tumble window: the tumble must already be
    // stopped, so Yellow's die is idle, not rolling.
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.text('Rolling…'), findsNothing);
    expect(find.text('Tap to roll'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Three sixes pass the turn with no rolling die opposite',
      (tester) async {
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 6,
        ),
      ),
    );
    await tester.pump();
    for (var i = 0; i < 3; i++) {
      await tap(tester, find.byKey(const ValueKey('roll-die')));
    }
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.text('Rolling…'), findsNothing);
    expect(
      find.text('Three sixes: this batch was cancelled.'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });
}
