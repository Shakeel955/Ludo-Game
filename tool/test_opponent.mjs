// Test opponent for manual online testing against the live backend.
// Creates a temporary confirmed user, joins a waiting private room,
// marks Ready, then plays its own turns (roll + move) like a real
// second player, with the same 10 s presence heartbeat as the app.
// When the match ends (or after --minutes, default 60, or Ctrl+C) it
// forfeits if needed, leaves and deletes the temporary user.
//
//   node --env-file=.env tool/test_opponent.mjs [ROOMCODE] [--minutes 60]
// Without ROOMCODE it joins the newest waiting room (last 30 min) that
// still has a free seat. Needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY
// and SUPABASE_SECRET_KEY (service_role) in the environment.
import {randomUUID} from 'node:crypto';

const URL_ = process.env.SUPABASE_URL, PUB = process.env.SUPABASE_PUBLISHABLE_KEY, SECRET = process.env.SUPABASE_SECRET_KEY;
if (!URL_ || !PUB || !SECRET) { console.error('Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY / SUPABASE_SECRET_KEY'); process.exit(2); }
const args = process.argv.slice(2);
const minutesAt = args.indexOf('--minutes');
const minutes = minutesAt >= 0 ? Number(args[minutesAt + 1]) : 60;
let code = args.find(a => /^[A-Z0-9]{6}$/i.test(a))?.toUpperCase();
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...m) => console.log(new Date().toLocaleTimeString(), ...m);

async function http(path, {method = 'POST', key = PUB, bearer = key, body} = {}) {
  const res = await fetch(URL_ + path, {method, headers: {apikey: key,
    ...(bearer && !bearer.startsWith('sb_secret_') ? {Authorization: `Bearer ${bearer}`} : {}),
    'Content-Type': 'application/json'}, body: body === undefined ? undefined : JSON.stringify(body)});
  const text = await res.text();
  let json = null; try { json = text ? JSON.parse(text) : null; } catch { json = {raw: text.slice(0, 200)}; }
  return {status: res.status, json};
}
const admin = (path, opts = {}) => http(path, {key: SECRET, ...opts});
const me = {email: `opponent-${Date.now().toString(36)}@ludo-e2e.test`, password: randomUUID() + 'Aa1!'};
const room = body => http('/functions/v1/room', {bearer: me.token, body});

let roomId = null, done = false;
async function cleanup() {
  if (done) return; done = true;
  try {
    if (roomId && me.token) {
      const cur = await room({operation: 'get', roomId});
      const st = cur.json?.match?.state;
      const color = cur.json?.members?.find(m => m.user_id === me.id)?.color;
      if (st && st.phase !== 'finished' && !(color in (st.forfeitRanks ?? {}))) {
        await room({operation: 'forfeit', roomId, actionId: randomUUID(), expectedVersion: st.version});
      }
      await room({operation: 'leave', roomId});
    }
    if (me.token) await http('/functions/v1/account', {bearer: me.token, body: {operation: 'deleteAccount'}});
    log('Opponent left and its temporary account was deleted.');
  } catch (e) { log('cleanup problem:', e.message); }
}
process.on('SIGINT', async () => { await cleanup(); process.exit(0); });

try {
  const c = await admin('/auth/v1/admin/users', {body: {email: me.email, password: me.password, email_confirm: true}});
  if (c.status >= 300) throw new Error(`create user: ${c.status}`);
  me.id = c.json.id;
  const s = await http('/auth/v1/token?grant_type=password', {body: {email: me.email, password: me.password}});
  me.token = s.json.access_token;
  await http('/functions/v1/profile', {bearer: me.token, body: {operation: 'update', username: 'Test Opponent'}});

  if (!code) log('Waiting for a private room with a free seat (create one in the app)...');
  const waitUntil = Date.now() + 15 * 60_000;
  while (!code && Date.now() < waitUntil) {
    const since = new Date(Date.now() - 30 * 60_000).toISOString();
    const rooms = (await admin(`/rest/v1/rooms?status=eq.waiting&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&select=id,code,player_count&limit=20`, {method: 'GET'})).json ?? [];
    for (const r of rooms) {
      const members = (await admin(`/rest/v1/room_members?room_id=eq.${r.id}&left_at=is.null&select=user_id`, {method: 'GET'})).json ?? [];
      if (members.length < r.player_count) { code = r.code; break; }
    }
    if (!code) await sleep(3000);
  }
  if (!code) throw new Error('No waiting room with a free seat appeared within 15 minutes.');
  const j = await room({operation: 'join', code});
  if (j.status !== 200) throw new Error(`join ${code}: ${j.status} ${j.json?.code}`);
  roomId = j.json.room.id;
  log(`Joined room ${code} as "Test Opponent".`);
  setInterval(() => room({operation: 'heartbeat', roomId}).catch(() => {}), 10_000);

  const until = Date.now() + minutes * 60_000;
  let readySent = false, lastTurn = null, announcedStart = false;
  while (Date.now() < until) {
    const snap = await room({operation: 'get', roomId}).catch(() => null);
    if (!snap || snap.status !== 200) { await sleep(2000); continue; }
    const {room: r, members, match} = snap.json;
    if (r.status === 'waiting') {
      const mine = members.find(m => m.user_id === me.id);
      if (!readySent && mine && !mine.is_ready) {
        await room({operation: 'setReady', roomId, ready: true, expectedVersion: r.version});
        readySent = true;
        log('Marked Ready. Waiting for the host to tap Start Match.');
      }
      await sleep(1500); continue;
    }
    if (!match) { await sleep(1500); continue; }
    if (!announcedStart) { log('Match started.'); announcedStart = true; }
    let st = match.state;
    if (st.phase === 'finished') { log(`Match finished. Ranks: ${st.ranks.join(' > ')}`); break; }
    const color = members.find(m => m.user_id === me.id)?.color;
    if (color in (st.forfeitRanks ?? {})) { log('Opponent seat forfeited.'); break; }
    if (st.players[st.activeSeat].color !== color) { await sleep(1200); continue; }
    if (lastTurn !== st.turn) { lastTurn = st.turn; await sleep(1200); } // human-like pause
    if (st.phase === 'movement' && st.pending?.length) {
      const p = st.players[st.activeSeat].progress;
      const order = [0, 1, 2, 3].sort((a, b) => p[b] - p[a]);
      let moved = false;
      for (const roll of st.pending) {
        for (const token of order) {
          const m = await room({operation: 'move', roomId, actionId: randomUUID(), expectedVersion: st.version, rollId: roll.id, token});
          if (m.status === 200) { log(`Moved token ${token + 1} by ${roll.value}.`); moved = true; break; }
        }
        if (moved) break;
      }
    } else {
      const d = await room({operation: 'roll', roomId, actionId: randomUUID(), expectedVersion: st.version});
      if (d.status === 200) log(`Rolled ${d.json.state.lastRoll ?? ''}.`);
    }
    await sleep(900);
  }
} catch (e) {
  log('Error:', e.message);
} finally {
  await cleanup();
  process.exit(0);
}
