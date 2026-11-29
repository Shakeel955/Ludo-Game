import {ApiError,Service,body,cors,failure,reply} from '../_shared/service.ts';

const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ruleset='owner-2026-11-21-offline-v4';
const PAGE=25;
// ADM-FR-004: dashboard date ranges. 'all' preserves the original
// unfiltered counts; the others bound created_at for match/report
// counts (connected players is always a current snapshot).
const RANGES:Record<string,number|null>={'24h':24*60*60*1000,'7d':7*24*60*60*1000,'30d':30*24*60*60*1000,'all':null};
const RANGE_LABELS:Record<string,string>={'24h':'Last 24 hours','7d':'Last 7 days','30d':'Last 30 days','all':'All time'};

type SanctionRow={id:string;action:string;reason:string;expires_at:string|null;active:boolean;created_at:string};
function sanctionSummary(rows:SanctionRow[]){
  const now=Date.now();
  const live=rows.filter((r)=>r.active&&(r.expires_at===null||Date.parse(r.expires_at)>now));
  const suspension=live.find((r)=>r.action==='suspension');
  const restriction=live.find((r)=>r.action==='chat_restriction');
  return {
    state:suspension?'suspended':restriction?'chat_restricted':live.some((r)=>r.action==='warning')?'warning':'clear',
    suspendedUntil:suspension?.expires_at??null,
    chatRestrictedUntil:restriction?.expires_at??null,
    // ADM-FR-023: the sanction "version" is the recorded count; the
    // console sends it back as expectedVersion on the next sanction.
    version:rows.length,
  };
}

