import 'dart:math';

import '../core/rules/board_geometry.dart';
import '../core/rules/match_state.dart';

/// Random matchmaking (FR-010/017/018) — local/dev implementation.
///
/// Seat baseline (ludo-decisions-signoff.md §2; G-PLAYER is still
/// unanswered, so this file follows the baseline unless the owner amends
/// it — do not guess a different mix):
/// - Individual: 2-4 seats, explicit human/AI mix, including 2H+1AI and
///   3H+1AI. Online mixed matches need at least one authenticated human;
///   the host selects the exact remaining human/bot seat count, no
///   invisible filler; online AI-only is forbidden.
/// - Sathi: exactly four authenticated humans, never AI, online or
///   Same Phone. An invited friend stays on the inviter's team; random
///   fill only fills requested HUMAN seats.
/// - Individual and Sathi requests are never mixed (SRS §4.5).
///
/// Sathi friend consent is MUTUAL-ENQUEUE (mirrors the server): a
/// ticket naming a friend can only be matched when that friend also
/// holds an active searching ticket naming the inviter back. A
/// one-sided invite stays searching and never seats the friend.
///
/// This service holds tickets in memory and pairs compatible tickets with
/// [tryMatch]. It knows nothing about the network: the live backend is a
/// separate edge function (supabase/functions/matchmaking/index.ts, source
/// only, NOT deployed — see ~/workspace/ludo-matchmaking/STATUS.md).
/// The same seat/team rules must hold on the server; the client copy here
/// exists so the flow is unit-testable and demonstrable offline.

enum TicketStatus { searching, matched, cancelled, timedOut }

/// What one player asks matchmaking for. Validated by [validateRequest].
class MatchmakingRequest {
  const MatchmakingRequest({
    required this.mode,
    required this.seatCount,
    required this.humanSeats,
    required this.aiSeats,
    this.friendId,
    this.friendName,
  });
  final MatchMode mode;
  final int seatCount;
  final int humanSeats;
  final int aiSeats;

  /// Sathi only: an invited friend for the party. The friend stays
  /// on the inviter's team (FR-011); matchmaking fills only the remaining
  /// requested HUMAN seats, never the friend's seat and never an AI seat.
  /// Consent is mutual-enqueue: the party can only match once the
  /// friend also holds an active ticket naming the inviter back.
  final String? friendId;
  final String? friendName;

  /// 1 for a solo request, 2 for a Sathi party (inviter + invited friend).
  int get partySize => friendId == null ? 1 : 2;

  /// Human seats still to fill, excluding the requester and their party.
  int get humansToFill => humanSeats - partySize;

  MatchmakingRequest copyWith({
    MatchMode? mode,
    int? seatCount,
    int? humanSeats,
    int? aiSeats,
    String? friendId,
    String? friendName,
  }) => MatchmakingRequest(
    mode: mode ?? this.mode,
    seatCount: seatCount ?? this.seatCount,
    humanSeats: humanSeats ?? this.humanSeats,
    aiSeats: aiSeats ?? this.aiSeats,
    friendId: friendId ?? this.friendId,
    friendName: friendName ?? this.friendName,
  );
}

/// Throws [ArgumentError] unless [request] obeys the seat baseline above.
void validateRequest(MatchmakingRequest request, {required String playerId}) {
  if (request.seatCount < 2 || request.seatCount > 4) {
    throw ArgumentError('Seat count must be 2, 3 or 4.');
  }
  if (request.humanSeats < 1) {
    throw ArgumentError('At least one authenticated human is required.');
  }
  if (request.aiSeats < 0 ||
      request.humanSeats + request.aiSeats != request.seatCount) {
    throw ArgumentError(
      'Human seats ($request.humanSeats) plus AI seats '
      '($request.aiSeats) must equal the seat count '
      '($request.seatCount).',
    );
  }
  if (request.mode == MatchMode.sathi) {
    if (request.seatCount != 4 ||
        request.humanSeats != 4 ||
        request.aiSeats != 0) {
      throw ArgumentError('Sathi needs exactly four humans and no AI seats.');
    }
  } else if (request.friendId != null) {
    throw ArgumentError('A friend party is only available for Sathi 2v2.');
  }
  if (request.friendId == playerId) {
    throw ArgumentError('You cannot invite yourself as your Sathi partner.');
  }
  if (request.partySize > request.humanSeats) {
    throw ArgumentError('The friend party is larger than the human seats.');
  }
}

