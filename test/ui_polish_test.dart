import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/auth/account_screen.dart';
import 'package:ludo_mobile/features/game_board/match_chat_sheet.dart';
import 'package:ludo_mobile/features/settings/settings_screen.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/account_gateway.dart';
import 'package:ludo_mobile/services/match_communication.dart';
import 'package:ludo_mobile/services/room_gateway.dart';
import 'package:ludo_mobile/services/settings_store.dart';
import 'package:ludo_mobile/services/social_session.dart';
import 'package:ludo_mobile/services/voice_transport.dart';

import 'offline_flow_test.dart' show tap;

class _MemorySettingsBackend implements SettingsBackend {
  final values = <String, bool>{};
  @override
  Future<bool?> readBool(String key) async => values[key];
  @override
  Future<void> writeBool(String key, bool value) async {
    values[key] = value;
  }
}

class _RoomFixture implements RoomGateway {
  @override
  final String userId = 'red-user';
  @override
  Future<RoomSnapshot?> resume() async => null;
  RoomSnapshot get snapshot => RoomSnapshot(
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
    state: LudoRules.start(startingSeat: 0, requiresHandoff: false),
    deadline: DateTime.utc(2026, 11, 21, 12, 0, 30),
    serverTime: DateTime.utc(2026, 11, 21, 12),
  );
  @override
  Future<RoomSnapshot> get(String id) async => snapshot;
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
  }) async => snapshot.state!;
  @override
  Stream<void> watch(String id) => const Stream.empty();
  @override
  Future<RoomSnapshot> create(int count, MatchMode mode) async => snapshot;
  @override
  Future<RoomSnapshot> join(String code) async => snapshot;
  @override
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates) async =>
      snapshot;
  @override
  Future<RoomSnapshot> setReady(String id, bool ready, int expectedVersion) async =>
      snapshot;
  @override
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates}) async =>
      snapshot;
}

class _Communication implements MatchCommunication {
  @override
  Future<List<ChatMessage>> chat() async => const [];
  @override
  Future<void> send(String text, String actionId) async {}
  @override
  Future<void> report(
    String messageId,
    String category,
    String actionId,
  ) async {}
  @override
  Future<void> block(String userId) async {}
  @override
  Future<VoiceGrant> voice() async =>
      const VoiceGrant('wss://fixture', 'token', {});
  @override
  Future<void> micStatus(bool enabled) async {}
  @override
  Future<void> leaveVoice() async {}
  @override
  Future<Set<String>> mutedIds() async => <String>{};
  @override
  Stream<void> watchBlocks() => const Stream.empty();
}

class _Transport implements VoiceTransport {
  @override
  Future<void> connect(VoiceGrant grant) async {}
  @override
  Future<void> microphone(bool enabled) async {}
  @override
  Future<void> speaker(bool enabled) async {}
  @override
  Future<void> mute(Set<String> ids) async {}
  @override
  Future<void> close() async {}
}

