import 'dart:convert';

import 'package:supabase_flutter/supabase_flutter.dart';

import 'profile_photo.dart';

class PlayerProfile {
  const PlayerProfile({
    required this.username,
    this.avatarUrl,
    this.photoPending = false,
  });
  final String username;
  final String? avatarUrl;
  final bool photoPending;
}

abstract class ProfileGateway {
  Future<PlayerProfile> load();
  Future<PlayerProfile> save(
    String username, {
    ProfilePhoto? photo,
    bool removePhoto = false,
  });
}

class SupabaseProfiles implements ProfileGateway {
  SupabaseProfiles(this.client);
  final SupabaseClient client;

  Future<PlayerProfile> _request(Map<String, Object?> body) async {
    if (client.auth.currentUser == null) throw StateError('Sign in required');
    final response = await client.functions.invoke('profile', body: body);
    final data = response.data;
    if (response.status != 200 || data is! Map || data['username'] is! String) {
      throw StateError('Profile unavailable');
    }
    return PlayerProfile(
      username: data['username'] as String,
      avatarUrl: data['avatarUrl'] is String
          ? data['avatarUrl'] as String
          : null,
      photoPending: data['photoPending'] == true,
    );
  }

  @override
  Future<PlayerProfile> load() => _request({'operation': 'get'});
  @override
  Future<PlayerProfile> save(
    String username, {
    ProfilePhoto? photo,
    bool removePhoto = false,
  }) {
    if (validateUsername(username) != null || (photo != null && removePhoto)) {
      throw ArgumentError('Invalid profile');
    }
    return _request({
      'operation': 'update',
      'username': username.trim(),
      if (photo != null) 'photo': base64Encode(photo.original),
      if (removePhoto) 'removePhoto': true,
    });
  }
}
