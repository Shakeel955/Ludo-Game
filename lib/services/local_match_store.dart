import 'package:shared_preferences/shared_preferences.dart';

import '../core/rules/match_codec.dart';
import '../core/rules/match_state.dart';

abstract interface class SnapshotBackend {
  Future<String?> read(String key);
  Future<void> write(String key, String value);
  Future<void> remove(String key);
}

class PreferencesBackend implements SnapshotBackend {
  // Keep construction safe on platforms without a registered preferences plugin.
  SharedPreferencesAsync get preferences => SharedPreferencesAsync();
  @override
  Future<String?> read(String key) => preferences.getString(key);
  @override
  Future<void> write(String key, String value) =>
      preferences.setString(key, value);
  @override
  Future<void> remove(String key) => preferences.remove(key);
}

class LocalMatchStore {
  LocalMatchStore({SnapshotBackend? backend})
    : backend = backend ?? PreferencesBackend();
  final SnapshotBackend backend;
  static const primary = 'ludo.snapshot.v1', backup = 'ludo.snapshot.backup.v1';
  Future<void> _writes = Future.value();
  bool recoveredBackup = false;
  bool corrupt = false;
  Future<MatchState?> load() async {
    await _writes;
    var foundInvalid = false;
    for (final key in [primary, backup]) {
      final raw = await backend.read(key);
      if (raw == null) continue;
      try {
        final state = MatchCodec.decode(raw);
        if (state.phase == TurnPhase.finished) return null;
        recoveredBackup = key == backup;
        if (recoveredBackup) await backend.write(primary, raw);
        return state;
      } on FormatException {
        foundInvalid = true;
      }
    }
    corrupt = foundInvalid;
    return null;
  }

  Future<void> save(MatchState state) => _enqueue(() async {
    final encoded = MatchCodec.encode(state);
    MatchCodec.decode(encoded);
    final previous = await backend.read(primary);
    if (previous != null) {
      try {
        MatchCodec.decode(previous);
        await backend.write(backup, previous);
      } on FormatException {
        /* Keep a valid existing backup. */
      }
    }
    await backend.write(primary, encoded);
    if (state.phase == TurnPhase.finished) await backend.write(backup, encoded);
  });
  Future<void> clear() => _enqueue(() async {
    await backend.remove(backup);
    await backend.remove(primary);
  });
  Future<void> _enqueue(Future<void> Function() operation) {
    final result = _writes.then((_) => operation());
    _writes = result.catchError((Object _) {});
    return result;
  }
}
