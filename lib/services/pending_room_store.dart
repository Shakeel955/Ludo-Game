import 'package:flutter/foundation.dart' show kIsWeb;

import 'local_match_store.dart';

/// AT-05 pending-room resume: a room code that arrived (deep link) while
/// the player was signed out is kept here so sign-in can return them to
/// the Join Room screen with the code prefilled.
///
/// The format rule is the same one the room handler enforces server-side
/// (`INVALID_CODE` in supabase/functions/room/index.ts) and the join form
/// checks client-side: exactly six uppercase letters/digits.
final RegExp roomCodePattern = RegExp(r'^[A-Z0-9]{6}$');

/// Normalizes raw input to a room code, or returns null when it is not a
/// valid six-character code.
String? normalizeRoomCode(String? raw) {
  if (raw == null) return null;
  final code = raw.trim().toUpperCase();
  return roomCodePattern.hasMatch(code) ? code : null;
}

/// Extracts a valid room code from an invite link, or returns null when
/// the link is not a join link or its code is malformed.
///
/// Accepted forms:
/// - `ludogame://join/<CODE>` (custom scheme, host `join`)
/// - `https://<any-host>/join/<CODE>` (web link; verified App Links need
///   a real domain + assetlinks, which is a G-TECH/G-BACKEND decision —
///   the parser accepts the path form regardless of host)
String? roomCodeFromLink(Uri uri) {
  final segments = uri.pathSegments.where((s) => s.isNotEmpty).toList();
  if (uri.scheme == 'ludogame') {
    if (uri.host != 'join' || segments.isEmpty) return null;
    return normalizeRoomCode(segments.first);
  }
  if (uri.scheme == 'https' || uri.scheme == 'http') {
    final joinIndex = segments.indexOf('join');
    if (joinIndex < 0 || joinIndex + 1 >= segments.length) return null;
    return normalizeRoomCode(segments[joinIndex + 1]);
  }
  return null;
}

/// The shareable invite link for a room code (FR-015, AT-05), which
/// [roomCodeFromLink] parses back to the same code. The code is trimmed
/// and uppercased.
///
/// On the web build the link is `https://<this site>/join/<CODE>` (the
/// site the player is on, e.g. the Vercel deployment), so a friend can
/// open it in any browser; elsewhere it is the app's custom scheme
/// `ludogame://join/<CODE>`. [webBase] overrides the page URL in tests.
String inviteLinkForCode(String code, {Uri? webBase}) {
  final normalized = code.trim().toUpperCase();
  final base = webBase ?? (kIsWeb ? Uri.base : null);
  if (base != null && (base.scheme == 'https' || base.scheme == 'http')) {
    return Uri(
      scheme: base.scheme,
      host: base.host,
      port: base.hasPort ? base.port : null,
      path: '/join/$normalized',
    ).toString();
  }
  return Uri(scheme: 'ludogame', host: 'join', path: '/$normalized').toString();
}

/// Persists one pending room code with [SharedPreferencesAsync], following
/// the storage pattern in `local_match_store.dart` / `settings_store.dart`
/// (injectable [SnapshotBackend], `ludo.*.v1` key). No new package.
class PendingRoomStore {
  PendingRoomStore({SnapshotBackend? backend})
    : backend = backend ?? PreferencesBackend();

  final SnapshotBackend backend;

  static const key = 'ludo.pending-room.v1';

  /// Saves [code] (normalized). Invalid codes are ignored.
  Future<void> save(String code) async {
    final normalized = normalizeRoomCode(code);
    if (normalized == null) return;
    await backend.write(key, normalized);
  }

  /// Returns the saved pending code, or null when there is none, storage
  /// is unavailable, or the saved value is not a valid code.
  Future<String?> load() async {
    try {
      return normalizeRoomCode(await backend.read(key));
    } catch (_) {
      return null;
    }
  }

  Future<void> clear() async {
    try {
      await backend.remove(key);
    } catch (_) {
      // Storage unavailable: nothing to clear.
    }
  }
}
