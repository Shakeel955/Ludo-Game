import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/deep_link_source.dart';
import 'package:ludo_mobile/services/local_match_store.dart';
import 'package:ludo_mobile/services/pending_room_store.dart';

import 'account_flow_test.dart' show AccountsFixture;
import 'offline_flow_test.dart' show tap;
import 'room_flow_test.dart' show RoomFixture;

// AT-05 pending-room resume: a logged-out invitee opens an invite link,
// signs in, and returns to the pending room with the code prefilled.
// These are test doubles, not proof of live deep links or live auth.

class MemoryBackend implements SnapshotBackend {
  final values = <String, String>{};
  @override
  Future<String?> read(String key) async => values[key];
  @override
  Future<void> write(String key, String value) async => values[key] = value;
  @override
  Future<void> remove(String key) async => values.remove(key);
}

class FakeDeepLinks implements DeepLinkSource {
  FakeDeepLinks({this.initial});
  final Uri? initial;
  final controller = StreamController<Uri>.broadcast();
  @override
  Stream<Uri> get links => controller.stream;
  @override
  Future<Uri?> initialLink() async => initial;
}

Future<void> settle(WidgetTester tester) async {
  await tester.pump();
  await tester.pump(const Duration(milliseconds: 400));
  await tester.pump();
}

String roomCodeText(WidgetTester tester) => tester
    .widget<TextField>(find.byKey(const ValueKey('room-code')))
    .controller!
    .text;

void main() {
  test('Room codes normalize to the six-character server rule', () {
    expect(normalizeRoomCode('abc123'), 'ABC123');
    expect(normalizeRoomCode(' ABC123 '), 'ABC123');
    expect(normalizeRoomCode('ABC12'), isNull);
    expect(normalizeRoomCode('ABC1234'), isNull);
    expect(normalizeRoomCode('ABC-23'), isNull);
    expect(normalizeRoomCode(''), isNull);
    expect(normalizeRoomCode(null), isNull);
  });

  test('Join links yield their code; anything else is ignored', () {
    expect(roomCodeFromLink(Uri.parse('ludogame://join/ABC123')), 'ABC123');
    expect(roomCodeFromLink(Uri.parse('ludogame://join/abc123')), 'ABC123');
    expect(
      roomCodeFromLink(Uri.parse('https://example.com/join/XYZ789')),
      'XYZ789',
    );
    expect(roomCodeFromLink(Uri.parse('ludogame://join/AB1')), isNull);
    expect(roomCodeFromLink(Uri.parse('ludogame://join/ABC-23')), isNull);
    expect(roomCodeFromLink(Uri.parse('ludogame://other/ABC123')), isNull);
    expect(roomCodeFromLink(Uri.parse('ludogame://join/')), isNull);
    expect(
      roomCodeFromLink(Uri.parse('https://example.com/rooms/ABC123')),
      isNull,
    );
    expect(roomCodeFromLink(Uri.parse('https://example.com/join/')), isNull);
    expect(
      roomCodeFromLink(Uri.parse('https://example.com/join/TOOLONG7')),
      isNull,
    );
  });

  test('Pending room store saves, loads and clears one code', () async {
    final backend = MemoryBackend();
    final store = PendingRoomStore(backend: backend);
    expect(await store.load(), isNull);
    await store.save('abc123');
    expect(await store.load(), 'ABC123');
    await store.save('bad!');
    expect(await store.load(), 'ABC123');
    await store.clear();
    expect(await store.load(), isNull);
    backend.values[PendingRoomStore.key] = 'not-a-code';
    expect(await store.load(), isNull);
  });

  testWidgets(
    'Signed-out invitee opening a join link signs in and lands on the Join form prefilled',
    (tester) async {
      final accounts = AccountsFixture();
      addTearDown(accounts.events.close);
      final backend = MemoryBackend();
      final store = PendingRoomStore(backend: backend);
      final links = FakeDeepLinks(
        initial: Uri.parse('ludogame://join/ABC123'),
      );
      addTearDown(links.controller.close);
      await tester.pumpWidget(
        MainApp(
          accounts: accounts,
          rooms: RoomFixture(),
          pendingRooms: store,
          deepLinks: links,
        ),
      );
      await settle(tester);
      // Auth gate first, with the invite code persisted.
      expect(find.byKey(const ValueKey('account-email')), findsOneWidget);
      expect(find.byKey(const ValueKey('room-code')), findsNothing);
      expect(await store.load(), 'ABC123');

      await tester.enterText(
        find.byKey(const ValueKey('account-email')),
        'player@example.test',
      );
      await tester.enterText(
        find.byKey(const ValueKey('account-password')),
        'fixture-password',
      );
      await tester.pump();
      await tap(tester, find.widgetWithText(FilledButton, 'Sign In'));
      await settle(tester);

      expect(accounts.requests, ['sign-in']);
      expect(find.text('Join Private Room'), findsOneWidget);
      expect(roomCodeText(tester), 'ABC123');
      // Consumed: the pending code is cleared once prefilled.
      expect(await store.load(), isNull);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox());
    },
  );

  testWidgets('Signed-in invitee opening a join link goes straight to the Join form prefilled', (
    tester,
  ) async {
    final accounts = AccountsFixture()..id = 'fixture-user';
    addTearDown(accounts.events.close);
    final store = PendingRoomStore(backend: MemoryBackend());
    final links = FakeDeepLinks();
    addTearDown(links.controller.close);
    await tester.pumpWidget(
      MainApp(
        accounts: accounts,
        rooms: RoomFixture(),
        pendingRooms: store,
        deepLinks: links,
      ),
    );
    await settle(tester);
    links.controller.add(Uri.parse('ludogame://join/XYZ789'));
    await settle(tester);

    expect(find.text('Join Private Room'), findsOneWidget);
    expect(roomCodeText(tester), 'XYZ789');
    expect(await store.load(), isNull);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Malformed codes in links are ignored without crashing', (
    tester,
  ) async {
    final accounts = AccountsFixture();
    addTearDown(accounts.events.close);
    final store = PendingRoomStore(backend: MemoryBackend());
    final links = FakeDeepLinks();
    addTearDown(links.controller.close);
    await tester.pumpWidget(
      MainApp(
        accounts: accounts,
        rooms: RoomFixture(),
        pendingRooms: store,
        deepLinks: links,
      ),
    );
    await settle(tester);
    links.controller.add(Uri.parse('ludogame://join/AB1'));
    links.controller.add(Uri.parse('ludogame://join/ABC-23'));
    links.controller.add(Uri.parse('https://example.com/join/TOOLONG7'));
    links.controller.add(Uri.parse('ludogame://other/ABC123'));
    await settle(tester);

    // Still on Welcome; nothing persisted, nothing navigated.
    expect(find.text('Play as Guest'), findsOneWidget);
    expect(find.byKey(const ValueKey('account-email')), findsNothing);
    expect(await store.load(), isNull);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('A saved pending code resumes on With Friends after restart', (
    tester,
  ) async {
    final accounts = AccountsFixture()..id = 'fixture-user';
    addTearDown(accounts.events.close);
    final backend = MemoryBackend()
      ..values[PendingRoomStore.key] = 'ABC123';
    final store = PendingRoomStore(backend: backend);
    await tester.pumpWidget(
      MainApp(accounts: accounts, rooms: RoomFixture(), pendingRooms: store),
    );
    await settle(tester);
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('With Friends'));
    await settle(tester);

    expect(find.text('Join Private Room'), findsOneWidget);
    expect(roomCodeText(tester), 'ABC123');
    expect(await store.load(), isNull);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
