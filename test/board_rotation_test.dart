// Owner 2026-12-11 (SRS): online, each phone shows its OWN colour in the
// bottom-right corner (Yellow's corner) and the others around it.
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/room_gateway.dart';

import 'offline_flow_test.dart' show stateOf, tap;
import 'room_flow_test.dart' show RoomFixture;

Future<RoomFixture> pumpAs(WidgetTester tester, String user) async {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = const Size(390, 844);
  addTearDown(tester.view.reset);
  final rooms = RoomFixture(userId: user);
  final session = RoomSession(rooms, rooms.snapshot());
  await tester.pumpWidget(
    MaterialApp(
      home: GameScreen(
        initial: rooms.current,
        newMatch: () => throw StateError('no'),
        rollDice: () => throw StateError('no'),
        online: session,
      ),
    ),
  );
  await tester.pump(const Duration(milliseconds: 400));
  return rooms;
}

void main() {
  testWidgets('Red phone: Red sits bottom-right, Yellow top-left', (
    tester,
  ) async {
    await pumpAs(tester, 'red-user');
    final board = tester.getRect(find.byType(BoardView));
    final red = tester.getCenter(find.byKey(const ValueKey('board-token-R1')));
    final yellow = tester.getCenter(
      find.byKey(const ValueKey('board-token-Y1')),
    );
    expect(red.dx, greaterThan(board.center.dx));
    expect(red.dy, greaterThan(board.center.dy));
    expect(yellow.dx, lessThan(board.center.dx));
    expect(yellow.dy, lessThan(board.center.dy));
    // Red's own seat (die + controls) is below the board.
    final controls = tester.getRect(
      find.byKey(const ValueKey('local-controls-red')),
    );
    expect(controls.top, greaterThan(board.bottom));
    expect(tester.takeException(), isNull);
  });

  testWidgets('Yellow phone keeps the normal board', (tester) async {
    await pumpAs(tester, 'yellow-user');
    final board = tester.getRect(find.byType(BoardView));
    final yellow = tester.getCenter(
      find.byKey(const ValueKey('board-token-Y1')),
    );
    expect(yellow.dx, greaterThan(board.center.dx));
    expect(yellow.dy, greaterThan(board.center.dy));
    expect(tester.takeException(), isNull);
  });

  testWidgets('Taps on the turned board move the right goti', (tester) async {
    final rooms = await pumpAs(tester, 'red-user');
    // Fixture dice: 6 then 1. Red is to roll.
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).pending.map((r) => r.value), [6, 1]);
    await tap(tester, find.byKey(const ValueKey('board-token-R3')));
    expect(rooms.requests.where((r) => r.startsWith('move')), isNotEmpty);
    expect(stateOf(tester).players.first.progress[2], 0);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
