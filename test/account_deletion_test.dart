import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:ludo_mobile/features/auth/account_screen.dart';
import 'package:ludo_mobile/features/profile/privacy_screen.dart';
import 'package:ludo_mobile/features/profile/profile_screen.dart';
import 'package:ludo_mobile/features/settings/settings_screen.dart';
import 'package:ludo_mobile/services/settings_store.dart';

import 'account_flow_test.dart' show AccountsFixture;
import 'offline_flow_test.dart' show tap;
import 'profile_test.dart' show ProfilesFixture;

void main() {
  testWidgets('Privacy screen states what is stored and what is proposed', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const MaterialApp(home: PrivacyScreen()));
    await tester.pumpAndSettle();
    expect(find.text('What we store'), findsOneWidget);
    expect(find.text('What we never store'), findsOneWidget);
    expect(find.text('Deleting your account & data'), findsOneWidget);
    expect(find.textContaining('G-PRIVACY'), findsWidgets);
    expect(find.textContaining('Voice recordings'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Profile delete asks twice, then deletes and reports it', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture()..id = 'fixture-user';
    var deleted = false;
    await tester.pumpWidget(
      MaterialApp(
        home: ProfileScreen(
          profiles: ProfilesFixture(),
          accounts: accounts,
          onDeleted: () => deleted = true,
        ),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Privacy & Data'), findsOneWidget);
    expect(find.byKey(const ValueKey('delete-account')), findsOneWidget);
    // First tap only opens the confirmation dialog.
    await tap(tester, find.byKey(const ValueKey('delete-account')));
    expect(find.text('Delete account & data?'), findsOneWidget);
    expect(accounts.requests, isNot(contains('delete-account')));
    expect(deleted, isFalse);
    // The second tap confirms and deletes.
    await tap(tester, find.byKey(const ValueKey('confirm-delete-account')));
    await tester.pumpAndSettle();
    expect(accounts.requests, contains('delete-account'));
    expect(deleted, isTrue);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Profile delete failure leaves the account untouched', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture()
      ..id = 'fixture-user'
      ..fail = true;
    var deleted = false;
    await tester.pumpWidget(
      MaterialApp(
        home: ProfileScreen(
          profiles: ProfilesFixture(),
          accounts: accounts,
          onDeleted: () => deleted = true,
        ),
      ),
    );
    await tester.pumpAndSettle();
    await tap(tester, find.byKey(const ValueKey('delete-account')));
    await tap(tester, find.byKey(const ValueKey('confirm-delete-account')));
    await tester.pumpAndSettle();
    expect(deleted, isFalse);
    expect(
      find.textContaining('Your account was not deleted'),
      findsOneWidget,
    );
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Registration requires accepting the privacy notice', (
    tester,
  ) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    final accounts = AccountsFixture();
    await tester.pumpWidget(
      MaterialApp(home: AccountScreen(accounts: accounts)),
    );
    await tester.pumpAndSettle();
    await tap(tester, find.text('Create Account'));
    expect(find.byKey(const ValueKey('account-privacy')), findsOneWidget);
    await tester.enterText(
      find.byKey(const ValueKey('account-email')),
      'player@example.test',
    );
    await tester.enterText(
      find.byKey(const ValueKey('account-password')),
      'secret1',
    );
    await tap(tester, find.widgetWithText(FilledButton, 'Create Account'));
    // No privacy acceptance yet: no register request is sent.
    expect(accounts.requests, isEmpty);
    expect(
      find.textContaining('privacy notice and accept it'),
      findsOneWidget,
    );
    await tap(tester, find.byKey(const ValueKey('account-privacy')));
    await tap(tester, find.widgetWithText(FilledButton, 'Create Account'));
    expect(accounts.requests, contains('register'));
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });

  testWidgets('Settings opens the privacy notice', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(360, 800);
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        home: SettingsScreen(store: SettingsStore(backend: _MemoryBackend())),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Privacy Notice'), findsOneWidget);
    await tap(tester, find.text('Privacy Notice'));
    expect(find.text('What we store'), findsOneWidget);
    expect(tester.takeException(), isNull);
    await tester.pumpWidget(const SizedBox());
  });
}

class _MemoryBackend implements SettingsBackend {
  final values = <String, bool>{};
  @override
  Future<bool?> readBool(String key) async => values[key];
  @override
  Future<void> writeBool(String key, bool value) async {
    values[key] = value;
  }
}
