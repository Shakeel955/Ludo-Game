// Online deploy-blocker regressions: invite-link generation, Sathi
// friend-picker wiring (picker → ludo_app → RandomMatchScreen),
// voice reconnection with fresh grants, and frozen-ruleset codec
// rejection (FR-046). Server-side halves live in
// supabase/functions/test/ (error_codes_test.ts, matchmaking_test.ts).
import 'dart:async';
import 'dart:convert';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_codec.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/matchmaking/random_match_screen.dart';
import 'package:ludo_mobile/features/rooms/private_room_screen.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/match_communication.dart';
import 'package:ludo_mobile/services/pending_room_store.dart';
import 'package:ludo_mobile/services/room_gateway.dart';
import 'package:ludo_mobile/services/social_session.dart';
import 'package:ludo_mobile/services/voice_transport.dart';

import 'account_flow_test.dart' show AccountsFixture;
import 'matchmaking_ui_test.dart' show FakeMatchmakingGateway;
import 'offline_flow_test.dart' show tap;

/// Minimal room gateway: a waiting 2-player room with no match yet,
/// so the lobby (with the copy buttons) is what renders.
class _RoomsFake implements RoomGateway {
  @override
  String get userId => 'red-user';
  RoomSnapshot waiting() => const RoomSnapshot(
    id: 'fixture-room',
    code: 'ABC123',
    hostId: 'red-user',
    count: 2,
    mode: MatchMode.individual,
    members: [
      RoomMember(
        id: 'red-user',
        color: PlayerColor.red,
        username: 'Shakeel',
        connected: true,
      ),
    ],
  );
  @override
  Future<RoomSnapshot?> resume() async => null;
  @override
  Future<RoomSnapshot> create(int count, MatchMode mode) async => waiting();
  @override
  Future<RoomSnapshot> join(String code) async => waiting();
  @override
  Future<RoomSnapshot> get(String id) async => waiting();
  @override
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates) async =>
      waiting();
  @override
  Future<RoomSnapshot> setReady(String id, bool ready, int expectedVersion) async =>
      waiting();
  @override
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates}) async =>
      waiting();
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
  }) async => throw StateError('no match yet');
  @override
  Stream<void> watch(String id) => const Stream.empty();
}

class _VoiceTransport implements VoiceTransport {
  int connectCalls = 0;
  int failConnects = 0;
  bool connected = false;
  final speakers = <bool>[];
  @override
  Future<void> connect(VoiceGrant grant) async {
    connectCalls++;
    if (failConnects > 0) {
      failConnects--;
      throw StateError('connect failed');
    }
    connected = true;
  }

  @override
  Future<void> microphone(bool enabled) async {}
  @override
  Future<void> speaker(bool enabled) async => speakers.add(enabled);
  @override
  Future<void> mute(Set<String> ids) async {}
  @override
  Future<void> close() async => connected = false;
}

class _Communication implements MatchCommunication {
  int voiceCalls = 0;
  @override
  Future<List<ChatMessage>> chat() async => const [];
  @override
  Future<void> send(String text, String actionId) async {}
  @override
  Future<void> report(String messageId, String category, String actionId) async {}
  @override
  Future<void> block(String userId) async {}
  @override
  Future<VoiceGrant> voice() async {
    voiceCalls++;
    return VoiceGrant('wss://fixture', 'token-$voiceCalls', const {});
  }

  @override
  Future<void> micStatus(bool enabled) async {}
  @override
  Future<void> leaveVoice() async {}
  @override
  Future<Set<String>> mutedIds() async => const {};
  @override
  Stream<void> watchBlocks() => const Stream.empty();
}

