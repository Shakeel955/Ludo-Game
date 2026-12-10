import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/core/rules/match_state.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';
import 'package:ludo_mobile/services/account_gateway.dart';

import 'offline_flow_test.dart' show tap, stateOf;

/// AT-02: the account session expiring (signed-out event) in the middle of
/// an offline Same Phone match must not interrupt the match, must not force
/// a sign-in navigation, and the die must stay tappable.
class ExpiringAccounts implements AccountGateway {
  final events = StreamController<bool>.broadcast();
  String? id = 'fixture-user';

  /// Simulates the auth session expiring mid-match: the user id disappears
  /// and a (non-recovery) change event fires, exactly as a real sign-out /
  /// token expiry does through `SupabaseAccounts.changes`.
  void expire() {
    id = null;
    events.add(false);
  }

  @override
  bool get configured => true;
  @override
  String? get userId => id;
  @override
  String? get displayName => id == null ? null : 'Shakeel';
  @override
  Stream<bool> get changes => events.stream;
  @override
  Future<void> signIn(String email, String password) async {
    id = 'fixture-user';
    events.add(false);
  }

  @override
  Future<void> register(String email, String password) async {}
  @override
  Future<void> resetPassword(String email) async {}
  @override
  Future<void> resendConfirmation(String email) async {}
  @override
  Future<void> updatePassword(String password) async {}
  @override
  Future<void> signOut() async => expire();
  @override
  Future<void> deleteAccount() async => expire();
}

void main() {
  testWidgets(
    'AT-02 session expiry mid-offline-match: match continues, die tappable, '
    'no forced sign-in',
    (tester) async {
      final accounts = ExpiringAccounts();
      final dice = [6, 1].iterator;
      await tester.pumpWidget(
        MainApp(
          accounts: accounts,
          nextInt: (_) => 0,
          rollDice: () {
            expect(dice.moveNext(), isTrue);
            return dice.current;
          },
        ),
      );
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tap(tester, find.text('Start Game'));
      await tester.pump(const Duration(milliseconds: 100));

      // Mid-match: Red has rolled a 6 and is still rolling for the bonus.
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      final before = stateOf(tester);
      expect(before.phase, TurnPhase.rolling);
      expect(before.version, 1);
      expect(find.byType(BoardView), findsOneWidget);

      // The session expires now.
      accounts.expire();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump();

      // The match is untouched: same board, same state, no sign-in screen
      // pushed over the game.
      expect(accounts.userId, isNull);
      expect(find.byType(BoardView), findsOneWidget);
      expect(stateOf(tester), same(before));
      expect(find.byKey(const ValueKey('account-email')), findsNothing);
      expect(find.text('Sign In'), findsNothing);

      // The die is still tappable and the match continues normally.
      final die = tester.widget<FilledButton>(
        find.byKey(const ValueKey('roll-die')),
      );
      expect(die.onPressed, isNotNull);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      final after = stateOf(tester);
      expect(after.version, before.version + 1);
      expect(after.phase, TurnPhase.movement);
      expect(after.pending.map((r) => r.value), [6, 1]);
      expect(find.byType(BoardView), findsOneWidget);
      expect(find.byKey(const ValueKey('account-email')), findsNothing);
      expect(tester.takeException(), isNull);

      await tester.pumpWidget(const SizedBox());
      await accounts.events.close();
    },
  );

  testWidgets(
    'AT-02 session expiry before any roll still leaves the offline die usable',
    (tester) async {
      final accounts = ExpiringAccounts();
      await tester.pumpWidget(
        MainApp(accounts: accounts, nextInt: (_) => 0, rollDice: () => 6),
      );
      await tap(tester, find.text('Play as Guest'));
      await tap(tester, find.text('Same Phone'));
      await tap(tester, find.text('Start Game'));
      await tester.pump(const Duration(milliseconds: 100));
      expect(stateOf(tester).version, 0);

      accounts.expire();
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 400));

      expect(find.byType(BoardView), findsOneWidget);
      expect(find.byKey(const ValueKey('account-email')), findsNothing);
      await tap(tester, find.byKey(const ValueKey('roll-die')));
      expect(stateOf(tester).version, 1);
      expect(stateOf(tester).pending.single.value, 6);
      expect(tester.takeException(), isNull);

      await tester.pumpWidget(const SizedBox());
      await accounts.events.close();
    },
  );
}
