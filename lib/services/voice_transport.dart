import 'dart:async';

import 'package:livekit_client/livekit_client.dart' as lk;

import 'match_communication.dart';

abstract class VoiceTransport {
  Future<void> connect(VoiceGrant grant);
  Future<void> microphone(bool enabled);
  Future<void> speaker(bool enabled);
  Future<void> mute(Set<String> ids);
  Future<void> close();
}

/// Bounded voice reconnection after a transport drop: re-fetches a
/// FRESH [VoiceGrant] on every attempt (LiveKit tokens are short-lived,
/// so reusing the old grant would fail) and reconnects the transport,
/// up to [maxAttempts] tries with doubling backoff. Stops as soon as
/// [isLive] reports the match/session no longer wants voice, so a
/// reconnect never resurrects voice after the player left the match
/// or turned voice off. The [delay] is injectable for tests.
class VoiceReconnector {
  VoiceReconnector({
    required this.transport,
    required this.fetchGrant,
    required this.isLive,
    this.maxAttempts = 3,
    this.baseDelay = const Duration(seconds: 1),
    Future<void> Function(Duration)? delay,
  }) : delay = delay ?? Future<void>.delayed;
  final VoiceTransport transport;
  final Future<VoiceGrant> Function() fetchGrant;
  final bool Function() isLive;
  final int maxAttempts;
  final Duration baseDelay;
  final Future<void> Function(Duration) delay;
  bool _running = false;
  bool get running => _running;

  /// Runs the bounded retry loop. Returns true when reconnected.
  /// A second call while one is already running returns false at once.
  Future<bool> reconnect() async {
    if (_running) return false;
    _running = true;
    try {
      for (var attempt = 0; attempt < maxAttempts; attempt++) {
        if (!isLive()) return false;
        if (attempt > 0) await delay(baseDelay * (1 << (attempt - 1)));
        if (!isLive()) return false;
        try {
          final grant = await fetchGrant();
          await transport.connect(grant);
          return true;
        } catch (_) {
          // Fresh grant next attempt; bounded by maxAttempts.
        }
      }
      return false;
    } finally {
      _running = false;
    }
  }
}

class LiveKitAudio implements VoiceTransport {
  lk.Room? _room;
  lk.EventsListener<lk.RoomEvent>? _events;
  bool _speaker=false;
  Set<String> _muted={};
  final void Function()? onDisconnected;
  LiveKitAudio({this.onDisconnected});
  @override
  Future<void> connect(VoiceGrant grant) async {
    if(_room?.connectionState==lk.ConnectionState.disconnected)await close();
    if(_room!=null)return;
    _muted=grant.mutedIds;
    final room=lk.Room();
    _room=room;
    _events=room.createListener()
      ..on<lk.TrackPublishedEvent>((_)=>unawaited(_subscriptions()))
      ..on<lk.TrackSubscribedEvent>((_)=>unawaited(_subscriptions()))
      ..on<lk.ParticipantConnectedEvent>((_)=>unawaited(_subscriptions()))
      ..on<lk.RoomDisconnectedEvent>((_){onDisconnected?.call();});
    try {
      await room.connect(grant.url,grant.token,connectOptions:const lk.ConnectOptions(autoSubscribe:false));
    }catch(_){await close();rethrow;}
  }
  Future<void> _subscriptions() async {
    final room=_room;
    if(room==null)return;
    for(final participant in room.remoteParticipants.values){
      final receive=_speaker&&!_muted.contains(participant.identity);
      for(final publication in participant.audioTrackPublications){
        if(receive&&!publication.subscribed){await publication.subscribe();}
        else if(!receive&&publication.subscribed){await publication.unsubscribe();}
      }
    }
  }
  @override
  Future<void> microphone(bool enabled) async {
    // WebRTC's audio-only getUserMedia path requests RECORD_AUDIO on this tap.
    // No camera track, permission or video publish operation exists here.
    final participant=_room?.localParticipant;
    if(participant==null){if(enabled)throw StateError('Voice disconnected');return;}
    await participant.setMicrophoneEnabled(enabled);
  }
  @override Future<void> speaker(bool enabled) async {_speaker=enabled;await _subscriptions();}
  @override Future<void> mute(Set<String> ids) async {_muted=Set.of(ids);await _subscriptions();}
  @override
  Future<void> close() async {
    final room=_room;_room=null;_speaker=false;
    await _events?.dispose();_events=null;
    if(room!=null){try{await room.disconnect();}finally{await room.dispose();}}
  }
}
