import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show tap, stateOf, boardToken;

void main() {
  testWidgets(
    'Four-human Sathi setup shows fixed teams and starts correct mode',
    (tester) async {
      await tester.pumpWidget(MainApp(nextInt: (_) => 0));
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tap(tester, find.text('4'));
      await tap(
        tester,
        find.descendant(
          of: find.byKey(const ValueKey('match-mode')),
          matching: find.text('Sathi Sathi'),
        ),
      );
      expect(find.text('Teams: Red + Yellow • Green + Blue'), findsOneWidget);
      await tap(tester, find.widgetWithText(FilledButton, 'Start Game'));
      expect(stateOf(tester).mode, MatchMode.sathi);
      expect(stateOf(tester).players.length, 4);
      await tester.pumpWidget(const SizedBox());
    },
  );
  testWidgets(
    'Finished Red rolls; Yellow personally chooses assisted tokens; team result is accurate',
    (tester) async {
      final base = LudoRules.start(
        startingSeat: 0,
        mode: MatchMode.sathi,
        players: [
          for (final c in PlayerColor.values)
            PlayerState(
              color: c,
              name: c.name,
              progress: c == PlayerColor.red
                  ? [56, 56, 56, 56]
                  : c == PlayerColor.yellow
                  ? [56, 56, 56, 55]
                  : [-1, -1, -1, -1],
              hasCaptured: c == PlayerColor.red || c == PlayerColor.yellow,
            ),
        ],
      );
      final dice = [6, 1].iterator;
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: base,
            newMatch: () => base,
            rollDice: () {
              expect(dice.moveNext(), isTrue);
              return dice.current;
            },
          ),
        ),
      );
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).players[0].assistanceUnlocked, isTrue);
      expect(
        find.text('red rolls • yellow chooses their tokens.'),
        findsOneWidget,
      );
      // The unlocking six was consumed, so one pending number remains and
      // it is already selected: no number chip to tap.
      // Only the movement owner's legal tokens are tappable on the board;
      // Green is not the movement owner, so its yard token is inert here.
      // (Red's tokens are all finished, so none of them is drawn at all.)
      expect(boardToken(tester, 'G1').onTap, isNull);
      await tap(tester, find.byKey(const ValueKey('board-token-Y4')));
      expect(find.text('red + yellow — WINNER'), findsOneWidget);
      expect(find.text('green + blue — LOSER'), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );
  testWidgets(
    'AI with no legal move automatically hands back to human without freezing',
    (tester) async {
      final base = LudoRules.start(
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
      var rolls = 0;
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: base,
            newMatch: () => base,
            aiDelay: const Duration(milliseconds: 1),
            aiThinkingDelay: const Duration(milliseconds: 1),
            aiReadDelay: const Duration(milliseconds: 1),
            aiNoMoveDelay: const Duration(milliseconds: 1),
            tumbleDuration: const Duration(milliseconds: 1),
            passHoldDelay: const Duration(milliseconds: 1),
            aiNextInt: (_) => 0,
            rollDice: () {
              rolls++;
              return 1;
            },
          ),
        ),
      );
      final die = tester.widget<FilledButton>(
        find.byKey(const ValueKey('roll-die')),
      );
      expect(die.onPressed, isNull);
      await tester.pump(const Duration(milliseconds: 5));
      await tester.pump();
      expect(rolls, 1);
      expect(stateOf(tester).active.color, PlayerColor.red);
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(find.byKey(const ValueKey('handoff-card')), findsOneWidget);
      expect(find.byKey(const ValueKey('ready-turn')), findsNothing);
      expect(find.text('Ready to roll'), findsNothing);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );
}
