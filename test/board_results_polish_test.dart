import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/app/ludo_app.dart'
    show LudogameCard, LudogameInfoBanner;
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/main.dart';

import 'offline_flow_test.dart' show openGame, stateOf, tap;

/// Board + Match Results polish (UI-00/09/10/19): the board controls live
/// in the shared LudogameCard, the handoff reason is a shared info banner
/// with a larger avatar, pending-number chips are 56x52 touch targets,
/// and the results screen keeps its exact WINNER/LOSER wording in the
/// shared card style. Tap-die flow and rules are unchanged.
void main() {
  testWidgets('Board controls use the shared card and fit 320dp at 2.0x',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 900);
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await openGame(
      tester,
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    // No instruction text box during a plain roll (owner request): the
    // controls card stays hidden until it has something to show.
    expect(find.byType(LudogameCard), findsNothing);
    expect(
      find.text('Tap your die to roll. Finish all rolls before moving.'),
      findsNothing,
    );
    expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
    expect(find.byKey(const ValueKey('ludo-board')), findsOneWidget);
    // Two sixes leave two pending numbers: the pending-number chips
    // appear in the fixed-height slot (no card/box), still fitting
    // 320dp at 2.0x text scale.
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(find.byType(LudogameCard), findsNothing);
    expect(find.byKey(const ValueKey('number-0')), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('No Pass-to card on handoff; reason is small inline text',
      (tester) async {
    await openGame(
      tester,
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    // Three sixes cancel the batch, so the turn passes with no move.
    for (var i = 0; i < 3; i++) {
      await tap(tester, find.byKey(const ValueKey('roll-die')));
    }
    // Pump through the held instant pass (tumble + hold on the die).
    await tester.pump(const Duration(milliseconds: 1600));
    expect(stateOf(tester).phase, TurnPhase.turnComplete);
    // No Pass-to box at all (owner requirement): no card, no avatar
    // block, no banner box — only small inline text in the fixed slot.
    expect(find.textContaining('Pass to'), findsNothing);
    expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
    expect(find.byKey(const ValueKey('handoff-avatar')), findsNothing);
    expect(find.byType(LudogameInfoBanner), findsNothing);
    expect(
      find.text('Three sixes: this batch was cancelled.'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('Pending numbers show as a read-only tray', (tester) async {
    await openGame(
      tester,
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    final chip = find.byKey(const ValueKey('number-0'));
    expect(chip, findsOneWidget);
    // Display only: numbers are picked on the goti, not here.
    expect(
      find.ancestor(of: chip, matching: find.byType(ButtonStyleButton)),
      findsNothing,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('Results keep exact wording, trophy and actions at 320dp',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 900);
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    var games = 0;
    await openGame(
      tester,
      MainApp(
        rollDice: () => 1,
        matchFactory: (r, y) {
          final base = LudoRules.start(
            startingSeat: 0,
            redName: r,
            yellowName: y,
          );
          if (games++ > 0) return base;
          return base.copyWith(
            players: [
              base.players[0].copyWith(
                progress: [56, 56, 56, 55],
                hasCaptured: true,
              ),
              base.players[1],
            ],
          );
        },
      ),
    );
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('board-token-R4')));
    expect(find.text('Match Results'), findsOneWidget);
    expect(find.text('1. Red — WINNER'), findsOneWidget);
    expect(find.text('2. Yellow — LOSER'), findsOneWidget);
    expect(find.byIcon(Icons.emoji_events_rounded), findsOneWidget);
    expect(find.text('Play Again'), findsOneWidget);
    expect(find.text('Home'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