class MatchmakingTicket {
  const MatchmakingTicket({
    required this.id,
    required this.playerId,
    required this.displayName,
    required this.request,
    required this.createdAt,
    required this.timeout,
    this.status = TicketStatus.searching,
    this.matchId,
    this.matchedGame,
  });
  final String id;
  final String playerId;
  final String displayName;
  final MatchmakingRequest request;
  final DateTime createdAt;
  final Duration timeout;
  final TicketStatus status;
  final String? matchId;
  final MatchedGame? matchedGame;

  bool get isActive => status == TicketStatus.searching;
  bool isExpired(DateTime now) =>
      isActive && now.isAfter(createdAt.add(timeout));

  MatchmakingTicket copyWith({
    TicketStatus? status,
    String? matchId,
    MatchedGame? matchedGame,
  }) => MatchmakingTicket(
    id: id,
    playerId: playerId,
    displayName: displayName,
    request: request,
    createdAt: createdAt,
    timeout: timeout,
    status: status ?? this.status,
    matchId: matchId ?? this.matchId,
    matchedGame: matchedGame ?? this.matchedGame,
  );
}

class MatchedSeat {
  const MatchedSeat({
    required this.playerId,
    required this.displayName,
    required this.color,
    this.team,
    this.isAi = false,
    this.isFriendParty = false,
  });
  final String playerId;
  final String displayName;
  final PlayerColor color;

  /// Sathi only: 0 for Team A (Red + Yellow), 1 for Team B (Green + Blue).
  /// Null for Individual, which has no teams.
  final int? team;
  final bool isAi;

  /// True when this seat is the requester's invited friend (FR-011).
  final bool isFriendParty;
}

/// A completed match: every seat filled exactly as requested, with no
/// duplicate assignment (FR-018). Seats are in clockwise color order, as
/// [MatchState] requires.
class MatchedGame {
  const MatchedGame({
    required this.id,
    required this.mode,
    required this.seatCount,
    required this.seats,
    required this.createdAt,
    this.roomId,
    this.playMatchId,
  });
  final String id;
  final MatchMode mode;
  final int seatCount;
  final List<MatchedSeat> seats;
  final DateTime createdAt;

  /// Bridged online room + playable match ids (live matchmaking only,
  /// set by the start_matchmaking_match bridge). Null for the local/dev
  /// matcher, whose matches start as on-device previews.
  final String? roomId;
  final String? playMatchId;

  int get aiSeats => seats.where((s) => s.isAi).length;
  int get humanSeats => seats.where((s) => !s.isAi).length;

  /// Roster for [LudoRules.start] / the GameScreen start path. AI seats
  /// are server bots (Easy in the local preview); remote humans are human
  /// seats, so the dev preview plays pass-and-play on this device.
  List<PlayerState> toPlayerStates() => [
    for (final seat in seats)
      PlayerState(
        color: seat.color,
        name: seat.displayName,
        seatType: seat.isAi ? SeatType.ai : SeatType.human,
        difficulty: AiDifficulty.easy,
      ),
  ];
}

/// In-memory ticket store plus the local/dev matcher.
///
/// One active ticket per player (FR-018): [createTicket] throws while the
/// player already has a searching ticket. [cancelTicket] moves a ticket to
/// cancelled; cancelled and timed-out tickets are never assigned to a
/// match, and a ticket is assigned to at most one match.
class MatchmakingService {
  MatchmakingService({
    String Function()? newId,
    DateTime Function()? clock,
    this.defaultTimeout = const Duration(seconds: 60),
  }) : _newId = newId ?? _defaultId,
       _clock = clock ?? DateTime.now;
  final String Function() _newId;
  final DateTime Function() _clock;
  final Duration defaultTimeout;
  final Map<String, MatchmakingTicket> _tickets = {};

  static final _random = Random.secure();
  static String _defaultId() =>
      'ticket-${DateTime.now().microsecondsSinceEpoch}-${_random.nextInt(1 << 32)}';

  List<MatchmakingTicket> get tickets => List.unmodifiable(_tickets.values);
  MatchmakingTicket? ticket(String id) => _tickets[id];
  MatchmakingTicket? activeTicketFor(String playerId) {
    for (final ticket in _tickets.values) {
      if (ticket.playerId == playerId && ticket.isActive) return ticket;
    }
    return null;
  }

  MatchmakingTicket createTicket({
    required String playerId,
    required String displayName,
    required MatchmakingRequest request,
    DateTime? at,
    Duration? timeout,
  }) {
    if (playerId.isEmpty) {
      throw ArgumentError('Matchmaking needs a signed-in player (FR-058).');
    }
    validateRequest(request, playerId: playerId);
    if (activeTicketFor(playerId) != null) {
      throw StateError(
        'You already have one active matchmaking ticket. '
        'Cancel it before starting another search (FR-018).',
      );
    }
    final ticket = MatchmakingTicket(
      id: _newId(),
      playerId: playerId,
      displayName: displayName,
      request: request,
      createdAt: at ?? _clock(),
      timeout: timeout ?? defaultTimeout,
    );
    _tickets[ticket.id] = ticket;
    return ticket;
  }

