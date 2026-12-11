import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/features/game_board/game_screen.dart';
import 'package:ludo_mobile/services/game_feedback.dart';
import 'package:ludo_mobile/services/match_communication.dart';
import 'package:ludo_mobile/services/room_gateway.dart';
import 'package:ludo_mobile/services/settings_store.dart';
import 'package:ludo_mobile/services/social_session.dart';
import 'package:ludo_mobile/services/voice_transport.dart';

import 'offline_flow_test.dart' show stateOf, tap;
import 'room_flow_test.dart' show RoomFixture;
import 'settings_test.dart' show MemorySettingsBackend;

/// FR-043: the five Settings toggles actually affect the game. Sound and
/// vibration are recorded through injected callbacks; music has no source
/// yet, so its gate is a documented no-op; reduced motion skips the
/// one-shot animations; the microphone toggle gates the mic at both the
/// [SocialSession] and the game-screen mic button.
class _Recording {
  final sounds = <String>[];
  final haptics = <String>[];
  GameFeedback feedback({AppSettings settings = const AppSettings()}) {
    final f = GameFeedback(
      playSound: () => sounds.add('click'),
      vibrate: () => haptics.add('light'),
      vibrateHeavy: () => haptics.add('heavy'),
    );
    f.updateSettings(settings);
    return f;
  }
}

class _FeedbackTransport implements VoiceTransport {
  bool connected = false;
  final microphones = <bool>[];
  final speakers = <bool>[];
  @override
  Future<void> connect(VoiceGrant grant) async {
    connected = true;
  }

  @override
  Future<void> microphone(bool enabled) async {
    microphones.add(enabled);
  }

  @override
  Future<void> speaker(bool enabled) async {
    speakers.add(enabled);
  }

  @override
  Future<void> mute(Set<String> ids) async {}

  @override
  Future<void> close() async {
    connected = false;
  }
}

class _FeedbackCommunication implements MatchCommunication {
  bool mic = false;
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
  Future<void> micStatus(bool enabled) async {
    mic = enabled;
  }

  @override
  Future<void> leaveVoice() async {
    mic = false;
  }

  @override
  Future<Set<String>> mutedIds() async => const {};
  @override
  Stream<void> watchBlocks() => const Stream.empty();
}

