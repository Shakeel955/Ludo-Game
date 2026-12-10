import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

/// Owner screenshot 2026-12-09 (Vs Computer in a short browser window):
/// the "Tap to roll" label under Red's die was drawn underneath the board
/// ("Tap to ro…"). On short screens the label overlays below the die; the
/// top player row is now painted AFTER the board, so the label is never
/// hidden under it, while the board keeps its maximum size (FR-033, UI-10).
void main() {
  MatchState vsComputer() => LudoRules.start(
    startingSeat: 0,
    players: [
      PlayerState(color: PlayerColor.red, name: 'Red'),
      PlayerState(
        color: PlayerColor.yellow,
        name: 'Yellow',
        seatType: SeatType.ai,
      ),
    ],
  );

  for (final size in const [
    Size(740, 640), // owner's short desktop browser window
    Size(360, 640), // short phone
    Size(390, 844), // normal phone
  ]) {
    testWidgets('Die label stays clear of the board at $size', (tester) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = size;
      addTearDown(tester.view.reset);
      final match = vsComputer();
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: match,
            newMatch: () => match,
            computer: true,
            rollDice: () => 3,
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 300));
      final label = find.byKey(const ValueKey('die-label'));
      expect(tester.widget<Text>(label).data, 'Tap to roll');
      final labelRect = tester.getRect(label);
      final boardRect = tester.getRect(find.byType(BoardView));
      expect(labelRect.top, greaterThanOrEqualTo(0));
      expect(labelRect.bottom, lessThanOrEqualTo(size.height));
      if (labelRect.overlaps(boardRect)) {
        // Where the label reaches the board, the row holding it must be
        // painted after (above) the board in their shared Stack.
        final stack = tester
            .widgetList<Stack>(
              find.ancestor(of: label, matching: find.byType(Stack)),
            )
            .firstWhere(
              (s) => find
                  .descendant(
                    of: find.byWidget(s),
                    matching: find.byType(BoardView),
                  )
                  .evaluate()
                  .isNotEmpty,
            );
        int indexOf(Finder target) => stack.children.indexWhere(
          (child) => find
              .descendant(of: find.byWidget(child), matching: target)
              .evaluate()
              .isNotEmpty,
        );
        expect(
          indexOf(label),
          greaterThan(indexOf(find.byType(BoardView))),
          reason: 'The die label must paint above the board, not under it.',
        );
      }
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }
}
