import 'dart:async';

import 'package:supabase_flutter/supabase_flutter.dart';

import '../core/rules/board_geometry.dart';
import '../core/rules/match_state.dart';
import 'account_gateway.dart';
import 'matchmaking_service.dart';

/// Transport for random matchmaking (FR-017/018).
///
/// [selectMatchmakingGateway] picks the transport: [SupabaseMatchmaking]
/// when the app was built with Supabase env configured (a
/// [SupabaseAccounts] instance exists only then — same signal as
/// SupabaseAccounts.fromEnvironment), otherwise [LocalMatchmakingGateway]
/// for dev/offline: tickets live in a [MatchmakingService] in memory and
/// the local matcher pairs compatible tickets. The live backend is still
/// source-only until the migrations are applied and the functions
/// deployed with owner signoff (G-TECH/G-BACKEND); with no env configured
/// the local path is used exactly as before.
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

/// Picks the matchmaking transport for [accounts]: the live Supabase
/// gateway when Supabase env is configured, otherwise the local/dev
/// gateway. [accounts] must be signed in (the '/random' route sends
/// guests to sign-in first, FR-058).
MatchmakingGateway selectMatchmakingGateway(AccountGateway accounts) =>
    accounts is SupabaseAccounts
        ? SupabaseMatchmaking(accounts.client)
        : LocalMatchmakingGateway(
            userId: accounts.userId!,
            displayName: accounts.displayName ?? 'Player',
          );

/// Live gateway. Mirrors the [SupabaseRooms] call shape: one
/// `matchmaking` edge function, operations `enqueue` / `cancel` /
/// `status`, server-authoritative seats and teams. Once a match forms,
/// the server bridges it into a playable online room and `status`
/// returns the seats plus `room_id`/`play_match_id`, which become
/// [MatchedGame.roomId]/[MatchedGame.playMatchId] so the app can open
/// GameScreen(online: RoomSession). Invoking it before the function is
/// deployed fails with a plain message — never a silent local fallback,
/// so a missing backend cannot masquerade as a match.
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
    final FunctionResponse response;
    try {
      response = await client.functions.invoke('matchmaking', body: body);
    } on FunctionException catch (e) {
      final details = e.details;
      final code = details is Map ? details['code'] : null;
      throw StateError(matchmakingErrorMessage(code is String ? code : null));
    }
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
      matchedGame: _matchedGame(data['match']),
    );
  }

  /// The formed match from a `status` response: exact seats (with team
  /// assignment) plus the bridged online room ids once the server has
  /// created the playable match. Null until the ticket is matched.
  MatchedGame? _matchedGame(Object? raw) {
    if (raw is! Map) return null;
    final match = Map<String, dynamic>.from(raw);
    return MatchedGame(
      id: match['id'] as String,
      mode: MatchMode.values.byName(match['mode'] as String),
      seatCount: match['seat_count'] as int,
      seats: [
        for (final seat in match['seats'] as List)
          MatchedSeat(
            playerId: seat['user_id'] as String,
            displayName:
                seat['display_name'] as String? ??
                (seat['is_ai'] == true ? 'AI' : 'Player'),
            color: PlayerColor.values.byName(seat['color'] as String),
            team: seat['team'] as int?,
            isAi: seat['is_ai'] == true,
            isFriendParty: seat['is_friend'] == true,
          ),
      ],
      createdAt: DateTime.now(),
      roomId: match['room_id'] as String?,
      playMatchId: match['play_match_id'] as String?,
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

/// Player-facing text for a matchmaking error code from the server.
String matchmakingErrorMessage(String? code) => switch (code) {
      'ALREADY_IN_ROOM' =>
        'You are still in another game. Finish or leave it, then search again.',
      'ALREADY_SEARCHING' => 'You are already searching for a match.',
      'SANCTIONED' =>
        'Your account cannot join matches right now.',
      'INVALID_REQUEST' => 'That match setup is not available.',
      _ => 'Could not start the search. Check your connection and retry.',
    };
