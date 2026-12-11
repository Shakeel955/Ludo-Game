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

  /// Each sound keeps its players loaded: the file is set ONCE and every
  /// play just rewinds and resumes (reloading the file on each play was
  /// slow and made rapid sounds stutter). Step ticks fire several times a
  /// second, so they rotate through a small pool.
  final _sfx = <Sfx, List<Future<AudioPlayer>>>{};
  final _next = <Sfx, int>{};
  AudioPlayer? _music;
  bool _musicWanted = false;

  static int _poolSize(Sfx sfx) => sfx == Sfx.move ? 3 : 1;

  Future<AudioPlayer> _load(Sfx sfx) async {
    final player = AudioPlayer();
    await player.setReleaseMode(ReleaseMode.stop);
    await player.setVolume(_volume[sfx]!);
    await player.setSource(AssetSource('audio/${sfx.name}.wav'));
    return player;
  }

  @override
  void play(Sfx sfx) {
    _guard(() async {
      final pool = _sfx[sfx] ??= [
        for (var i = 0; i < _poolSize(sfx); i++) _load(sfx),
      ];
      final index = (_next[sfx] ?? 0) % pool.length;
      _next[sfx] = index + 1;
      final player = await pool[index];
      await player.seek(Duration.zero);
      await player.resume();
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
