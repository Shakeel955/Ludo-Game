// Own-seat forfeit is always allowed (migration 202612110001).
// Regression for the live E2E finding of 2026-12-11: a player past the
// 90 s reconnect window could neither forfeit nor leave, and so was
// locked out of every new room until the match ended.
import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
globalThis.self = globalThis;
await import('../../supabase/functions/_shared/engine.js');

const alice = '11111111-1111-4111-8111-111111111111';
const bob = '22222222-2222-4222-8222-222222222222';
const migration = name => readFile(new URL(`../../supabase/migrations/${name}`, import.meta.url), 'utf8');
let db, room, game, state;

before(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    create schema auth; create schema storage;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $$;
    grant usage on schema auth to authenticated;
    create table storage.buckets(id text primary key,name text,public boolean,
      file_size_limit bigint,allowed_mime_types text[]);`);
  for (const name of ['202611210001_profiles.sql', '202611210002_rooms.sql', '202611210003_admin.sql',
    '202611210004_communication.sql', '202611290003_room_ready.sql']) await db.exec(await migration(name));
  // The 8-argument commit_match_action from the bridge migration, then the fix.
  const bridge = await migration('202611280001_matchmaking_bridge.sql');
  const start = bridge.indexOf('drop function public.commit_match_action');
  const end = bridge.indexOf('grant execute on function public.commit_match_action(uuid,uuid,uuid,text,integer,jsonb,boolean,boolean) to service_role;');
  await db.exec(bridge.slice(start, end));
  await db.exec(await migration('202612110001_forfeit_always_allowed.sql'));
  await db.query('insert into auth.users values ($1),($2)', [alice, bob]);

  room = (await db.query("select public.create_private_room($1,'FRF123',2,'individual') as id", [alice])).rows[0].id;
  await db.query("select public.join_private_room($1,'FRF123')", [bob]);
  const seats = (await db.query('select user_id,color from public.room_members where room_id=$1 order by join_order', [room])).rows;
  state = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'start', mode: 'individual', starter: 0,
    players: [{color: 'red', name: 'Alice'}, {color: 'yellow', name: 'Bob'}]}))).state;
  await db.query('select public.set_room_ready($1,$2,true,1)', [room, alice]);
  await db.query('select public.set_room_ready($1,$2,true,2)', [room, bob]);
  game = (await db.query('select public.start_private_match($1,$2,3,$3,$4) as id', [room, alice, state, seats])).rows[0].id;
});
after(async () => { await db?.close(); });

const commit = (actionId, user, hash, expected, next) =>
  db.query('select public.commit_match_action($1,$2,$3,$4,$5,$6) as state', [game, actionId, user, hash, expected, next]);

test('expired player cannot act normally but can forfeit and then leave', async () => {
  // Bob dropped out long ago and the active turn's deadline has passed.
  await db.query("update public.room_members set connected=false,last_seen=now()-interval '5 minutes',disconnected_at=now()-interval '4 minutes' where room_id=$1 and user_id=$2", [room, bob]);
  await db.query("update public.matches set action_deadline=now()-interval '1 second' where id=$1", [game]);

  // A non-forfeit transition from Bob is still refused.
  const roll = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'roll', state, actor: 'red', value: 3, expectedVersion: 0}))).state;
  await assert.rejects(commit('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', bob, 'roll', 0, roll), /NOT_A_MEMBER/);

  // Leaving before forfeiting is refused.
  await assert.rejects(db.query("select public.room_presence($1,$2,'leave')", [room, bob]), /FORFEIT_REQUIRED/);

  // Bob forfeits his own seat: accepted despite expiry + deadline.
  const forfeit = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'forfeit', state, actor: 'yellow', expectedVersion: 0}))).state;
  assert.ok('yellow' in forfeit.forfeitRanks, 'engine records the forfeit');
  const saved = (await commit('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', bob, 'forfeit', 0, forfeit)).rows[0].state;
  assert.equal(saved.version, 1);
  assert.equal(saved.phase, 'finished', 'two-player forfeit ends the match');
  assert.equal((await db.query('select status from public.rooms where id=$1', [room])).rows[0].status, 'finished');

  // Now he can leave and start a fresh room.
  await db.query("select public.room_presence($1,$2,'leave')", [room, bob]);
  const fresh = await db.query("select public.create_private_room($1,'NEW123',2,'individual') as id", [bob]);
  assert.ok(fresh.rows[0].id);
});

test('the bypass only covers the caller\'s own seat', async () => {
  const carol = '33333333-3333-4333-8333-333333333333';
  const dave = '44444444-4444-4444-8444-444444444444';
  await db.query('insert into auth.users values ($1),($2)', [carol, dave]);
  const r = (await db.query("select public.create_private_room($1,'CCC111',2,'individual') as id", [carol])).rows[0].id;
  await db.query("select public.join_private_room($1,'CCC111')", [dave]);
  const seats = (await db.query('select user_id,color from public.room_members where room_id=$1 order by join_order', [r])).rows;
  const s0 = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'start', mode: 'individual', starter: 0,
    players: [{color: 'red', name: 'Carol'}, {color: 'yellow', name: 'Dave'}]}))).state;
  await db.query('select public.set_room_ready($1,$2,true,1)', [r, carol]);
  await db.query('select public.set_room_ready($1,$2,true,2)', [r, dave]);
  const g = (await db.query('select public.start_private_match($1,$2,3,$3,$4) as id', [r, carol, s0, seats])).rows[0].id;
  // Carol (red) is past her reconnect window and tries to commit a
  // transition that forfeits Dave's (yellow) seat: not her own seat, so
  // the normal membership check applies and refuses it.
  await db.query("update public.room_members set connected=false,disconnected_at=now()-interval '4 minutes' where room_id=$1 and user_id=$2", [r, carol]);
  const forged = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'forfeit', state: s0, actor: 'yellow', expectedVersion: 0}))).state;
  await assert.rejects(db.query('select public.commit_match_action($1,$2,$3,$4,0,$5)',
    [g, 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', carol, 'forged', forged]), /NOT_A_MEMBER/);
  // Her own forfeit is accepted.
  const own = JSON.parse(globalThis.ludoCommand(JSON.stringify({action: 'forfeit', state: s0, actor: 'red', expectedVersion: 0}))).state;
  const saved = (await db.query('select public.commit_match_action($1,$2,$3,$4,0,$5) as state',
    [g, 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', carol, 'own', own])).rows[0].state;
  assert.ok('red' in saved.forfeitRanks);
});
