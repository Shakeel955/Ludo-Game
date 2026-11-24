import 'dart:async';

import 'package:supabase_flutter/supabase_flutter.dart';

import '../core/rules/match_state.dart';
import 'matchmaking_service.dart';

/// Transport for random matchmaking (FR-017/018).
///
/// The app uses [LocalMatchmakingGateway] in dev: tickets live in a
/// [MatchmakingService] in memory and the local matcher pairs compatible
/// tickets. [SupabaseMatchmaking] is the live shape — same seat/team rules
/// enforced by the `matchmaking` edge function — but that function is NOT
/// deployed (see supabase/functions/matchmaking/index.ts and
/// ~/workspace/ludo-matchmaking/STATUS.md). Do not swap the gateway until
/// the migration is applied, the function is deployed, and the owner has
/// signed off the live backend (G-TECH/G-BACKEND).
abstract class MatchmakingGateway {
  String get userId;
  String get displayName;

  /// Creates the caller's one active ticket (FR-018). Throws if the caller
  /// already has an active ticket or the request breaks the seat baseline.
  Future<MatchmakingTicket> enqueue(MatchmakingRequest request);

  /// Cancels the caller's ticket. A cancelled ticket is never matched.
  Future<void> cancel(String ticketId);

  /// Emits the ticket on every status change (searching → matched /
  /// cancelled / timedOut). The current ticket is emitted on listen.
  Stream<MatchmakingTicket> watch(String ticketId);

  MatchmakingTicket? ticket(String ticketId);
}

/// Local/dev gateway: an in-memory [MatchmakingService] plus a 1-second
/// tick that expires tickets and runs the matcher. No network, no keys.
class LocalMatchmakingGateway implements MatchmakingGateway {
  LocalMatchmakingGateway({
    required this.userId,
    required this.displayName,
    MatchmakingService? service,
    this.tickInterval = const Duration(seconds: 1),
  }) : _service = service ?? MatchmakingService();
  @override
  final String userId;
  @override
  final String displayName;
  final MatchmakingService _service;
  final Duration tickInterval;
  final _controllers = <String, StreamController<MatchmakingTicket>>{};
  Timer? _timer;
  bool _disposed = false;

  MatchmakingService get service => _service;

  void _emit(MatchmakingTicket ticket) {
    _controllers[ticket.id]?.add(ticket);
  }

  void _pump() {
    if (_disposed) return;
    _service.expireDue();
    for (final ticket in _service.tickets) {
      _emit(ticket);
    }
    _service.tryMatch();
    for (final ticket in _service.tickets) {
      _emit(ticket);
    }
  }

  void _ensureTimer() {
    _timer ??= Timer.periodic(tickInterval, (_) => _pump());
  }

  @override
  Future<MatchmakingTicket> enqueue(MatchmakingRequest request) async {
    final ticket = _service.createTicket(
      playerId: userId,
      displayName: displayName,
      request: request,
    );
    _ensureTimer();
    _pump();
    return ticket;
  }

  @override
  Future<void> cancel(String ticketId) async {
    _service.cancelTicket(ticketId, userId);
    final ticket = _service.ticket(ticketId);
    if (ticket != null) _emit(ticket);
  }

  @override
  Stream<MatchmakingTicket> watch(String ticketId) {
    final controller = _controllers.putIfAbsent(
      ticketId,
      () => StreamController<MatchmakingTicket>.broadcast(),
    );
    final current = _service.ticket(ticketId);
    if (current != null) {
      // Deliver the current state after listen, like a BehaviorSubject.
      scheduleMicrotask(() {
        if (!controller.isClosed) controller.add(current);
      });
    }
    return controller.stream;
  }

  @override
  MatchmakingTicket? ticket(String ticketId) => _service.ticket(ticketId);

  void dispose() {
    _disposed = true;
    _timer?.cancel();
    for (final controller in _controllers.values) {
      controller.close();
    }
    _controllers.clear();
  }
}

/// Live gateway (NOT deployed). Mirrors the [SupabaseRooms] call shape:
/// one `matchmaking` edge function, operations `enqueue` / `cancel` /
/// `status`, server-authoritative seats and teams. Invoking it before the
/// function is deployed fails with a plain message — never a silent
/// local fallback, so a missing backend cannot masquerade as a match.
class SupabaseMatchmaking implements MatchmakingGateway {
  SupabaseMatchmaking(this.client);
  final SupabaseClient client;
  @override
  String get userId => client.auth.currentUser!.id;
  @override
  String get displayName {
    final name = client.auth.currentUser?.userMetadata?['username'];
    return name is String && name.trim().isNotEmpty ? name : 'Player';
  }

  Future<Map<String, dynamic>> _request(Map<String, Object?> body) async {
    final response = await client.functions.invoke('matchmaking', body: body);
    if (response.status != 200 || response.data is! Map) {
      throw StateError(
        'Matchmaking is not available yet. The live matchmaking service '
        'is not deployed.',
      );
    }
    return Map<String, dynamic>.from(response.data as Map);
  }

  MatchmakingTicket _ticket(Map<String, dynamic> data) {
    final t = data['ticket'] as Map;
    final request = MatchmakingRequest(
      mode: MatchMode.values.byName(t['mode'] as String),
      seatCount: t['seat_count'] as int,
      humanSeats: t['human_seats'] as int,
      aiSeats: t['ai_seats'] as int,
      friendId: t['friend_id'] as String?,
      friendName: t['friend_name'] as String?,
    );
    return MatchmakingTicket(
      id: t['id'] as String,
      playerId: t['user_id'] as String,
      displayName: displayName,
      request: request,
      createdAt: DateTime.parse(t['created_at'] as String),
      timeout: Duration(seconds: (t['timeout_seconds'] as int? ?? 60)),
      status: TicketStatus.values.byName(t['status'] as String),
      matchId: t['match_id'] as String?,
    );
  }

  @override
  Future<MatchmakingTicket> enqueue(MatchmakingRequest request) async {
    validateRequest(request, playerId: userId);
    return _ticket(
      await _request({
        'operation': 'enqueue',
        'mode': request.mode.name,
        'seatCount': request.seatCount,
        'humanSeats': request.humanSeats,
        'aiSeats': request.aiSeats,
        'friendId': ?request.friendId,
        'friendName': ?request.friendName,
      }),
    );
  }

  @override
  Future<void> cancel(String ticketId) async {
    await _request({'operation': 'cancel', 'ticketId': ticketId});
  }

  @override
  Stream<MatchmakingTicket> watch(String ticketId) async* {
    while (true) {
      final ticket = _ticket(
        await _request({'operation': 'status', 'ticketId': ticketId}),
      );
      yield ticket;
      if (ticket.status != TicketStatus.searching) return;
      await Future<void>.delayed(const Duration(seconds: 2));
    }
  }

  @override
  MatchmakingTicket? ticket(String ticketId) => null;
}
