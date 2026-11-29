import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/core/rules/rules_engine.dart';
import 'package:ludo_mobile/services/matchmaking_gateway.dart';
import 'package:ludo_mobile/services/matchmaking_service.dart';

const individual2h1ai = MatchmakingRequest(
  mode: MatchMode.individual,
  seatCount: 3,
  humanSeats: 2,
  aiSeats: 1,
);
const individual3h1ai = MatchmakingRequest(
  mode: MatchMode.individual,
  seatCount: 4,
  humanSeats: 3,
  aiSeats: 1,
);
const sathiSolo = MatchmakingRequest(
  mode: MatchMode.sathi,
  seatCount: 4,
  humanSeats: 4,
  aiSeats: 0,
);
const sathiParty = MatchmakingRequest(
  mode: MatchMode.sathi,
  seatCount: 4,
  humanSeats: 4,
  aiSeats: 0,
  friendId: 'friend-1',
  friendName: 'Adeel',
);

/// Deterministic service: fixed clock, sequential ids.
({MatchmakingService service, void Function(Duration) advance}) makeService() {
  var now = DateTime.utc(2026, 11, 24, 21, 0);
  var counter = 0;
  final service = MatchmakingService(
    clock: () => now,
    newId: () => 'id-${counter++}',
  );
  void advance(Duration d) {
    now = now.add(d);
  }

  return (service: service, advance: advance);
}

