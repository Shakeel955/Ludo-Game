import {ApiError,Service,body,cors,failure,reply} from '../_shared/service.ts';

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ruleset='owner-2026-11-21-offline-v4';
export async function handle(request:Request) {
  if(request.method==='OPTIONS')return new Response(null,{headers:cors});
  if(request.method!=='POST')return reply({code:'METHOD_NOT_ALLOWED'},405);
  try {
    const service=Service.environment(),user=await service.user(request);
    // Database role is checked on EVERY request, independent of JWT metadata/UI.
    const assignments=await service.request(`/rest/v1/admin_accounts?user_id=eq.${user}&active=eq.true&select=role`);
    if(!assignments[0])throw new ApiError(403,'ACCESS_DENIED');
    const role=assignments[0].role;
    if(!['owner_admin','moderator'].includes(role))throw new ApiError(403,'ACCESS_DENIED');
    const input=await body(request);
    const operation=String(input.operation),owner=role==='owner_admin';
    const offset=input.offset??0;
    if(!Number.isInteger(offset)||Number(offset)<0||Number(offset)>100000)throw new ApiError(400,'INVALID_FILTER');
    const page=`limit=25&offset=${offset}`;
    const assigned=owner?'':`&assigned_staff=eq.${user}`;
    const reports=()=>service.request(`/rest/v1/reports?select=id,match_id,target_id,category,status,assigned_staff,version,created_at&order=created_at.desc${assigned}&${page}`);
    if(operation==='session')return reply({role});
    if(operation==='dashboard') {
      const cases=await reports();
      if(!owner)return reply({role,refreshedAt:new Date().toISOString(),assignedReports:cases});
      const [members,matches,open]=await Promise.all([
        service.request(`/rest/v1/room_members?connected=eq.true&left_at=is.null&last_seen=gte.${encodeURIComponent(new Date(Date.now()-30000).toISOString())}&select=user_id`),
        service.request('/rest/v1/rooms?status=eq.playing&select=id'),
        service.request('/rest/v1/reports?status=eq.open&select=id'),
      ]);
      return reply({role,refreshedAt:new Date().toISOString(),connectedPlayers:new Set(members.map((m:{user_id:string})=>m.user_id)).size,
        activeMatches:matches.length,openReports:open.length,adRevenue:null,
        definitions:{connectedPlayers:'Distinct connected room members seen within 30 seconds.',activeMatches:'Rooms currently playing.',openReports:'Reports currently marked Open.'}});
    }
    if(operation==='reports')return reply({role,rows:await reports()});
    if(operation==='report') {
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      const rows=await service.request(`/rest/v1/reports?id=eq.${input.id}${assigned}&select=id,match_id,reporter_id,target_id,category,evidence_excerpt,status,assigned_staff,version,created_at`);
      if(!rows[0])throw new ApiError(404,'CASE_UNAVAILABLE');
      return reply({role,detail:rows[0]});
    }
    if(operation==='reviewReport'||operation==='reviewPhoto') {
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          !Number.isInteger(input.expectedVersion)||typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const photo=operation==='reviewPhoto';
      const result=await service.request(`/rest/v1/rpc/${photo?'admin_review_photo':'admin_review_report'}`,{
        method:'POST',body:JSON.stringify({p_staff:user,[photo?'p_target':'p_report']:input.id,p_expected:input.expectedVersion,
          [photo?'p_decision':'p_status']:input.decision,p_reason:input.reason,p_action:input.actionId}),
      });
      return reply({role,result});
    }
    if(operation==='users') {
      const query=typeof input.query==='string'?input.query.trim():'';
      if(query.length>64)throw new ApiError(400,'INVALID_FILTER');
      return reply({role,rows:await service.request('/rest/v1/rpc/admin_list_profiles',{
        method:'POST',body:JSON.stringify({p_staff:user,p_query:query,p_offset:offset}),
      })});
    }
    if(operation==='photos') {
      const photos=await service.request('/rest/v1/rpc/admin_pending_photos',{
        method:'POST',body:JSON.stringify({p_staff:user,p_offset:offset}),
      });
      const rows=await Promise.all(photos.map(async(p:{user_id:string;thumbnail_key:string;status:string;version:number})=>{
        const sign=await service.request(`/storage/v1/object/sign/avatar-thumbnails/${p.thumbnail_key}`,{method:'POST',body:JSON.stringify({expiresIn:60})});
        return {user_id:p.user_id,status:p.status,version:p.version,previewUrl:`${service.url}/storage/v1${sign.signedURL}`};
      }));
      return reply({role,rows});
    }
    if(operation==='audit')return reply({role,rows:await service.request(`/rest/v1/admin_audit?select=actor_id,action,target,reason,occurred_at${owner?'':`&actor_id=eq.${user}`}&order=occurred_at.desc&${page}`)});
    if(operation==='sanctions') {
      // ADM-FR-008/014: sanctions on one player, newest first. Moderators
      // only see players on cases assigned to them (same scope as match).
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      if(!owner){
        const cases=await service.request(`/rest/v1/reports?assigned_staff=eq.${user}&target_id=eq.${input.id}&select=id&limit=1`);
        if(!cases[0])throw new ApiError(403,'ACCESS_DENIED');
      }
      return reply({role,rows:await service.request(`/rest/v1/player_sanctions?user_id=eq.${input.id}&select=id,action,reason,expires_at,active,created_at&order=created_at.desc`)});
    }
    if(operation==='sanction') {
      // ADM-FR-008/014: Warning, Chat Restriction, Suspension. Action +
      // policy reason + confirmation (the console asks twice for
      // suspension); the server checks the role and writes the immutable
      // audit entry inside the RPC. Durations are explicit per sanction
      // until the owner approves fixed durations (G-ADMIN/G-PRIVACY).
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          !['warning','chat_restriction','suspension'].includes(String(input.action))||
          typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const duration: unknown = input.durationDays ?? null;
      if(input.action!=='warning'&&(!Number.isInteger(duration)||(duration as number)<1||(duration as number)>365))throw new ApiError(400,'INVALID_ACTION');
      if(input.action==='warning'&&duration!==null)throw new ApiError(400,'INVALID_ACTION');
      const result=await service.request('/rest/v1/rpc/admin_sanction_player',{
        method:'POST',body:JSON.stringify({p_staff:user,p_target:input.id,p_action:input.action,
          p_reason:input.reason.trim(),p_action_id:input.actionId,p_duration_days:duration}),
      });
      return reply({role,result});
    }
    if(operation==='changeRole') {
      // ADM-FR-021: Owner-only role management. Second confirmation and
      // high-trust authentication happen in the console (two dialogs, and
      // the session is re-validated on every request); the RPC enforces
      // the version check and the final-Owner rule.
      if(!owner)throw new ApiError(403,'ACCESS_DENIED');
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          !['owner_admin','moderator'].includes(String(input.role))||
          !Number.isInteger(input.expectedVersion)||
          typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const result=await service.request('/rest/v1/rpc/admin_change_role',{
        method:'POST',body:JSON.stringify({p_staff:user,p_target:input.id,p_role:input.role,
          p_reason:input.reason.trim(),p_action:input.actionId,p_expected:input.expectedVersion}),
      });
      return reply({role,result});
    }
    if(operation==='match') {
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      if(!owner) {
        const cases=await service.request(`/rest/v1/reports?match_id=eq.${input.id}&assigned_staff=eq.${user}&select=id&limit=1`);
        if(!cases[0])throw new ApiError(403,'ACCESS_DENIED');
      }
      const rows=await service.request(`/rest/v1/matches?id=eq.${input.id}&select=id,state,created_at,updated_at`);
      if(!rows[0])throw new ApiError(404,'MATCH_UNAVAILABLE');
      return reply({role,detail:rows[0]});
    }
    if(!owner)throw new ApiError(403,'ACCESS_DENIED');
    if(operation==='matches')return reply({role,rows:await service.request(`/rest/v1/matches?select=id,room_id,version,created_at,updated_at&order=created_at.desc&${page}`)});
    if(operation==='revenue')return reply({role,provider:'Google Mobile Ads',estimated:null,finalized:null,paid:null,lastSynced:null,
      status:'Unavailable — development test ads do not provide earnings.'});
    if(operation==='settings')return reply({role,ruleset,adPolicy:'After explicit result exit only; at most once per two matches and five minutes.',
      pendingPolicy:['Production privacy, age and retention/deletion','Moderation duration and appeal policy'],
      roles:await service.request('/rest/v1/admin_accounts?select=user_id,role,active,version&order=granted_at')});
    // There is no generic config, SQL, match mutation or financial mutation route.
    throw new ApiError(403,'ACTION_NOT_AVAILABLE');
  }catch(error){return failure(error);}
}
if(import.meta.main)Deno.serve(handle);
