import 'dart:async';

import 'package:flutter/services.dart';

import '../core/rules/match_state.dart';
import 'settings_store.dart';

/// Sound and haptic feedback driven by the Settings toggles (FR-043).
///
/// There is no audio package or audio asset in the repo, so sound and
/// vibration use only built-in Flutter channels: [SystemSound] for a click
/// and [HapticFeedback] for light/heavy impacts. Both are wrapped so a
/// platform-channel error can never escape into the game — the same
/// swallow-errors approach [SettingsStore.load] uses for storage.
///
/// Music has no source yet: no music asset or engine exists, so
/// [startMusic]/[stopMusic] are documented no-ops until one is added.
/// Music-off therefore trivially means no music today, and music-on
/// changes nothing audible yet.
typedef SoundPlayer = void Function();
typedef HapticPlayer = void Function();

class GameFeedback {
  GameFeedback({
    SettingsStore? store,
    SoundPlayer? playSound,
    HapticPlayer? vibrate,
    HapticPlayer? vibrateHeavy,
  }) : _playSound = playSound ?? _playClick,
       _vibrate = vibrate ?? _lightImpact,
       _vibrateHeavy = vibrateHeavy ?? _heavyImpact {
    _store = store;
  }

  late final SettingsStore? _store;
  final SoundPlayer _playSound;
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

  /// A die was rolled: a click, plus a light haptic.
  void diceRolled() {
    if (soundOn) _playSound();
    if (vibrationOn) _vibrate();
  }

  /// A token moved: a click, plus a light haptic — or a heavy haptic
  /// when the move captured an opponent's token.
  void tokenMoved({required bool captured}) {
    if (soundOn) _playSound();
    if (vibrationOn) {
      if (captured) {
        _vibrateHeavy();
      } else {
        _vibrate();
      }
    }
  }

  /// No music source exists yet, so starting music is a no-op. Kept as a
  /// named gate so the music toggle has somewhere to land when a music
  /// engine is added, instead of the toggle silently doing nothing.
  void startMusic() {}

  /// No music source exists yet, so stopping music is a no-op.
  void stopMusic() {}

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
  void onStateChanged(MatchState oldState, MatchState newState) {
    final newEvents = newState.events.length > oldState.events.length
        ? newState.events.sublist(oldState.events.length)
        : const <RuleEvent>[];
    var rolled = false;
    var moved = false;
    var captured = false;
    for (final event in newEvents) {
      switch (event.type) {
        case 'DIE_ROLLED':
          rolled = true;
        case 'TOKEN_MOVED':
          moved = true;
        case 'TOKEN_CAPTURED':
        case 'PAIR_BREAK_CAPTURE':
          captured = true;
      }
    }
    // A transition that moved a token without a readable event log (for
    // example a server snapshot whose log restarted) still feeds back
    // from the progress change itself.
    if (!moved && newEvents.isEmpty && _progressChanged(oldState, newState)) {
      moved = true;
    }
    if (rolled) diceRolled();
    if (moved) tokenMoved(captured: captured);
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

  static void _playClick() {
    try {
      SystemSound.play(SystemSoundType.click).then((_) {}, onError: (_) {});
    } catch (_) {}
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
