import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
globalThis.self = globalThis;
await import('../../supabase/functions/_shared/engine.js');

let db;
let playingRoom;
let playingMatch;
const alice = '11111111-1111-4111-8111-111111111111';
const bob = '22222222-2222-4222-8222-222222222222';
before(async () => {
  db = new PGlite();
  // Match the Supabase role/auth/storage interfaces; run the real migration SQL.
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    create schema auth; create schema storage;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    grant usage on schema auth to authenticated;
    create table storage.buckets(id text primary key,name text,public boolean,
      file_size_limit bigint,allowed_mime_types text[]);`);
  await db.exec(await readFile(new URL('../../supabase/migrations/202611210001_profiles.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/202611210002_rooms.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/202611210003_admin.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/202611210004_communication.sql', import.meta.url), 'utf8'));
  await db.exec(await readFile(new URL('../../supabase/migrations/202611290003_room_ready.sql', import.meta.url), 'utf8'));
  await db.query('insert into auth.users values ($1),($2)', [alice,bob]);
});
after(async () => { await db?.close(); });

test('Auth signup creates only the approved profile fields and private buckets', async () => {
  const {rows} = await db.query('select display_name from public.profiles order by user_id');
  assert.deepEqual(rows, [{display_name:'Player'},{display_name:'Player'}]);
  const buckets = await db.query('select public from storage.buckets');
  assert.equal(buckets.rows.length,2);
  assert.ok(buckets.rows.every(row => row.public === false));
});
test('Authenticated player can read only own profile, cannot write or invoke privileged saver', async () => {
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${alice}'`);
  try {
    const {rows} = await db.query('select user_id from public.profiles');
    assert.deepEqual(rows, [{user_id:alice}]);
    await assert.rejects(db.query("update public.profiles set display_name='Hacked'"), /permission denied/);
    await assert.rejects(db.query("select public.save_player_profile($1,'Hacked',null,false,0)",[bob]), /permission denied/);
  } finally { await db.exec('reset role'); }
});
test('Anonymous cannot read profile or photo metadata', async () => {
  await db.exec('set role anon');
  try {
    await assert.rejects(db.query('select * from public.profiles'), /permission denied/);
    await assert.rejects(db.query('select * from public.profile_photos'), /permission denied/);
  } finally { await db.exec('reset role'); }
});
test('Service update enforces approved username and new photos remain pending', async () => {
  await db.exec('set role service_role');
  try {
    await assert.rejects(db.query("select public.save_player_profile($1,'ab',null,false,0)",[alice]), /check constraint/);
    await db.query("select public.save_player_profile($1,'Shakeel',$2,false,0)", [alice,
      {original:`${alice}/first.jpg`,thumbnail:`${alice}/first.jpg`}]);
    const {rows} = await db.query('select status,version from public.profile_photos where user_id=$1',[alice]);
    assert.deepEqual(rows,[{status:'pending',version:1}]);
    await assert.rejects(db.query("select public.save_player_profile($1,'Adeel',$2,false,0)",[alice,
      {original:'second.jpg',thumbnail:'second.jpg'}]), /STALE_PROFILE/);
    const profile = await db.query('select display_name from public.profiles where user_id=$1',[alice]);
    assert.equal(profile.rows[0].display_name,'Shakeel');
    const removed = await db.query("select public.save_player_profile($1,'Adeel',null,true,1) as previous",[alice]);
    assert.equal(removed.rows[0].previous.original_key,`${alice}/first.jpg`);
    const images = await db.query('select * from public.profile_photos where user_id=$1',[alice]);
    assert.deepEqual(images.rows,[]);
  } finally { await db.exec('reset role'); }
});

