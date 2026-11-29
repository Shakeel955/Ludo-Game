import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/features/matchmaking/random_match_screen.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/matchmaking_gateway.dart';
import 'package:ludo_mobile/services/matchmaking_service.dart';

import 'account_flow_test.dart' show AccountsFixture;
import 'matchmaking_test.dart' show sathiParty, sathiSolo;
import 'offline_flow_test.dart' show tap;

/// Test double: the screen drives it, the test drives ticket updates.
class FakeMatchmakingGateway implements MatchmakingGateway {
  FakeMatchmakingGateway({this.userId = 'me', this.displayName = 'Shakeel'});
  @override
  final String userId;
  @override
  final String displayName;
  final enqueued = <MatchmakingRequest>[];
  final cancelled = <String>[];
  final _events = StreamController<MatchmakingTicket>.broadcast();
  MatchmakingTicket? current;

  @override
  Future<MatchmakingTicket> enqueue(MatchmakingRequest request) async {
    enqueued.add(request);
    current = MatchmakingTicket(
      id: 'ticket-1',
      playerId: userId,
      displayName: displayName,
      request: request,
      createdAt: DateTime.utc(2026, 11, 24, 21, 0),
      timeout: const Duration(seconds: 60),
    );
    return current!;
  }

  @override
  Future<void> cancel(String ticketId) async {
    cancelled.add(ticketId);
    if (current != null && current!.id == ticketId) {
      current = current!.copyWith(status: TicketStatus.cancelled);
      _events.add(current!);
    }
  }

  /// Push a ticket update into the screen (matched / timedOut).
  void emit(MatchmakingTicket ticket) {
    current = ticket;
    _events.add(ticket);
  }

  @override
  Stream<MatchmakingTicket> watch(String ticketId) => _events.stream;

  @override
  MatchmakingTicket? ticket(String ticketId) =>
      current != null && current!.id == ticketId ? current : null;

  void dispose() => _events.close();
}

/// A real Sathi match formed by the service, for the matched-state test.
/// Mutual-enqueue: the invited friend holds a ticket naming 'me' back.
MatchedGame sathiMatch() {
  final service = MatchmakingService(
    clock: () => DateTime.utc(2026, 11, 24, 21, 0),
  );
  service.createTicket(playerId: 'me', displayName: 'Shakeel', request: sathiParty);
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
  service.createTicket(playerId: 'c', displayName: 'C', request: sathiSolo);
  service.createTicket(playerId: 'd', displayName: 'D', request: sathiSolo);
  return service.tryMatch().single;
}

void main() {
  testWidgets('Hub shows Random Match; a guest is sent to sign-in first', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture();
    await tester.pumpWidget(MainApp(nextInt: (_) => 0, accounts: accounts));
    await tap(tester, find.text('Play as Guest'));
    expect(find.text('Random Match'), findsOneWidget);
    await tap(tester, find.text('Random Match'));
    // AT-58: guest navigation to Random Match requests sign-in.
    expect(find.byKey(const ValueKey('account-email')), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Signed-in hub opens the Random Match screen', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture()..id = 'fixture-user';
    await tester.pumpWidget(MainApp(nextInt: (_) => 0, accounts: accounts));
    await tap(tester, find.text('Play as Guest'));
    await tap(tester, find.text('Random Match'));
    expect(find.text('Individual'), findsOneWidget);
    expect(find.text('Sathi 2v2'), findsOneWidget);
    expect(find.text('Find Random Sathi'), findsOneWidget);
    expect(find.text('Invite Friend'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Individual search shows searching state; Cancel returns', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = FakeMatchmakingGateway();
    addTearDown(gateway.dispose);
    await tester.pumpWidget(
      MaterialApp(
        home: RandomMatchScreen(gateway: gateway, onStartMatch: (_, _) {}),
      ),
    );
    await tester.pumpAndSettle();
    // Default is 3 seats, 2 humans → 2H+1AI (AT-44).
    await tap(tester, find.byKey(const ValueKey('find-match')));
    final enqueued = gateway.enqueued.single;
    expect(enqueued.mode, MatchMode.individual);
    expect(enqueued.seatCount, 3);
    expect(enqueued.humanSeats, 2);
    expect(enqueued.aiSeats, 1);
    expect(find.text('Searching…'), findsOneWidget);
    expect(
      find.textContaining('Searching for 2 human players'),
      findsOneWidget,
    );
    expect(find.byKey(const ValueKey('cancel-search')), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('cancel-search')));
    expect(gateway.cancelled, ['ticket-1']);
    expect(find.text('Individual'), findsOneWidget);
    expect(find.text('Searching…'), findsNothing);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Sathi match shows team assignment and starts the roster', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = FakeMatchmakingGateway();
    addTearDown(gateway.dispose);
    List<PlayerState>? startedRoster;
    MatchMode? startedMode;
    await tester.pumpWidget(
      MaterialApp(
        home: RandomMatchScreen(
          gateway: gateway,
          onStartMatch: (roster, mode) {
            startedRoster = roster;
            startedMode = mode;
          },
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tap(tester, find.byKey(const ValueKey('find-random-sathi')));
    expect(gateway.enqueued.single.mode, MatchMode.sathi);
    final game = sathiMatch();
    gateway.emit(
      gateway.current!.copyWith(
        status: TicketStatus.matched,
        matchId: game.id,
        matchedGame: game,
      ),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('Match Found!'), findsOneWidget);
    expect(find.text('Team A'), findsOneWidget);
    expect(find.text('Team B'), findsOneWidget);
    expect(find.text('Adeel'), findsOneWidget);
    expect(find.textContaining('Friend'), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('start-match')));
    expect(startedMode, MatchMode.sathi);
    expect(startedRoster, hasLength(4));
    expect(
      startedRoster!.where((p) => p.seatType == SeatType.human),
      hasLength(4),
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('A timed-out search shows the timeout message', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final gateway = FakeMatchmakingGateway();
    addTearDown(gateway.dispose);
    await tester.pumpWidget(
      MaterialApp(
        home: RandomMatchScreen(gateway: gateway, onStartMatch: (_, _) {}),
      ),
    );
    await tester.pumpAndSettle();
    await tap(tester, find.byKey(const ValueKey('find-match')));
    expect(find.text('Searching…'), findsOneWidget);
    gateway.emit(
      gateway.current!.copyWith(status: TicketStatus.timedOut),
    );
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.textContaining('No match was found in time'), findsOneWidget);
    expect(find.text('Searching…'), findsNothing);
    expect(find.text('Individual'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}