  /// FR-018: leaving/cancelling ends the ticket; it can never be matched
  /// afterwards, so no duplicate match assignment is possible.
  void cancelTicket(String ticketId, String playerId) {
    final ticket = _tickets[ticketId];
    if (ticket == null) throw StateError('Unknown matchmaking ticket.');
    if (ticket.playerId != playerId) {
      throw StateError('Only the ticket owner can cancel it.');
    }
    if (ticket.isActive) {
      _tickets[ticketId] = ticket.copyWith(status: TicketStatus.cancelled);
    }
  }

  /// Marks searching tickets past their timeout. Returns the ones expired.
  List<MatchmakingTicket> expireDue([DateTime? now]) {
    final at = now ?? _clock();
    final expired = <MatchmakingTicket>[];
    for (final ticket in _tickets.values.toList()) {
      if (ticket.isExpired(at)) {
        final timedOut = ticket.copyWith(status: TicketStatus.timedOut);
        _tickets[ticket.id] = timedOut;
        expired.add(timedOut);
      }
    }
    return expired;
  }

  /// Pairs compatible searching tickets. Individual tickets only match
  /// Individual tickets with the same seat count and human/AI mix; Sathi
  /// tickets only match Sathi tickets (SRS §4.5). Returns the matches
  /// formed; tickets left searching stay queued.
  List<MatchedGame> tryMatch([DateTime? now]) {
    expireDue(now);
    final formed = <MatchedGame>[];
    final searching = _tickets.values
        .where((t) => t.isActive)
        .toList()
      ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
    final groups = <String, List<MatchmakingTicket>>{};
    for (final ticket in searching) {
      final r = ticket.request;
      final key =
          '${r.mode.name}/${r.seatCount}/${r.humanSeats}/${r.aiSeats}';
      (groups[key] ??= []).add(ticket);
    }
    for (final group in groups.values) {
      if (group.first.request.mode == MatchMode.sathi) {
        formed.addAll(_matchSathi(group));
      } else {
        formed.addAll(_matchIndividual(group));
      }
    }
    return formed;
  }

  List<MatchedGame> _matchIndividual(List<MatchmakingTicket> group) {
    final formed = <MatchedGame>[];
    final request = group.first.request;
    // Each ticket is one human asking for `humanSeats` humans in total.
    while (group.length >= request.humanSeats) {
      final members = group.sublist(0, request.humanSeats);
      group.removeRange(0, request.humanSeats);
      formed.add(_formMatch(
        mode: MatchMode.individual,
        members: members,
        aiSeats: request.aiSeats,
      ));
    }
    return formed;
  }

  List<MatchedGame> _matchSathi(List<MatchmakingTicket> group) {
    final formed = <MatchedGame>[];
    // A Sathi match needs exactly 4 humans: mutual parties of 2 (both
    // players enqueued naming each other — see _sathiUnits) and/or
    // solo players. Pack units into two teams of 2 without splitting
    // a party; one-sided invites never form a unit.
    while (true) {
      final packed = _packSathi(_sathiUnits(group));
      if (packed == null) break;
      final (teamA, teamB) = packed;
      for (final ticket in [...teamA, ...teamB]) {
        group.remove(ticket);
      }
      formed.add(_formSathiMatch(teamA, teamB));
    }
    return formed;
  }

  /// Groups Sathi tickets into matchable units under mutual-enqueue
  /// consent: a ticket naming a friend pairs only with that friend's
  /// own searching ticket naming the inviter back (unit of 2); a
  /// one-sided invite is excluded until the friend enqueues; a ticket
  /// without a friend is a solo unit of 1. Units keep the arrival
  /// order of their earliest ticket.
  List<List<MatchmakingTicket>> _sathiUnits(
    List<MatchmakingTicket> tickets,
  ) {
    final units = <List<MatchmakingTicket>>[];
    final used = <String>{};
    for (final ticket in tickets) {
      if (used.contains(ticket.id)) continue;
      final friendId = ticket.request.friendId;
      if (friendId == null) {
        units.add([ticket]);
        used.add(ticket.id);
        continue;
      }
      MatchmakingTicket? partner;
      for (final other in tickets) {
        if (other.id != ticket.id &&
            !used.contains(other.id) &&
            other.playerId == friendId &&
            other.request.friendId == ticket.playerId) {
          partner = other;
          break;
        }
      }
      if (partner == null) continue; // friend has not consented yet
      units.add([ticket, partner]);
      used.addAll([ticket.id, partner.id]);
    }
    return units;
  }

