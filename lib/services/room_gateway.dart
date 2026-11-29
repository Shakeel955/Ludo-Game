import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../core/rules/board_geometry.dart';
import '../core/rules/match_codec.dart';
import '../core/rules/match_state.dart';

class RoomMember {
  const RoomMember({
    required this.id,
    required this.color,
    required this.username,
    required this.connected,
    this.avatarUrl,
    this.micOn = false,
    this.ready = false,
  });
  final String id, username;
  final PlayerColor color;
  final bool connected;
  final String? avatarUrl;
  final bool micOn;

  /// FR-015/016: human Ready state in a waiting private room. The
  /// host cannot start until every human member is Ready.
  final bool ready;
}

class RoomSnapshot {
  const RoomSnapshot({
    required this.id,
    required this.code,
    required this.hostId,
    required this.count,
    required this.mode,
    required this.members,
    this.matchId,
    this.state,
    this.deadline,
    this.serverTime,
    this.roomVersion = 0,
  });
  final String id, code, hostId;
  final int count;

  /// Server room version, sent back as expectedVersion on Ready
  /// toggles so a stale lobby cannot overwrite a newer state.
  final int roomVersion;
  final MatchMode mode;
  final List<RoomMember> members;
  final String? matchId;
  final MatchState? state;
  final DateTime? deadline;
  final DateTime? serverTime;
  RoomSnapshot withCommittedState(MatchState next) => RoomSnapshot(
    id: id,
    code: code,
    hostId: hostId,
    count: count,
    mode: mode,
    members: members,
    matchId: matchId,
    state: next,
    // The next fetch supplies the authoritative deadline for this version.
    serverTime: serverTime,
    roomVersion: roomVersion,
  );
  factory RoomSnapshot.fromJson(Map<String, dynamic> data) {
    final room = data['room'] as Map;
    final game = data['match'] as Map?;
    return RoomSnapshot(
      id: room['id'] as String,
      code: room['code'] as String,
      hostId: room['host_id'] as String,
      count: room['player_count'] as int,
      mode: MatchMode.values.byName(room['mode'] as String),
      members: List.unmodifiable(
        (data['members'] as List).map(
          (m) => RoomMember(
            id: m['user_id'] as String,
            color: PlayerColor.values.byName(m['color'] as String),
            username: m['username'] is String
                ? m['username'] as String
                : 'Player',
            connected: m['connected'] == true,
            avatarUrl: m['avatarUrl'] as String?,
              micOn: m['mic_on'] == true && m['connected'] == true,
            ready: m['is_ready'] == true,
          ),
        ),
      ),
      matchId: game?['id'] as String?,
      state: game == null
          ? null
          : MatchCodec.decode(
              jsonEncode({'schema': 1, 'state': game['state']}),
            ),
      deadline: game?['action_deadline'] == null
          ? null
          : DateTime.parse(game!['action_deadline'] as String),
      serverTime: data['serverTime'] is String
          ? DateTime.parse(data['serverTime'] as String)
          : null,
      roomVersion: room['version'] is int ? room['version'] as int : 0,
    );
  }
}

abstract class RoomGateway {
  String get userId;
  Future<RoomSnapshot?> resume();
  Future<RoomSnapshot> create(int count, MatchMode mode);
  Future<RoomSnapshot> join(String code);
  Future<RoomSnapshot> get(String id);
  Future<RoomSnapshot> setReady(String id, bool ready, int expectedVersion);
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates});
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates);
  Future<void> presence(String id, String operation);
  Future<MatchState> action(
    String id,
    String operation,
    String actionId,
    int version, {
    int? rollId,
    int? token,
  });
  Stream<void> watch(String id);
}

class SupabaseRooms implements RoomGateway {
  SupabaseRooms(this.client);
  final SupabaseClient client;
  @override
  String get userId => client.auth.currentUser!.id;
  Future<Map<String, dynamic>> _request(Map<String, Object?> body) async {
    final response = await client.functions.invoke('room', body: body);
    if (response.status != 200 || response.data is! Map) {
      throw StateError('Room unavailable');
    }
    return Map<String, dynamic>.from(response.data as Map);
  }

