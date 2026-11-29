import 'dart:async';

import 'package:flutter/foundation.dart';

import 'match_communication.dart';
import 'voice_transport.dart';

class SocialSession extends ChangeNotifier {
  SocialSession(this.gateway, {VoiceTransport? transport}) {
    voice =
        transport ??
        LiveKitAudio(
          onDisconnected: () {
            // Fire-and-forget: bounded auto-reconnect runs in the
            // background while the match is live (see
            // handleVoiceDisconnected); gameplay is never blocked.
            unawaited(handleVoiceDisconnected());
          },
        );
    _blockChanges = gateway?.watchBlocks().listen((_) => refreshMutedIds());
  }
  final MatchCommunication? gateway;
  late final VoiceTransport voice;
  bool micOn = false,
      speakerOn = false,
      voiceBusy = false,
      chatBusy = false,
      _connected = false,
      _disposed = false;

  /// Whether the microphone may be used at all (FR-043). Set from the
  /// Settings microphone toggle by `GameScreen`; defaults to true so a
  /// session created outside a game still behaves as before. When false,
  /// [toggleMic] refuses without touching the voice transport, while the
  /// speaker and chat keep working — the setting gates transmitting only.
  bool micAllowed = true;
  String? notice;

  /// Unsent chat draft (FR-066 / AT-64). It lives on the session, not on
  /// the chat sheet, so closing the drawer and reopening it mid-turn
  /// keeps the typed text — no automatic send, no duplicate message.
  String chatDraft = '';
  List<ChatMessage> messages = [];
  final Set<String> mutedIds = {};
  int _generation = 0;
  StreamSubscription<void>? _blockChanges;
  Future<void> _connect() async {
    if (gateway == null) throw StateError('Unavailable');
    if (!_connected) {
      final generation = _generation;
      final grant = await gateway!.voice();
      if (_disposed || generation != _generation) throw StateError('Cancelled');
      await voice.connect(grant);
      if (_disposed || generation != _generation) {
        await voice.close();
        throw StateError('Cancelled');
      }
      mutedIds.addAll(grant.mutedIds);
      _connected = true;
    }
  }

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  /// Transport dropped mid-match. When voice was in use (mic or
  /// speaker on) and the session is still live, re-fetch a fresh grant
  /// and reconnect with bounded retries ([VoiceReconnector]), then
  /// restore the pre-drop mic/speaker state. When voice was not in
  /// use, or every attempt fails, fall back to the manual notice.
  /// Public so tests can drive it with a fake transport (the real
  /// LiveKit callback only exists on the production transport).
  Future<void> handleVoiceDisconnected() async {
    if (_disposed) return;
    final wasMic = micOn;
    final wasSpeaker = speakerOn;
    _connected = false;
    if (gateway == null || (!wasMic && !wasSpeaker)) {
      micOn = false;
      speakerOn = false;
      notice = 'Voice disconnected. Tap a voice control to reconnect.';
      _notify();
      return;
    }
    notice = 'Voice disconnected. Reconnecting…';
    _notify();
    final generation = _generation;
    final reconnector = VoiceReconnector(
      transport: voice,
      fetchGrant: () => gateway!.voice(),
      // Still live only while this session generation is current and
      // the player still wants voice; closeVoice()/dispose() bump the
      // generation / set _disposed and stop the loop.
      isLive: () =>
          !_disposed && generation == _generation && (micOn || speakerOn),
    );
    final reconnected = await reconnector.reconnect();
    if (_disposed || generation != _generation) return;
    if (reconnected) {
      _connected = true;
      try {
        if (wasMic) await voice.microphone(true);
        if (wasSpeaker) await voice.speaker(true);
      } catch (_) {
        // Connected again; a failed restore leaves that control off
        // until the player taps it — gameplay/chat are unaffected.
      }
      notice = 'Voice reconnected.';
    } else {
      micOn = false;
      speakerOn = false;
      notice = 'Voice disconnected. Tap a voice control to reconnect.';
    }
    _notify();
  }

