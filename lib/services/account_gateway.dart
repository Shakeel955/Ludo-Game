import 'dart:convert';

import 'package:supabase_flutter/supabase_flutter.dart';

abstract class AccountGateway {
  bool get configured;
  String? get userId;
  String? get displayName;
  Stream<bool> get changes;
  Future<void> signIn(String email, String password);
  Future<void> register(String email, String password);
  Future<void> resetPassword(String email);
  Future<void> updatePassword(String password);
  Future<void> signOut();
}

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
  Future<void> updatePassword(String password) =>
      Future.error(StateError('Accounts unavailable'));
  @override
  Future<void> signOut() async {}
}

class SupabaseAccounts implements AccountGateway {
  SupabaseAccounts(this.client);
  final SupabaseClient client;
  static const redirect = 'com.example.ludo_mobile://login-callback/';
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
  Future<void> signIn(String email, String password) async {
    await client.auth.signInWithPassword(
      email: email.trim(),
      password: password,
    );
  }

  @override
  Future<void> register(String email, String password) async {
    await client.auth.signUp(
      email: email.trim(),
      password: password,
      emailRedirectTo: redirect,
    );
  }

  @override
  Future<void> resetPassword(String email) =>
      client.auth.resetPasswordForEmail(email.trim(), redirectTo: redirect);
  @override
  Future<void> updatePassword(String password) async {
    await client.auth.updateUser(UserAttributes(password: password));
  }

  @override
  Future<void> signOut() => client.auth.signOut();
}