void main() {
  testWidgets('Welcome fits 360x640 with Play as Guest visible', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 640);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tester.pumpAndSettle();
    final play = find.text('Play as Guest');
    expect(play, findsOneWidget);
    expect(tester.getRect(play).bottom, lessThanOrEqualTo(640 - 24));
    expect(find.text('Sign In'), findsOneWidget);
    expect(find.text('How to Play'), findsOneWidget);
    expect(find.text('Settings'), findsOneWidget);
    expect(find.text('Every move brings us closer.'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Hub shows Sathi hero, greeting and all three modes', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tap(tester, find.text('Play as Guest'));
    expect(find.text('Welcome, Guest'), findsOneWidget);
    expect(find.text('Choose Your Game'), findsOneWidget);
    expect(find.text('Sathi Mode 2v2'), findsOneWidget);
    expect(find.text('Team up. Protect your partner.'), findsOneWidget);
    expect(find.text('Vs Computer'), findsOneWidget);
    expect(find.text('Same Phone'), findsOneWidget);
    expect(find.text('With Friends'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Setup groups seats in cards and offers Sathi 2v2 at 4 players', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Same Phone'));
    expect(find.text('Players'), findsOneWidget);
    expect(find.text('Seats'), findsOneWidget);
    expect(find.text('Red player'), findsOneWidget);
    expect(find.text('Start Game'), findsOneWidget);
    await tap(tester, find.text('4'));
    expect(find.text('Match type'), findsOneWidget);
    // The mode chip and (once picked) the setup heading both read
    // 'Sathi 2v2'; before picking, only the chip shows it.
    expect(find.text('Sathi 2v2'), findsOneWidget);
    await tap(tester, find.text('Sathi 2v2'));
    expect(find.text('Sathi 2v2'), findsNWidgets(2));
    expect(
      find.text('Teams: Red + Yellow • Green + Blue'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('Setup stays usable at 320dp with 2.0 text scale', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(320, 640);
    tester.platformDispatcher.textScaleFactorTestValue = 2.0;
    addTearDown(tester.view.reset);
    addTearDown(tester.platformDispatcher.clearTextScaleFactorTestValue);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Same Phone'));
    expect(find.text('Start Game'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Account screen has a password visibility toggle', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(home: AccountScreen(accounts: const UnavailableAccounts())),
    );
    await tester.pumpAndSettle();
    expect(find.text('Sign in to play online with friends.'), findsOneWidget);
    expect(find.byTooltip('Show password'), findsOneWidget);
    await tester.tap(find.byTooltip('Show password'));
    await tester.pump();
    expect(find.byTooltip('Hide password'), findsOneWidget);
    await tester.tap(find.byTooltip('Hide password'));
    await tester.pump();
    expect(find.byTooltip('Show password'), findsOneWidget);
    expect(find.text('Create Account'), findsOneWidget);
    expect(find.text('Forgot Password?'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Settings groups toggles under Game and Online headings', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final store = SettingsStore(backend: _MemorySettingsBackend());
    await tester.pumpWidget(MaterialApp(home: SettingsScreen(store: store)));
    await tester.pumpAndSettle();
    expect(find.text('Changes save straight away.'), findsOneWidget);
    expect(find.text('Game'), findsOneWidget);
    expect(find.text('Online'), findsOneWidget);
    for (final label in [
      'Sound',
      'Music',
      'Vibration',
      'Reduced motion',
      'Microphone',
    ]) {
      expect(find.text(label), findsOneWidget);
    }
    expect(tester.takeException(), isNull);
  });

  testWidgets('Rules sheet is sectioned with Sathi 2v2 heading', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(MainApp(nextInt: (_) => 0));
    await tap(tester, find.text('How to Play'));
    await tester.pumpAndSettle();
    expect(find.text('How to Play'), findsWidgets);
    expect(
      find.text(
        'Tap the die to roll, then tap one of your glowing tokens to move it.',
      ),
      findsOneWidget,
    );
    expect(find.text('Roll first, then move'), findsOneWidget);
    expect(find.text('Sathi 2v2'), findsOneWidget);
    expect(find.text('Capture and unlock Home'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Match chat sheet shows empty state and send control', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = _RoomFixture();
    final social = SocialSession(_Communication(), transport: _Transport());
    final room = RoomSession(gateway, gateway.snapshot);
    addTearDown(room.dispose);
    addTearDown(social.dispose);
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: MatchChatSheet(
            social: social,
            room: room,
            actionId: () => 'action-1',
          ),
        ),
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('Match Chat'), findsOneWidget);
    expect(find.text('Match-wide • No links'), findsOneWidget);
    expect(find.text('No messages yet.'), findsOneWidget);
    expect(find.text('Say good luck — keep it friendly.'), findsOneWidget);
    expect(find.byTooltip('Send message'), findsOneWidget);
    expect(find.text('No links • One message per 2 seconds'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
    await tester.pump();
  });

  testWidgets('Chat draft survives closing and reopening the drawer (AT-64)',
      (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = _RoomFixture();
    final social = SocialSession(_Communication(), transport: _Transport());
    final room = RoomSession(gateway, gateway.snapshot);
    addTearDown(room.dispose);
    addTearDown(social.dispose);

    Future<void> openSheet() async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: MatchChatSheet(
              social: social,
              room: room,
              actionId: () => 'action-1',
            ),
          ),
        ),
      );
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 100));
    }

    await openSheet();
    // Type a draft and close without sending: nothing is sent. The sheet
    // is swapped out here to force the real dispose path (in the game it
    // is a modal bottom sheet closed with the X).
    await tester.enterText(find.byType(TextField), 'good luck all');
    await tester.pump();
    expect(social.chatDraft, 'good luck all');
    await tester.pumpWidget(const SizedBox());
    await tester.pump();
    // Reopen mid-turn: the draft is still there, unsent, unduplicated.
    await openSheet();
    final field = tester.widget<TextField>(find.byType(TextField));
    expect(field.controller!.text, 'good luck all');
    expect(social.messages, isEmpty);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
    await tester.pump();
  });
}
