import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/game_feedback.dart';
import 'package:ludo_mobile/services/settings_store.dart';

import 'offline_flow_test.dart' show tap, stateOf;

/// Owner-reported bug (2026-11-27): with no goti out, tapping the die made
/// it "go to the opposite side and roll there"; once a goti was out it was
/// correct. Root cause: the roll was applied in the same state swap that
/// started the tumble, and a dead roll (no legal move / three sixes)
/// passes the turn in that swap — so the one die (beside the active
/// player, FR-033) teleported to the next player and the roller never saw
/// the result settle on their own die. The fix holds the instant pass:
/// tumble (~650ms) + readable hold on the roller's die, then the pass.
/// Timings are injected short here (300ms + 300ms); the tap helper
/// already pumps ~400ms after each tap.
void main() {
  const tumble = Duration(milliseconds: 300);
  const hold = Duration(milliseconds: 300);

  GameScreen screen(
    MatchState fixture,
    int Function() rollDice, {
    GameFeedback? feedback,
  }) => GameScreen(
    initial: fixture,
    newMatch: () => fixture,
    rollDice: rollDice,
    tumbleDuration: tumble,
    passHoldDelay: hold,
    feedback: feedback,
  );

  testWidgets('Die stays beside the roller through extra rolls after sixes',
      (tester) async {
    final dice = [6, 6, 3].iterator;
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: screen(fixture, () {
          dice.moveNext();
          return dice.current;
        }),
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
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets(
      'Dead roll settles on the roller die, then passes (no opposite jump)',
      (tester) async {
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: screen(
          fixture,
          // A 3 with every token in the yard: no legal move.
          () => 3,
        ),
      ),
    );
    await tester.pump();
    final die = find.byKey(const ValueKey('roll-die'));
    final startCenter = tester.getCenter(die);

    await tap(tester, die);
    // ~400ms in (tap helper): tumble settled (300ms), hold still running.
    // The die is still Red's, showing the settled 3 — it has NOT jumped
    // to the opposite side (centre within the settle-pop wobble).
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).active.name, 'Red');
    expect(
      (tester.getCenter(die) - startCenter).distance,
      lessThan(8),
    );
    expect(find.text('Rolled 3 — No move'), findsOneWidget);
    expect(find.byKey(const ValueKey('held-pass-banner')), findsOneWidget);
    expect(find.textContaining('rolled 3 — No move'), findsOneWidget);

    // Hold elapses (600ms total): only now does the turn pass.
    await tester.pump(const Duration(milliseconds: 250));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.text('Rolling…'), findsNothing);
    expect(find.text('Tap to roll'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Three sixes settle on the roller die, then pass',
      (tester) async {
    final fixture = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(home: screen(fixture, () => 6)),
    );
    await tester.pump();
    for (var i = 0; i < 3; i++) {
      await tap(tester, find.byKey(const ValueKey('roll-die')));
    }
    // Third six is held on Red's die first.
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).active.name, 'Red');
    expect(find.text('Three sixes — turn passes'), findsOneWidget);
    expect(find.textContaining('three sixes'), findsWidgets);

    await tester.pump(const Duration(milliseconds: 250));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.text('Rolling…'), findsNothing);
    expect(
      find.text('Three sixes: this batch was cancelled.'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Goti out: roll stays with the roller through movement',
      (tester) async {
    final base = LudoRules.start(startingSeat: 0);
    final fixture = base.copyWith(
      players: [
        base.players[0].copyWith(progress: [0, -1, -1, -1]),
        base.players[1],
      ],
    );
    await tester.pumpWidget(
      MaterialApp(home: screen(fixture, () => 3)),
    );
    await tester.pump();
    final die = find.byKey(const ValueKey('roll-die'));
    final start = tester.getTopLeft(die);
    await tap(tester, die);
    await tester.pump(const Duration(milliseconds: 400));
    // Legal move exists: no hold, no pass — die never moved.
    expect(stateOf(tester).active.name, 'Red');
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(tester.getTopLeft(die), start);
    expect(find.text('Rolled 3'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Reduced motion: dead roll still held readable, then passes',
      (tester) async {
    final fixture = LudoRules.start(startingSeat: 0);
    final feedback = GameFeedback(
      playSound: () {},
      vibrate: () {},
      vibrateHeavy: () {},
    )..updateSettings(const AppSettings(reducedMotion: true));
    await tester.pumpWidget(
      MaterialApp(home: screen(fixture, () => 3, feedback: feedback)),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    // No tumble under reduced motion, but the ~600ms hold keeps the
    // settled face on Red's die (tap helper consumed ~400ms).
    await tester.pump(const Duration(milliseconds: 100));
    expect(stateOf(tester).active.name, 'Red');
    expect(find.text('Rolled 3 — No move'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 250));
    expect(stateOf(tester).active.name, 'Yellow');
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
