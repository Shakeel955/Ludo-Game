import 'dart:async';

import 'package:audioplayers/audioplayers.dart';

/// The game's sound effects (original assets from `tool/make_audio.mjs`).
enum Sfx { dice, move, capture, home, win }

/// Plays sound effects and the background music loop.
///
/// Every call is fire-and-forget and swallows platform errors, so a
/// missing audio plugin (tests, unsupported platform) or a browser that
/// blocks autoplay can never break the game.
abstract class GameAudio {
  void play(Sfx sfx);
  void startMusic();
  void stopMusic();
}

/// Silent audio for tests and platforms without audio.
class SilentAudio implements GameAudio {
  const SilentAudio();
  @override
  void play(Sfx sfx) {}
  @override
  void startMusic() {}
  @override
  void stopMusic() {}
}

class PlayerAudio implements GameAudio {
  PlayerAudio._();

  /// One shared instance: players are created lazily on first use.
  static final PlayerAudio instance = PlayerAudio._();

  static const _volume = {
    Sfx.dice: 0.9,
    Sfx.move: 0.55,
    Sfx.capture: 1.0,
    Sfx.home: 0.9,
    Sfx.win: 1.0,
  };
  static const _musicVolume = 0.28;

  final _sfx = <Sfx, AudioPlayer>{};
  AudioPlayer? _music;
  bool _musicWanted = false;

  @override
  void play(Sfx sfx) {
    _guard(() async {
      final player = _sfx[sfx] ??= AudioPlayer()
        ..setPlayerMode(PlayerMode.lowLatency);
      await player.stop();
      await player.play(
        AssetSource('audio/${sfx.name}.wav'),
        volume: _volume[sfx],
      );
    });
  }

  @override
  void startMusic() {
    if (_musicWanted) return;
    _musicWanted = true;
    _guard(() async {
      final music = _music ??= AudioPlayer();
      await music.setReleaseMode(ReleaseMode.loop);
      if (!_musicWanted) return;
      await music.play(AssetSource('audio/music.wav'), volume: _musicVolume);
    });
  }

  @override
  void stopMusic() {
    _musicWanted = false;
    final music = _music;
    if (music != null) _guard(music.stop);
  }

  static void _guard(Future<void> Function() action) {
    try {
      unawaited(action().catchError((Object _) {}));
    } catch (_) {}
  }
}
