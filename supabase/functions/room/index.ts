import '../_shared/engine.js';
import {ApiError, Service, body, cors, failure, reply} from '../_shared/service.ts';
import {roomCode, secureIndex} from '../_shared/random.ts';
import {publicProfiles} from '../_shared/public_profiles.ts';

type Player = {color: string; name: string; progress: number[]; assistanceUnlocked: boolean};
type State = {players: Player[]; activeSeat: number; mode: string; version: number; phase: string; forfeitRanks: Record<string,number>};
type Member = {user_id: string; color: string; join_order: number; connected: boolean; disconnected_at: string | null; is_ready: boolean};
type Room = {id: string; code: string; host_id: string; player_count: number; mode: string; status: string; version: number};
type Match = {id: string; state: State; version: number; action_deadline: string | null};
declare global { var ludoCommand: (json: string) => string; }
const colors = ['red','green','yellow','blue'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function engine(input: Record<string,unknown>): State {
  const result = JSON.parse(globalThis.ludoCommand(JSON.stringify(input)));
  if (!result.ok) throw new ApiError(409,result.code);
  return result.state;
}
function moveOwner(state: State) {
  const active = state.players[state.activeSeat];
  return state.mode === 'sathi' && active.assistanceUnlocked && active.progress.every(p=>p===56)
    ? colors[(colors.indexOf(active.color)+2)%4] : active.color;
}
async function snapshot(service: Service, id: string, user: string) {
  const rooms: Room[] = await service.request(`/rest/v1/rooms?id=eq.${id}&select=*`);
  if (!rooms[0] || rooms[0].status === 'closed') throw new ApiError(404,'ROOM_UNAVAILABLE');
  const members: Member[] = await service.request(`/rest/v1/room_members?room_id=eq.${id}&left_at=is.null&order=join_order&select=user_id,color,join_order,connected,disconnected_at,mic_on,is_ready`);
  if (!members.some(m=>m.user_id===user)) throw new ApiError(403,'NOT_A_MEMBER');
  const games: Match[] = await service.request(`/rest/v1/matches?room_id=eq.${id}&select=id,state,version,action_deadline`);
  const profiles = await publicProfiles(service,members.map(m=>m.user_id));
  return {room:rooms[0],members:members.map(m=>({...m,
    username:profiles.find(p=>p.user_id===m.user_id)?.username??'Player',
    avatarUrl:profiles.find(p=>p.user_id===m.user_id)?.avatarUrl??null,
  })),match:games[0]??null,serverTime:new Date().toISOString()};
}
async function begin(service: Service, room: Room, members: Member[], user: string, teammates?: unknown) {
  let seats = members.map(m=>({user_id:m.user_id,color:m.color}));
  if (room.mode === 'sathi') {
    if (user !== room.host_id) throw new ApiError(403,'HOST_REQUIRED');
    if (!Array.isArray(teammates) || teammates.length !== 2 || teammates[0]===teammates[1] ||
        !teammates.every(id=>members.some(m=>m.user_id===id))) throw new ApiError(400,'INVALID_TEAMS');
    const rivals = members.filter(m=>!teammates.includes(m.user_id));
    seats = [{user_id:teammates[0],color:'red'},{user_id:teammates[1],color:'yellow'},
      {user_id:rivals[0].user_id,color:'green'},{user_id:rivals[1].user_id,color:'blue'}];
  }
  const ids = members.map(m=>m.user_id).join(',');
  const profiles: {user_id:string;display_name:string}[] = await service.request(`/rest/v1/profiles?user_id=in.(${ids})&select=user_id,display_name`);
  const players = seats.map(seat=>({color:seat.color,name:profiles.find(p=>p.user_id===seat.user_id)?.display_name??'Player'}))
    .sort((a,b)=>colors.indexOf(a.color)-colors.indexOf(b.color));
  const state = engine({action:'start',mode:room.mode,starter:secureIndex(players.length),players});
  await service.request('/rest/v1/rpc/start_private_match',{method:'POST',body:JSON.stringify({
    p_room:room.id,p_user:user,p_expected:room.version,p_state:state,p_seats:seats,
  })});
}
async function action(service: Service, user: string, roomId: string, input: Record<string,unknown>) {
  if (typeof input.actionId!=='string' || !uuid.test(input.actionId) ||
      !Number.isInteger(input.expectedVersion)) throw new ApiError(400,'INVALID_ACTION');
  const {members,match} = await snapshot(service,roomId,user);
  if (!match) throw new ApiError(409,'MATCH_NOT_STARTED');
  const request = {operation:input.operation,roomId,actionId:input.actionId,expectedVersion:input.expectedVersion,
    ...(input.operation==='move'?{rollId:input.rollId,token:input.token}:{})};
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(request)));
  const hash = Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  // Check idempotency before drawing: retries must never generate an additional die.
  const old = await service.request(`/rest/v1/match_actions?match_id=eq.${match.id}&action_id=eq.${input.actionId}&select=user_id,request_hash,state`);
  if (old[0]) {
    if (old[0].user_id!==user || old[0].request_hash!==hash) throw new ApiError(409,'ACTION_ID_REUSED');
    return old[0].state;
  }
  const actor = members.find(m=>m.user_id===user)!.color;
  if (match.state.version!==input.expectedVersion) throw new ApiError(409,'STALE_VERSION');
  if (input.operation!=='forfeit' && actor!==(input.operation==='move'?moveOwner(match.state):match.state.players[match.state.activeSeat].color)) {
    throw new ApiError(403,'NOT_YOUR_TURN');
  }
  const state = engine({action:input.operation,state:match.state,actor,expectedVersion:input.expectedVersion,
    ...(input.operation==='roll'?{value:secureIndex(6)+1}:{}),
    ...(input.operation==='move'?{rollId:input.rollId,token:input.token}:{}),
  });
  return service.request('/rest/v1/rpc/commit_match_action',{method:'POST',body:JSON.stringify({
    p_match:match.id,p_action:input.actionId,p_user:user,p_hash:hash,
    p_expected:input.expectedVersion,p_state:state,
  })});
}