void main() {
  test('Individual 2H+1AI ticket is created searching with exact seats', () {
    final (:service, :advance) = makeService();
    final ticket = service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: individual2h1ai,
    );
    expect(ticket.status, TicketStatus.searching);
    expect(ticket.request.humanSeats, 2);
    expect(ticket.request.aiSeats, 1);
    expect(ticket.request.seatCount, 3);
    expect(service.activeTicketFor('me'), ticket);
    advance(Duration.zero);
  });

  test('Sathi with any AI seat is rejected', () {
    final (:service, :advance) = makeService();
    expect(
      () => service.createTicket(
        playerId: 'me',
        displayName: 'Shakeel',
        request: const MatchmakingRequest(
          mode: MatchMode.sathi,
          seatCount: 4,
          humanSeats: 3,
          aiSeats: 1,
        ),
      ),
      throwsArgumentError,
    );
    advance(Duration.zero);
  });

  test('Invalid seat counts and mixes are rejected', () {
    final (:service, :advance) = makeService();
    for (final bad in [
      const MatchmakingRequest(
        mode: MatchMode.individual,
        seatCount: 5,
        humanSeats: 5,
        aiSeats: 0,
      ),
      const MatchmakingRequest(
        mode: MatchMode.individual,
        seatCount: 3,
        humanSeats: 2,
        aiSeats: 2,
      ),
      const MatchmakingRequest(
        mode: MatchMode.individual,
        seatCount: 3,
        humanSeats: 0,
        aiSeats: 3,
      ),
      const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 3,
        humanSeats: 3,
        aiSeats: 0,
      ),
      const MatchmakingRequest(
        mode: MatchMode.individual,
        seatCount: 2,
        humanSeats: 2,
        aiSeats: 0,
        friendId: 'friend-1',
      ),
      const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'me',
      ),
    ]) {
      expect(
        () => service.createTicket(
          playerId: 'me',
          displayName: 'Shakeel',
          request: bad,
        ),
        throwsArgumentError,
      );
    }
    advance(Duration.zero);
  });

  test('One active ticket only; a new ticket works after cancel', () {
    final (:service, :advance) = makeService();
    final first = service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: individual2h1ai,
    );
    expect(
      () => service.createTicket(
        playerId: 'me',
        displayName: 'Shakeel',
        request: individual2h1ai,
      ),
      throwsStateError,
    );
    service.cancelTicket(first.id, 'me');
    expect(service.activeTicketFor('me'), isNull);
    final second = service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: individual2h1ai,
    );
    expect(second.id, isNot(first.id));
    advance(Duration.zero);
  });

  test('Cancelling another player ticket is rejected', () {
    final (:service, :advance) = makeService();
    final ticket = service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: individual2h1ai,
    );
    expect(
      () => service.cancelTicket(ticket.id, 'someone-else'),
      throwsStateError,
    );
    expect(service.ticket(ticket.id)!.status, TicketStatus.searching);
    advance(Duration.zero);
  });

  test('Guests (no player id) cannot queue', () {
    final (:service, :advance) = makeService();
    expect(
      () => service.createTicket(
        playerId: '',
        displayName: 'Guest',
        request: individual2h1ai,
      ),
      throwsArgumentError,
    );
    advance(Duration.zero);
  });

  test('Individual 2H+1AI: two tickets form one match with exactly one AI', () {
    final (:service, :advance) = makeService();
    final a = service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    final b = service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: individual2h1ai,
    );
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    final game = formed.single;
    expect(game.mode, MatchMode.individual);
    expect(game.seats, hasLength(3));
    expect(game.humanSeats, 2);
    expect(game.aiSeats, 1);
    expect(
      game.seats.map((s) => s.color).toSet(),
      hasLength(3),
    );
    expect(service.ticket(a.id)!.status, TicketStatus.matched);
    expect(service.ticket(b.id)!.status, TicketStatus.matched);
    expect(service.ticket(a.id)!.matchId, game.id);
    expect(service.ticket(b.id)!.matchId, game.id);
    advance(Duration.zero);
  });

  test('Individual 3H+1AI: three tickets form a four-seat match, one AI', () {
    final (:service, :advance) = makeService();
    for (final id in ['a', 'b', 'c']) {
      service.createTicket(
        playerId: id,
        displayName: id.toUpperCase(),
        request: individual3h1ai,
      );
    }
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    expect(formed.single.seats, hasLength(4));
    expect(formed.single.aiSeats, 1);
    expect(formed.single.humanSeats, 3);
    advance(Duration.zero);
  });

  test('A match is assigned once: a second tryMatch creates nothing', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: individual2h1ai,
    );
    final first = service.tryMatch();
    expect(first, hasLength(1));
    expect(service.tryMatch(), isEmpty);
    advance(Duration.zero);
  });

  test('Cancel prevents assignment: cancelled ticket never joins a match', () {
    final (:service, :advance) = makeService();
    final a = service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: individual2h1ai,
    );
    service.createTicket(
      playerId: 'c',
      displayName: 'C',
      request: individual2h1ai,
    );
    service.cancelTicket(a.id, 'a');
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    final ids = formed.single.seats.map((s) => s.playerId);
    expect(ids, containsAll(['b', 'c']));
    expect(ids, isNot(contains('a')));
    expect(service.ticket(a.id)!.status, TicketStatus.cancelled);
    expect(service.ticket(a.id)!.matchId, isNull);
    advance(Duration.zero);
  });

  test('Timeout marks the ticket timedOut and it can never match', () {
    final (:service, :advance) = makeService();
    final a = service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
      timeout: const Duration(seconds: 30),
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: individual2h1ai,
    );
    advance(const Duration(seconds: 31));
    expect(service.expireDue(), hasLength(1));
    expect(service.ticket(a.id)!.status, TicketStatus.timedOut);
    final formed = service.tryMatch();
    expect(formed, isEmpty);
    // The timed-out player may queue again.
    final again = service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    expect(again.status, TicketStatus.searching);
  });

  test('Sathi: four solos form a 2v2 with no AI, Red+Yellow vs Green+Blue', () {
    final (:service, :advance) = makeService();
    for (final id in ['a', 'b', 'c', 'd']) {
      service.createTicket(
        playerId: id,
        displayName: id.toUpperCase(),
        request: sathiSolo,
      );
    }
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    final game = formed.single;
    expect(game.mode, MatchMode.sathi);
    expect(game.aiSeats, 0);
    expect(game.humanSeats, 4);
    final byColor = {for (final s in game.seats) s.color: s};
    expect(byColor[PlayerColor.red]!.team, 0);
    expect(byColor[PlayerColor.yellow]!.team, 0);
    expect(byColor[PlayerColor.green]!.team, 1);
    expect(byColor[PlayerColor.blue]!.team, 1);
    // The roster starts a real Sathi match.
    final state = LudoRules.start(
      startingSeat: 0,
      players: game.toPlayerStates(),
      mode: MatchMode.sathi,
    );
    expect(state.players, hasLength(4));
    expect(state.mode, MatchMode.sathi);
    advance(Duration.zero);
  });

  test('Sathi mutual party + two solos: the friend stays on the inviter team', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: sathiParty,
    );
    // Mutual consent: the invited friend enqueues naming the inviter.
    service.createTicket(
      playerId: 'friend-1',
      displayName: 'Adeel',
      request: const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'me',
        friendName: 'Shakeel',
      ),
    );
    for (final id in ['c', 'd']) {
      service.createTicket(
        playerId: id,
        displayName: id.toUpperCase(),
        request: sathiSolo,
      );
    }
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    final game = formed.single;
    final me = game.seats.firstWhere((s) => s.playerId == 'me');
    final friend = game.seats.firstWhere((s) => s.playerId == 'friend-1');
    expect(friend.team, me.team);
    expect(friend.isFriendParty, isTrue);
    expect(me.isFriendParty, isFalse);
    expect(game.seats.where((s) => s.team == me.team), hasLength(2));
    expect(game.seats.where((s) => s.team != me.team), hasLength(2));
    // Both party tickets are matched to the same game.
    expect(service.activeTicketFor('me'), isNull);
    expect(service.activeTicketFor('friend-1'), isNull);
    advance(Duration.zero);
  });

  test('Sathi one-sided invite never matches without friend consent', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'me',
      displayName: 'Shakeel',
      request: sathiParty,
    );
    // Three solos: counting the unconsented friend would make four
    // humans, but the friend never enqueued — no match may form.
    for (final id in ['b', 'c', 'd']) {
      service.createTicket(
        playerId: id,
        displayName: id.toUpperCase(),
        request: sathiSolo,
      );
    }
    expect(service.tryMatch(), isEmpty);
    expect(service.activeTicketFor('me'), isNotNull);
    // A fourth solo completes a match of solos only.
    service.createTicket(
      playerId: 'g',
      displayName: 'G',
      request: sathiSolo,
    );
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    expect(
      formed.single.seats.map((s) => s.playerId),
      isNot(contains(anyOf('me', 'friend-1'))),
    );
    expect(service.activeTicketFor('me'), isNotNull);
    advance(Duration.zero);
  });

  test('Sathi: two mutual parties stay intact on opposite teams', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'a-friend',
        friendName: 'AF',
      ),
    );
    service.createTicket(
      playerId: 'a-friend',
      displayName: 'AF',
      request: const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'a',
        friendName: 'A',
      ),
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'b-friend',
        friendName: 'BF',
      ),
    );
    service.createTicket(
      playerId: 'b-friend',
      displayName: 'BF',
      request: const MatchmakingRequest(
        mode: MatchMode.sathi,
        seatCount: 4,
        humanSeats: 4,
        aiSeats: 0,
        friendId: 'b',
        friendName: 'B',
      ),
    );
    final formed = service.tryMatch();
    expect(formed, hasLength(1));
    final game = formed.single;
    int teamOf(String id) =>
        game.seats.firstWhere((s) => s.playerId == id).team!;
    expect(teamOf('a'), teamOf('a-friend'));
    expect(teamOf('b'), teamOf('b-friend'));
    expect(teamOf('a'), isNot(teamOf('b')));
    advance(Duration.zero);
  });

  test('Individual and Sathi requests are never mixed', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: sathiSolo,
    );
    expect(service.tryMatch(), isEmpty);
    expect(service.activeTicketFor('a'), isNotNull);
    expect(service.activeTicketFor('b'), isNotNull);
    advance(Duration.zero);
  });

  test('Individual 2H+1AI roster starts a real three-seat match', () {
    final (:service, :advance) = makeService();
    service.createTicket(
      playerId: 'a',
      displayName: 'A',
      request: individual2h1ai,
    );
    service.createTicket(
      playerId: 'b',
      displayName: 'B',
      request: individual2h1ai,
    );
    final game = service.tryMatch().single;
    final state = LudoRules.start(
      startingSeat: 0,
      players: game.toPlayerStates(),
      mode: MatchMode.individual,
    );
    expect(state.players, hasLength(3));
    expect(
      state.players.where((p) => p.seatType == SeatType.ai),
      hasLength(1),
    );
    advance(Duration.zero);
  });

  test('Local gateway pairs two players and reports the match on watch', () async {
    final service = MatchmakingService(
      clock: () => DateTime.utc(2026, 11, 24, 21, 0),
    );
    final gwA = LocalMatchmakingGateway(
      userId: 'a',
      displayName: 'A',
      service: service,
    );
    final gwB = LocalMatchmakingGateway(
      userId: 'b',
      displayName: 'B',
      service: service,
    );
    addTearDown(gwA.dispose);
    addTearDown(gwB.dispose);
    final ticketA = await gwA.enqueue(individual2h1ai);
    await gwB.enqueue(individual2h1ai);
    expect(gwA.ticket(ticketA.id)!.status, TicketStatus.matched);
    expect(gwA.ticket(ticketA.id)!.matchedGame, isNotNull);
    final seen = <TicketStatus>[];
    final sub = gwA.watch(ticketA.id).listen((t) => seen.add(t.status));
    await Future<void>.delayed(Duration.zero);
    await sub.cancel();
    expect(seen, contains(TicketStatus.matched));
  });
}
