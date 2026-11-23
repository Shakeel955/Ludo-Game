import 'dart:async';

import 'package:supabase_flutter/supabase_flutter.dart';

class ChatMessage {
  const ChatMessage({
    required this.id,
    required this.senderId,
    required this.text,
  });
  final String id, senderId, text;
}

class VoiceGrant {
  const VoiceGrant(this.url, this.token, this.mutedIds);
  final String url, token;
  final Set<String> mutedIds;
}

abstract class MatchCommunication {
  Future<List<ChatMessage>> chat();
  Future<void> send(String text, String actionId);
  Future<void> report(String messageId, String category, String actionId);
  Future<void> block(String userId);
  Future<VoiceGrant> voice();
  Future<void> micStatus(bool enabled);
  Future<void> leaveVoice();
  Future<Set<String>> mutedIds();
  Stream<void> watchBlocks();
}

class SupabaseCommunication implements MatchCommunication {
  SupabaseCommunication(this.client, this.matchId);
  final SupabaseClient client;
  final String matchId;
  @override
  Future<Set<String>> mutedIds() async {
    final result = await _request('mutedIds');
    return (result['mutedIds'] as List).cast<String>().toSet();
  }

  @override
  Stream<void> watchBlocks() {
    final userId = client.auth.currentUser?.id;
    if (userId == null) return const Stream.empty();
    final controller = StreamController<void>();
    final channel = client.channel('match-blocks-$matchId-$userId');
    channel
        .onPostgresChanges(
          event: PostgresChangeEvent.insert,
          schema: 'public',
          table: 'player_blocks',
          filter: PostgresChangeFilter(
            type: PostgresChangeFilterType.eq,
            column: 'blocked_id',
            value: userId,
          ),
          callback: (_) => controller.add(null),
        )
        .subscribe();
    controller.onCancel = () => unawaited(channel.unsubscribe());
    return controller.stream;
  }

  Future<Map<String, dynamic>> _request(
    String operation, [
    Map<String, Object?> args = const {},
  ]) async {
    final response = await client.functions.invoke(
      'communication',
      body: {'operation': operation, 'matchId': matchId, ...args},
    );
    if (response.status != 200 || response.data is! Map) {
      throw StateError('Communication unavailable');
    }
    return Map<String, dynamic>.from(response.data as Map);
  }

  @override
  Future<List<ChatMessage>> chat() async {
    final result = await _request('chat');
    return (result['messages'] as List)
        .map(
          (m) => ChatMessage(
            id: m['id'] as String,
            senderId: m['sender_id'] as String,
            text: m['body'] as String,
          ),
        )
        .toList();
  }

  @override
  Future<void> send(String text, String actionId) async {
    await _request('send', {'text': text, 'actionId': actionId});
  }

  @override
  Future<void> report(
    String messageId,
    String category,
    String actionId,
  ) async {
    await _request('report', {
      'messageId': messageId,
      'category': category,
      'actionId': actionId,
    });
  }

  @override
  Future<void> block(String userId) async {
    await _request('block', {'targetId': userId});
  }

  @override
  Future<VoiceGrant> voice() async {
    final grant = await _request('voiceToken');
    return VoiceGrant(
      grant['url'] as String,
      grant['token'] as String,
      (grant['mutedIds'] as List).cast<String>().toSet(),
    );
  }

  @override
  Future<void> micStatus(bool enabled) async {
    await _request('voiceStatus', {'micOn': enabled});
  }

  @override
  Future<void> leaveVoice() async {
    await _request('voiceLeave');
  }
}

String? validateChat(String text) {
  if (text.trim().isEmpty || text.trim().runes.length > 280) {
    return 'Use 1–280 characters.';
  }
  if (RegExp(
    r'([a-z][a-z0-9+.-]*://|www\.|[a-z0-9-]+\.[a-z]{2,}([^a-z0-9_-]|$))',
    caseSensitive: false,
  ).hasMatch(text)) {
    return 'Links are not allowed in match chat.';
  }
  return null;
}
