import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/services/game_audio.dart';
import 'package:ludo_mobile/services/game_feedback.dart';
import 'package:ludo_mobile/services/settings_store.dart';

class RecordingAudio implements GameAudio {
  final played = <Sfx>[];
  var music = false;
  @override
  void play(Sfx sfx) => played.add(sfx);
  @override
  void startMusic() => music = true;
  @override
  void stopMusic() => music = false;
}

/// FR-043: the Sound and Music settings drive real audio — a distinct
/// effect per event and a background loop — and switch it off when off.
void main() {
  GameFeedback feedback(RecordingAudio audio, AppSettings settings) =>
      GameFeedback(audio: audio, vibrate: () {}, vibrateHeavy: () {})
        ..updateSettings(settings);

  test('Each event plays its own sound effect', () {
    final audio = RecordingAudio();
    final f = feedback(audio, const AppSettings());
    var s = MatchState(
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Red',
          progress: const [0, 55, 56, 56],
          hasCaptured: true,
        ),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow'),
      ],
      requiresHandoff: false,
    );
    var next = LudoRules.roll(s, 2, actor: PlayerColor.red);
    f.onStateChanged(s, next);
    expect(audio.played, [Sfx.dice]);
    s = next;
    next = LudoRules.move(
      s,
      actor: PlayerColor.red,
      rollId: s.pending.single.id,
      token: 0,
    );
    f.onStateChanged(s, next);
    expect(audio.played.last, Sfx.move);
    // Token home: the chime.
    s = MatchState(
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Red',
          progress: const [0, 55, 56, 50],
          hasCaptured: true,
        ),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow'),
      ],
      requiresHandoff: false,
    );
    next = LudoRules.roll(s, 1, actor: PlayerColor.red);
    s = next;
    next = LudoRules.move(
      s,
      actor: PlayerColor.red,
      rollId: s.pending.single.id,
      token: 1,
    );
    f.onStateChanged(s, next);
    expect(audio.played.last, Sfx.home);
    // Last token home ends a 2-player match: the win fanfare.
    s = MatchState(
      players: [
        PlayerState(
          color: PlayerColor.red,
          name: 'Red',
          progress: const [56, 55, 56, 56],
          hasCaptured: true,
        ),
        PlayerState(color: PlayerColor.yellow, name: 'Yellow'),
      ],
      requiresHandoff: false,
    );
    s = LudoRules.roll(s, 1, actor: PlayerColor.red);
    next = LudoRules.move(
      s,
      actor: PlayerColor.red,
      rollId: s.pending.single.id,
      token: 1,
    );
    expect(next.phase, TurnPhase.finished);
    f.onStateChanged(s, next);
    expect(audio.played.last, Sfx.win);
  });

  test('Capture plays the capture sound', () {
    final audio = RecordingAudio();
    final f = feedback(audio, const AppSettings());
    // Yellow's token sits 2 squares ahead of Red's on a non-safe square.
    var s = MatchState(
      players: [
        PlayerState(color: PlayerColor.red, name: 'Red', progress: const [2, -1, -1, -1]),
        PlayerState(
          color: PlayerColor.yellow,
          name: 'Yellow',
          progress: const [30, -1, -1, -1],
        ),
      ],
      requiresHandoff: false,
    );
    s = LudoRules.roll(s, 2, actor: PlayerColor.red);
    final next = LudoRules.move(
      s,
      actor: PlayerColor.red,
      rollId: s.pending.single.id,
      token: 0,
    );
    expect(next.events.any((e) => e.type == 'TOKEN_CAPTURED'), isTrue);
    f.onStateChanged(s, next);
    expect(audio.played.last, Sfx.capture);
  });

  test('Sound off plays nothing; music follows the Music setting', () {
    final audio = RecordingAudio();
    final f = feedback(
      audio,
      const AppSettings(sound: false, music: false),
    );
    f.diceRolled();
    f.tokenMoved(captured: true);
    f.matchWon();
    expect(audio.played, isEmpty);
    f.startMusic();
    expect(audio.music, isFalse);
    f.updateSettings(const AppSettings(music: true));
    f.startMusic();
    expect(audio.music, isTrue);
    f.stopMusic();
    expect(audio.music, isFalse);
  });
}
