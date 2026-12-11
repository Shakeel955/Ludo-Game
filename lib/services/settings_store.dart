import 'package:shared_preferences/shared_preferences.dart';

/// Persistent app preferences (FR-043 / UI-14).
///
/// Stored with [SharedPreferencesAsync], following the pattern used by
/// [PreferencesBackend] in `local_match_store.dart`. Sound, music,
/// vibration and microphone default to on; reduced motion defaults to off
/// so the approved board animations stay on unless the player asks for
/// less movement.
class AppSettings {
  const AppSettings({
    this.sound = true,
    this.music = false,
    this.vibration = true,
    this.reducedMotion = false,
    this.microphone = true,
  });

  final bool sound;
  final bool music;
  final bool vibration;
  final bool reducedMotion;
  final bool microphone;

  AppSettings copyWith({
    bool? sound,
    bool? music,
    bool? vibration,
    bool? reducedMotion,
    bool? microphone,
  }) => AppSettings(
    sound: sound ?? this.sound,
    music: music ?? this.music,
    vibration: vibration ?? this.vibration,
    reducedMotion: reducedMotion ?? this.reducedMotion,
    microphone: microphone ?? this.microphone,
  );

  @override
  bool operator ==(Object other) =>
      other is AppSettings &&
      other.sound == sound &&
      other.music == music &&
      other.vibration == vibration &&
      other.reducedMotion == reducedMotion &&
      other.microphone == microphone;

  @override
  int get hashCode =>
      Object.hash(sound, music, vibration, reducedMotion, microphone);
}

abstract interface class SettingsBackend {
  Future<bool?> readBool(String key);
  Future<void> writeBool(String key, bool value);
}

class PreferencesSettingsBackend implements SettingsBackend {
  // Keep construction safe on platforms without a registered preferences
  // plugin, matching PreferencesBackend in local_match_store.dart.
  SharedPreferencesAsync get preferences => SharedPreferencesAsync();

  @override
  Future<bool?> readBool(String key) => preferences.getBool(key);

  @override
  Future<void> writeBool(String key, bool value) =>
      preferences.setBool(key, value);
}

class SettingsStore {
  SettingsStore({SettingsBackend? backend})
    : backend = backend ?? PreferencesSettingsBackend();

  final SettingsBackend backend;

  static const soundKey = 'ludo.settings.sound.v1';
  static const musicKey = 'ludo.settings.music.v1';
  static const vibrationKey = 'ludo.settings.vibration.v1';
  static const reducedMotionKey = 'ludo.settings.reduced-motion.v1';
  static const microphoneKey = 'ludo.settings.microphone.v1';

  /// Loads the saved preferences, falling back to [AppSettings] defaults
  /// when nothing has been saved yet or storage is unavailable.
  Future<AppSettings> load() async {
    try {
      return AppSettings(
        sound: await backend.readBool(soundKey) ?? true,
        music: await backend.readBool(musicKey) ?? false,
        vibration: await backend.readBool(vibrationKey) ?? true,
        reducedMotion: await backend.readBool(reducedMotionKey) ?? false,
        microphone: await backend.readBool(microphoneKey) ?? true,
      );
    } catch (_) {
      return const AppSettings();
    }
  }

  Future<void> save(AppSettings settings) async {
    await backend.writeBool(soundKey, settings.sound);
    await backend.writeBool(musicKey, settings.music);
    await backend.writeBool(vibrationKey, settings.vibration);
    await backend.writeBool(reducedMotionKey, settings.reducedMotion);
    await backend.writeBool(microphoneKey, settings.microphone);
  }
}
