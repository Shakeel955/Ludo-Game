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