  /// Packs units into two teams of exactly 2 without splitting a
  /// party: each unit joins Team A while it fits, else Team B while
  /// it fits, else it stays queued. Null when no full 2v2 exists.
  (List<MatchmakingTicket>, List<MatchmakingTicket>)? _packSathi(
    List<List<MatchmakingTicket>> units,
  ) {
    final teamA = <MatchmakingTicket>[];
    final teamB = <MatchmakingTicket>[];
    for (final unit in units) {
      if (teamA.length + unit.length <= 2) {
        teamA.addAll(unit);
      } else if (teamB.length + unit.length <= 2) {
        teamB.addAll(unit);
      }
    }
    return teamA.length == 2 && teamB.length == 2 ? (teamA, teamB) : null;
  }

  MatchedGame _formMatch({
    required MatchMode mode,
    required List<MatchmakingTicket> members,
    required int aiSeats,
  }) {
    final game = MatchedGame(
      id: _newId(),
      mode: mode,
      seatCount: members.first.request.seatCount,
      seats: _assignIndividualSeats(members, aiSeats),
      createdAt: _clock(),
    );
    _assign(game, members);
    return game;
  }

  MatchedGame _formSathiMatch(
    List<MatchmakingTicket> teamA,
    List<MatchmakingTicket> teamB,
  ) {
    final game = MatchedGame(
      id: _newId(),
      mode: MatchMode.sathi,
      seatCount: 4,
      seats: _assignSathiSeats(teamA, teamB),
      createdAt: _clock(),
    );
    _assign(game, [...teamA, ...teamB]);
    return game;
  }

  void _assign(MatchedGame game, List<MatchmakingTicket> members) {
    for (final ticket in members) {
      // Re-check status at assignment time: a ticket cancelled while the
      // matcher was running must never receive a match (FR-018).
      final current = _tickets[ticket.id];
      if (current == null || !current.isActive) continue;
      _tickets[ticket.id] = current.copyWith(
        status: TicketStatus.matched,
        matchId: game.id,
        matchedGame: game,
      );
    }
  }

  /// Individual: humans take colors in ticket (arrival) order; the exact
  /// requested AI seats take the remaining colors as server bots.
  List<MatchedSeat> _assignIndividualSeats(
    List<MatchmakingTicket> members,
    int aiSeats,
  ) {
    final colors = PlayerColor.values;
    final seats = <MatchedSeat>[
      for (var i = 0; i < members.length; i++)
        MatchedSeat(
          playerId: members[i].playerId,
          displayName: members[i].displayName,
          color: colors[i],
        ),
    ];
    for (var i = 0; i < aiSeats; i++) {
      final color = colors[members.length + i];
      seats.add(
        MatchedSeat(
          playerId: 'ai:${color.name}',
          displayName: 'AI',
          color: color,
          isAi: true,
        ),
      );
    }
    seats.sort((a, b) => a.color.index.compareTo(b.color.index));
    return seats;
  }

  /// Sathi: Team A (Red + Yellow) and Team B (Green + Blue) come from
  /// [_packSathi], so a mutual party is never split across teams
  /// (FR-011) and no AI seat exists (FR-017). In a mutual party the
  /// later-arriving ticket owner is the invited friend.
  List<MatchedSeat> _assignSathiSeats(
    List<MatchmakingTicket> teamA,
    List<MatchmakingTicket> teamB,
  ) {
    final members = [...teamA, ...teamB];
    bool isFriend(MatchmakingTicket ticket) {
      final self = members.indexOf(ticket);
      for (var i = 0; i < self; i++) {
        if (members[i].request.friendId == ticket.playerId) return true;
      }
      return false;
    }

    const teamColors = [
      PlayerColor.red,
      PlayerColor.yellow,
      PlayerColor.green,
      PlayerColor.blue,
    ];
    const teams = [0, 0, 1, 1];
    final seats = <MatchedSeat>[
      for (var i = 0; i < members.length; i++)
        MatchedSeat(
          playerId: members[i].playerId,
          displayName: members[i].displayName,
          color: teamColors[i],
          team: teams[i],
          isFriendParty: isFriend(members[i]),
        ),
    ];
    seats.sort((a, b) => a.color.index.compareTo(b.color.index));
    return seats;
  }
}
