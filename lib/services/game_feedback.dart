import 'dart:async';

import 'package:flutter/services.dart';

import '../core/rules/match_state.dart';
import 'game_audio.dart';
import 'settings_store.dart';

/// Sound, music and haptic feedback driven by the Settings toggles (FR-043).
///
/// Sound effects and the music loop are original WAV assets played through
/// [GameAudio] (see `tool/make_audio.mjs`). Vibration uses
/// [HapticFeedback]. Every output is wrapped so a platform error can never
/// escape into the game — the same swallow-errors approach
/// [SettingsStore.load] uses for storage.
typedef SoundPlayer = void Function();
typedef HapticPlayer = void Function();

class GameFeedback {
  GameFeedback({
    SettingsStore? store,
    SoundPlayer? playSound,
    GameAudio? audio,
    HapticPlayer? vibrate,
    HapticPlayer? vibrateHeavy,
  }) : _playSound = playSound, // ignore: prefer_initializing_formals
       _audio = audio ?? defaultAudio,
       _vibrate = vibrate ?? _lightImpact,
       _vibrateHeavy = vibrateHeavy ?? _heavyImpact {
    _store = store;
  }

  /// The audio used when none is injected. Silent until `main()` switches
  /// it to the real players, so widget tests never touch audio plugins.
  static GameAudio defaultAudio = const SilentAudio();

  late final SettingsStore? _store;

  /// Test hook: when set, every sound effect calls this instead of audio.
  final SoundPlayer? _playSound;
  final GameAudio _audio;
  final HapticPlayer _vibrate;
  final HapticPlayer _vibrateHeavy;

  AppSettings _settings = const AppSettings();

  bool get soundOn => _settings.sound;
  bool get musicOn => _settings.music;
  bool get vibrationOn => _settings.vibration;
  bool get reduceMotion => _settings.reducedMotion;
  bool get microphoneAllowed => _settings.microphone;

  AppSettings get settings => _settings;

  /// Loads the saved settings; never throws — storage errors fall back
  /// to the [AppSettings] defaults.
  Future<void> load() async {
    try {
      _settings = await _store?.load() ?? const AppSettings();
    } catch (_) {
      _settings = const AppSettings();
    }
  }

  /// Re-reads the saved settings (same as [load]).
  Future<void> refresh() => load();

  /// Replaces the settings in memory, synchronously. Used by tests and
  /// by callers that already hold loaded settings.
  void updateSettings(AppSettings settings) {
    _settings = settings;
  }

  void _sound(Sfx sfx) {
    if (!soundOn) return;
    final hook = _playSound;
    if (hook != null) {
      hook();
    } else {
      _audio.play(sfx);
    }
  }

  /// A die was rolled: the dice rattle, plus a light haptic.
  void diceRolled() {
    _sound(Sfx.dice);
    if (vibrationOn) _vibrate();
  }

  /// A token moved: a step sound and light haptic — or the capture sound
  /// and a heavy haptic when it captured; a chime when it reached home.
  ///
  /// [landing] is how long the goti takes to reach the square. A capture
  /// plays a step now and the hit (sound + heavy haptic) when it lands,
  /// so the smack matches the moment the goti is struck.
  void tokenMoved({
    required bool captured,
    bool finished = false,
    Duration landing = Duration.zero,
    int steps = 1,
  }) {
    if (landing > Duration.zero) {
      // One soft tick per square as the goti hops (like a real board),
      // then the landing: the hit on a capture, the chime at home.
      _landingTimer?.cancel();
      final hops = steps < 1 ? 1 : steps;
      final hop = landing ~/ hops;
      var done = 0;
      void land() {
        if (captured) {
          _sound(Sfx.capture);
          if (vibrationOn) _vibrateHeavy();
        } else {
          _sound(finished ? Sfx.home : Sfx.move);
          if (vibrationOn) _vibrate();
        }
      }

      if (hops == 1 || hop <= Duration.zero) {
        _landingTimer = Timer(landing, () {
          _landingTimer = null;
          land();
        });
        return;
      }
      _landingTimer = Timer.periodic(hop, (timer) {
        done++;
        if (done >= hops) {
          timer.cancel();
          _landingTimer = null;
          land();
        } else {
          _sound(Sfx.move);
        }
      });
      return;
    }
    _sound(
      captured
          ? Sfx.capture
          : finished
          ? Sfx.home
          : Sfx.move,
    );
    if (vibrationOn) {
      if (captured) {
        _vibrateHeavy();
      } else {
        _vibrate();
      }
    }
  }

  Timer? _landingTimer;

  /// Drops a capture hit still waiting for its goti to land (the game
  /// screen was closed).
  void cancelPending() {
    _landingTimer?.cancel();
    _landingTimer = null;
  }

  /// The match ended with a winner: the win fanfare.
  void matchWon() {
    _sound(Sfx.win);
    if (vibrationOn) _vibrateHeavy();
  }

  /// Starts the background music loop if the Music setting is on.
  void startMusic() {
    if (musicOn) _audio.startMusic();
  }

  void stopMusic() => _audio.stopMusic();

  /// The duration to use for a motion of [normal] length. Reduced motion
  /// collapses it to zero, so one-shot animations (die tumble, turn
  /// pulse, legal-token pop) are skipped rather than played.
  Duration animationDuration(Duration normal) =>
      reduceMotion ? Duration.zero : normal;

  /// The single feedback choke point for state transitions. All local,
  /// AI and online transitions flow through `GameScreen._apply`, so one
  /// call here covers them all. New events are the ones appended after
  /// [oldState]'s event log; a die roll feeds back once, and a token
  /// move feeds back once even when it also captures or finishes.
  void onStateChanged(
    MatchState oldState,
    MatchState newState, {
    Duration landing = Duration.zero,
    int steps = 1,
  }) {
    final newEvents = newState.events.length > oldState.events.length
        ? newState.events.sublist(oldState.events.length)
        : const <RuleEvent>[];
    var rolled = false;
    var moved = false;
    var captured = false;
    var finished = false;
    var won = false;
    for (final event in newEvents) {
      switch (event.type) {
        case 'DIE_ROLLED':
          rolled = true;
        case 'TOKEN_MOVED':
          moved = true;
        case 'TOKEN_CAPTURED':
        case 'PAIR_BREAK_CAPTURE':
          captured = true;
        case 'TOKEN_FINISHED':
          finished = true;
        case 'MATCH_FINISHED':
          won = true;
      }
    }
    // A transition that moved a token without a readable event log (for
    // example a server snapshot whose log restarted) still feeds back
    // from the progress change itself.
    if (!moved && newEvents.isEmpty && _progressChanged(oldState, newState)) {
      moved = true;
    }
    if (rolled) diceRolled();
    if (won) {
      matchWon();
    } else if (moved) {
      tokenMoved(
        captured: captured,
        finished: finished,
        landing: landing,
        steps: steps,
      );
    }
  }

  static bool _progressChanged(MatchState oldState, MatchState newState) {
    if (oldState.players.length != newState.players.length) return true;
    for (var i = 0; i < oldState.players.length; i++) {
      final before = oldState.players[i].progress;
      final after = newState.players[i].progress;
      for (var t = 0; t < 4; t++) {
        if (before[t] != after[t]) return true;
      }
    }
    return false;
  }

  static void _lightImpact() {
    try {
      HapticFeedback.lightImpact().then((_) {}, onError: (_) {});
    } catch (_) {}
  }

  static void _heavyImpact() {
    try {
      HapticFeedback.heavyImpact().then((_) {}, onError: (_) {});
    } catch (_) {}
  }
}