void main() {
  test('GameFeedback loads saved settings and defaults when nothing saved', () async {
    final backend = MemorySettingsBackend();
    final store = SettingsStore(backend: backend);
    final recording = _Recording();
    final feedback = GameFeedback(store: store);
    await feedback.load();
    expect(feedback.soundOn, isTrue);
    expect(feedback.musicOn, isFalse);
    expect(feedback.vibrationOn, isTrue);
    expect(feedback.reduceMotion, isFalse);
    expect(feedback.microphoneAllowed, isTrue);
    await store.save(
      const AppSettings(sound: false, music: false, reducedMotion: true),
    );
    await feedback.refresh();
    expect(feedback.soundOn, isFalse);
    expect(feedback.musicOn, isFalse);
    expect(feedback.reduceMotion, isTrue);
    expect(recording.sounds, isEmpty);
    expect(recording.haptics, isEmpty);
  });

  test('Sound off suppresses sound only; vibration off suppresses haptics only', () {
    final recording = _Recording();
    final soundOff = recording.feedback(
      settings: const AppSettings(sound: false),
    );
    soundOff.diceRolled();
    expect(recording.sounds, isEmpty);
    expect(recording.haptics, ['light']);

    recording.sounds.clear();
    recording.haptics.clear();
    final vibrationOff = recording.feedback(
      settings: const AppSettings(vibration: false),
    );
    vibrationOff.tokenMoved(captured: false);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, isEmpty);
  });

  test('Capture is a heavy haptic; a plain move is a light one', () {
    final recording = _Recording();
    final feedback = recording.feedback();
    feedback.tokenMoved(captured: true);
    expect(recording.haptics, ['heavy']);
    feedback.tokenMoved(captured: false);
    expect(recording.haptics, ['heavy', 'light']);
  });

  test('Reduced motion collapses animation durations to zero', () {
    const normal = Duration(milliseconds: 300);
    final recording = _Recording();
    expect(
      recording.feedback().animationDuration(normal),
      const Duration(milliseconds: 300),
    );
    expect(
      recording
          .feedback(settings: const AppSettings(reducedMotion: true))
          .animationDuration(normal),
      Duration.zero,
    );
  });

  test('Music start/stop do not throw: no music source exists yet', () {
    final feedback = _Recording().feedback();
    expect(() {
      feedback.startMusic();
      feedback.stopMusic();
    }, returnsNormally);
  });

  test('onStateChanged feeds back a real die roll once, and nothing on no change', () {
    final recording = _Recording();
    final feedback = recording.feedback();
    final before = LudoRules.start(startingSeat: 0, requiresHandoff: false);
    final rolled = LudoRules.roll(before, 6, actor: PlayerColor.red);
    expect(
      rolled.events.map((e) => e.type),
      contains('DIE_ROLLED'),
    );
    feedback.onStateChanged(before, rolled);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, ['light']);

    recording.sounds.clear();
    recording.haptics.clear();
    feedback.onStateChanged(rolled, rolled);
    expect(recording.sounds, isEmpty);
    expect(recording.haptics, isEmpty);
  });

  test('onStateChanged feeds back a real token move, heavy on capture', () {
    final recording = _Recording();
    final feedback = recording.feedback();
    final before = LudoRules.start(startingSeat: 1, requiresHandoff: false);
    // A 6 earns a bonus roll, so Yellow must roll again before moving.
    final rolledSix = LudoRules.roll(before, 6, actor: PlayerColor.yellow);
    final rolled = LudoRules.roll(rolledSix, 1, actor: PlayerColor.yellow);
    final moved = LudoRules.move(
      rolled,
      actor: PlayerColor.yellow,
      rollId: rolled.pending.first.id,
      token: 0,
    );
    feedback.onStateChanged(rolled, moved);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, ['light']);

    // A capture transition: the move and the capture share one feedback.
    final captureBefore = LudoRules.start(
      startingSeat: 0,
      requiresHandoff: false,
      players: [
        PlayerState(color: PlayerColor.red, name: 'Red', progress: const [0, -1, -1, -1]),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow', progress: const [27, -1, -1, -1]),
      ],
    );
    // Yellow at progress 27 sits on outer square 1 (26 + 27 = 53 % 52),
    // which is where Red lands rolling a 1 from 0 — so Red captures it.
    // Square 1 is not a safe square, so the capture stands.
    final captureRolled = LudoRules.roll(
      captureBefore,
      1,
      actor: PlayerColor.red,
    );
    final captureMoved = LudoRules.move(
      captureRolled,
      actor: PlayerColor.red,
      rollId: captureRolled.pending.single.id,
      token: 0,
    );
    expect(
      captureMoved.events.map((e) => e.type),
      contains('TOKEN_CAPTURED'),
    );
    recording.sounds.clear();
    recording.haptics.clear();
    feedback.onStateChanged(captureRolled, captureMoved);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, ['heavy']);
  });

  test('onStateChanged still feeds back when the event log restarted', () {
    final recording = _Recording();
    final feedback = recording.feedback();
    final before = LudoRules.start(startingSeat: 1, requiresHandoff: false);
    final after = before.copyWith(
      players: [
        before.players[0],
        before.players[1].copyWith(progress: const [1, -1, -1, -1]),
      ],
      events: const [],
    );
    feedback.onStateChanged(before, after);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, ['light']);
  });

  test('Microphone off in Settings blocks the mic but not the speaker', () async {
    final transport = _FeedbackTransport();
    final gateway = _FeedbackCommunication();
    final session = SocialSession(gateway, transport: transport);
    session.micAllowed = false;
    await session.toggleMic();
    expect(session.micOn, isFalse);
    expect(transport.microphones, isEmpty);
    expect(transport.connected, isFalse);
    expect(session.notice, contains('Microphone is off in Settings'));

    await session.toggleSpeaker();
    expect(session.speakerOn, isTrue);
    expect(transport.connected, isTrue);
    expect(transport.microphones, isEmpty);
    await session.closeVoice();
    session.dispose();
  });

  test('Microphone allowed keeps the existing mic behaviour', () async {
    final transport = _FeedbackTransport();
    final gateway = _FeedbackCommunication();
    final session = SocialSession(gateway, transport: transport);
    expect(session.micAllowed, isTrue);
    await session.toggleMic();
    expect(session.micOn, isTrue);
    expect(transport.microphones, [true]);
    expect(gateway.mic, isTrue);
    await session.closeVoice();
    session.dispose();
  });

  testWidgets('Tapping the die sounds and vibrates; toggles off silence it', (
    tester,
  ) async {
    final recording = _Recording();
    final feedback = recording.feedback();
    final base = LudoRules.start(startingSeat: 1);
    final fixture = base.copyWith(
      players: [
        base.players[0],
        base.players[1].copyWith(progress: const [0, -1, -1, -1]),
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
          feedback: feedback,
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    expect(recording.sounds, ['click']);
    expect(recording.haptics, ['light']);

    // Moving the glowing token feeds back once more.
    await tap(tester, find.byKey(const ValueKey('board-token-Y1')));
    expect(stateOf(tester).players[1].progress, [1, -1, -1, -1]);
    expect(recording.sounds, ['click', 'click']);
    expect(recording.haptics, ['light', 'light']);

    // With sound and vibration off, the same actions stay silent.
    feedback.updateSettings(
      const AppSettings(sound: false, vibration: false),
    );
    recording.sounds.clear();
    recording.haptics.clear();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(recording.sounds, isEmpty);
    expect(recording.haptics, isEmpty);
    expect(tester.takeException(), isNull);
  });

  testWidgets('Reduced motion still grows legal tokens but skips the pop', (
    tester,
  ) async {
    final recording = _Recording();
    final feedback = recording.feedback(
      settings: const AppSettings(reducedMotion: true),
    );
    final base = LudoRules.start(startingSeat: 1);
    final fixture = base.copyWith(
      players: [
        base.players[0],
        base.players[1].copyWith(progress: const [0, -1, -1, -1]),
      ],
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: fixture,
          newMatch: () => fixture,
          rollDice: () => 1,
          feedback: feedback,
        ),
      ),
    );
    await tester.pump();
    await tap(tester, find.byKey(const ValueKey('roll-die')));
    expect(stateOf(tester).phase, TurnPhase.movement);
    // The legal token still grows and shows its gold ring statically.
    expect(find.byKey(const ValueKey('legal-ring-Y1')), findsOneWidget);
    final size = tester.getSize(find.byType(BoardView));
    final placements = BoardArtPainter.tokenPlacements(
      stateOf(tester),
      {0},
      size,
    );
    final y1 = placements.firstWhere((p) => p.id == 'Y1');
    final y2 = placements.firstWhere((p) => p.id == 'Y2');
    expect(
      y1.radius / y2.radius,
      closeTo(BoardArtPainter.legalScale, .01),
    );
    expect(tester.takeException(), isNull);
  });

  testWidgets('Mic button is disabled with a Settings tooltip when mic is off', (
    tester,
  ) async {
    final rooms = RoomFixture();
    final session = RoomSession(rooms, rooms.snapshot());
    final social = SocialSession(
      _FeedbackCommunication(),
      transport: _FeedbackTransport(),
    );
    final recording = _Recording();
    final feedback = recording.feedback(
      settings: const AppSettings(microphone: false),
    );
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: rooms.current,
          newMatch: () => throw StateError('No local rematch'),
          rollDice: () => throw StateError('Client dice forbidden'),
          online: session,
          social: social,
          feedback: feedback,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 400));
    expect(social.micAllowed, isFalse);
    // find.byTooltip matches the Tooltip widget itself, and the remote
    // player's mic badge also carries a 'Mic Off' tooltip, so match the
    // button directly.
    final micButton = find.byWidgetPredicate(
      (widget) =>
          widget is IconButton &&
          widget.tooltip == 'Microphone is off in Settings',
    );
    expect(micButton, findsOneWidget);
    expect(tester.widget<IconButton>(micButton).onPressed, isNull);
    // Speaker and chat stay available.
    expect(find.byTooltip('Speaker Off'), findsOneWidget);
    expect(find.byTooltip('Open Match Chat'), findsOneWidget);
    expect(tester.takeException(), isNull);
    // The screen owns disposal of the injected session and social on
    // unmount; disposing them again here would double-dispose.
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Mic button stays enabled when mic is allowed in Settings', (
    tester,
  ) async {
    final rooms = RoomFixture();
    final session = RoomSession(rooms, rooms.snapshot());
    final social = SocialSession(
      _FeedbackCommunication(),
      transport: _FeedbackTransport(),
    );
    final recording = _Recording();
    final feedback = recording.feedback();
    await tester.pumpWidget(
      MaterialApp(
        home: GameScreen(
          initial: rooms.current,
          newMatch: () => throw StateError('No local rematch'),
          rollDice: () => throw StateError('Client dice forbidden'),
          online: session,
          social: social,
          feedback: feedback,
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 400));
    expect(social.micAllowed, isTrue);
    final micButton = find.byWidgetPredicate(
      (widget) => widget is IconButton && widget.tooltip == 'Mic Off',
    );
    expect(micButton, findsOneWidget);
    expect(tester.widget<IconButton>(micButton).onPressed, isNotNull);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