test('Private room seats, server start and atomic match actions reject stale and duplicate attacks', async () => {
  const room = (await db.query("select public.create_private_room($1,'ABC123',2,'individual') as id",[alice])).rows[0].id;
  await assert.rejects(db.query("select public.create_private_room($1,'XYZ789',2,'individual')",[alice]),/ALREADY_IN_ROOM/);
  await db.query("select public.join_private_room($1,'ABC123')",[bob]);
  await db.query("select public.join_private_room($1,'ABC123')",[bob]);
  const seats = (await db.query('select user_id,color from public.room_members where room_id=$1 order by join_order',[room])).rows;
  assert.deepEqual(seats.map(s=>s.color),['red','yellow']);
  const state = JSON.parse(globalThis.ludoCommand(JSON.stringify({action:'start',mode:'individual',starter:0,
    players:[{color:'red',name:'Adeel'},{color:'yellow',name:'Player'}]}))).state;
  // FR-016: start is refused until every human is Ready.
  await assert.rejects(db.query('select public.start_private_match($1,$2,1,$3,$4)',[room,alice,state,seats]),/NOT_READY/);
  await assert.rejects(db.query('select public.set_room_ready($1,$2,true,99)',[room,alice]),/STALE_ROOM/);
  await db.query('select public.set_room_ready($1,$2,true,1)',[room,alice]);
  await db.query('select public.set_room_ready($1,$2,true,2)',[room,bob]);
  const game = (await db.query('select public.start_private_match($1,$2,3,$3,$4) as id',[room,alice,state,seats])).rows[0].id;
  playingRoom=room;
  playingMatch=game;
  await db.exec(`set role authenticated; set request.jwt.claim.sub = '${bob}'`);
  try {
    assert.equal((await db.query('select * from public.matches')).rows.length,1);
    assert.equal((await db.query('select * from public.profiles')).rows.length,2);
    await assert.rejects(db.query('update public.matches set version=100'),/permission denied/);
    await assert.rejects(db.query('select * from public.match_actions'),/permission denied/);
  } finally { await db.exec('reset role'); }
  const after = JSON.parse(globalThis.ludoCommand(JSON.stringify({action:'roll',state,actor:'red',value:6,expectedVersion:0}))).state;
  const actionId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const commit = () => db.query('select public.commit_match_action($1,$2,$3,$4,0,$5) as state',[game,actionId,alice,'same-intent',after]);
  assert.deepEqual((await commit()).rows[0].state,after);
  assert.deepEqual((await commit()).rows[0].state,after);
  assert.equal((await db.query('select * from public.match_actions')).rows.length,1);
  await assert.rejects(db.query('select public.commit_match_action($1,$2,$3,$4,0,$5)',[game,actionId,bob,'same-intent',after]),/ACTION_ID_REUSED/);
  await assert.rejects(db.query('select public.commit_match_action($1,$2,$3,$4,0,$5)',[game,'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',alice,'other',after]),/STALE_VERSION/);
  await assert.rejects(db.query("select public.commit_match_action($1,$2,null,'timeout',1,$3,true)",[game,'cccccccc-cccc-4ccc-8ccc-cccccccccccc',{...after,version:2}]),/NOT_EXPIRED/);
  await db.query("update public.matches set action_deadline=now()-interval '1 second' where id=$1",[game]);
  await assert.rejects(db.query('select public.commit_match_action($1,$2,$3,$4,1,$5)',[game,'dddddddd-dddd-4ddd-8ddd-dddddddddddd',alice,'late',{...after,version:2}]),/ACTION_EXPIRED/);
});

test('Match chat enforces membership, size, links, rate limit, blocks and reports', async () => {
  const first='aaaaaaaa-1111-4111-8111-111111111111';
  const second='bbbbbbbb-2222-4222-8222-222222222222';
  const p=(action,params)=>db.query(`select public.${action}(${params.map((_,i)=>`$${i+1}`).join(',')})`,params);
  const message=(await db.query('select public.send_match_chat($1,$2,$3,$4) as body',[alice,playingMatch,'Hello there',first])).rows[0].body;
  assert.equal(message.body,'Hello there');
  assert.equal((await db.query('select public.send_match_chat($1,$2,$3,$4) as body',[alice,playingMatch,'Hello there',first])).rows[0].body.id,first);
  await assert.rejects(p('send_match_chat',[alice,playingMatch,'Too soon',second]),/CHAT_RATE_LIMIT/);
  await assert.rejects(p('send_match_chat',[alice,playingMatch,'x'.repeat(281),'cccccccc-3333-4333-8333-333333333333']),/INVALID_MESSAGE/);
  await assert.rejects(p('send_match_chat',[alice,playingMatch,'example.com','dddddddd-4444-4444-8444-444444444444']),/INVALID_MESSAGE/);
  await db.query("update public.chat_rate set last_sent=now()-interval '3 seconds' where user_id=$1",[alice]);
  const secondMessage='eeeeeeee-5555-4555-8555-555555555555';
  await db.query('select public.send_match_chat($1,$2,$3,$4)',[bob,playingMatch,'Hello back',secondMessage]);
  await db.query('select public.block_match_player($1,$2,$3)',[alice,bob,playingMatch]);
  await assert.rejects(db.query('select public.block_match_player($1,$2,$3)',[alice,alice,playingMatch]),/check constraint/);
  const visible=(await db.query('select sender_id from public.match_chat where match_id=$1 and not exists(select 1 from public.player_blocks b where (b.blocker_id=$2 and b.blocked_id=sender_id) or (b.blocked_id=$2 and b.blocker_id=sender_id)) order by created_at',[playingMatch,alice])).rows;
  assert.deepEqual(visible.map(row=>row.sender_id),[alice]);
  const reportId='ffffffff-6666-4666-8666-666666666666';
  await db.query("select public.report_match_message($1,$2,'Spam',$3)",[alice,secondMessage,reportId]);
  await db.query("select public.report_match_message($1,$2,'Spam',$3)",[alice,secondMessage,reportId]);
  assert.equal((await db.query('select count(*)::integer as n from public.reports where id=$1',[reportId])).rows[0].n,1);
  await assert.rejects(
    db.query("select public.report_match_message($1,$2,'Spam',$3)",[
      bob,
      secondMessage,
      '99999999-9999-4999-8999-999999999999',
    ]),
    new RegExp('INVALID_REPORT'),
  );
});

