import 'dart:convert';

import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:supabase_flutter/supabase_flutter.dart';

import 'cross_tab_session.dart';

abstract class AccountGateway {
  bool get configured;
  String? get userId;
  String? get displayName;
  Stream<bool> get changes;
  Future<void> signIn(String email, String password);
  Future<void> register(String email, String password);
  Future<void> resetPassword(String email);

  /// Sends the sign-up confirmation email again (unconfirmed accounts).
  Future<void> resendConfirmation(String email);
  Future<void> updatePassword(String password);
  Future<void> signOut();

  /// FR-045: permanently deletes the signed-in account and its data
  /// (profile, photo, room memberships) under the approved policy, then
  /// signs out. The live deletion runs in the `account` edge function
  /// (service role) — it is source only until the owner approves the
  /// policy (G-PRIVACY) and the function is deployed.
  Future<void> deleteAccount();
}

/// A sign-in / sign-up failure with text that is safe to show the player.
class AccountError implements Exception {
  const AccountError(this.message, {this.needsConfirmation = false});
  final String message;

  /// The account exists but its email is not confirmed yet; the screen
  /// offers to resend the confirmation email.
  final bool needsConfirmation;
  @override
  String toString() => message;
}

/// Maps a Supabase Auth error code to player-facing text.
AccountError accountErrorFor(String? code, [String? status]) => switch (code) {
  'invalid_credentials' => const AccountError(
    'Wrong email or password. Check both and try again.',
  ),
  'email_not_confirmed' => const AccountError(
    'Your email is not confirmed yet. Open the link we emailed you, '
    'or resend it below.',
    needsConfirmation: true,
  ),
  'user_already_exists' || 'email_exists' => const AccountError(
    'An account with this email already exists. Sign in instead.',
  ),
  'weak_password' => const AccountError(
    'That password is too weak. Use at least 8 characters with letters '
    'and numbers.',
  ),
  'same_password' => const AccountError(
    'Choose a password different from your current one.',
  ),
  'email_address_invalid' => const AccountError(
    'That email address cannot be used. Try another one.',
  ),
  'signup_disabled' || 'email_provider_disabled' => const AccountError(
    'New sign-ups are closed right now.',
  ),
  'over_email_send_rate_limit' => const AccountError(
    'Too many emails sent. Wait a few minutes, then try again.',
  ),
  'over_request_rate_limit' => const AccountError(
    'Too many attempts. Wait a minute, then try again.',
  ),
  'user_banned' => const AccountError(
    'This account cannot sign in right now.',
  ),
  _ when status == '429' => const AccountError(
    'Too many attempts. Wait a minute, then try again.',
  ),
  _ => const AccountError(
    'Could not complete this request. Check your details or try again.',
  ),
};

class UnavailableAccounts implements AccountGateway {
  const UnavailableAccounts();
  @override
  bool get configured => false;
  @override
  String? get userId => null;
  @override
  String? get displayName => null;
  @override
  Stream<bool> get changes => const Stream.empty();
  @override
  Future<void> signIn(String email, String password) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> register(String email, String password) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> resetPassword(String email) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> resendConfirmation(String email) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> updatePassword(String password) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> signOut() async {}
  @override
  Future<void> deleteAccount() =>
      Future.error(StateError('Accounts unavailable'));
}

class SupabaseAccounts implements AccountGateway {
  SupabaseAccounts(this.client);
  final SupabaseClient client;
  /// Where email links (confirm, reset) return. On the web that is the
  /// site the player is on; the app uses its own URL scheme.
  static String get redirect => kIsWeb
      ? '${Uri.base.origin}/'
      : 'com.example.ludo_mobile://login-callback/';
  static Future<AccountGateway> fromEnvironment() async {
    const url = String.fromEnvironment('SUPABASE_URL');
    const key = String.fromEnvironment('SUPABASE_PUBLISHABLE_KEY');
    if (url.isEmpty || key.isEmpty) return const UnavailableAccounts();
    final uri = Uri.tryParse(url);
    if (uri == null ||
        (!['localhost', '127.0.0.1', '10.0.2.2'].contains(uri.host) &&
            uri.scheme != 'https')) {
      return const UnavailableAccounts();
    }
    if (key.startsWith('sb_secret_')) return const UnavailableAccounts();
    if (key.split('.').length == 3) {
      try {
        final claims = jsonDecode(
          utf8.decode(base64Url.decode(base64Url.normalize(key.split('.')[1]))),
        );
        if (claims['role'] != 'anon') return const UnavailableAccounts();
      } catch (_) {
        return const UnavailableAccounts();
      }
    } else if (!key.startsWith('sb_publishable_')) {
      return const UnavailableAccounts();
    }
    try {
      final sdk = await Supabase.initialize(
        url: url,
        publishableKey: key,
        debug: false,
      );
      followOtherTabSignIn(
        sdk.client,
        'sb-${uri.host.split('.').first}-auth-token',
      );
      return SupabaseAccounts(sdk.client);
    } catch (_) {
      return const UnavailableAccounts();
    }
  }

  @override
  bool get configured => true;
  @override
  String? get userId => client.auth.currentUser?.id;
  @override
  String? get displayName {
    final name = client.auth.currentUser?.userMetadata?['username'];
    return name is String && name.trim().isNotEmpty
        ? name
        : (userId == null ? null : 'Player');
  }

  @override
  Stream<bool> get changes => client.auth.onAuthStateChange.map(
    (event) => event.event == AuthChangeEvent.passwordRecovery,
  );
  @override
  Future<void> signIn(String email, String password) => _auth(
    () => client.auth.signInWithPassword(
      email: email.trim(),
      password: password,
    ),
  );

  @override
  Future<void> register(String email, String password) => _auth(() async {
    final response = await client.auth.signUp(
      email: email.trim(),
      password: password,
      emailRedirectTo: redirect,
    );
    // With email confirmation on, Supabase answers an existing address
    // with a placeholder user that has no identities instead of an error.
    final identities = response.user?.identities;
    if (response.session == null &&
        identities != null &&
        identities.isEmpty) {
      throw const AccountError(
        'An account with this email already exists. Sign in instead.',
      );
    }
  });

  @override
  Future<void> resetPassword(String email) => _auth(
    () =>
        client.auth.resetPasswordForEmail(email.trim(), redirectTo: redirect),
  );
  @override
  Future<void> resendConfirmation(String email) => _auth(
    () => client.auth.resend(
      type: OtpType.signup,
      email: email.trim(),
      emailRedirectTo: redirect,
    ),
  );
  @override
  Future<void> updatePassword(String password) =>
      _auth(() => client.auth.updateUser(UserAttributes(password: password)));

  /// Runs an auth call and turns provider failures into [AccountError]s
  /// with player-facing text. Raw provider messages are never shown.
  static Future<void> _auth(Future<void> Function() call) async {
    try {
      await call();
    } on AuthRetryableFetchException {
      throw const AccountError(
        'No connection to the server. Check your internet and try again.',
      );
    } on AuthException catch (e) {
      throw accountErrorFor(e.code, e.statusCode);
    }
  }

  @override
  Future<void> signOut() => client.auth.signOut();

  /// FR-045: the `account` edge function deletes the profile, photo and
  /// room memberships with the service role and then removes the auth
  /// user. Source only — not deployed; see STATUS.md.
  @override
  Future<void> deleteAccount() async {
    final response = await client.functions.invoke(
      'account',
      body: {'operation': 'deleteAccount'},
    );
    if (response.status != 200) {
      throw StateError('Account deletion is unavailable right now.');
    }
    await client.auth.signOut();
  }
}
