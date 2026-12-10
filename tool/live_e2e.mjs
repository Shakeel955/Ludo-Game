// Live end-to-end check against the hosted Supabase project.
// Creates 4 temporary confirmed users, runs the online flow, then
// deletes them. Never prints keys or tokens.
//
// Run from the repo root (keys come from the git-ignored .env):
//   node --env-file=.env tool/live_e2e.mjs
// Needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY.
// Pass --with-report to also file a chat report (this opens a safety
// case, which may keep one test profile from being deleted).
import {randomUUID} from 'node:crypto';

const URL_ = process.env.SUPABASE_URL;
const PUB = process.env.SUPABASE_PUBLISHABLE_KEY;
const SECRET = process.env.SUPABASE_SECRET_KEY;
// Alternative without the secret key: --users-file <json> with
// [{email,password}] for 4 pre-created, confirmed users (cleanup then
// goes through the account function's deleteAccount only).
const fileArg = process.argv.indexOf('--users-file');
const preset = fileArg > 0 ? JSON.parse((await import('node:fs')).readFileSync(process.argv[fileArg + 1], 'utf8')) : null;
if (!URL_ || !PUB || (!SECRET && !preset)) {
  console.error('Missing SUPABASE_URL / SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY (or --users-file)');
  process.exit(2);
}
const withReport = process.argv.includes('--with-report');
const results = [];
const check = (id, ok, detail = '') => {
  results.push({id, ok, detail});
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${id}${detail ? '  — ' + detail : ''}`);
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function http(path, {method = 'POST', key = PUB, bearer = key, body, headers = {}} = {}) {
  const res = await fetch(URL_ + path, {
    method,
    headers: {apikey: key, Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json', ...headers},
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = {raw: text.slice(0, 200)}; }
  return {status: res.status, json};
}
const fn = (name, user, body) => http(`/functions/v1/${name}`, {bearer: user.token, body});
const admin = (path, opts = {}) => http(path, {key: SECRET, ...opts});

const tag = Date.now().toString(36);
const users = ['a', 'b', 'c', 'd'].map(n => ({
  name: n, email: `e2e-${n}-${tag}@ludo-e2e.test`, password: randomUUID() + 'Aa1!',
}));

async function setup() {
  for (const [i, u] of users.entries()) {
    if (preset) {
      Object.assign(u, preset[i]);
    } else {
    const c = await admin('/auth/v1/admin/users', {body: {email: u.email, password: u.password, email_confirm: true}});
    if (c.status >= 300) throw new Error(`create user ${u.name}: ${c.status} ${JSON.stringify(c.json)}`);
    u.id = c.json.id;
    }
    const s = await http('/auth/v1/token?grant_type=password', {body: {email: u.email, password: u.password}});
    if (s.status !== 200) throw new Error(`sign in ${u.name}: ${s.status}`);
    u.token = s.json.access_token;
    u.id ??= s.json.user.id;
  }
  check('AUTH signup + sign-in (4 users)', true);
}

async function profiles() {
  for (const u of users) {
    u.username = `e2e${u.name}${tag}`.slice(0, 20);
    const r = await fn('profile', u, {operation: 'update', username: u.username});
    if (r.status !== 200) { check('FR profile update', false, `${u.name}: ${r.status} ${JSON.stringify(r.json)}`); return; }
  }
  const g = await fn('profile', users[0], {operation: 'get'});
  check('FR profile update/get', g.status === 200 && JSON.stringify(g.json).includes(users[0].username));
  const bad = await fn('profile', users[0], {operation: 'update', username: 'x'});
  check('FR profile rejects 1-char username', bad.status === 400, String(bad.status));
  const anon = await http('/functions/v1/room', {body: {operation: 'get'}});
  check('SR functions reject unauthenticated', anon.status === 401, String(anon.status));
}

let roomId, snap;
const byColor = {};
async function privateRoom() {
  const [host, ...others] = users;
  let r = await fn('room', host, {operation: 'create', playerCount: 4, mode: 'individual'});
  check('FR private room create', r.status === 200 && r.json?.room?.code, `${r.status}`);
  roomId = r.json.room.id;
  const code = r.json.room.code;
  for (const u of others) {
    r = await fn('room', u, {operation: 'join', code});
    if (r.status !== 200) { check('FR join by code', false, `${u.name}: ${r.status} ${JSON.stringify(r.json)}`); return false; }
  }
  check('FR join by code (3 guests)', r.json.members.length === 4);
  r = await fn('room', host, {operation: 'start', roomId});
  check('FR-016 start blocked until all Ready', r.status === 409 && r.json?.code === 'NOT_READY', `${r.status} ${r.json?.code}`);
  r = await fn('room', others[0], {operation: 'start', roomId});
  check('FR-016 only host can start', r.status === 403 || r.status === 409, `${r.status} ${r.json?.code}`);
  for (const u of users) {
    const cur = await fn('room', u, {operation: 'get', roomId});
    r = await fn('room', u, {operation: 'setReady', roomId, ready: true, expectedVersion: cur.json.room.version});
    if (r.status !== 200) { check('FR-015 set Ready', false, `${u.name}: ${r.status} ${JSON.stringify(r.json)}`); return false; }
  }
  check('FR-015 all four set Ready', r.json.members.every(m => m.is_ready));
  r = await fn('room', host, {operation: 'start', roomId});
  check('FR-016 host starts match', r.status === 200 && r.json.match?.state, `${r.status} ${r.json?.code ?? ''}`);
  snap = r.json;
  for (const m of snap.members) byColor[m.color] = users.find(u => u.id === m.user_id);
  return !!snap.match;
}

async function gameplay() {
  const get = async () => (await fn('room', users[0], {operation: 'get', roomId})).json;
  let s = await get();
  let state = s.match.state;
  const active = () => byColor[state.players[state.activeSeat].color];
  const idle = users.find(u => u !== active());
  let r = await fn('room', idle, {operation: 'roll', roomId, actionId: randomUUID(), expectedVersion: state.version});
  check('SR out-of-turn roll rejected', r.status === 403 && r.json?.code === 'NOT_YOUR_TURN', `${r.status}`);
  r = await fn('room', active(), {operation: 'roll', roomId, actionId: randomUUID(), expectedVersion: state.version - 1});
  check('SR stale version rejected', r.status === 409, `${r.status} ${r.json?.code}`);
  const actionId = randomUUID();
  const first = await fn('room', active(), {operation: 'roll', roomId, actionId, expectedVersion: state.version});
  const retry = await fn('room', active(), {operation: 'roll', roomId, actionId, expectedVersion: state.version});
  check('SR roll retry is idempotent (same die)', first.status === 200 && retry.status === 200 &&
    first.json.state.version === retry.json.state.version &&
    JSON.stringify(first.json.state.lastRoll) === JSON.stringify(retry.json.state.lastRoll));
  const forged = await fn('room', active(), {operation: 'roll', roomId, actionId: randomUUID(), expectedVersion: first.json.state.version, value: 6});
  check('SR client die value refused', forged.status === 400, `${forged.status}`);
  state = first.json.state;

  let actions = 1, moves = 0, errors = 0;
  const deadline = Date.now() + 120_000;
  while (actions < 60 && Date.now() < deadline && state.phase !== 'finished') {
    if (state.phase === 'rolling' || state.phase === 'bonuses') {
      r = await fn('room', active(), {operation: 'roll', roomId, actionId: randomUUID(), expectedVersion: state.version});
      if (r.status === 200) { state = r.json.state; actions++; continue; }
    } else if (state.phase === 'movement' && state.pending?.length) {
      let moved = false;
      for (const p of state.pending) {
        for (let token = 0; token < 4 && !moved; token++) {
          r = await fn('room', active(), {operation: 'move', roomId, actionId: randomUUID(), expectedVersion: state.version, rollId: p.id, token});
          if (r.status === 200) { state = r.json.state; moved = true; moves++; actions++; }
        }
        if (moved) break;
      }
      if (moved) continue;
    }
    errors++;
    if (errors > 8) break;
    state = (await get()).match.state; // re-sync (e.g. timers advanced the turn)
  }
  check('FR roll/move loop on live server', actions >= 10 && moves >= 1, `${actions} actions, ${moves} moves, phase=${state.phase}`);
  const views = await Promise.all(users.map(u => fn('room', u, {operation: 'get', roomId})));
  const versions = new Set(views.map(v => v.json.match.state.version));
  check('SR all 4 clients see the same version', versions.size === 1, [...versions].join(','));
  return s.match.id;
}

async function chat(matchId) {
  const [a, b] = users;
  let r = await fn('communication', a, {operation: 'send', matchId, text: 'hello from e2e', actionId: randomUUID()});
  check('FR chat send', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  const msgId = r.json?.message?.id ?? r.json?.message;
  r = await fn('communication', b, {operation: 'chat', matchId});
  check('FR chat visible to other player', r.status === 200 && r.json.messages.some(m => m.body === 'hello from e2e'));
  const long = await fn('communication', a, {operation: 'send', matchId, text: 'x'.repeat(281), actionId: randomUUID()});
  check('FR chat 280-char limit', long.status === 400, `${long.status}`);
  r = await fn('communication', b, {operation: 'block', matchId, targetId: a.id});
  check('FR block player', r.status === 200, `${r.status}`);
  r = await fn('communication', b, {operation: 'chat', matchId});
  check('FR blocked sender hidden', r.status === 200 && !r.json.messages.some(m => m.sender_id === a.id));
  if (withReport && typeof msgId === 'string') {
    r = await fn('communication', users[2], {operation: 'report', matchId, messageId: msgId, actionId: randomUUID(), category: 'abuse'});
    check('FR report message', r.status === 200 && r.json.reportId, `${r.status}`);
  }
}

async function matchmaking() {
  for (const u of users) await fn('room', u, {operation: 'leave', roomId});
  const [a, b] = users;
  const req = {operation: 'enqueue', mode: 'individual', seatCount: 3, humanSeats: 2, aiSeats: 1};
  const ta = await fn('matchmaking', a, req);
  const tb = await fn('matchmaking', b, req);
  check('FR matchmaking enqueue', ta.status === 200 && tb.status === 200, `${ta.status}/${tb.status} ${ta.json?.code ?? ''} ${tb.json?.code ?? ''}`);
  if (ta.status !== 200) return;
  const ticketId = ta.json.ticket?.id ?? ta.json.id ?? ta.json.ticketId;
  let room = null;
  for (let i = 0; i < 20 && !room; i++) {
    const st = await fn('matchmaking', a, {operation: 'status', ticketId});
    room = st.json?.match?.room_id ?? st.json?.roomId ?? null;
    if (!room) await sleep(1500);
  }
  check('FR random match forms room (2 humans + 1 AI)', !!room);
  if (!room) {
    await fn('matchmaking', a, {operation: 'cancel', ticketId});
    return;
  }
  // Note on AI turns: the timers cron advances AI seats every ~10s.
  const s = await fn('room', a, {operation: 'get', roomId: room});
  check('FR matched room has 3 seats', s.json?.members?.length === 3 || s.json?.room?.player_count === 3,
    `members=${s.json?.members?.length}`);
  for (const u of [a, b]) await fn('room', u, {operation: 'leave', roomId: room});
}

async function adminConsole() {
  // Staff grants are SQL-only (service_role can only read admin_accounts),
  // so the live check covers the denial path; the staff path needs the
  // owner's own account granted owner_admin.
  const no = await fn('admin', users[1], {operation: 'dashboard'});
  check('ADM dashboard denied for player', no.status === 403, `${no.status}`);
}

async function cleanup() {
  for (const u of users) {
    if (!u.id) continue;
    let r = u.token ? await fn('account', u, {operation: 'deleteAccount'}) : {status: 0};
    if (r.status !== 200 && SECRET) r = await admin(`/auth/v1/admin/users/${u.id}`, {method: 'DELETE'});
    console.log(`cleanup ${u.name}: ${r.status === 200 ? 'deleted' : 'NOT deleted (' + r.status + ' ' + (r.json?.code ?? '') + ') id=' + u.id}`);
  }
}

try {
  await setup();
  await profiles();
  if (await privateRoom()) {
    const matchId = await gameplay();
    await chat(matchId);
  }
  await matchmaking();
  await adminConsole();
} catch (e) {
  check('script', false, e.message);
} finally {
  await cleanup();
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exitCode = failed ? 1 : 0;
}