  Future<RoomSnapshot> _snapshot(Map<String, Object?> body) async =>
      RoomSnapshot.fromJson(await _request(body));
  @override
  Future<RoomSnapshot?> resume() async {
    final data = await _request({'operation': 'resume'});
    return data['room'] == null ? null : RoomSnapshot.fromJson(data);
  }

  @override
  Future<RoomSnapshot> create(int count, MatchMode mode) => _snapshot({
    'operation': 'create',
    'playerCount': count,
    'mode': mode.name,
  });
  @override
  Future<RoomSnapshot> join(String code) =>
      _snapshot({'operation': 'join', 'code': code.trim().toUpperCase()});
  @override
  Future<RoomSnapshot> get(String id) =>
      _snapshot({'operation': 'get', 'roomId': id});
  @override
  Future<RoomSnapshot> setReady(String id, bool ready, int expectedVersion) =>
      _snapshot({
        'operation': 'setReady',
        'roomId': id,
        'ready': ready,
        'expectedVersion': expectedVersion,
      });
  @override
  Future<RoomSnapshot> startMatch(String id, {List<String>? teammates}) =>
      _snapshot({
        'operation': 'start',
        'roomId': id,
        'teammates': ?teammates,
      });
  @override
  Future<RoomSnapshot> confirmTeams(String id, List<String> teammates) =>
      _snapshot({
        'operation': 'confirmTeams',
        'roomId': id,
        'teammates': teammates,
      });
  @override
  Future<void> presence(String id, String operation) async {
    await _request({'operation': operation, 'roomId': id});
  }

  @override
  Future<MatchState> action(
    String id,
    String operation,
    String actionId,
    int version, {
    int? rollId,
    int? token,
  }) async {
    final result = await _request({
      'operation': operation,
      'roomId': id,
      'actionId': actionId,
      'expectedVersion': version,
      'rollId': ?rollId,
      'token': ?token,
    });
    return MatchCodec.decode(
      jsonEncode({'schema': 1, 'state': result['state']}),
    );
  }

  @override
  Stream<void> watch(String id) {
    late RealtimeChannel channel;
    late StreamController<void> events;
    events = StreamController<void>.broadcast(
      onListen: () {
        channel = client.channel('private-room:$id');
        for (final table in ['rooms', 'room_members', 'matches']) {
          channel.onPostgresChanges(
            event: PostgresChangeEvent.all,
            schema: 'public',
            table: table,
            filter: PostgresChangeFilter(
              type: PostgresChangeFilterType.eq,
              column: table == 'rooms' ? 'id' : 'room_id',
              value: id,
            ),
            callback: (_) {
              if (!events.isClosed) events.add(null);
            },
          );
        }
        channel.subscribe();
      },
      onCancel: () async {
        await client.removeChannel(channel);
      },
    );
    return events.stream;
  }
}

/// Holds server snapshots only. It never rolls dice or applies rules locally.
class RoomSession extends ChangeNotifier {
  RoomSession(
    this.gateway,
    this.snapshot, {
    this.pollInterval = const Duration(seconds: 2),
    this.heartbeatInterval = const Duration(seconds: 10),
  });
  final RoomGateway gateway;
  final Duration pollInterval, heartbeatInterval;
  RoomSnapshot snapshot;
  bool busy = false, reconnecting = false;
  String? error;
  Timer? _poll, _heartbeat;
  StreamSubscription<void>? _events;
  bool _refreshing = false, _disposed = false;
  final _sinceSync = Stopwatch()..start();
  int? get remainingSeconds {
    final deadline = snapshot.deadline;
    if (deadline == null) return null;
    return (deadline
                .difference(snapshot.serverTime ?? DateTime.now())
                .inSeconds -
            _sinceSync.elapsed.inSeconds)
        .clamp(0, 30);
  }

  PlayerColor get localColor =>
      snapshot.members.singleWhere((m) => m.id == gateway.userId).color;
  MatchState? get state => snapshot.state;
  void start() {
    if (_poll != null || _disposed) return;
    _events = gateway
        .watch(snapshot.id)
        .listen((_) => refresh(), onError: (_) => refresh());
    _poll = Timer.periodic(pollInterval, (_) => refresh());
    _heartbeat = Timer.periodic(
      heartbeatInterval,
      (_) => _presence('heartbeat'),
    );
    _presence('heartbeat');
  }

