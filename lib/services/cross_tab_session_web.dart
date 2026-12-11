import 'dart:js_interop';

import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:web/web.dart' as web;

/// The sign-up confirmation email opens in a NEW browser tab, which signs
/// in there and stores the session in localStorage. The browser tells the
/// ORIGINAL tab through a `storage` event; this adopts that session so the
/// tab the player signed up in moves on by itself instead of staying on
/// "Check your email".
void followOtherTabSignIn(SupabaseClient client, String storageKey) {
  web.window.addEventListener(
    'storage',
    ((web.StorageEvent event) {
      if (event.key != storageKey) return;
      final value = event.newValue;
      if (value == null || client.auth.currentUser != null) return;
      client.auth.recoverSession(value).ignore();
    }).toJS,
  );
}
