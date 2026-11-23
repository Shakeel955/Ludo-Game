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
