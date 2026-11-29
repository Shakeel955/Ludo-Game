import {ApiError,Service,body,cors,failure,reply} from '../_shared/service.ts';
import {livekitConfig,livekitJwt,removeVoiceParticipant} from '../_shared/livekit.ts';

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function handle(request:Request) {
  if(request.method==='OPTIONS')return new Response(null,{headers:cors});
  if(request.method!=='POST')return reply({code:'METHOD_NOT_ALLOWED'},405);
  try {
    const service=Service.environment(),user=await service.user(request),input=await body(request);
    if(typeof input.matchId!=='string'||!uuid.test(input.matchId))throw new ApiError(400,'INVALID_MATCH');
    const games=await service.request(`/rest/v1/matches?id=eq.${input.matchId}&select=id,room_id,state`);
    const game=games[0];
    if(!game)throw new ApiError(403,'NOT_A_MEMBER');
    const members=await service.request(`/rest/v1/room_members?room_id=eq.${game.room_id}&user_id=eq.${user}&left_at=is.null&select=color,disconnected_at`);
    const member=members[0];
    if(!member || (member.disconnected_at&&Date.parse(member.disconnected_at)<=Date.now()-90000))throw new ApiError(403,'NOT_A_MEMBER');
    if(input.operation==='voiceLeave') {
      await service.request(`/rest/v1/room_members?room_id=eq.${game.room_id}&user_id=eq.${user}`,{method:'PATCH',body:JSON.stringify({mic_on:false})});
      await removeVoiceParticipant(game.id,user).catch(()=>{});
      return reply({left:true});
    }
    if(game.state.phase==='finished'||member.color in game.state.forfeitRanks)throw new ApiError(403,'MATCH_FINISHED');
    const blocked=await service.request(`/rest/v1/player_blocks?or=(blocker_id.eq.${user},blocked_id.eq.${user})&select=blocker_id,blocked_id`);
    const mutedIds=blocked.map((b:{blocker_id:string;blocked_id:string})=>b.blocker_id===user?b.blocked_id:b.blocker_id);
    if(input.operation==='mutedIds')return reply({mutedIds});
    if(input.operation==='voiceToken') {
      // ADM-FR-014/028: a suspended player cannot join voice either.
      await service.assertNotSanctioned(user,['suspension']);
      const config=livekitConfig();
      const token=await livekitJwt(config.key,config.secret,{sub:user,video:{room:`match-${game.id}`,roomJoin:true,
        roomAdmin:false,roomRecord:false,canPublish:true,canPublishSources:['microphone'],
        canSubscribe:true,canPublishData:false,canUpdateOwnMetadata:false}});
      return reply({url:config.url,token,mutedIds});
    }
    if(input.operation==='voiceStatus') {
      if(typeof input.micOn!=='boolean')throw new ApiError(400,'INVALID_STATUS');
      await service.request(`/rest/v1/room_members?room_id=eq.${game.room_id}&user_id=eq.${user}`,{method:'PATCH',body:JSON.stringify({mic_on:input.micOn})});
      return reply({updated:true});
    }
    if(input.operation==='chat') {
      const rows=await service.request(`/rest/v1/match_chat?match_id=eq.${game.id}&select=id,sender_id,body,created_at&order=created_at.desc&limit=100`);
      return reply({messages:rows.filter((m:{sender_id:string})=>!mutedIds.includes(m.sender_id)).reverse()});
    }
    if(input.operation==='send') {
      if(typeof input.text!=='string'||Array.from(input.text.trim()).length<1||Array.from(input.text.trim()).length>280||
        typeof input.actionId!=='string'||!uuid.test(input.actionId))throw new ApiError(400,'INVALID_MESSAGE');
      // ADM-FR-014: chat restriction and suspension block sending.
      // Expired sanctions never block (checked against expires_at).
      await service.assertNotSanctioned(user,['chat_restriction','suspension']);
      const result=await service.request('/rest/v1/rpc/send_match_chat',{method:'POST',body:JSON.stringify({p_user:user,p_match:game.id,p_body:input.text,p_action:input.actionId})});
      return reply({message:result});
    }
    if(input.operation==='block') {
      if(typeof input.targetId!=='string'||!uuid.test(input.targetId)||input.targetId===user)throw new ApiError(400,'INVALID_PLAYER');
      await service.request('/rest/v1/rpc/block_match_player',{method:'POST',body:JSON.stringify({p_user:user,p_target:input.targetId,p_match:game.id})});
      return reply({blocked:true});
    }
    if(input.operation==='report') {
      if(typeof input.messageId!=='string'||!uuid.test(input.messageId)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
        typeof input.category!=='string'||input.category.trim().length<1||input.category.length>40)throw new ApiError(400,'INVALID_REPORT');
      const id=await service.request('/rest/v1/rpc/report_match_message',{method:'POST',body:JSON.stringify({p_user:user,p_message:input.messageId,p_category:input.category.trim(),p_action:input.actionId})});
      return reply({reportId:id});
    }
    throw new ApiError(400,'INVALID_OPERATION');
  }catch(error){return failure(error);}
}
if(import.meta.main)Deno.serve(handle);
