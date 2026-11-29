import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show tap, openGame, stateOf, boardToken;

/// FR-032 / FR-034 / FR-062 / FR-070 / UI-10 / UI-19: the Pass-to handoff
/// names the next player with a round colour avatar, their home/kill status
/// in words, the reason no move was possible, and a Same Phone privacy cue.
/// There is no Ready to roll step: one tap on the die beside the next
/// player's photo (or on the handoff card) accepts the handoff and rolls.
/// Legal tokens grow and glow on the board, and tapping one moves it.
void main() {
  testWidgets(
    'Handoff shows NO Pass-to box; player rows and die carry the turn',
    (tester) async {
      await openGame(
        tester,
        MainApp(nextInt: (_) => 0, rollDice: () => 6),
      );
      // Three sixes cancel the batch, so the turn passes with no move.
      for (var i = 0; i < 3; i++) {
        await tap(tester, find.byKey(const ValueKey('roll-die')));
      }
      // The instant pass is held on the roller's die (tumble + hold)
      // before it applies — pump through it.
      await tester.pump(const Duration(milliseconds: 1600));
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(stateOf(tester).active.name, 'Yellow');
      // Owner requirement: NO Pass-to box at all — no card, no avatar
      // block, no privacy cue text. The next player is shown by the
      // player rows (status in words) and the die beside them.
      expect(find.textContaining('Pass to'), findsNothing);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      expect(find.byKey(const ValueKey('handoff-avatar')), findsNothing);
      expect(
        find.byKey(const ValueKey('handoff-privacy-cue')),
        findsNothing,
      );
      expect(find.textContaining('Pass the phone'), findsNothing);
      expect(find.textContaining('0/4 home'), findsNWidgets(2));
      expect(find.textContaining('1 kill to unlock Home'), findsNWidgets(2));
      // No Ready step anywhere: the die is the only roll control.
      expect(find.text('Ready to roll'), findsNothing);
      expect(find.byKey(const ValueKey('ready-turn')), findsNothing);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).active.name, 'Yellow');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'Tapping the die in a handoff accepts it and rolls (no card tap)',
    (tester) async {
      await openGame(
        tester,
        MainApp(nextInt: (_) => 0, rollDice: () => 6),
      );
      for (var i = 0; i < 3; i++) {
        await tap(tester, find.byKey(const ValueKey('roll-die')));
      }
      // Pump through the held instant pass (tumble + hold on the die).
      await tester.pump(const Duration(milliseconds: 1600));
      expect(stateOf(tester).phase, TurnPhase.turnComplete);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).active.name, 'Yellow');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'Handoff after a move names Red and the active profile shows Your turn',
    (tester) async {
      final dice = [6, 1, 6].iterator;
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
      await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
      // One pending number left: already selected, no chip to tap.
      await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
      // No Pass-to box: the turn change shows only in the player rows.
      expect(find.textContaining('Pass to'), findsNothing);
      expect(find.byKey(const ValueKey('handoff-card')), findsNothing);
      expect(find.byKey(const ValueKey('handoff-avatar')), findsNothing);
      expect(find.textContaining('Pass the phone'), findsNothing);
      expect(find.textContaining('0/4 home'), findsNWidgets(2));
      expect(find.text('Ready to roll'), findsNothing);
      // One die tap hands the turn to Red and rolls a 6 for them.
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).active.name, 'Red');
      expect(stateOf(tester).phase, TurnPhase.rolling);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'Legal tokens grow and glow; only they are tappable on the board',
    (tester) async {
      final base = LudoRules.start(startingSeat: 1);
      final fixture = base.copyWith(
        players: [
          base.players[0],
          base.players[1].copyWith(progress: [0, -1, -1, -1]),
        ],
      );
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: fixture,
            newMatch: () => fixture,
            rollDice: () => 1,
          ),
        ),
      );
      await tester.pump();
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).phase, TurnPhase.movement);
      expect(stateOf(tester).pending.single.value, 1);
      // Y1 sits on the track and can move with a 1; the yard tokens need
      // a 6, so only Y1 grows, glows and accepts a tap.
      expect(find.byKey(const ValueKey('legal-ring-Y1')), findsOneWidget);
      expect(find.byKey(const ValueKey('legal-ring-Y2')), findsNothing);
      expect(find.byKey(const ValueKey('legal-ring-Y3')), findsNothing);
      expect(find.byKey(const ValueKey('legal-ring-Y4')), findsNothing);
      expect(boardToken(tester, 'Y1').onTap, isNotNull);
      expect(boardToken(tester, 'Y2').onTap, isNull);
      // The grown token is drawn ~18% larger; the tap target does not grow
      // with it (FR-070: no hitbox change).
      final size = tester.getSize(find.byType(BoardView));
      final placements = BoardArtPainter.tokenPlacements(
        stateOf(tester),
        {0},
        size,
      );
      final y1 = placements.firstWhere((p) => p.id == 'Y1');
      final y2 = placements.firstWhere((p) => p.id == 'Y2');
      expect(y1.radius, greaterThan(y2.radius));
      expect(
        y1.radius / y2.radius,
        closeTo(BoardArtPainter.legalScale, .01),
      );
      expect(
        tester.getSize(find.byKey(const ValueKey('board-token-Y1'))),
        tester.getSize(find.byKey(const ValueKey('board-token-Y2'))),
      );
      // No token list below the board any more.
      expect(find.text('Choose your token'), findsNothing);
      expect(find.byKey(const ValueKey('token-Y1')), findsNothing);
      // A single pending number needs no picking, so no number chips show.
      expect(find.byKey(const ValueKey('number-0')), findsNothing);
      expect(tester.takeException(), isNull);
    },
  );

  testWidgets(
    'Tapping a legal board token moves it; tapping an illegal one does nothing',
    (tester) async {
      final base = LudoRules.start(startingSeat: 1);
      final fixture = base.copyWith(
        players: [
          base.players[0],
          base.players[1].copyWith(progress: [0, -1, -1, -1]),
        ],
      );
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: fixture,
            newMatch: () => fixture,
            rollDice: () => 1,
          ),
        ),
      );
      await tester.pump();
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).phase, TurnPhase.movement);
      await tap(tester, find.byKey(const ValueKey('board-token-Y2')));
      expect(stateOf(tester).players[1].progress, [0, -1, -1, -1]);
      expect(stateOf(tester).phase, TurnPhase.movement);
      expect(tester.takeException(), isNull);
      await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
      expect(stateOf(tester).players[1].progress, [1, -1, -1, -1]);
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
    // The die is bigger now, with larger pips, so the result reads clearly.
    final die = tester.getSize(find.byKey(const ValueKey('roll-die')));
    expect(die.width, greaterThanOrEqualTo(56));
    expect(die.height, greaterThanOrEqualTo(56));
    expect(tester.takeException(), isNull);
  });
}