void main() {
  test('Invite link generation round-trips through the link parser', () {
    expect(inviteLinkForCode('ABC123'), 'ludogame://join/ABC123');
    expect(inviteLinkForCode(' abc123 '), 'ludogame://join/ABC123');
    expect(
      roomCodeFromLink(Uri.parse(inviteLinkForCode('XYZ789'))),
      'XYZ789',
    );
  });
  test('Web invite link uses the site the player is on', () {
    final site = Uri.parse('https://ludo-game.vercel.app/some/page?x=1#frag');
    final link = inviteLinkForCode(' abc123 ', webBase: site);
    expect(link, 'https://ludo-game.vercel.app/join/ABC123');
    expect(roomCodeFromLink(Uri.parse(link)), 'ABC123');
    expect(
      inviteLinkForCode('ABC123', webBase: Uri.parse('http://localhost:5080/')),
      'http://localhost:5080/join/ABC123',
    );
  });

  testWidgets('Lobby copies the invite link and keeps copy-code', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    String? copied;
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(SystemChannels.platform, (call) async {
          if (call.method == 'Clipboard.setData') {
            copied = (call.arguments as Map)['text'] as String;
          }
          return null;
        });
    addTearDown(
      () => TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
          .setMockMethodCallHandler(SystemChannels.platform, null),
    );
    await tester.pumpWidget(
      MaterialApp(home: PrivateRoomScreen(rooms: _RoomsFake())),
    );
    await tester.pump();
    await tap(tester, find.text('Create Room'));
    expect(find.text('Copy Room Code'), findsOneWidget);
    expect(find.text('Copy Invite Link'), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('copy-invite-link')));
    expect(copied, 'ludogame://join/ABC123');
    await tap(tester, find.text('Copy Room Code'));
    expect(copied, 'ABC123');
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Friend picker sets the Sathi party and the search carries it', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = FakeMatchmakingGateway();
    addTearDown(gateway.dispose);
    String? pickedId;
    String? pickedName;
    await tester.pumpWidget(
      MaterialApp(
        home: RandomMatchScreen(
          gateway: gateway,
          onStartMatch: (_, _) {},
          onPartyChanged: (id, name) {
            pickedId = id;
            pickedName = name;
          },
        ),
      ),
    );
    await tester.pump();
    expect(find.textContaining('Playing with'), findsNothing);
    await tap(tester, find.byKey(const ValueKey('invite-friend')));
    await tester.enterText(find.byKey(const ValueKey('friend-id')), 'friend-9');
    await tester.enterText(find.byKey(const ValueKey('friend-name')), 'Zara');
    await tap(tester, find.byKey(const ValueKey('use-friend')));
    expect(pickedId, 'friend-9');
    expect(pickedName, 'Zara');
    expect(find.text('Playing with Zara — Team A'), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('find-random-sathi')));
    expect(gateway.enqueued, hasLength(1));
    expect(gateway.enqueued.single.mode, MatchMode.sathi);
    expect(gateway.enqueued.single.friendId, 'friend-9');
    expect(gateway.enqueued.single.friendName, 'Zara');
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('MainApp passes the Sathi party into Random Match', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture()..id = 'fixture-user';
    final gateway = FakeMatchmakingGateway(userId: 'fixture-user');
    addTearDown(gateway.dispose);
    await tester.pumpWidget(
      MainApp(
        nextInt: (_) => 0,
        accounts: accounts,
        matchmaking: gateway,
        partyFriendId: 'friend-1',
        partyFriendName: 'Adeel',
      ),
    );
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Random Match'));
    expect(find.text('Playing with Adeel — Team A'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  test('VoiceReconnector re-fetches a fresh grant per attempt and is bounded',
      () async {
    final transport = _VoiceTransport()..failConnects = 2;
    var grants = 0;
    final delays = <Duration>[];
    final reconnector = VoiceReconnector(
      transport: transport,
      fetchGrant: () async =>
          VoiceGrant('wss://fixture', 'token-${++grants}', const {}),
      isLive: () => true,
      maxAttempts: 3,
      delay: (d) async => delays.add(d),
    );
    expect(await reconnector.reconnect(), isTrue);
    expect(grants, 3, reason: 'a fresh grant is fetched for every attempt');
    expect(transport.connectCalls, 3);
    expect(delays, [const Duration(seconds: 1), const Duration(seconds: 2)]);

    // Bounded: an always-failing transport stops at maxAttempts.
    final dead = _VoiceTransport()..failConnects = 99;
    var deadGrants = 0;
    final bounded = VoiceReconnector(
      transport: dead,
      fetchGrant: () async =>
          VoiceGrant('wss://fixture', 'token-${++deadGrants}', const {}),
      isLive: () => true,
      maxAttempts: 3,
      delay: (_) async {},
    );
    expect(await bounded.reconnect(), isFalse);
    expect(dead.connectCalls, 3);
    expect(deadGrants, 3);

    // Not live: no attempt at all (match over / voice turned off).
    final idle = _VoiceTransport();
    final stopped = VoiceReconnector(
      transport: idle,
      fetchGrant: () async => const VoiceGrant('wss://fixture', 't', {}),
      isLive: () => false,
      delay: (_) async {},
    );
    expect(await stopped.reconnect(), isFalse);
    expect(idle.connectCalls, 0);
  });

  test('SocialSession reconnects voice after a drop while the match is live',
      () async {
    final transport = _VoiceTransport();
    final gateway = _Communication();
    final session = SocialSession(gateway, transport: transport);
    addTearDown(session.dispose);
    await session.toggleSpeaker();
    expect(session.speakerOn, isTrue);
    expect(transport.connectCalls, 1);
    expect(gateway.voiceCalls, 1);

    // Transport drops; the session re-fetches a grant and reconnects,
    // restoring the speaker state without player action.
    await session.handleVoiceDisconnected();
    expect(transport.connectCalls, 2);
    expect(gateway.voiceCalls, 2, reason: 'reconnect uses a fresh grant');
    expect(session.speakerOn, isTrue);
    expect(session.notice, 'Voice reconnected.');
    expect(transport.speakers.last, isTrue, reason: 'speaker state restored');
  });

  test('Codec rejects a foreign ruleset version (FR-046)', () {
    final state = LudoRules.start(startingSeat: 0, requiresHandoff: false);
    final envelope = jsonDecode(MatchCodec.encode(state)) as Map<String, dynamic>;
    expect((envelope['state'] as Map)['ruleset'], MatchState.ruleset);
    (envelope['state'] as Map<String, dynamic>)['ruleset'] =
        'some-other-ruleset';
    expect(
      () => MatchCodec.decode(jsonEncode(envelope)),
      throwsFormatException,
    );
  });
}
