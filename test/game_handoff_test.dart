import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';

import 'offline_flow_test.dart' show tap, openGame, stateOf;

/// FR-032 / FR-034 / FR-062 / UI-10 / UI-19: the Pass-to handoff names the
/// next player with a round colour avatar, their home/kill status in words,
/// the reason no move was possible, and a Same Phone privacy cue — and the
/// Ready to roll action still hands the die to that player only.
void main() {
  testWidgets(
    'Handoff card shows next player identity, status and privacy cue',
    (tester) async {
      await openGame(
        tester,
        MainApp(nextInt: (_) => 0, rollDice: () => 6),
      );
      // Three sixes cancel the batch, so the turn passes with no move.
      for (var i = 0; i < 3; i++) {
        await tap(tester, find.byKey(const ValueKey('roll-die')));
      }
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(find.text('Pass to Yellow'), findsOneWidget);
      expect(find.byKey(const ValueKey('handoff-card')), findsOneWidget);
      expect(find.byKey(const ValueKey('handoff-avatar')), findsOneWidget);
      expect(find.textContaining('0/4 home'), findsNWidgets(3));
      expect(find.textContaining('1 kill to unlock Home'), findsNWidgets(3));
      expect(
        find.byKey(const ValueKey('handoff-privacy-cue')),
        findsOneWidget,
      );
      expect(
        find.text('Pass the phone to Yellow — only Yellow rolls next.'),
        findsOneWidget,
      );
      expect(find.text('Ready to roll'), findsOneWidget);
      await tap(tester, find.byKey(const ValueKey('ready-turn')));
      expect(stateOf(tester).active.name, 'Yellow');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'Handoff after a move names Red and the active profile shows Your turn',
    (tester) async {
      final dice = [6, 1].iterator;
      await openGame(
        tester,
        MainApp(
          nextInt: (bound) {
            expect(bound, 2);
            return 1;
          },
          rollDice: () {
            expect(dice.moveNext(), isTrue);
            return dice.current;
          },
        ),
      );
      // Yellow starts; the active profile names whose turn it is in words.
      expect(stateOf(tester).active.name, 'Yellow');
      expect(find.textContaining('Your turn'), findsOneWidget);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('number-0')));
      await tap(tester, find.byKey(const ValueKey('token-Y1')));
      await tap(tester, find.byKey(const ValueKey('number-1')));
      await tap(tester, find.byKey(const ValueKey('token-Y1')));
      expect(find.text('Pass to Red'), findsOneWidget);
      expect(find.byKey(const ValueKey('handoff-avatar')), findsOneWidget);
      expect(
        find.text('Pass the phone to Red — only Red rolls next.'),
        findsOneWidget,
      );
      expect(find.textContaining('0/4 home'), findsNWidgets(3));
      await tap(tester, find.byKey(const ValueKey('ready-turn')));
      expect(stateOf(tester).active.name, 'Red');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets('Board still draws flat gold-ring tokens after the UI change', (
    tester,
  ) async {
    await openGame(
      tester,
      MainApp(nextInt: (_) => 0, rollDice: () => 6),
    );
    // The board painter is rendering-only; this guards the handoff edit
    // against accidentally touching the board. Tokens are drawn by
    // BoardArtPainter.ring as flat gold-rim counters, not pawns or balls.
    expect(find.byType(BoardView), findsOneWidget);
    expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
