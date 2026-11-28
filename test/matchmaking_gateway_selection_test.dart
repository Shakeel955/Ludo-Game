import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/services/account_gateway.dart';
import 'package:ludo_mobile/services/matchmaking_gateway.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'account_flow_test.dart' show AccountsFixture;

/// Gateway selection (FR-017/018 wiring): Supabase env configured → the
/// live gateway; otherwise the local/dev gateway, exactly as before.
void main() {
  test('No Supabase env: local gateway is selected', () {
    final accounts = AccountsFixture()..id = 'fixture-user';
    final gateway = selectMatchmakingGateway(accounts);
    expect(gateway, isA<LocalMatchmakingGateway>());
    expect(gateway.userId, 'fixture-user');
    expect(gateway.displayName, 'Shakeel');
    (gateway as LocalMatchmakingGateway).dispose();
  });

  test('Supabase configured: Supabase gateway is selected', () {
    // Constructing the client performs no network I/O; the gateway is
    // only type-checked here (its userId needs a live session).
    final client = SupabaseClient(
      'http://localhost:54321',
      'sb_publishable_fixture',
    );
    final gateway = selectMatchmakingGateway(SupabaseAccounts(client));
    expect(gateway, isA<SupabaseMatchmaking>());
  });
}