export async function handle(request: Request) {
  if (request.method==='OPTIONS') return new Response(null,{headers:cors});
  if (request.method!=='POST') return reply({code:'METHOD_NOT_ALLOWED'},405);
  try {
    const service = Service.environment();
    const user = await service.user(request);
    const input = await body(request);
    // Actor, die and state are always derived from authenticated server data.
    if (['actor','value','state','players','starter'].some(key=>key in input)) throw new ApiError(400,'SERVER_AUTHORITY_REQUIRED');
    const operation = input.operation;
    let id: unknown = input.roomId;
    if (operation==='resume') {
      const memberships = await service.request(`/rest/v1/room_members?user_id=eq.${user}&left_at=is.null&rooms.status=in.(waiting,playing)&select=room_id,rooms!inner(status)&order=join_order.desc&limit=1`);
      if (!memberships[0]) return reply({room:null});
      id=memberships[0].room_id;
      await service.request('/rest/v1/rpc/room_presence',{method:'POST',body:JSON.stringify({p_room:id,p_user:user,p_operation:'heartbeat'})});
    }
    if (operation==='create') {
      if (![2,3,4].includes(Number(input.playerCount)) ||
          !['individual','sathi'].includes(String(input.mode)) ||
          (input.mode==='sathi' && input.playerCount!==4)) throw new ApiError(400,'INVALID_ROOM');
      // ADM-FR-014/028: a suspended player cannot create or join rooms.
      await service.assertNotSanctioned(user,['suspension']);
      // Room codes are random 6-char strings; a collision with an
      // existing room surfaces as CODE_COLLISION (unique violation on
      // rooms.code). Retry with a fresh code up to 3 attempts total —
      // any other error (PROFILE_NOT_FOUND, ALREADY_IN_ROOM, ...) is
      // final and propagates immediately.
      for (let attempt = 0; ; attempt++) {
        try {
          id = await service.request('/rest/v1/rpc/create_private_room',{method:'POST',body:JSON.stringify({
            p_user:user,p_code:roomCode(),p_count:input.playerCount,p_mode:input.mode,
          })});
          break;
        } catch (error) {
          if (!(error instanceof ApiError && error.code === 'CODE_COLLISION') || attempt >= 2) throw error;
        }
      }
    } else if (operation==='join') {
      if (typeof input.code!=='string' || !/^[A-Z0-9]{6}$/.test(input.code)) throw new ApiError(400,'INVALID_CODE');
      await service.assertNotSanctioned(user,['suspension']);
      id = await service.request('/rest/v1/rpc/join_private_room',{method:'POST',body:JSON.stringify({p_user:user,p_code:input.code})});
    }
    if (typeof id!=='string' || !uuid.test(id)) throw new ApiError(400,'INVALID_ROOM');
    if (['roll','move','forfeit'].includes(String(operation))) return reply({state:await action(service,user,id,input)});
    if (!['create','join','get','resume','heartbeat','disconnect','leave','confirmTeams','setReady','start'].includes(String(operation))) throw new ApiError(400,'INVALID_OPERATION');
    if (['heartbeat','disconnect','leave'].includes(String(operation))) {
      await service.request('/rest/v1/rpc/room_presence',{method:'POST',body:JSON.stringify({p_room:id,p_user:user,p_operation:operation})});
      if (operation==='leave') return reply({left:true});
    }
    if (operation==='setReady') {
      // FR-015/016 (SRS set_ready): a current human member toggles
      // their own Ready state while the room is waiting. Version-
      // checked in the RPC; the snapshot below carries the new state.
      if (typeof input.ready!=='boolean' || !Number.isInteger(input.expectedVersion)) throw new ApiError(400,'INVALID_ACTION');
      await service.request('/rest/v1/rpc/set_room_ready',{method:'POST',body:JSON.stringify({
        p_room:id,p_user:user,p_ready:input.ready,p_expected:input.expectedVersion,
      })});
      return reply(await snapshot(service,id,user));
    }
    let current = await snapshot(service,id,user);
    if (operation==='start' || operation==='confirmTeams') {
      // FR-016 (SRS start_match): only the host starts, only when the
      // room is full and every human is Ready. confirmTeams is the
      // Sathi spelling of the same start (teammates pick the teams).
      // There is no auto-start on join any more.
      if (current.room.status!=='waiting') throw new ApiError(409,'MATCH_ALREADY_STARTED');
      if (user!==current.room.host_id) throw new ApiError(403,'HOST_REQUIRED');
      if (current.members.length!==current.room.player_count) throw new ApiError(409,'ROOM_NOT_FULL');
      if (!current.members.every(m=>m.is_ready)) throw new ApiError(409,'NOT_READY');
      await begin(service,current.room,current.members,user,input.teammates);
      current = await snapshot(service,id,user);
    }
    return reply(current);
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
