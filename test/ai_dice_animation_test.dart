import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show openGame, stateOf, tap;

/// AI pacing + dice animation (owner report 2026-11-24 23:37 PKT: the AI
/// turn was so fast nothing could be followed, the AI die never tumbled,
/// and the goti hop flashed past). The AI turn is now staged — thinking
/// pause, tumble, reading pause, hop — and the die tumbles the same way
/// for human and AI rolls. All pacing is injected short here so the tests
/// stay fast; production uses the ~1s / ~650ms / ~600ms defaults.
void main() {
  MatchState aiFixture() => LudoRules.start(
    startingSeat: 1,
    players: [
      PlayerState(color: PlayerColor.red, name: 'Human'),
      PlayerState(
        color: PlayerColor.yellow,
        name: 'Computer',
        seatType: SeatType.ai,
      ),
    ],
  );

  const short = Duration(milliseconds: 1);
  const thinking = Duration(milliseconds: 200);
  const tumble = Duration(milliseconds: 300);
  const read = Duration(milliseconds: 100);

  testWidgets('AI shows thinking, tumbles the die, then reads the result', (
    tester,
  ) async {
    // Yellow already has a token on the track, so a 3 lands in the
    // movement phase and the settled die reads "Rolled 3" (a 6 would earn
    // a bonus roll and the die would still say it is rolling).
    final fixture = aiFixture().copyWith(
      players: [
        aiFixture().players[0],
        aiFixture().players[1].copyWith(progress: [0, -1, -1, -1]),
      ],
    );
    var rolls = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          aiDelay: short,
          aiThinkingDelay: thinking,
          aiReadDelay: read,
          aiNoMoveDelay: const Duration(milliseconds: 500),
          tumbleDuration: tumble,
          aiNextInt: (_) => 0,
          rollDice: () {
            rolls++;
            return 3;
          },
        ),
      ),
    );
    await tester.pump();
    // Thinking state is visible before the AI rolls.
    expect(find.byKey(const ValueKey('ai-thinking-label')), findsOneWidget);
    expect(find.textContaining('is thinking'), findsWidgets);
    expect(rolls, 0);
    // Thinking pause ends: the AI rolls and the die tumbles visibly.
    await tester.pump(thinking);
    expect(rolls, 1);
    final label = tester.widget<Text>(find.byKey(const ValueKey('die-label')));
    expect(label.data, contains('rolling'));
    // The tumble settles on the rolled face and the number is readable.
    await tester.pump(tumble);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Rolled 3',
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('AI waits for the goti hop before its next step', (
    tester,
  ) async {
    // Rolls 6 then 1: the 6 earns a bonus roll, so the AI rolls twice and
    // then moves twice (out of the yard with the 6, one step with the 1).
    // The second move must wait for the first hop to finish.
    final dice = [6, 1];
    var rolls = 0;
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: aiFixture(),
          newMatch: () => aiFixture(),
          aiDelay: short,
          aiThinkingDelay: thinking,
          aiReadDelay: read,
          aiNoMoveDelay: const Duration(milliseconds: 500),
          tumbleDuration: tumble,
          aiNextInt: (_) => 0,
          rollDice: () {
            rolls++;
            return dice[rolls - 1];
          },
        ),
      ),
    );
    await tester.pump();
    // First roll (6, bonus) + thinking + second roll (1) + tumbles.
    await tester.pump(thinking);
    await tester.pump(tumble);
    await tester.pump(read);
    expect(rolls, 1);
    await tester.pump(thinking);
    await tester.pump(tumble);
    expect(rolls, 2);
    // Reading pause ends: the AI moves its token out of the yard. Allow a
    // little slack past the 100ms read pause: the AI timer reschedules at
    // the exact tumble-end boundary, so the move can land a millisecond
    // past it.
    await tester.pump(const Duration(milliseconds: 150));
    expect(stateOf(tester).players[1].progress[0], 0);
    // Halfway through the hop (400ms for one step) the second move has
    // not been applied yet — the next step was deferred, not dropped.
    await tester.pump(const Duration(milliseconds: 200));
    expect(stateOf(tester).players[1].progress[0], 0);
    expect(rolls, 2);
    // Hop finished: the second move (one step with the 1) is applied.
    // Pump in small steps, not one big jump: the hop-completion callback
    // runs on a frame draw, and a single 1000ms jump fires the AI timer
    // before any frame — on a real phone frames run continuously, so the
    // hop finishes first and the deferred step follows ~80ms later.
    for (var i = 0; i < 10; i++) {
      await tester.pump(const Duration(milliseconds: 100));
    }
    expect(stateOf(tester).players[1].progress[0], 1);
    expect(rolls, 2);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('AI with no legal move shows the no-move banner, then passes', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: aiFixture(),
          newMatch: () => aiFixture(),
          aiDelay: short,
          aiThinkingDelay: short,
          aiReadDelay: short,
          aiNoMoveDelay: const Duration(milliseconds: 500),
          tumbleDuration: short,
          passHoldDelay: short,
          aiNextInt: (_) => 0,
          rollDice: () => 1,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 10));
    expect(stateOf(tester).active.color, PlayerColor.red);
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    expect(find.textContaining('Pass to'), findsNothing);
    expect(find.byKey(const ValueKey('ai-no-move-banner')), findsOneWidget);
    expect(find.textContaining('has no move'), findsOneWidget);
    expect(
      find.byKey(const ValueKey('no-move-inline')),
      findsOneWidget,
    );
    // The banner clears after its pause; the handoff stays.
    await tester.pump(const Duration(milliseconds: 600));
    expect(find.byKey(const ValueKey('ai-no-move-banner')), findsNothing);
    expect(find.textContaining('Pass to'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Human die shows Tap to roll, then Rolling, at 2.0 text scale', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await openGame(tester, MainApp(nextInt: (_) => 0, rollDice: () => 6));
    expect(find.byKey(const ValueKey('die-label')), findsOneWidget);
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Tap to roll',
    );
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, dieSizeDp);
    expect(die.height, dieSizeDp);
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(
      tester.widget<Text>(find.byKey(const ValueKey('die-label'))).data,
      'Rolling…',
    );
    await tester.pump(const Duration(milliseconds: 400));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Same Phone 3 seats with 2 humans + 1 AI starts (AT-42)', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Same Phone'));
    await tap(tester, find.text('3'));
    await tap(tester, find.byKey(const ValueKey('green-type')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('AI').last);
    await tester.pumpAndSettle();
    await tap(tester, find.text('Start Game'));
    final state = stateOf(tester);
    expect(state.players, hasLength(3));
    expect(
      state.players.where((p) => p.seatType == SeatType.ai),
      hasLength(1),
    );
    expect(
      state.players
          .firstWhere((p) => p.color == PlayerColor.green)
          .seatType,
      SeatType.ai,
    );
    expect(find.textContaining('• AI'), findsWidgets);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Same Phone 4 seats with 3 humans + 1 AI starts (AT-43)', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Same Phone'));
    await tap(tester, find.text('4'));
    await tap(tester, find.byKey(const ValueKey('blue-type')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('AI').last);
    await tester.pumpAndSettle();
    await tap(tester, find.text('Start Game'));
    final state = stateOf(tester);
    expect(state.players, hasLength(4));
    expect(
      state.players.where((p) => p.seatType == SeatType.ai),
      hasLength(1),
    );
    expect(
      state.players
          .firstWhere((p) => p.color == PlayerColor.blue)
          .seatType,
      SeatType.ai,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