  Future<void> toggleMic() async {
    if (!micAllowed) {
      notice =
          'Microphone is off in Settings. Turn it on in Settings to use voice.';
      _notify();
      return;
    }
    if (voiceBusy) return;
    final generation = _generation;
    voiceBusy = true;
    notice = null;
    _notify();
    try {
      if (!micOn) await _connect();
      if (_disposed || generation != _generation) return;
      await voice.microphone(!micOn);
      micOn = !micOn;
      await gateway?.micStatus(micOn);
      if (!micOn && !speakerOn) await closeVoice();
    } catch (_) {
      micOn = false;
      try {
        await voice.microphone(false);
      } catch (_) {}
      if (!_disposed && generation == _generation) notice = 'Microphone is unavailable. Check microphone permission or try again. Gameplay is still available.';
    } finally {
      voiceBusy = false;
      _notify();
    }
  }

  Future<void> toggleSpeaker() async {
    if (voiceBusy) return;
    final generation = _generation;
    voiceBusy = true;
    notice = null;
    _notify();
    try {
      if (!speakerOn) await _connect();
      if (_disposed || generation != _generation) return;
      await voice.speaker(!speakerOn);
      speakerOn = !speakerOn;
      if (!micOn && !speakerOn) await closeVoice();
    } catch (_) {
      speakerOn = false;
      if (!_disposed && generation == _generation) notice = 'Voice audio is unavailable. Gameplay and chat are still available.';
    } finally {
      voiceBusy = false;
      _notify();
    }
  }

  Future<void> closeVoice() async {
    final active = _connected || micOn || speakerOn || voiceBusy;
    _generation++;
    micOn = false;
    speakerOn = false;
    _connected = false;
    try {
      await voice.close();
    } catch (_) {}
    if (active) {
      try {
        await gateway?.leaveVoice();
      } catch (_) {}
    }
    _notify();
  }

  Future<void> loadChat() async {
    if (gateway == null) {
      notice = 'Match chat is unavailable right now.';
      _notify();
      return;
    }
    try {
      messages = (await gateway!.chat())
          .where((m) => !mutedIds.contains(m.senderId))
          .toList();
    } catch (_) {
      notice = 'Could not refresh chat. Please retry.';
    }
    _notify();
  }

  Future<bool> send(String text, String actionId) async {
    if (chatBusy) return false;
    notice = validateChat(text);
    if (notice != null) {
      _notify();
      return false;
    }
    if (gateway == null) {
      notice = 'Match chat is unavailable right now.';
      _notify();
      return false;
    }
    chatBusy = true;
    _notify();
    try {
      await gateway!.send(text.trim(), actionId);
      await loadChat();
      return true;
    } catch (_) {
      notice = 'Could not send. Wait two seconds before retrying.';
      return false;
    } finally {
      chatBusy = false;
      _notify();
    }
  }

  Future<void> block(String userId) async {
    if (gateway == null) return;
    try {
      await gateway!.block(userId);
      mutedIds.add(userId);
      await voice.mute(mutedIds);
      messages = messages.where((m) => m.senderId != userId).toList();
      notice = 'Player blocked for match communication.';
    } catch (_) {
      notice = 'Could not block this player. Please retry.';
    }
    _notify();
  }

  Future<void> refreshMutedIds() async {
    if (gateway == null || _disposed) return;
    try {
      final latest = await gateway!.mutedIds();
      if (_disposed) return;
      mutedIds
        ..clear()
        ..addAll(latest);
      await voice.mute(mutedIds);
      messages = messages.where((m) => !mutedIds.contains(m.senderId)).toList();
      _notify();
    } catch (_) {
      // A failed refresh does not interrupt the match or existing voice state.
    }
  }

  Future<void> report(
    ChatMessage message,
    String category,
    String actionId,
  ) async {
    if (gateway == null) return;
    try {
      await gateway!.report(message.id, category, actionId);
      notice = 'Report submitted.';
    } catch (_) {
      notice = 'Could not submit the report. Please retry.';
    }
    _notify();
  }

  @override
  void dispose() {
    _disposed = true;
    _blockChanges?.cancel();
    closeVoice();
    super.dispose();
  }
}
