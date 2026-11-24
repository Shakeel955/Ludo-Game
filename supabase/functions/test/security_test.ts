import {handle as room} from '../room/index.ts';
import {handle as profile} from '../profile/index.ts';
import {handle as timers} from '../timers/index.ts';
import {handle as admin} from '../admin/index.ts';
import {handle as communication} from '../communication/index.ts';
import {secureIndex,roomCode} from '../_shared/random.ts';
import {body} from '../_shared/service.ts';

const assert = (condition: unknown) => { if (!condition) throw Error('Assertion failed'); };
const user='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const id='33333333-3333-4333-8333-333333333333';
Deno.env.set('SUPABASE_URL','http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY','fixture-only-not-a-real-service-key');
const request = (data: unknown) => new Request('http://localhost/function',{
  method:'POST',headers:{authorization:'Bearer fixture-user-token'},body:JSON.stringify(data),
});
const json = (data: unknown,status=200) => new Response(JSON.stringify(data),{status});

Deno.test('Endpoints reject forged identity without accessing database/storage',async () => {
  const original=globalThis.fetch;
  let calls=0;
  globalThis.fetch=async()=>{calls++;return json({message:'invalid'},401);};
  try {
    assert((await room(request({operation:'get',roomId:id}))).status===401);
    assert((await profile(request({operation:'get'}))).status===401);
    assert(calls===2);
  } finally { globalThis.fetch=original; }
});
Deno.test('Room endpoint never accepts client dice, actor, starter or complete state',async () => {
  const original=globalThis.fetch;
  globalThis.fetch=async()=>json({id:user});
  try {
    for(const key of ['value','actor','starter','state','players']) {
      const result=await room(request({operation:'roll',roomId:id,[key]:6}));
      assert(result.status===400);
      assert((await result.json()).code==='SERVER_AUTHORITY_REQUIRED');
    }
  } finally { globalThis.fetch=original; }
});
Deno.test('Out-of-turn member cannot draw a die or commit a move',async () => {
  const original=globalThis.fetch;
  let writes=0;
  const state=JSON.parse(globalThis.ludoCommand(JSON.stringify({action:'start',mode:'individual',starter:1,
    players:[{color:'red',name:'Red'},{color:'yellow',name:'Yellow'}]}))).state;
  globalThis.fetch=async(url,options)=>{
    const path=String(url);
    if(options?.method==='POST') writes++;
    if(path.endsWith('/auth/v1/user'))return json({id:user});
    if(path.includes('/room_members?'))return json([{user_id:user,color:'red'},{user_id:other,color:'yellow'}]);
    if(path.includes('/rooms?'))return json([{id,status:'playing',mode:'individual'}]);
    if(path.includes('/matches?'))return json([{id,state,version:0}]);
    if(path.includes('/profiles?'))return json([{user_id:user,display_name:'Red'},{user_id:other,display_name:'Yellow'}]);
    if(path.includes('/profile_photos?')||path.includes('/match_actions?'))return json([]);
    throw Error('Unexpected request');
  };
  try {
    const result=await room(request({operation:'roll',roomId:id,expectedVersion:0,
      actionId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'}));
    assert(result.status===403); assert(writes===0);
  } finally { globalThis.fetch=original; }
});
Deno.test('Untrusted photo is rejected server-side before any storage write',async () => {
  const original=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(url,options)=>{
    if(options?.method==='POST')writes++;
    return String(url).endsWith('/auth/v1/user')?json({id:user}):json([]);
  };
  try {
    const result=await profile(request({operation:'update',username:'Shakeel',photo:btoa('fake-image')}));
    assert(result.status===400);assert(writes===0);
  } finally {globalThis.fetch=original;}
});
Deno.test('Timer worker rejects player token and remains unavailable without its own secret',async () => {
  Deno.env.delete('INTERNAL_JOB_TOKEN');
  assert((await timers(request({}))).status===503);
  Deno.env.set('INTERNAL_JOB_TOKEN','fixture-scheduler-token-minimum-thirty-two-characters');
  assert((await timers(request({}))).status===401);
});
Deno.test('Streaming body is bounded independently of content-length',async () => {
  let rejected=false;
  try { await body(new Request('http://localhost',{method:'POST',body:'a'.repeat(100)}),20); }
  catch (_) {rejected=true;}
  assert(rejected);
});
Deno.test('Server random bounds and six-character uppercase code format',()=>{
  for(let n=2;n<=6;n++) for(let i=0;i<100;i++)assert(secureIndex(n)>=0&&secureIndex(n)<n);
  for(let i=0;i<100;i++)assert(/^[A-Z0-9]{6}$/.test(roomCode()));
});

Deno.test('Ordinary/revoked identities and submitted owner roles cannot access Admin',async()=>{
  const original=globalThis.fetch;
  globalThis.fetch=async(url)=>String(url).endsWith('/auth/v1/user')?json({id:user}):json([]);
  try {
    const result=await admin(request({operation:'dashboard',role:'owner_admin'}));
    assert(result.status===403);
  }finally{globalThis.fetch=original;}
});
Deno.test('Moderator cannot read revenue/settings or invoke dice/token mutation',async()=>{
  const original=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(url,options)=>{
    if(options?.method==='POST')writes++;
    return String(url).endsWith('/auth/v1/user')?json({id:user}):json([{role:'moderator'}]);
  };
  try{
    for(const operation of ['revenue','settings','roll','move','setWinner','manageRole']){
      assert((await admin(request({operation,role:'owner_admin'}))).status===403);
    }
    assert(writes===0);
  }finally{globalThis.fetch=original;}
});
Deno.test('Moderator cannot change roles; owner sanction validates before any write',async()=>{
  const original=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(url,options)=>{
    if(options?.method==='POST')writes++;
    const path=String(url);
    if(path.endsWith('/auth/v1/user'))return json({id:user});
    if(path.includes('/admin_accounts?'))return json([{role:'moderator'}]);
    return json([]);
  };
  try{
    // Moderators cannot touch roles at all.
    assert((await admin(request({operation:'changeRole',id:other,role:'moderator',
      reason:'review',actionId:id,expectedVersion:0}))).status===403);
    // An invalid sanction action is rejected before the RPC is called.
    const bad=await admin(request({operation:'sanction',id:other,action:'ban',
      reason:'review',actionId:id}));
    assert(bad.status===400);
    // A suspension without a duration is rejected before any write.
    const noDuration=await admin(request({operation:'sanction',id:other,
      action:'suspension',reason:'review',actionId:id}));
    assert(noDuration.status===400);
    assert(writes===0);
  }finally{globalThis.fetch=original;}
});
Deno.test('Owner sanction and role change reach the RPCs with idempotency keys',async()=>{
  const original=globalThis.fetch;
  const calls: unknown[]=[];
  globalThis.fetch=async(url,options)=>{
    const path=String(url);
    if(path.endsWith('/auth/v1/user'))return json({id:user});
    if(path.includes('/admin_accounts?'))return json([{role:'owner_admin'}]);
    if(options?.method==='POST'){calls.push(JSON.parse(String(options.body)));return json({sanction:'warning'});}
    return json([]);
  };
  try{
    const sanctioned=await admin(request({operation:'sanction',id:other,action:'warning',
      reason:'first warning',actionId:id}));
    assert(sanctioned.status===200);
    const changed=await admin(request({operation:'changeRole',id:other,role:'moderator',
      reason:'new moderator',actionId:id,expectedVersion:2}));
    assert(changed.status===200);
    assert(calls.length===2);
    assert((calls[0] as Record<string, unknown>).p_action==='warning');
    assert((calls[0] as Record<string, unknown>).p_action_id===id);
    assert((calls[1] as Record<string, unknown>).p_role==='moderator');
    assert((calls[1] as Record<string, unknown>).p_expected===2);
  }finally{globalThis.fetch=original;}
});
Deno.test('Owner also has no Admin route to modify gameplay or revenue records',async()=>{
  const original=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(url,options)=>{
    if(options?.method==='POST')writes++;
    return String(url).endsWith('/auth/v1/user')?json({id:user}):json([{role:'owner_admin'}]);
  };
  try{
    for(const operation of ['roll','move','setWinner','setRevenue'])assert((await admin(request({operation}))).status===403);
    assert(writes===0);
  }finally{globalThis.fetch=original;}
});

Deno.test('Online room lifecycle end to end: create, join, start, roll, move, retry',async()=>{
  // In-memory stand-in for PostgREST + the room RPCs, so the real room
  // handler + rules engine run end to end without a live database.
  const userA='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const userB='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  const roomId='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  const matchId='dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  type RoomRow={id:string;code:string;host_id:string;player_count:number;mode:string;status:string;version:number};
  type MemberRow={room_id:string;user_id:string;color:string;join_order:number;connected:boolean;disconnected_at:string|null;mic_on:boolean;left_at:string|null};
  type MatchRow={id:string;room_id:string;state:unknown;version:number;action_deadline:string|null};
  type ActionRow={match_id:string;action_id:string;user_id:string;request_hash:string;state:unknown};
  const rooms: RoomRow[]=[]; const members: MemberRow[]=[]; const matches: MatchRow[]=[]; const actions: ActionRow[]=[];
  const profiles=[{user_id:userA,display_name:'Red'},{user_id:userB,display_name:'Yellow'}];
  const original=globalThis.fetch;
  const originalRandom=crypto.getRandomValues;
  // Deterministic die: secureIndex(6) returns queue values mod 6.
  // create consumes 6 values for the room code, join 1 for the starter,
  // then the rolls draw 5 (die 6) and 0 (die 1).
  const randomQueue=[0,0,0,0,0,0,0,5,0];
  try{
    Object.defineProperty(crypto,'getRandomValues',{value:(array: ArrayBufferView)=>{
      const view=array as Uint32Array; view[0]=randomQueue.shift()??0; return array;
    },configurable:true});
    globalThis.fetch=async(url,options)=>{
      const path=String(url);
      const method=options?.method??'GET';
      const rawHeaders=(options as {headers?:unknown} | undefined)?.headers;
      const auth=rawHeaders instanceof Headers
        ? rawHeaders.get('authorization')??''
        : (rawHeaders as Record<string,string> | undefined)?.['authorization']??'';
      if(path.endsWith('/auth/v1/user')){
        return json({id:auth.includes('token-b')?userB:userA});
      }
      const bodyText=typeof options?.body==='string'?options.body:'';
      const payload=bodyText?JSON.parse(bodyText):null;
      if(path.includes('/rest/v1/rpc/create_private_room')&&method==='POST'){
        rooms.push({id:roomId,code:payload.p_code,host_id:payload.p_user,player_count:payload.p_count,mode:payload.p_mode,status:'waiting',version:0});
        members.push({room_id:roomId,user_id:payload.p_user,color:'red',join_order:1,connected:true,disconnected_at:null,mic_on:false,left_at:null});
        return json(roomId);
      }
      if(path.includes('/rest/v1/rpc/join_private_room')&&method==='POST'){
        const room=rooms.find((r)=>r.code===payload.p_code); if(!room)throw Error('ROOM_UNAVAILABLE');
        members.push({room_id:room.id,user_id:payload.p_user,color:'yellow',join_order:2,connected:true,disconnected_at:null,mic_on:false,left_at:null});
        room.version+=1; return json(room.id);
      }
      if(path.includes('/rest/v1/rpc/start_private_match')&&method==='POST'){
        const room=rooms.find((r)=>r.id===payload.p_room)!;
        matches.push({id:matchId,room_id:room.id,state:payload.p_state,version:0,action_deadline:new Date(Date.now()+30000).toISOString()});
        room.status='playing'; room.version+=1; return json(matchId);
      }
      if(path.includes('/rest/v1/rpc/commit_match_action')&&method==='POST'){
        const match=matches.find((m)=>m.id===payload.p_match)!;
        if(match.version!==payload.p_expected)throw Error('STALE_VERSION');
        actions.push({match_id:match.id,action_id:payload.p_action,user_id:payload.p_user,request_hash:payload.p_hash,state:payload.p_state});
        match.state=payload.p_state; match.version=payload.p_expected+1; return json(payload.p_state);
      }
      if(path.includes('/rest/v1/rpc/room_presence'))return json({});
      if(path.includes('/rest/v1/rooms?'))return json(rooms.filter((r)=>path.includes(`id=eq.${r.id}`)));
      if(path.includes('/rest/v1/room_members?'))return json(members.filter((m)=>m.left_at===null));
      if(path.includes('/rest/v1/matches?'))return json(matches.map((m)=>({id:m.id,state:m.state,version:m.version,action_deadline:m.action_deadline})));
      if(path.includes('/rest/v1/match_actions?')){
        const actionId=path.match(/action_id=eq\.([^&]+)/)?.[1];
        return json(actions.filter((a)=>a.action_id===actionId));
      }
      if(path.includes('/rest/v1/profiles?'))return json(profiles);
      if(path.includes('/rest/v1/profile_photos?'))return json([]);
      throw Error(`Unexpected request: ${path}`);
    };
    const req=(data: unknown,token:'token-a'|'token-b')=>new Request('http://localhost/function',{
      method:'POST',headers:{authorization:`Bearer ${token}`},body:JSON.stringify(data),
    });
    const actionId=(n:number)=>`00000000-0000-4000-8000-00000000000${n}`;
    // Host creates a 2-player Individual room.
    const created=await room(req({operation:'create',playerCount:2,mode:'individual'},'token-a'));
    assert(created.status===200);
    const createdBody=await created.json() as {room:{code:string};members:unknown[]};
    assert(createdBody.room.code==='AAAAAA');
    assert((createdBody.members as unknown[]).length===1);
    // Second player joins by code; the room fills and the match starts.
    const joined=await room(req({operation:'join',code:'AAAAAA'},'token-b'));
    assert(joined.status===200);
    const joinedBody=await joined.json() as {match:{state:{version:number;players:{progress:number[]}[]}}|null;members:unknown[]};
    assert((joinedBody.members as unknown[]).length===2);
    assert(joinedBody.match!==null);
    assert(joinedBody.match!.state.version===0);
    // Red rolls 6 then 1; both dice are server-drawn.
    const roll1=await room(req({operation:'roll',roomId,actionId:actionId(1),expectedVersion:0},'token-a'));
    assert(roll1.status===200);
    const state1=(await roll1.json() as {state:{version:number;pending:{id:number;value:number}[]}}).state;
    assert(state1.version===1);
    assert(state1.pending[0].value===6);
    const roll2=await room(req({operation:'roll',roomId,actionId:actionId(2),expectedVersion:1},'token-a'));
    assert(roll2.status===200);
    const state2=(await roll2.json() as {state:{version:number;pending:{id:number;value:number}[];phase:string}}).state;
    assert(state2.version===2);
    assert(state2.pending.map((p)=>p.value).join(',')==='6,1');
    assert(state2.phase==='movement');
    // Red moves token 0 out with the 6; the token leaves the yard.
    const move=await room(req({operation:'move',roomId,actionId:actionId(3),expectedVersion:2,
      rollId:state2.pending[0].id,token:0},'token-a'));
    assert(move.status===200);
    const state3=(await move.json() as {state:{version:number;players:{progress:number[]}[];pending:unknown[]}}).state;
    assert(state3.version===3);
    assert(state3.players[0].progress[0]===0);
    assert(state3.pending.length===1);
    // AT-30: retrying the same move with the same action id returns the
    // same committed state and never spends a second die.
    const retry=await room(req({operation:'move',roomId,actionId:actionId(3),expectedVersion:2,
      rollId:state2.pending[0].id,token:0},'token-a'));
    assert(retry.status===200);
    const retryState=(await retry.json() as {state:{version:number}}).state;
    assert(retryState.version===3);
    // Yellow cannot move on Red's turn.
    const forbidden=await room(req({operation:'move',roomId,actionId:actionId(4),expectedVersion:3,
      rollId:state2.pending[1].id,token:0},'token-b'));
    assert(forbidden.status===403);
  }finally{
    globalThis.fetch=original;
    Object.defineProperty(crypto,'getRandomValues',{value:originalRandom,configurable:true});
  }
});
Deno.test('Voice tokens are server-signed, room-scoped, audio-only and apply block lists',async()=>{
  const original=globalThis.fetch;
  const priorUrl=Deno.env.get('LIVEKIT_URL'),priorKey=Deno.env.get('LIVEKIT_API_KEY'),priorSecret=Deno.env.get('LIVEKIT_API_SECRET');
  const secret='test-only-livekit-signing-secret-not-for-deployment';
  Deno.env.set('LIVEKIT_URL','wss://voice.fixture.test');
  Deno.env.set('LIVEKIT_API_KEY','fixture-key');
  Deno.env.set('LIVEKIT_API_SECRET',secret);
  globalThis.fetch=async(url)=>{
    const path=String(url);
    if(path.endsWith('/auth/v1/user'))return json({id:user});
    if(path.includes('/matches?'))return json([{id,room_id:other,state:{phase:'rolling',forfeitRanks:{}}}]);
    if(path.includes('/room_members?'))return json([{color:'red',disconnected_at:null}]);
    if(path.includes('/player_blocks?'))return json([{blocker_id:other,blocked_id:user}]);
    throw Error(`Unexpected request: ${path}`);
  };
  try{
    const result=await communication(request({operation:'voiceToken',matchId:id,userId:other,
      url:'wss://attacker.test',token:'client-forged-token'}));
    assert(result.status===200);
    const data=await result.json();
    assert(data.url==='wss://voice.fixture.test');
    assert(JSON.stringify(data.mutedIds)===JSON.stringify([other]));
    const parts=(data.token as string).split('.');
    const decode=(value:string)=>JSON.parse(atob(value.replace(/-/g,'+').replace(/_/g,'/')));
    assert(decode(parts[0]).alg==='HS256');
    const claims=decode(parts[1]);
    assert(claims.iss==='fixture-key'&&claims.sub===user);
    assert(claims.video.room===`match-${id}`&&claims.video.roomJoin===true);
    assert(claims.video.roomAdmin===false&&claims.video.roomRecord===false);
    assert(claims.video.canPublish===true&&claims.video.canSubscribe===true);
    assert(JSON.stringify(claims.video.canPublishSources)===JSON.stringify(['microphone']));
    assert(claims.video.canPublishData===false&&!('camera' in claims.video));
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),
      {name:'HMAC',hash:'SHA-256'},false,['verify']);
    const signature=Uint8Array.from(atob(parts[2].replace(/-/g,'+').replace(/_/g,'/')),(c)=>c.charCodeAt(0));
    assert(await crypto.subtle.verify('HMAC',key,signature,new TextEncoder().encode(`${parts[0]}.${parts[1]}`)));
  }finally{
    globalThis.fetch=original;
    priorUrl?Deno.env.set('LIVEKIT_URL',priorUrl):Deno.env.delete('LIVEKIT_URL');
    priorKey?Deno.env.set('LIVEKIT_API_KEY',priorKey):Deno.env.delete('LIVEKIT_API_KEY');
    priorSecret?Deno.env.set('LIVEKIT_API_SECRET',priorSecret):Deno.env.delete('LIVEKIT_API_SECRET');
  }
});
