import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/main.dart';
import 'package:ludo_mobile/services/account_gateway.dart';

import 'offline_flow_test.dart' show tap;

class AccountsFixture implements AccountGateway {
  final events = StreamController<bool>.broadcast();
  final requests = <String>[];
  String? id;
  bool fail = false;
  AccountError? authError;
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
    requests.add('sign-in');
    if (fail) throw StateError('private-provider-detail');
    if (authError != null) throw authError!;
    id = 'fixture-user';
    events.add(false);
  }

  @override
  Future<void> register(String email, String password) async {
    requests.add('register');
  }

  @override
  Future<void> resetPassword(String email) async {
    requests.add('reset');
  }

  @override
  Future<void> resendConfirmation(String email) async {
    requests.add('resend');
  }

  @override
  Future<void> updatePassword(String password) async {
    requests.add('update-password');
  }

  @override
  Future<void> signOut() async {
    requests.add('sign-out');
    id = null;
    events.add(false);
  }

  @override
  Future<void> deleteAccount() async {
    requests.add('delete-account');
    if (fail) throw StateError('private-provider-detail');
    id = null;
    events.add(false);
  }
}

void main() {
  testWidgets(
    'Unconfigured sign-in is honest and guest flow remains available',
    (tester) async {
      await tester.pumpWidget(const MainApp());
      await tap(tester, find.widgetWithText(OutlinedButton, 'Sign In'));
      expect(find.textContaining('Sign in is unavailable'), findsOneWidget);
      expect(
        tester
            .widget<FilledButton>(find.widgetWithText(FilledButton, 'Sign In'))
            .onPressed,
        isNull,
      );
      await tester.pumpWidget(const SizedBox());
    },
  );
  testWidgets(
    'Email validation prevents requests; valid login and logout update account header',
    (tester) async {
      final accounts = AccountsFixture();
      await tester.pumpWidget(MainApp(accounts: accounts));
      await tap(tester, find.widgetWithText(OutlinedButton, 'Sign In'));
      await tap(tester, find.widgetWithText(FilledButton, 'Sign In'));
      expect(accounts.requests, isEmpty);
      await tester.enterText(
        find.byKey(const ValueKey('account-email')),
        'player@example.test',
      );
      await tester.enterText(
        find.byKey(const ValueKey('account-password')),
        'fixture-password',
      );
      await tester.pumpAndSettle();
      await tap(tester, find.widgetWithText(FilledButton, 'Sign In'));
      expect(accounts.requests, ['sign-in']);
      expect(find.text('Welcome, Shakeel'), findsOneWidget);
      await tap(tester, find.text('Sign Out'));
      expect(accounts.userId, isNull);
      expect(find.text('Welcome, Guest'), findsOneWidget);
      await tester.pumpWidget(const SizedBox());
      await accounts.events.close();
    },
  );
  testWidgets(
    'Reset acknowledgement does not disclose account existence or provider errors',
    (tester) async {
      final accounts = AccountsFixture();
      await tester.pumpWidget(MainApp(accounts: accounts));
      await tap(tester, find.widgetWithText(OutlinedButton, 'Sign In'));
      await tap(tester, find.text('Forgot Password?'));
      await tester.enterText(
        find.byKey(const ValueKey('account-email')),
        'unknown@example.test',
      );
      await tester.pumpAndSettle();
      await tap(tester, find.widgetWithText(FilledButton, 'Reset Password'));
      expect(accounts.requests, ['reset']);
      expect(
        find.text('If eligible, a reset link has been sent to your email.'),
        findsOneWidget,
      );
      await tester.pumpWidget(const SizedBox());
      await accounts.events.close();
    },
  );
  testWidgets(
    'Auth failures remain generic and cannot enter authenticated modes',
    (tester) async {
      final accounts = AccountsFixture()..fail = true;
      await tester.pumpWidget(MainApp(accounts: accounts));
      await tap(tester, find.widgetWithText(OutlinedButton, 'Sign In'));
      await tester.enterText(
        find.byKey(const ValueKey('account-email')),
        'player@example.test',
      );
      await tester.enterText(
        find.byKey(const ValueKey('account-password')),
        'fixture-password',
      );
      await tester.pumpAndSettle();
      await tap(tester, find.widgetWithText(FilledButton, 'Sign In'));
      expect(
        find.textContaining('Could not complete this request'),
        findsOneWidget,
      );
      expect(find.textContaining('private-provider-detail'), findsNothing);
      expect(accounts.userId, isNull);
      await tester.pumpWidget(const SizedBox());
      await accounts.events.close();
    },
  );

  test('Auth error codes map to clear player text', () {
    expect(accountErrorFor('invalid_credentials').message,
        contains('Wrong email or password'));
    expect(accountErrorFor('email_not_confirmed').needsConfirmation, isTrue);
    expect(accountErrorFor('user_already_exists').message,
        contains('already exists'));
    expect(accountErrorFor('over_request_rate_limit').message,
        contains('Too many attempts'));
    expect(accountErrorFor(null, '429').message, contains('Too many'));
    expect(accountErrorFor('something_new').message,
        contains('Could not complete this request'));
  });

  testWidgets('Unconfirmed email: clear reason and a working resend button', (
    tester,
  ) async {
    final accounts = AccountsFixture()
      ..authError = accountErrorFor('email_not_confirmed');
    await tester.pumpWidget(MainApp(accounts: accounts));
    await tap(tester, find.widgetWithText(OutlinedButton, 'Sign In'));
    await tester.enterText(
      find.byKey(const ValueKey('account-email')),
      'player@example.test',
    );
    await tester.enterText(
      find.byKey(const ValueKey('account-password')),
      'fixture-password',
    );
    await tester.pumpAndSettle();
    await tap(tester, find.widgetWithText(FilledButton, 'Sign In'));
    expect(find.textContaining('not confirmed yet'), findsOneWidget);
    await tap(tester, find.byKey(const ValueKey('account-resend')));
    expect(accounts.requests, contains('resend'));
    expect(find.textContaining('new confirmation link'), findsOneWidget);
    expect(find.byKey(const ValueKey('account-resend')), findsNothing);
    await tester.pumpWidget(const SizedBox());
    await accounts.events.close();
  });
}
