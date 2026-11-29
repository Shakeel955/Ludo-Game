import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/room_gateway.dart';

import 'offline_flow_test.dart' show tap;

// This is an explicit server test double, not proof of live networking.
class RoomFixture implements RoomGateway {
  RoomFixture({this.userId = 'red-user'});
  @override
  final String userId;
  @override
  Future<RoomSnapshot?> resume() async => null;
  final requests = <String>[];
  var current = LudoRules.start(startingSeat: 0, requiresHandoff: false);
  var dice = <int>[6, 1];
  bool fail = false;
  RoomSnapshot snapshot([MatchState? state]) => RoomSnapshot(
    id: 'fixture-room',
    code: 'ABC123',
    hostId: 'red-user',
    count: 2,
    mode: MatchMode.individual,
    members: const [
      RoomMember(
        id: 'red-user',
        color: PlayerColor.red,
        username: 'Shakeel',
        connected: true,
      ),
      RoomMember(
        id: 'yellow-user',
        color: PlayerColor.yellow,
        username: 'Adeel',
        connected: true,
      ),
    ],
    matchId: 'fixture-match',
    state: state ?? current,
    deadline: DateTime.utc(2026, 11, 21, 12, 0, 30),
    serverTime: DateTime.utc(2026, 11, 21, 12),
  );
  @override
  Future<RoomSnapshot> get(String id) async {
    if (fail) throw StateError('network');
    return snapshot();
  }

  @override
  Future<void> presence(String id, String operation) async {
    requests.add(operation);
  }

  @override
  Future<MatchState> action(
    String id,
    String operation,
    String actionId,
    int version, {
    int? rollId,
    int? token,
  }) async {
    requests.add('$operation:$version');
    if (fail) throw StateError('network');
    final actor = userId == 'red-user' ? PlayerColor.red : PlayerColor.yellow;
    current = operation == 'roll'
        ? LudoRules.roll(
            current,
            dice.removeAt(0),
            actor: actor,
            expectedVersion: version,
          )
        : LudoRules.move(
            current,
            actor: actor,
            rollId: rollId!,
            token: token!,
            expectedVersion: version,
          );
    return current;
  }

  @override
  Stream<void> watch(String id) => const Stream.empty();
  @override
  Future<RoomSnapshot> create(int count, MatchMode mode) async => snapshot();
  @override
  Future<RoomSnapshot> join(String code) async => snapshot();
  @override
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates) async =>
      snapshot();
  @override
  Future<RoomSnapshot> setReady(String id, bool ready, int expectedVersion) async =>
      snapshot();
  @override
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates}) async =>
      snapshot();
}

void main() {
  test('Room session accepts only monotonic committed snapshots and preserves last state while reconnecting', () async {
    final rooms = RoomFixture();
    final session = RoomSession(rooms, rooms.snapshot());
    await session.send('roll', actionId: 'fixture-action');
    expect(session.state!.pending.single.value, 6);
    expect(session.state!.version, 1);
    rooms.current = LudoRules.start(startingSeat: 0, requiresHandoff: false);
    await session.refresh();
    expect(session.state!.version, 1);
    rooms.fail = true;
    await session.refresh();
    expect(session.reconnecting, isTrue);
    expect(session.state!.pending.single.value, 6);
    expect(session.remainingSeconds, inInclusiveRange(29, 30));
    session.dispose();
  });
  for (final width in [360.0, 390.0, 430.0]) {
    testWidgets('Online viewer cannot roll another seat at ${width}px', (
      tester,
    ) async {
      tester.view.physicalSize = Size(width, 640);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      final rooms = RoomFixture(userId: 'yellow-user');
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
      final die = find.byKey(const ValueKey('roll-die'));
      expect(tester.widget<FilledButton>(die).onPressed, isNull);
      expect(find.text('Shakeel'), findsOneWidget);
      expect(find.text('Adeel'), findsOneWidget);
      expect(rooms.requests, isEmpty);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    });
  }
  testWidgets(
    'Online rolling and player-selected numbers use server intents and never call local dice',
    (tester) async {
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
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(session.state!.pending.map((r) => r.value), [6]);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(session.state!.pending.map((r) => r.value), [6, 1]);
      await tap(tester, find.byKey(const ValueKey('number-0')));
      await tap(tester, find.byKey(const ValueKey('board-token-R1')));
      expect(session.state!.players.first.progress.first, 0);
      // One pending number left: already selected, no chip to tap.
      await tap(tester, find.byKey(const ValueKey('board-token-R1')));
      expect(session.state!.players.first.progress.first, 1);
      expect(session.state!.active.color, PlayerColor.yellow);
      expect(rooms.requests, ['roll:0', 'roll:1', 'move:2', 'move:3']);
      expect(
        tester
            .widget<FilledButton>(find.byKey(const ValueKey('roll-die')))
            .onPressed,
        isNull,
      );
      await tester.pumpWidget(const SizedBox());
    },
  );
}