  void _publish(RoomSnapshot next) {
    if (_disposed) return;
    if (next.id != snapshot.id ||
        (next.state?.version ?? -1) < (state?.version ?? -1)) {
      return;
    }
    snapshot = next;
    _sinceSync.reset();
    reconnecting = false;
    error = null;
    notifyListeners();
  }

  Future<void> refresh() async {
    if (_refreshing || _disposed) return;
    _refreshing = true;
    try {
      _publish(await gateway.get(snapshot.id));
    } catch (_) {
      if (!_disposed) {
        reconnecting = true;
        notifyListeners();
      }
    } finally {
      _refreshing = false;
    }
  }

  Future<void> _presence(String operation) async {
    try {
      await gateway.presence(snapshot.id, operation);
    } catch (_) {
      if (!_disposed) {
        reconnecting = true;
        notifyListeners();
      }
    }
  }

  Future<void> disconnect() => _presence('disconnect');
  Future<void> pause() async {
    _poll?.cancel();
    _heartbeat?.cancel();
    _poll = null;
    _heartbeat = null;
    await _events?.cancel();
    _events = null;
    await disconnect();
  }

  Future<void> reconnect() async {
    await _presence('heartbeat');
    await refresh();
  }

  Future<void> confirmTeams(List<String> teammates) async {
    if (busy) return;
    busy = true;
    notifyListeners();
    try {
      _publish(await gateway.confirmTeams(snapshot.id, teammates));
    } catch (_) {
      if (!_disposed) error = 'Could not confirm teams. Please retry.';
    } finally {
      if (!_disposed) {
        busy = false;
        notifyListeners();
      }
    }
  }

  /// FR-015/016: toggle own Ready state (version-checked server-side).
  Future<void> setReady(bool ready) async {
    if (busy) return;
    busy = true;
    notifyListeners();
    try {
      _publish(
        await gateway.setReady(snapshot.id, ready, snapshot.roomVersion),
      );
    } catch (_) {
      if (!_disposed) {
        error = 'Could not update Ready. Refreshing the room.';
      }
      await refresh();
    } finally {
      if (!_disposed) {
        busy = false;
        notifyListeners();
      }
    }
  }

  /// FR-016: host-only start; the server rejects it until the room is
  /// full and every human is Ready.
  Future<void> startMatch({List<String>? teammates}) async {
    if (busy) return;
    busy = true;
    notifyListeners();
    try {
      _publish(
        await gateway.startMatch(snapshot.id, teammates: teammates),
      );
    } catch (_) {
      if (!_disposed) {
        error = 'Could not start yet. Everyone must be Ready first.';
      }
      await refresh();
    } finally {
      if (!_disposed) {
        busy = false;
        notifyListeners();
      }
    }
  }

  Future<void> send(
    String operation, {
    required String actionId,
    int? rollId,
    int? token,
  }) async {
    if (busy || reconnecting || state == null || _disposed) return;
    busy = true;
    notifyListeners();
    try {
      final committed = await gateway.action(
        snapshot.id,
        operation,
        actionId,
        state!.version,
        rollId: rollId,
        token: token,
      );
      _publish(snapshot.withCommittedState(committed));
      // Fetch the committed room snapshot; no optimistic token/dice updates.
      await refresh();
    } catch (_) {
      if (!_disposed) {
        error = 'The action could not be confirmed. Refreshing the match.';
      }
      await refresh();
    } finally {
      if (!_disposed) {
        busy = false;
        notifyListeners();
      }
    }
  }

  Future<void> leave() async {
    if (state != null &&
        state!.phase != TurnPhase.finished &&
        !state!.forfeitRanks.containsKey(localColor)) {
      throw StateError('Forfeit first');
    }
    await gateway.presence(snapshot.id, 'leave');
  }

  @override
  void dispose() {
    _disposed = true;
    _poll?.cancel();
    _heartbeat?.cancel();
    _events?.cancel();
    super.dispose();
  }
}
