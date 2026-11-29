import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/main.dart';

/// G-NAME decided by owner 2026-11-29: the display name is "RollDice"
/// (replacing the working name ludogame). Display text only — package
/// IDs and the ludogame://join scheme are unchanged.
void main() {
  testWidgets('MaterialApp title and splash/welcome show RollDice', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 640);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0, rollDice: () => 6));
    await tester.pump();
    final app = tester.widget<MaterialApp>(find.byType(MaterialApp));
    expect(app.title, 'RollDice');
    expect(find.text('RollDice'), findsWidgets);
    expect(find.text('ludogame'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Game screen app-bar title is RollDice', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 640);
    addTearDown(tester.view.reset);
    final state = LudoRules.start(startingSeat: 0);
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: state,
          newMatch: () => state,
          rollDice: () => 6,
        ),
      ),
    );
    await tester.pump();
    expect(find.text('RollDice'), findsOneWidget);
    expect(find.text('ludogame'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
