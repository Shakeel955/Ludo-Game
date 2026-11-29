import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/room_gateway.dart';

/// AT-47 (local half): on the online board, the name rendered beside a
/// player's Home/avatar is the room member's current username — not the
/// name baked into the match state when the match started — and a member
/// with no photo gets the initials fallback in the avatar circle.
/// (The live-room half — a rename propagating through the real server
/// into an in-progress room — stays MANUAL; this covers the board's
/// rendering against the room snapshot it is given.)
class UsernameRoomFixture implements RoomGateway {
  UsernameRoomFixture({required this.members, this.userId = 'red-user'});
  @override
  final String userId;
  final List<RoomMember> members;

  // The match state still carries the pre-rename names, exactly as a
  // match created before the profile rename would.
  final MatchState state = LudoRules.start(
    startingSeat: 0,
    requiresHandoff: false,
    redName: 'OldName',
    yellowName: 'YellowOld',
  );

  RoomSnapshot snapshot() => RoomSnapshot(
    id: 'fixture-room',
    code: 'ABC123',
    hostId: 'red-user',
    count: 2,
    mode: MatchMode.individual,
    members: members,
    matchId: 'fixture-match',
    state: state,
    deadline: DateTime.utc(2026, 11, 21, 12, 0, 30),
    serverTime: DateTime.utc(2026, 11, 21, 12),
  );

  @override
  Future<RoomSnapshot?> resume() async => null;
  @override
  Future<RoomSnapshot> get(String id) async => snapshot();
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
  }) async => state;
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

Future<void> pumpBoard(
  WidgetTester tester,
  UsernameRoomFixture rooms,
) async {
  tester.view.physicalSize = const Size(390, 844);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  // GameScreen disposes the session itself; disposing here too would
  // double-dispose (same pattern as room_flow_test.dart).
  final session = RoomSession(rooms, rooms.snapshot());
  await tester.pumpWidget(
    MaterialApp(
      home: GameScreen(
        initial: rooms.state,
        newMatch: () => throw StateError('No local rematch'),
        rollDice: () => throw StateError('Client dice forbidden'),
        online: session,
      ),
    ),
  );
  await tester.pump(const Duration(milliseconds: 400));
}

void main() {
  testWidgets(
    'updated username renders beside the Home/avatar, not the stale '
    'match-state name, with initials when there is no photo',
    (tester) async {
      final rooms = UsernameRoomFixture(
        members: const [
          RoomMember(
            id: 'red-user',
            color: PlayerColor.red,
            username: 'Shakeel Updated',
            connected: true,
          ),
          RoomMember(
            id: 'yellow-user',
            color: PlayerColor.yellow,
            username: 'Adeel',
            connected: true,
          ),
        ],
      );
      await pumpBoard(tester, rooms);
      // The room's current usernames are what the board shows.
      expect(find.text('Shakeel Updated'), findsOneWidget);
      expect(find.text('Adeel'), findsOneWidget);
      // The pre-rename names baked into the match state do not leak out.
      expect(find.text('OldName'), findsNothing);
      expect(find.text('YellowOld'), findsNothing);
      // No photo -> initials fallback in the avatar circles (first two
      // words, uppercased — same rule as the profile screen).
      expect(find.text('SU'), findsOneWidget);
      expect(find.text('A'), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets(
    'a member with a photo URL gets an image avatar beside the username',
    (tester) async {
      final rooms = UsernameRoomFixture(
        members: const [
          RoomMember(
            id: 'red-user',
            color: PlayerColor.red,
            username: 'Shakeel Updated',
            connected: true,
            avatarUrl: 'https://example.invalid/avatar.png',
          ),
          RoomMember(
            id: 'yellow-user',
            color: PlayerColor.yellow,
            username: 'Adeel',
            connected: true,
          ),
        ],
      );
      await pumpBoard(tester, rooms);
      expect(find.text('Shakeel Updated'), findsOneWidget);
      // The photo path is taken for the member who has one...
      expect(find.byType(Image), findsOneWidget);
      // ...while the photo-less member still falls back to initials.
      expect(find.text('A'), findsOneWidget);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets(
    'without an online room the board falls back to match-state names',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      await tester.pumpWidget(
        MaterialApp(
          home: GameScreen(
            initial: LudoRules.start(
              startingSeat: 0,
              requiresHandoff: false,
              redName: 'OldName',
              yellowName: 'YellowOld',
            ),
            newMatch: () => throw StateError('No local rematch'),
            rollDice: () => 1,
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('OldName'), findsOneWidget);
      expect(find.text('YellowOld'), findsOneWidget);
      expect(find.text('O'), findsOneWidget);
      expect(find.text('Y'), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );
}