export async function handle(request:Request) {
  if(request.method==='OPTIONS')return new Response(null,{headers:cors});
  if(request.method!=='POST')return reply({code:'METHOD_NOT_ALLOWED'},405);
  let service:Service|null=null;
  let actor:string|null=null;
  let operation='';
  let deniedTarget='';
  try {
    service=Service.environment();
    actor=await service.user(request);
    const input=await body(request);
    operation=String(input.operation);
    deniedTarget=typeof input.id==='string'?input.id:'';
    // Database role is checked on EVERY request, independent of JWT metadata/UI.
    const assignments=await service.request(`/rest/v1/admin_accounts?user_id=eq.${actor}&active=eq.true&select=role`);
    if(!assignments[0])throw new ApiError(403,'ACCESS_DENIED');
    const role=assignments[0].role;
    if(!['owner_admin','moderator'].includes(role))throw new ApiError(403,'ACCESS_DENIED');
    const user=actor;
    const owner=role==='owner_admin';
    const offset=input.offset??0;
    if(!Number.isInteger(offset)||Number(offset)<0||Number(offset)>100000)throw new ApiError(400,'INVALID_FILTER');
    const page=`limit=${PAGE}&offset=${offset}`;
    const assigned=owner?'':`&assigned_staff=eq.${user}`;
    // ADM-FR-011: bounded queue filters (status/category), server-side.
    // Scoped to the report-queue operations: `status` means something
    // else for users (account status) and matches (phase), and
    // validating it here rejected every filtered user search.
    const reportStatus=typeof input.status==='string'?input.status:'';
    const reportCategory=typeof input.category==='string'?input.category.trim():'';
    if(operation==='reports'||operation==='dashboard'){
      if(reportStatus&&!['open','reviewed','resolved'].includes(reportStatus))throw new ApiError(400,'INVALID_FILTER');
      if(reportCategory.length>40)throw new ApiError(400,'INVALID_FILTER');
    }
    const reportFilters=`${reportStatus?`&status=eq.${reportStatus}`:''}${reportCategory?`&category=eq.${encodeURIComponent(reportCategory)}`:''}`;
    const reportsQuery=`/rest/v1/reports?select=id,match_id,target_id,category,status,assigned_staff,version,created_at&order=created_at.desc${assigned}${reportFilters}`;
    const reports=()=>service!.request(`${reportsQuery}&${page}`);
    // Exact total for PostgREST lists so the console can disable Next
    // on a final page of exactly PAGE rows (ADM-FR-011/024).
    const totalOf=async(query:string)=>{
      const rows=await service!.request(`${query}&select=id&limit=10001`);
      return (rows as unknown[]).length;
    };
    if(operation==='session')return reply({role});
    if(operation==='dashboard') {
      const range=typeof input.range==='string'&&input.range in RANGES?input.range:'all';
      const since=RANGES[range]===null?null:new Date(Date.now()-(RANGES[range] as number)).toISOString();
      const cases=await reports();
      if(!owner)return reply({role,refreshedAt:new Date().toISOString(),range,rangeLabel:RANGE_LABELS[range],assignedReports:cases});
      const sinceFilter=since?`&created_at=gte.${encodeURIComponent(since)}`:'';
      const [members,matches,open]=await Promise.all([
        service.request(`/rest/v1/room_members?connected=eq.true&left_at=is.null&last_seen=gte.${encodeURIComponent(new Date(Date.now()-30000).toISOString())}&select=user_id`),
        service.request(`/rest/v1/rooms?status=eq.playing&select=id${sinceFilter}`),
        service.request(`/rest/v1/reports?status=eq.open&select=id${sinceFilter}`),
      ]);
      return reply({role,refreshedAt:new Date().toISOString(),range,rangeLabel:RANGE_LABELS[range],connectedPlayers:new Set(members.map((m:{user_id:string})=>m.user_id)).size,
        activeMatches:matches.length,openReports:open.length,adRevenue:null,
        definitions:{connectedPlayers:'Distinct connected room members seen within 30 seconds (current snapshot).',activeMatches:`Rooms currently playing, created in range (${RANGE_LABELS[range]}).`,openReports:`Reports created in range (${RANGE_LABELS[range]}) currently marked Open.`,adRevenue:'No reporting provider connected.'}});
    }
    if(operation==='reports'){
      const rows=await reports();
      const total=await totalOf(`/rest/v1/reports?order=created_at.desc${assigned}${reportFilters}`);
      return reply({role,rows,total,hasMore:Number(offset)+rows.length<total});
    }
    if(operation==='report') {
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      const rows=await service.request(`/rest/v1/reports?id=eq.${input.id}${assigned}&select=id,match_id,reporter_id,target_id,category,evidence_excerpt,status,assigned_staff,version,created_at`);
      if(!rows[0])throw new ApiError(404,'CASE_UNAVAILABLE');
      const detail=rows[0];
      // ADM-FR-012: internal case notes (staff-only, same scope as the
      // case itself) + the target's live sanction summary (ADM-FR-028).
      const [notes,sanctionRows]=await Promise.all([
        service.request(`/rest/v1/report_notes?report_id=eq.${input.id}&select=id,author_id,body,created_at&order=created_at.asc&limit=100`),
        service.request(`/rest/v1/player_sanctions?user_id=eq.${detail.target_id}&select=id,action,reason,expires_at,active,created_at&order=created_at.desc&limit=100`),
      ]);
      return reply({role,detail,notes,sanctionSummary:sanctionSummary(sanctionRows as SanctionRow[])});
    }
    if(operation==='assignReport') {
      // ADM-FR-011/012: Owner assigns/unassigns a case so moderators
      // have a queue. assignee null unassigns. Version-checked +
      // audited inside the RPC (ADM-FR-023).
      if(!owner)throw new ApiError(403,'ACCESS_DENIED');
      const assignee=input.assignee??null;
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          (assignee!==null&&(typeof assignee!=='string'||!uuid.test(assignee)))||
          !Number.isInteger(input.expectedVersion)||typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const result=await service.request('/rest/v1/rpc/admin_assign_report',{
        method:'POST',body:JSON.stringify({p_staff:user,p_report:input.id,p_assignee:assignee,
          p_reason:input.reason.trim(),p_action_id:input.actionId,p_expected:input.expectedVersion}),
      });
      return reply({role,result});
    }
    if(operation==='addNote') {
      // ADM-FR-012: internal case note, staff-only; the RPC enforces
      // moderator scoping and audits without the note body.
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          typeof input.note!=='string'||input.note.trim().length<1||input.note.length>1000)throw new ApiError(400,'INVALID_NOTE');
      const result=await service.request('/rest/v1/rpc/admin_add_report_note',{
        method:'POST',body:JSON.stringify({p_staff:user,p_report:input.id,p_body:input.note.trim(),p_action_id:input.actionId}),
      });
      return reply({role,result});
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
      const status=typeof input.status==='string'?input.status:'all';
      if(query.length>64||!['all','clear','warning','chat_restricted','suspended'].includes(status))throw new ApiError(400,'INVALID_FILTER');
      const rows=await service.request('/rest/v1/rpc/admin_list_profiles',{
        method:'POST',body:JSON.stringify({p_staff:user,p_query:query,p_offset:offset,p_status:status}),
      });
      // The RPC pages at PAGE rows; probe one page ahead for hasMore
      // (exact totals need a count RPC, which does not exist yet).
      let hasMore=false;
      if(rows.length===PAGE){
        const probe=await service.request('/rest/v1/rpc/admin_list_profiles',{
          method:'POST',body:JSON.stringify({p_staff:user,p_query:query,p_offset:Number(offset)+PAGE,p_status:status}),
        });
        hasMore=probe.length>0;
      }
      return reply({role,rows,total:null,hasMore});
    }
    if(operation==='user') {
      // ADM-FR-007: authorized public/safety fields + moderation
      // history only — never passwords, tokens or private data.
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      if(!owner){
        const cases=await service.request(`/rest/v1/reports?assigned_staff=eq.${user}&target_id=eq.${input.id}&select=id&limit=1`);
        if(!cases[0])throw new ApiError(403,'ACCESS_DENIED');
      }
      const [profiles,photos,sanctionRows,reportRows,memberships]=await Promise.all([
        service.request(`/rest/v1/profiles?user_id=eq.${input.id}&select=user_id,display_name,created_at,updated_at`),
        service.request(`/rest/v1/profile_photos?user_id=eq.${input.id}&select=status,version,updated_at`),
        service.request(`/rest/v1/player_sanctions?user_id=eq.${input.id}&select=id,action,reason,expires_at,active,created_at&order=created_at.desc&limit=100`),
        service.request(`/rest/v1/reports?target_id=eq.${input.id}${assigned}&select=id,category,status,assigned_staff,created_at&order=created_at.desc&limit=25`),
        service.request(`/rest/v1/room_members?user_id=eq.${input.id}&left_at=is.null&select=room_id,color&limit=1`),
      ]);
      if(!profiles[0])throw new ApiError(404,'PLAYER_NOT_FOUND');
      let currentRoom=null;
      if(memberships[0]){
        const roomRows=await service.request(`/rest/v1/rooms?id=eq.${memberships[0].room_id}&select=id,mode,status,player_count`);
        if(roomRows[0])currentRoom={...roomRows[0],color:memberships[0].color};
      }
      return reply({role,detail:{profile:profiles[0],photo:photos[0]??null,
        sanctionSummary:sanctionSummary(sanctionRows as SanctionRow[]),
        sanctions:sanctionRows,reports:reportRows,currentRoom}});
    }
    if(operation==='photos') {
      const photos=await service.request('/rest/v1/rpc/admin_pending_photos',{
        method:'POST',body:JSON.stringify({p_staff:user,p_offset:offset}),
      });
      const rows=await Promise.all(photos.map(async(p:{user_id:string;thumbnail_key:string;status:string;version:number})=>{
        const sign=await service!.request(`/storage/v1/object/sign/avatar-thumbnails/${p.thumbnail_key}`,{method:'POST',body:JSON.stringify({expiresIn:60})});
        return {user_id:p.user_id,status:p.status,version:p.version,previewUrl:`${service!.url}/storage/v1${sign.signedURL}`};
      }));
      return reply({role,rows,total:null,hasMore:rows.length===PAGE});
    }
    if(operation==='audit'){
      // ADM-FR-022: actor/action/date filters + allowed/denied outcome.
      // Moderators remain scoped to their own entries.
      const actorFilter=typeof input.actor==='string'?input.actor.trim():'';
      const actionFilter=typeof input.action==='string'?input.action.trim():'';
      const from=typeof input.from==='string'?input.from:'';
      const to=typeof input.to==='string'?input.to:'';
      if(actorFilter&&!uuid.test(actorFilter))throw new ApiError(400,'INVALID_FILTER');
      if(actionFilter.length>64)throw new ApiError(400,'INVALID_FILTER');
      if((from&&Number.isNaN(Date.parse(from)))||(to&&Number.isNaN(Date.parse(to))))throw new ApiError(400,'INVALID_FILTER');
      const scope=`${owner?(actorFilter?`&actor_id=eq.${actorFilter}`:''):`&actor_id=eq.${user}`}`+
        `${actionFilter?`&action=eq.${encodeURIComponent(actionFilter)}`:''}`+
        `${from?`&occurred_at=gte.${encodeURIComponent(new Date(from).toISOString())}`:''}`+
        `${to?`&occurred_at=lte.${encodeURIComponent(new Date(to).toISOString())}`:''}`;
      const query=`/rest/v1/admin_audit?order=occurred_at.desc${scope}`;
      const rows=await service.request(`/rest/v1/admin_audit?select=actor_id,action,target,reason,outcome,occurred_at&order=occurred_at.desc${scope}&${page}`);
      const total=await totalOf(query);
      return reply({role,rows,total,hasMore:Number(offset)+rows.length<total});
    }
    if(operation==='sanctions') {
      // ADM-FR-008/014: sanctions on one player, newest first. Moderators
      // only see players on cases assigned to them (same scope as match).
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      if(!owner){
        const cases=await service.request(`/rest/v1/reports?assigned_staff=eq.${user}&target_id=eq.${input.id}&select=id&limit=1`);
        if(!cases[0])throw new ApiError(403,'ACCESS_DENIED');
      }
      const rows=await service.request(`/rest/v1/player_sanctions?user_id=eq.${input.id}&select=id,action,reason,expires_at,active,created_at&order=created_at.desc&limit=100`) as SanctionRow[];
      return reply({role,rows,summary:sanctionSummary(rows)});
    }
    if(operation==='sanction') {
      // ADM-FR-008/014/023: Warning, Chat Restriction, Suspension.
      // Action + policy reason + confirmation (the console asks twice
      // for suspension) + expected version (the target's current
      // sanction count); the server checks the role and writes the
      // immutable audit entry inside the RPC.
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          !['warning','chat_restriction','suspension'].includes(String(input.action))||
          !Number.isInteger(input.expectedVersion)||Number(input.expectedVersion)<0||
          typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const duration: unknown = input.durationDays ?? null;
      if(input.action!=='warning'&&(!Number.isInteger(duration)||(duration as number)<1||(duration as number)>365))throw new ApiError(400,'INVALID_ACTION');
      if(input.action==='warning'&&duration!==null)throw new ApiError(400,'INVALID_ACTION');
      const result=await service.request('/rest/v1/rpc/admin_sanction_player',{
        method:'POST',body:JSON.stringify({p_staff:user,p_target:input.id,p_action:input.action,
          p_reason:input.reason.trim(),p_action_id:input.actionId,p_duration_days:duration,
          p_expected:input.expectedVersion}),
      });
      return reply({role,result});
    }
    if(operation==='changeRole') {
      // ADM-FR-021: Owner-only role management. Second confirmation in
      // the console AND high-trust reauthentication here: the Owner
      // re-enters their own password, verified server-side against
      // Supabase Auth before any write (ADM-FR-003). The RPC enforces
      // the version check and the final-Owner rule.
      if(!owner)throw new ApiError(403,'ACCESS_DENIED');
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          !['owner_admin','moderator'].includes(String(input.role))||
          !Number.isInteger(input.expectedVersion)||
          typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      if(typeof input.password!=='string'||input.password.length<1||input.password.length>1024)throw new ApiError(401,'REAUTH_REQUIRED');
      const profile=await service.userProfile(request);
      if(!profile.email||!(await service.reauthenticate(profile.email,input.password,user)))throw new ApiError(401,'REAUTH_FAILED');
      const result=await service.request('/rest/v1/rpc/admin_change_role',{
        method:'POST',body:JSON.stringify({p_staff:user,p_target:input.id,p_role:input.role,
          p_reason:input.reason.trim(),p_action_id:input.actionId,p_expected:input.expectedVersion}),
      });
      return reply({role,result});
    }
    if(operation==='setStaffActive') {
      // ADM-FR-003: Owner-only staff deactivation/reactivation. A
      // deactivated account fails the active=eq.true role check on its
      // very next request. Version-checked + final-Owner protected
      // inside the RPC.
      if(!owner)throw new ApiError(403,'ACCESS_DENIED');
      if(typeof input.id!=='string'||!uuid.test(input.id)||typeof input.actionId!=='string'||!uuid.test(input.actionId)||
          typeof input.active!=='boolean'||
          !Number.isInteger(input.expectedVersion)||
          typeof input.reason!=='string'||input.reason.trim().length<3||input.reason.length>500)throw new ApiError(400,'INVALID_ACTION');
      const result=await service.request('/rest/v1/rpc/admin_set_staff_active',{
        method:'POST',body:JSON.stringify({p_staff:user,p_target:input.id,p_active:input.active,
          p_reason:input.reason.trim(),p_action_id:input.actionId,p_expected:input.expectedVersion}),
      });
      return reply({role,result});
    }
    if(operation==='match') {
      // ADM-FR-010: read-only structured detail — participants, seats,
      // game type, frozen ruleset and result. No mutation route exists.
      if(typeof input.id!=='string'||!uuid.test(input.id))throw new ApiError(400,'INVALID_ID');
      if(!owner) {
        const cases=await service.request(`/rest/v1/reports?match_id=eq.${input.id}&assigned_staff=eq.${user}&select=id&limit=1`);
        if(!cases[0])throw new ApiError(403,'ACCESS_DENIED');
      }
      const rows=await service.request(`/rest/v1/matches?id=eq.${input.id}&select=id,room_id,state,version,created_at,updated_at`);
      if(!rows[0])throw new ApiError(404,'MATCH_UNAVAILABLE');
      const match=rows[0];
      const [roomRows,memberRows]=await Promise.all([
        service.request(`/rest/v1/rooms?id=eq.${match.room_id}&select=id,mode,status,player_count,host_id`),
        service.request(`/rest/v1/room_members?room_id=eq.${match.room_id}&select=user_id,color,left_at&order=join_order`),
      ]);
      const state=match.state??{};
      const players:Array<{color:string;name:string;seatType?:string}> = Array.isArray(state.players)?state.players:[];
      const participants=players.map((p)=>{
        const member=(memberRows as {user_id:string;color:string}[]).find((m)=>m.color===p.color);
        return {color:p.color,name:p.name,seatType:p.seatType??'human',userId:member?.user_id??null};
      });
      const ranks:Record<string,number>=state.ranks&&typeof state.ranks==='object'?state.ranks:{};
      const winnerColor=Object.keys(ranks).find((color)=>ranks[color]===1)??null;
      return reply({role,detail:{
        id:match.id,roomId:match.room_id,version:match.version,
        createdAt:match.created_at,updatedAt:match.updated_at,
        mode:state.mode??roomRows[0]?.mode??null,
        phase:state.phase??null,
        ruleset:state.ruleset??ruleset,
        roomStatus:roomRows[0]?.status??null,
        playerCount:roomRows[0]?.player_count??players.length,
        participants,
        result:state.phase==='finished'?{winnerColor,ranks}:null,
        state,
      }});
    }
    if(!owner)throw new ApiError(403,'ACCESS_DENIED');
    if(operation==='matches'){
      // ADM-FR-009: server-side status (state phase), mode and
      // match-ID filters.
      const phase=typeof input.status==='string'?input.status:'';
      const mode=typeof input.mode==='string'?input.mode:'';
      const matchId=typeof input.query==='string'?input.query.trim():'';
      if(phase&&!['rolling','moving','finished'].includes(phase))throw new ApiError(400,'INVALID_FILTER');
      if(mode&&!['individual','sathi'].includes(mode))throw new ApiError(400,'INVALID_FILTER');
      if(matchId.length>64)throw new ApiError(400,'INVALID_FILTER');
      const filters=`${phase?`&state->>phase=eq.${phase}`:''}${mode?`&state->>mode=eq.${mode}`:''}${matchId&&uuid.test(matchId)?`&id=eq.${matchId}`:''}`;
      const query=`/rest/v1/matches?order=created_at.desc${filters}`;
      let rows=await service.request(`/rest/v1/matches?select=id,room_id,version,created_at,updated_at,state&order=created_at.desc${filters}&${page}`);
      // Partial (non-UUID) ID search cannot be expressed in PostgREST
      // for a uuid column; filter the page in code.
      if(matchId&&!uuid.test(matchId))rows=rows.filter((r:{id:string})=>r.id.includes(matchId));
      const total=await totalOf(query);
      const shaped=rows.map((r:{id:string;room_id:string;version:number;created_at:string;updated_at:string;state:{phase?:string;mode?:string;players?:{seatType?:string}[]}})=>({
        id:r.id,room_id:r.room_id,version:r.version,created_at:r.created_at,updated_at:r.updated_at,
        phase:r.state?.phase??null,mode:r.state?.mode??null,
        seats:(r.state?.players??[]).map((p)=>p.seatType??'human').join(', '),
      }));
      return reply({role,rows:shaped,total,hasMore:Number(offset)+rows.length<total});
    }
    if(operation==='revenue')return reply({role,provider:'Google Mobile Ads',estimated:null,finalized:null,paid:null,lastSynced:null,
      // ADM-FR-018/019: labels only — figures stay Unavailable until a
      // provider is connected; placements are a read-only honest state.
      currency:null,timezone:'UTC',dateRange:'No provider data',providerHealth:'Unavailable',
      placements:[],placementsStatus:'Unavailable — no ad placements are configured in development. Placement editing is not available.',
      status:'Unavailable — development test ads do not provide earnings.'});
    if(operation==='settings')return reply({role,ruleset,adPolicy:'After explicit result exit only; at most once per two matches and five minutes.',
      pendingPolicy:['Production privacy, age and retention/deletion','Moderation duration and appeal policy'],
      roles:await service.request('/rest/v1/admin_accounts?select=user_id,role,active,version&order=granted_at')});
    // There is no generic config, SQL, match mutation or financial mutation route.
    throw new ApiError(403,'ACTION_NOT_AVAILABLE');
  }catch(error){
    // ADM-FR-022: denied admin calls are attributable. Best-effort —
    // a logging failure never changes the denial itself.
    if(error instanceof ApiError&&error.status===403&&service&&actor){
      try{
        await service.request('/rest/v1/rpc/admin_log_denied',{
          method:'POST',body:JSON.stringify({p_actor:actor,p_action:operation||'unknown',
            p_target:deniedTarget,p_reason:`Denied admin call: ${operation||'unknown'}`,
            p_action_id:crypto.randomUUID()}),
        });
      }catch(_){/* Denied logging is best-effort. */}
    }
    return failure(error);
  }
}
if(import.meta.main)Deno.serve(handle);
