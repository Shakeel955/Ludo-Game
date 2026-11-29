// FR-015/016/057: private-room human Ready flow (AT-52 Ready half).
// The lobby shows every human's Ready state, the host Start stays
// disabled until the room is full and everyone is Ready, and Ready
// toggles go through the gateway with the room version. Server-side
// enforcement (NOT_READY / HOST_REQUIRED / STALE_ROOM) is covered by
// the Deno room suites; this is the client contract + lobby UI.
import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/features/rooms/private_room_screen.dart';
import 'package:ludo_mobile/services/room_gateway.dart';

class ReadyFixture implements RoomGateway {
  @override
  String get userId => 'host-user';
  final readyCalls = <bool>[];
  var startCalls = 0;
  var version = 1;
  var hostReady = false;
  var guestReady = false;

  RoomSnapshot snapshot() => RoomSnapshot(
    id: 'ready-room',
    code: 'RDY123',
    hostId: 'host-user',
    count: 2,
    mode: MatchMode.individual,
    roomVersion: version,
    members: [
      RoomMember(
        id: 'host-user',
        color: PlayerColor.red,
        username: 'Shakeel',
        connected: true,
        ready: hostReady,
      ),
      RoomMember(
        id: 'guest-user',
        color: PlayerColor.yellow,
        username: 'Adeel',
        connected: true,
        ready: guestReady,
      ),
    ],
  );

  @override
  Future<RoomSnapshot?> resume() async => null;
  @override
  Future<RoomSnapshot> create(int count, MatchMode mode) async => snapshot();
  @override
  Future<RoomSnapshot> join(String code) async => snapshot();
  @override
  Future<RoomSnapshot> get(String id) async => snapshot();
  @override
  Future<RoomSnapshot> setReady(
    String id,
    bool ready,
    int expectedVersion,
  ) async {
    readyCalls.add(ready);
    expect(expectedVersion, version);
    hostReady = ready;
    version++;
    return snapshot();
  }

  @override
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates}) async {
    startCalls++;
    return snapshot();
  }

  @override
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates) async =>
      snapshot();
  @override
  Future<void> presence(String id, String operation) async {}
  @override
  Future<MatchState> action(
    String id,
    String operation,
    String actionId,
    int version, {
    int? rollId,
    int? token,
  }) async => throw UnimplementedError();
  @override
  Stream<void> watch(String id) => const Stream.empty();
}

void main() {
  test('RoomSnapshot parses Ready flags and room version', () {
    final snapshot = RoomSnapshot.fromJson({
      'room': {
        'id': 'r1',
        'code': 'ABC123',
        'host_id': 'u1',
        'player_count': 2,
        'mode': 'individual',
        'version': 7,
      },
      'members': [
        {
          'user_id': 'u1',
          'color': 'red',
          'username': 'Shakeel',
          'connected': true,
          'is_ready': true,
        },
        {
          'user_id': 'u2',
          'color': 'yellow',
          'username': 'Adeel',
          'connected': true,
          'is_ready': false,
        },
      ],
      'match': null,
      'serverTime': '2026-11-29T00:00:00Z',
    });
    expect(snapshot.roomVersion, 7);
    expect(snapshot.members[0].ready, isTrue);
    expect(snapshot.members[1].ready, isFalse);
  });

  testWidgets(
    'Lobby: Start disabled until everyone Ready; Ready toggle reaches gateway',
    (tester) async {
      final rooms = ReadyFixture();
      await tester.pumpWidget(
        MaterialApp(home: PrivateRoomScreen(rooms: rooms)),
      );
      await tester.pump();
      await tester.tap(find.text('Create Room'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));

      // Ready state is visible per member; host Start is disabled.
      expect(find.text('Not ready'), findsNWidgets(2));
      final start = find.byKey(const ValueKey('start-match'));
      expect(start, findsOneWidget);
      expect(tester.widget<FilledButton>(start).onPressed, isNull);

      // Guest becomes Ready on the server; host taps I'm Ready.
      rooms.guestReady = true;
      await tester.ensureVisible(find.byKey(const ValueKey('toggle-ready')));
      await tester.pump();
      await tester.tap(find.byKey(const ValueKey('toggle-ready')));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));
      expect(rooms.readyCalls, [true]);
      expect(find.text('Ready'), findsNWidgets(2));
      expect(tester.widget<FilledButton>(start).onPressed, isNotNull);

      // Host starts; the gateway start call fires exactly once.
      await tester.ensureVisible(start);
      await tester.pump();
      await tester.tap(start);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));
      expect(rooms.startCalls, 1);
    },
  );
}
