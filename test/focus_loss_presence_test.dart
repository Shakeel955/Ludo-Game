import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/room_gateway.dart';

import 'room_flow_test.dart' show RoomFixture;

// Found on Chrome (2026-12-11): taking a screenshot blurred the browser
// window (AppLifecycleState.inactive), the app sent `disconnect` and
// stopped heartbeats, and the server dropped the seat 90 s later.
// Focus loss must keep presence; only a real background disconnects.
void main() {
  testWidgets('online match: focus loss keeps presence, background disconnects', (
    tester,
  ) async {
    final rooms = RoomFixture();
    final session = RoomSession(rooms, rooms.snapshot());
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: rooms.current,
          newMatch: () => throw StateError('No local rematch'),
          rollDice: () => throw StateError('Client dice forbidden'),
          online: session,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 400));
    rooms.requests.clear();

    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    await tester.pump(const Duration(milliseconds: 100));
    expect(rooms.requests, isNot(contains('disconnect')));

    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.hidden);
    await tester.pump(const Duration(milliseconds: 100));
    expect(rooms.requests, contains('disconnect'));

    rooms.requests.clear();
    tester.binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    await tester.pump(const Duration(milliseconds: 100));
    expect(rooms.requests, contains('heartbeat'));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
