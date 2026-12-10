import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/main.dart';

import 'offline_flow_test.dart' show stateOf, tap;

/// Owner screenshot 2026-12-09: "No legal movement remains" sat under
/// Red's die after Yellow's turn, reading as if Red's 6 was discarded.
/// The notice must name whose numbers were discarded.
void main() {
  testWidgets('No-move notice names the player whose roll was discarded', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(390, 844);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MainApp(
        rollDice: () => 3,
        matchFactory: (red, yellow) =>
            LudoRules.start(startingSeat: 0, redName: red, yellowName: yellow),
      ),
    );
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Same Phone'));
    await tap(tester, find.text('Start Game'));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    for (var i = 0; i < 12; i++) {
      await tester.pump(const Duration(milliseconds: 250));
    }
    final s = stateOf(tester);
    expect(s.active.color, PlayerColor.yellow);
    expect(s.phase, TurnPhase.turnComplete);
    expect(find.text('Red had no legal move — 3 discarded.'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
