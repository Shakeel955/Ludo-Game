import 'package:flutter_test/flutter_test.dart';

import 'dart:async';

import 'package:ludo_mobile/services/match_communication.dart';
import 'package:ludo_mobile/services/social_session.dart';
import 'package:ludo_mobile/services/voice_transport.dart';

class _Transport implements VoiceTransport {
  bool failConnect = false;

  /// AT-28: simulate the OS denying microphone permission — enabling the
  /// microphone throws, disabling it still succeeds.
  bool failMicrophone = false;
  bool connected = false;
  final microphones = <bool>[];
  final speakers = <bool>[];
  Set<String> muted = {};

  @override
  Future<void> connect(VoiceGrant grant) async {
    if (failConnect) throw StateError('Unavailable');
    connected = true;
  }

  @override
  Future<void> microphone(bool enabled) async {
    microphones.add(enabled);
    if (enabled && failMicrophone) {
      throw StateError('Microphone permission denied');
    }
  }

  @override
  Future<void> speaker(bool enabled) async {
    speakers.add(enabled);
  }

  @override
  Future<void> mute(Set<String> ids) async => muted = Set.of(ids);

  @override
  Future<void> close() async => connected = false;
}

class _Communication implements MatchCommunication {
  final sent = <String>[];
  final blocked = <String>[];
  final reports = <String>[];
  final micStatusCalls = <bool>[];
  bool mic = false;
  final blockChanges = StreamController<void>.broadcast();
  final muted = <String>{};

  @override
  Future<List<ChatMessage>> chat() async => const [];

  @override
  Future<void> send(String text, String actionId) async {
    sent.add(text);
  }

  @override
  Future<void> report(
    String messageId,
    String category,
    String actionId,
  ) async {
    reports.add('$messageId:$category');
  }

  @override
  Future<void> block(String userId) async {
    blocked.add(userId);
  }

  @override
  Future<VoiceGrant> voice() async =>
      const VoiceGrant('wss://fixture', 'token', {});

  @override
  Future<void> micStatus(bool enabled) async {
    micStatusCalls.add(enabled);
    mic = enabled;
  }

  @override
  Future<void> leaveVoice() async {
    mic = false;
  }

  @override
  Future<Set<String>> mutedIds() async => Set.of(muted);

  @override
  Stream<void> watchBlocks() => blockChanges.stream;
}

void main() {
  test(
    'Voice stays off until tapped, and speaker can run without microphone',
    () async {
      final transport = _Transport();
      final gateway = _Communication();
      final session = SocialSession(gateway, transport: transport);
      expect(session.micOn, isFalse);
      expect(session.speakerOn, isFalse);
      expect(transport.connected, isFalse);

      await session.toggleSpeaker();
      expect(session.speakerOn, isTrue);
      expect(session.micOn, isFalse);
      expect(transport.microphones, isEmpty);

      await session.toggleMic();
      expect(session.micOn, isTrue);
      expect(gateway.mic, isTrue);
      await session.closeVoice();
      expect(session.micOn, isFalse);
      expect(session.speakerOn, isFalse);
      expect(gateway.mic, isFalse);
      expect(transport.connected, isFalse);
      session.dispose();
    },
  );

  test(
    'Voice connection errors stay recoverable and do not enable the mic',
    () async {
      final transport = _Transport()..failConnect = true;
      final session = SocialSession(_Communication(), transport: transport);
      await session.toggleMic();
      expect(session.micOn, isFalse);
      expect(session.notice, contains('Microphone is unavailable'));
      expect(transport.microphones, [false]);
      session.dispose();
    },
  );

  test('Chat enforces local limits and records block/report actions', () async {
    expect(validateChat(List.filled(280, 'a').join()), isNull);
    expect(validateChat(List.filled(281, 'a').join()), isNotNull);
    expect(validateChat('visit example.com'), isNotNull);

    final gateway = _Communication();
    final transport = _Transport();
    final session = SocialSession(gateway, transport: transport);
    expect(await session.send('hello', 'action'), isTrue);
    expect(gateway.sent, ['hello']);

    await session.block('player-id');
    expect(gateway.blocked, ['player-id']);
    expect(transport.muted, {'player-id'});
    await session.report(
      const ChatMessage(id: 'message-id', senderId: 'player-id', text: 'hello'),
      'Spam',
      'report-id',
    );
    expect(gateway.reports, ['message-id:Spam']);
    session.dispose();
  });

  test(
    'A block event from another participant mutes their existing voice track',
    () async {
      final gateway = _Communication();
      final transport = _Transport();
      final session = SocialSession(gateway, transport: transport);
      await session.toggleSpeaker();
      session.messages = const [
        ChatMessage(id: 'one', senderId: 'blocked-user', text: 'hidden'),
        ChatMessage(id: 'two', senderId: 'other-user', text: 'visible'),
      ];
      gateway.muted.add('blocked-user');
      gateway.blockChanges.add(null);
      await Future<void>.delayed(Duration.zero);
      await Future<void>.delayed(Duration.zero);
      expect(transport.muted, {'blocked-user'});
      expect(session.messages.map((message) => message.senderId), [
        'other-user',
      ]);
      await session.closeVoice();
      await gateway.blockChanges.close();
      session.dispose();
    },
  );

  test(
    'AT-28 OS microphone denial: mic stays off, no mic-status is sent, '
    'notice shown, chat and speaker still work',
    () async {
      final transport = _Transport()..failMicrophone = true;
      final gateway = _Communication();
      final session = SocialSession(gateway, transport: transport);

      await session.toggleMic();
      // The mic never turned on, the transport was told to disable it
      // again, and no mic-on status ever reached the gateway.
      expect(session.micOn, isFalse);
      expect(transport.microphones, [true, false]);
      expect(gateway.micStatusCalls, isEmpty);
      expect(gateway.mic, isFalse);
      expect(session.notice, contains('Microphone is unavailable'));
      expect(session.notice, contains('Gameplay is still available'));

      // Chat still works after the denial.
      expect(await session.send('still here', 'action-1'), isTrue);
      expect(gateway.sent, ['still here']);

      // Listening (speaker) is unaffected by the mic denial.
      await session.toggleSpeaker();
      expect(session.speakerOn, isTrue);
      expect(session.micOn, isFalse);
      expect(gateway.micStatusCalls, isEmpty);

      await session.closeVoice();
      session.dispose();
    },
  );

  test(
    'AT-60 mic on + speaker off: speaker(false) recorded, microphone not '
    'revoked, chat still works',
    () async {
      final transport = _Transport();
      final gateway = _Communication();
      final session = SocialSession(gateway, transport: transport);

      await session.toggleMic();
      expect(session.micOn, isTrue);
      expect(gateway.micStatusCalls, [true]);

      await session.toggleSpeaker();
      expect(session.speakerOn, isTrue);
      expect(transport.speakers, [true]);

      // Turning the speaker off must not touch the microphone.
      await session.toggleSpeaker();
      expect(session.speakerOn, isFalse);
      expect(transport.speakers, [true, false]);
      expect(session.micOn, isTrue);
      expect(transport.microphones, [true]);
      expect(gateway.micStatusCalls, [true]);
      expect(gateway.mic, isTrue);

      // Chat still works with the speaker off and the mic on.
      expect(await session.send('can you hear me', 'action-2'), isTrue);
      expect(gateway.sent, ['can you hear me']);

      await session.closeVoice();
      expect(session.micOn, isFalse);
      expect(session.speakerOn, isFalse);
      session.dispose();
    },
  );
}