test('Waiting-room voluntary leave frees seat and expired host transfers without changing code', async () => {
  const carol='33333333-3333-4333-8333-333333333333', dave='44444444-4444-4444-8444-444444444444';
  await db.query('insert into auth.users values($1),($2)',[carol,dave]);
  const room = (await db.query("select public.create_private_room($1,'QWE456',3,'individual') as id",[carol])).rows[0].id;
  await db.query("select public.join_private_room($1,'QWE456')",[dave]);
  await db.query("select public.room_presence($1,$2,'disconnect')",[room,carol]);
  assert.equal((await db.query('select host_id from public.rooms where id=$1',[room])).rows[0].host_id,carol);
  await db.query("update public.room_members set disconnected_at=now()-interval '91 seconds',connected=false where user_id=$1",[carol]);
  await db.query("select public.room_presence($1,null,'heartbeat')",[room]);
  const transferred=(await db.query('select host_id,code from public.rooms where id=$1',[room])).rows[0];
  assert.deepEqual(transferred,{host_id:dave,code:'QWE456'});
  await db.query("select public.join_private_room($1,'QWE456')",[carol]);
  await db.query("select public.room_presence($1,$2,'leave')",[room,carol]);
  assert.equal((await db.query('select count(*)::integer as n from public.room_members where room_id=$1 and left_at is null',[room])).rows[0].n,1);
  await db.query("select public.room_presence($1,$2,'leave')",[room,dave]);
  assert.equal((await db.query('select status from public.rooms where id=$1',[room])).rows[0].status,'closed');
});

test('Admin identities are never self-granted; moderation is scoped, audited, idempotent and revoked immediately',async()=>{
  assert.equal((await db.query('select * from public.admin_accounts')).rows.length,0);
  const target='44444444-4444-4444-8444-444444444444';
  await db.query("insert into public.admin_accounts(user_id,role) values($1,'owner_admin'),($2,'moderator')",[alice,bob]);
  await db.query("select public.save_player_profile($1,'Dave',$2,false,0)",[target,{original:'private.jpg',thumbnail:'safe.jpg'}]);
  const action='eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
  await assert.rejects(db.query("select public.admin_review_photo($1,$2,1,'approved','Reviewed photo',$3)",[bob,target,action]),/ACCESS_DENIED/);
  await db.query("insert into public.reports(reporter_id,target_id,category,assigned_staff) values($1,$2,'Photo',$3)",[alice,target,bob]);
  const scoped=await db.query("select * from public.admin_list_profiles($1,'',0)",[bob]);
  assert.deepEqual(scoped.rows,[{user_id:target,display_name:'Dave'}]);
  assert.equal((await db.query("select * from public.admin_list_profiles($1,'_',0)",[bob])).rows.length,0);
  assert.equal((await db.query('select * from public.admin_pending_photos($1,0)',[bob])).rows.length,1);
  const review=()=>db.query("select public.admin_review_photo($1,$2,1,'approved','Reviewed photo',$3) as receipt",[bob,target,action]);
  for(let i=0;i<10;i++)assert.deepEqual((await review()).rows[0].receipt,{decision:'approved',version:2});
  assert.equal((await db.query('select * from public.admin_audit')).rows.length,1);
  await db.query('update public.admin_accounts set active=false where user_id=$1',[bob]);
  await assert.rejects(review(),/ACCESS_DENIED/);
  await db.exec('set role authenticated');
  try {
    await assert.rejects(db.query('select * from public.admin_accounts'),/permission denied/);
    await assert.rejects(db.query('select * from public.admin_audit'),/permission denied/);
    await assert.rejects(db.query("update public.admin_accounts set role='owner_admin'"),/permission denied/);
  }finally{await db.exec('reset role');}
  await db.exec('set role service_role');
  try {
    await assert.rejects(db.query("delete from public.admin_audit"),/permission denied/);
    await assert.rejects(db.query("update public.admin_audit set reason='changed'"),/permission denied/);
  }finally{await db.exec('reset role');}
});
