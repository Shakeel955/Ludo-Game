import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';

import 'offline_flow_test.dart' show tap, stateOf;

Future<void> setup(WidgetTester tester, int count, {int starter = 0}) async {
  await tester.pumpWidget(
    MainApp(
      nextInt: (bound) {
        expect(bound, count);
        return starter;
      },
      rollDice: () => 1,
    ),
  );
  await tap(tester, find.text('Play as Guest'));
  await tap(tester, find.text('Same Phone'));
  await tap(tester, find.text('$count'));
  expect(find.byKey(const ValueKey('green-name')), findsOneWidget);
  expect(
    find.byKey(const ValueKey('blue-name')),
    count == 4 ? findsOneWidget : findsNothing,
  );
  await tester.enterText(find.byKey(const ValueKey('green-name')), 'Adeel');
  await tester.pumpAndSettle();
  await tap(tester, find.widgetWithText(FilledButton, 'Start Game'));
  await tester.pump(const Duration(milliseconds: 200));
}

void main() {
  for (final count in [3, 4]) {
    testWidgets(
      '$count humans select count, retain names and hand off in clockwise order',
      (tester) async {
        await setup(tester, count);
        expect(stateOf(tester).players.length, count);
        expect(stateOf(tester).players[1].name, 'Adeel');
        for (var seat = 0; seat < count; seat++) {
          expect(stateOf(tester).activeSeat, seat);
          expect(find.byKey(const ValueKey('roll-die')), findsOneWidget);
          // A 1 cannot leave the yard: the roll passes the turn, and the
          // next seat's die is the only control needed from here.
          await tap(tester, find.byKey(const ValueKey('roll-die')));
          // Pump through the held instant pass (tumble + hold).
          await tester.pump(const Duration(milliseconds: 1600));
          expect(stateOf(tester).activeSeat, (seat + 1) % count);
        }
        expect(stateOf(tester).activeSeat, 0);
        expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox());
      },
    );
    for (final size in const [Size(360, 640), Size(390, 844), Size(430, 932)]) {
      for (final scale in [1.0, 2.0]) {
        testWidgets(
          '$count-player board fits $size text $scale and every Home can roll',
          (tester) async {
            tester.view.devicePixelRatio = 1;
            tester.view.physicalSize = size;
            tester.platformDispatcher.textScaleFactorTestValue = scale;
            addTearDown(tester.view.reset);
            addTearDown(
              tester.platformDispatcher.clearTextScaleFactorTestValue,
            );
            await setup(tester, count, starter: 1);
            final board = tester.getSize(find.byType(BoardView));
            expect(board.width, board.height);
            expect(board.width, lessThan(size.width));
            for (var n = 0; n < count; n++) {
              // A 1 cannot leave the yard, so each die tap rolls once and
              // passes the turn to the next seat.
              await tap(tester, find.byKey(const ValueKey('roll-die')));
            }
            expect(tester.takeException(), isNull);
            await tester.pumpWidget(const SizedBox());
          },
        );
      }
    }
    testWidgets(
      '$count-player results distinguish middle placements and restart all seats',
      (tester) async {
        final base = LudoRules.start(
          startingSeat: 0,
          players: [
            for (final color in PlayerColor.values.take(count))
              PlayerState(
                color: color,
                name: color.name,
                progress: [56, 56, 56, 55],
                hasCaptured: true,
              ),
          ],
        );
        await tester.pumpWidget(
          MaterialApp(
            home: GameScreen(
              initial: base,
              newMatch: () => LudoRules.start(
                startingSeat: 0,
                players: [
                  for (final p in base.players)
                    PlayerState(color: p.color, name: p.name),
                ],
              ),
              rollDice: () => 1,
            ),
          ),
        );
        for (var seat = 0; seat < count - 1; seat++) {
          // The first seat rolls; every later seat has already been rolled
          // for by the previous seat's handoff die tap.
          if (seat == 0) {
            await tap(tester, find.byKey(const ValueKey('roll-die')));
          }
          final state = stateOf(tester);
          // One pending number is already selected: tap the token itself.
          await tap(
            tester,
            find.byKey(ValueKey('board-token-${state.active.tokenId(3)}')),
          );
          if (seat < count - 2) {
            // One die tap accepts the handoff and rolls for the next seat.
            await tap(tester, find.byKey(const ValueKey('roll-die')));
          }
        }
        expect(find.text('1. red — WINNER'), findsOneWidget);
        expect(find.text('2. green — 2nd PLACE'), findsOneWidget);
        expect(find.textContaining('LOSER'), findsOneWidget);
        if (count == 4) {
          expect(find.text('3. yellow — 3rd PLACE'), findsOneWidget);
        }
        await tap(tester, find.text('Play Again'));
        expect(stateOf(tester).players.length, count);
        expect(
          stateOf(tester).players
              .every((p) => p.progress.every((v) => v == -1)),
          isTrue,
        );
        expect(tester.takeException(), isNull);
        await tester.pumpWidget(const SizedBox());
      },
    );
  }
}
