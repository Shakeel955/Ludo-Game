// Live end-to-end check against the hosted Supabase project.
// Creates 4 temporary confirmed users, runs the online flow, then
// deletes them. Never prints keys or tokens.
//
// Run from the repo root (keys come from the git-ignored .env):
//   node --env-file=.env tool/live_e2e.mjs
// Needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SECRET_KEY
// (the legacy service_role JWT works; `supabase projects api-keys`
// prints new sb_secret_ keys masked). With ADMIN_EMAIL/ADMIN_PASSWORD
// of an owner_admin account it also files a chat report and works it
// through the admin console (assign, note, sanction, resolve, audit).
// Phases: profiles, 4-player private room, gameplay + anti-cheat, chat,
// voice (LiveKit), admin moderation, random match with an AI seat,
// Sathi teams, turn timeout, expired-seat forfeit, one full match to a
// winner (~8 min). Shortcuts: --only-full, --only-extra, --only-voice.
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
    // New sb_secret_ keys are not JWTs: send them only as apikey.
    headers: {apikey: key, ...(bearer && !bearer.startsWith('sb_secret_') ? {Authorization: `Bearer ${bearer}`} : {}), 'Content-Type': 'application/json', ...headers},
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
  await voice(matchId);
  if ((withReport || staff) && typeof msgId === 'string') {
    r = await fn('communication', users[2], {operation: 'report', matchId, messageId: msgId, actionId: randomUUID(), category: 'abuse'});
    check('FR report message', r.status === 200 && r.json.reportId, `${r.status}`);
    if (staff && r.json?.reportId) await moderation(r.json.reportId, matchId);
  }
}

// Voice (LiveKit): server issues a room-scoped, mic-only token that the
// LiveKit server itself accepts (/rtc/validate).
async function voice(matchId) {
  const [, , c] = users;
  let r = await fn('communication', c, {operation: 'voiceToken', matchId});
  check('VOICE token issued to match player', r.status === 200 && typeof r.json?.token === 'string' && r.json.url?.startsWith('wss://'),
    `${r.status} ${r.json?.code ?? ''}`);
  if (r.status === 200) {
    const v = await fetch(`${r.json.url.replace(/^wss/, 'https')}/rtc/validate?access_token=${encodeURIComponent(r.json.token)}`);
    check('VOICE LiveKit server accepts the token', v.status === 200, `${v.status} ${(await v.text()).slice(0, 60)}`);
    const claims = JSON.parse(Buffer.from(r.json.token.split('.')[1], 'base64url').toString());
    check('VOICE token is mic-only and scoped to this match', claims.video?.room === `match-${matchId}` &&
      JSON.stringify(claims.video?.canPublishSources) === '["microphone"]' && claims.sub === c.id);
  }
  r = await fn('communication', c, {operation: 'voiceStatus', matchId, micOn: true});
  const snap = await fn('room', users[1], {operation: 'get', roomId});
  check('VOICE mic-on status visible to other players', r.status === 200 &&
    snap.json?.members?.find(m => m.user_id === c.id)?.mic_on === true, `${r.status}`);
  await fn('communication', c, {operation: 'voiceStatus', matchId, micOn: false});
  if (staff) {
    r = await fn('communication', staff, {operation: 'voiceToken', matchId});
    check('VOICE non-player refused a token', r.status === 403, `${r.status} ${r.json?.code ?? ''}`);
  }
}

// Live admin console: the owner account from .env (ADMIN_EMAIL /
// ADMIN_PASSWORD) works the report that chat() just filed.
let staff = null;
async function adminSignIn() {
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) return;
  const s = await http('/auth/v1/token?grant_type=password', {body: {email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD}});
  if (s.status !== 200) { check('ADM owner sign-in', false, `${s.status}`); return; }
  staff = {name: 'owner', token: s.json.access_token, id: s.json.user.id};
  const r = await fn('admin', staff, {operation: 'session'});
  check('ADM owner session role', r.status === 200 && r.json.role === 'owner_admin', `${r.status} ${r.json?.role}`);
}

async function moderation(reportId, matchId) {
  const [a] = users;
  const op = body => fn('admin', staff, body);
  let r = await op({operation: 'dashboard'});
  check('ADM dashboard loads', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'users', query: a.username});
  check('ADM user search finds player', r.status === 200 && r.json.rows.some(x => x.user_id === a.id), `${r.status} rows=${r.json?.rows?.length}`);
  r = await op({operation: 'user', id: a.id});
  check('ADM user detail', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'reports', status: 'open'});
  check('ADM report in open queue', r.status === 200 && r.json.rows.some(x => x.id === reportId), `${r.status}`);
  r = await op({operation: 'report', id: reportId});
  check('ADM report detail with evidence', r.status === 200 && r.json.detail.evidence_excerpt?.includes('hello from e2e'), `${r.status}`);
  let version = r.json?.detail?.version ?? 0;
  r = await op({operation: 'assignReport', id: reportId, assignee: staff.id, actionId: randomUUID(), expectedVersion: version, reason: 'e2e triage'});
  check('ADM assign report', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'addNote', id: reportId, note: 'e2e internal note', actionId: randomUUID()});
  check('ADM add case note', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'sanctions', id: a.id});
  const count = r.json?.rows?.length ?? 0;
  r = await op({operation: 'sanction', id: a.id, action: 'chat_restriction', durationDays: 1, expectedVersion: count, actionId: randomUUID(), reason: 'e2e chat restriction'});
  check('ADM chat restriction sanction', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await fn('communication', a, {operation: 'send', matchId, text: 'should be blocked', actionId: randomUUID()});
  check('ADM sanction blocks player chat', r.status === 403 && r.json?.code === 'SANCTIONED', `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'report', id: reportId});
  version = r.json?.detail?.version ?? version;
  r = await op({operation: 'reviewReport', id: reportId, decision: 'resolved', expectedVersion: version, actionId: randomUUID(), reason: 'e2e resolved'});
  check('ADM resolve report', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'audit', actor: staff.id});
  check('ADM audit log records actions', r.status === 200 && r.json.rows.length >= 3, `${r.status} rows=${r.json?.rows?.length}`);
  r = await op({operation: 'matches', query: matchId});
  check('ADM match lookup', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await op({operation: 'revenue'});
  check('ADM revenue honest Unavailable', r.status === 200 && r.json.estimated === null, `${r.status}`);
  r = await op({operation: 'settings'});
  check('ADM settings shows ruleset', r.status === 200 && typeof r.json.ruleset === 'string', `${r.status}`);
}

async function matchmaking() {
  // A seat in a running match must be forfeited before leaving (FORFEIT_REQUIRED).
  for (const u of users) {
    const cur = await fn('room', u, {operation: 'get', roomId});
    const st = cur.json?.match?.state;
    if (st && st.phase !== 'finished') await fn('room', u, {operation: 'forfeit', roomId, actionId: randomUUID(), expectedVersion: st.version});
    const left = await fn('room', u, {operation: 'leave', roomId});
    if (left.status !== 200) check('FR forfeit + leave room', false, `${u.name}: ${left.status} ${left.json?.code}`);
  }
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
  // AI turns: the timers cron (every ~10 s) plays AI seats server-side.
  const s = await fn('room', a, {operation: 'get', roomId: room});
  let state = s.json?.match?.state;
  check('FR matched room has 3 seats (2 humans + AI)', state?.players?.length === 3 &&
    state.players.filter(p => p.seatType === 'ai').length === 1, `players=${state?.players?.map(p => p.seatType).join(',')}`);
  const colorOf = {};
  for (const m of s.json?.members ?? []) colorOf[m.color] = [a, b].find(u => u.id === m.user_id);
  const aiColor = state?.players?.find(p => p.seatType === 'ai')?.color;
  const beat = setInterval(() => { for (const u of [a, b]) fn('room', u, {operation: 'heartbeat', roomId: room}).catch(() => {}); }, 10_000);
  let aiTurns = 0;
  const until = Date.now() + 120_000;
  while (state && state.phase !== 'finished' && aiTurns < 2 && Date.now() < until) {
    const activeColor = state.players[state.activeSeat].color;
    if (activeColor === aiColor) {
      // Wait for the server to play the AI seat.
      const before = state.turn;
      for (let i = 0; i < 30 && state.turn === before; i++) {
        await sleep(2000);
        state = (await fn('room', a, {operation: 'get', roomId: room})).json.match.state;
      }
      if (state.turn !== before) aiTurns++;
      else break;
      continue;
    }
    const who = colorOf[activeColor];
    let r;
    if (state.phase === 'movement' && state.pending?.length) {
      for (const token of [0, 1, 2, 3]) {
        r = await fn('room', who, {operation: 'move', roomId: room, actionId: randomUUID(), expectedVersion: state.version, rollId: state.pending[0].id, token});
        if (r.status === 200) break;
      }
    } else {
      r = await fn('room', who, {operation: 'roll', roomId: room, actionId: randomUUID(), expectedVersion: state.version});
    }
    if (r?.status === 200) state = r.json.state;
    else state = (await fn('room', a, {operation: 'get', roomId: room})).json.match.state;
  }
  clearInterval(beat);
  check('FR AI seat plays its turns on live server', aiTurns >= 2, `${aiTurns} AI turns completed`);
  for (const u of [a, b]) {
    const cur = await fn('room', u, {operation: 'get', roomId: room});
    const st = cur.json?.match?.state;
    if (st && st.phase !== 'finished') await fn('room', u, {operation: 'forfeit', roomId: room, actionId: randomUUID(), expectedVersion: st.version});
    await fn('room', u, {operation: 'leave', roomId: room});
  }
}

// Plays one complete 2-player match on the live server until the
// engine declares a winner, then checks the room is closed for play.
async function fullMatch() {
  const [x, y] = [users[2], users[3]];
  let r = await fn('room', x, {operation: 'create', playerCount: 2, mode: 'individual'});
  if (r.status !== 200) { check('FULL create 2-player room', false, `${r.status} ${JSON.stringify(r.json)}`); return; }
  const id = r.json.room.id;
  r = await fn('room', y, {operation: 'join', code: r.json.room.code});
  if (r.status !== 200) { check('FULL join 2-player room', false, `${r.status} ${r.json?.code}`); return; }
  for (const u of [x, y]) {
    const cur = await fn('room', u, {operation: 'get', roomId: id});
    await fn('room', u, {operation: 'setReady', roomId: id, ready: true, expectedVersion: cur.json.room.version});
  }
  r = await fn('room', x, {operation: 'start', roomId: id});
  if (r.status !== 200) { check('FULL start 2-player match', false, `${r.status} ${r.json?.code}`); return; }
  const colorOf = {};
  for (const m of r.json.members) colorOf[m.color] = [x, y].find(u => u.id === m.user_id);
  let state = r.json.match.state;
  const sync = async () => { state = (await fn('room', x, {operation: 'get', roomId: id})).json.match.state; };
  const mover = () => {
    // Bonus moves belong to the roll owner; the server exposes it via
    // the active seat for both roll and move phases.
    return colorOf[state.players[state.activeSeat].color];
  };
  let actions = 0, rejected = 0;
  const errs = [];
  // Same presence heartbeat the app sends; without it the 90 s
  // reconnect window expires and the server drops the seat.
  const beat = setInterval(() => { for (const u of [x, y]) fn('room', u, {operation: 'heartbeat', roomId: id}).catch(() => {}); }, 10_000);
  const started = Date.now();
  while (state.phase !== 'finished' && Date.now() - started < 20 * 60_000 && actions < 3000) {
    const who = mover();
    if (state.phase === 'movement' && state.pending?.length) {
      const p = state.players[state.activeSeat].progress;
      // Most advanced token first; illegal choices just get a 4xx.
      const order = [0, 1, 2, 3].sort((a, b) => p[b] - p[a]);
      let moved = false;
      for (const roll of state.pending) {
        for (const token of order) {
          r = await fn('room', who, {operation: 'move', roomId: id, actionId: randomUUID(), expectedVersion: state.version, rollId: roll.id, token});
          if (r.status === 200) { state = r.json.state; moved = true; break; }
          if (r.status >= 500) break;
        }
        if (moved) break;
      }
      if (moved) { actions++; continue; }
    } else {
      r = await fn('room', who, {operation: 'roll', roomId: id, actionId: randomUUID(), expectedVersion: state.version});
      if (r.status === 200) { state = r.json.state; actions++; continue; }
    }
    rejected++;
    errs.push(`${state.phase}/${r?.status}/${r?.json?.code ?? ''}`);
    if (rejected > 40) break;
    await sync();
  }
  clearInterval(beat);
  const secs = Math.round((Date.now() - started) / 1000);
  check('FULL live match reaches a winner', state.phase === 'finished',
    `${actions} actions, ${rejected} resyncs, ${secs}s, phase=${state.phase}, ranks=${JSON.stringify(state.ranks)}, last rejections=${errs.slice(-6).join(" ")}`);
  if (state.phase !== 'finished') return;
  const after = await fn('room', y, {operation: 'get', roomId: id});
  check('FULL room marked finished', after.json?.room?.status === 'finished', after.json?.room?.status);
  check('FULL both clients see final state', after.json?.match?.state?.phase === 'finished' && after.json.match.state.version === state.version);
  r = await fn('room', mover(), {operation: 'roll', roomId: id, actionId: randomUUID(), expectedVersion: state.version});
  check('FULL no actions after finish', r.status >= 400, `${r.status} ${r.json?.code ?? ''}`);
  const fresh = await fn('room', x, {operation: 'create', playerCount: 2, mode: 'individual'});
  check('FULL winner can start a new room', fresh.status === 200, `${fresh.status} ${fresh.json?.code ?? ''}`);
  if (fresh.status === 200) await fn('room', x, {operation: 'leave', roomId: fresh.json.room.id});
}

const leaveAll = async (id, who) => {
  for (const u of who) {
    const cur = await fn('room', u, {operation: 'get', roomId: id});
    const st = cur.json?.match?.state;
    if (st && st.phase !== 'finished' && !(cur.json.members.find(m => m.user_id === u.id)?.color in (st.forfeitRanks ?? {}))) {
      await fn('room', u, {operation: 'forfeit', roomId: id, actionId: randomUUID(), expectedVersion: st.version});
    }
    await fn('room', u, {operation: 'leave', roomId: id});
  }
};

// Sathi (2v2 teams) private room: four humans, host picks teammates.
async function sathiRoom() {
  const [host, ...others] = users;
  let r = await fn('room', host, {operation: 'create', playerCount: 4, mode: 'sathi'});
  if (r.status !== 200) { check('SATHI create room', false, `${r.status} ${r.json?.code}`); return; }
  const id = r.json.room.id, code = r.json.room.code;
  for (const u of others) await fn('room', u, {operation: 'join', code});
  for (const u of users) {
    const cur = await fn('room', u, {operation: 'get', roomId: id});
    await fn('room', u, {operation: 'setReady', roomId: id, ready: true, expectedVersion: cur.json.room.version});
  }
  r = await fn('room', host, {operation: 'confirmTeams', roomId: id, teammates: [host.id, users[2].id]});
  const st = r.json?.match?.state;
  const colorOf = Object.fromEntries((r.json?.members ?? []).map(m => [m.user_id, m.color]));
  check('SATHI host confirms teams and match starts', r.status === 200 && st?.mode === 'sathi' && st.players.length === 4,
    `${r.status} ${r.json?.code ?? ''} mode=${st?.mode}`);
  check('SATHI teammates sit opposite (Red+Yellow)', ['red', 'yellow'].includes(colorOf[host.id]) &&
    ['red', 'yellow'].includes(colorOf[users[2].id]), `${colorOf[host.id]}/${colorOf[users[2].id]}`);
  if (st) {
    const active = users.find(u => colorOf[u.id] === st.players[st.activeSeat].color);
    r = await fn('room', active, {operation: 'roll', roomId: id, actionId: randomUUID(), expectedVersion: st.version});
    check('SATHI first roll accepted', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  }
  await leaveAll(id, users);
}

// Server timer: an idle player's turn is skipped after the 30 s deadline.
async function turnTimeout() {
  const [x, y] = [users[0], users[1]];
  let r = await fn('room', x, {operation: 'create', playerCount: 2, mode: 'individual'});
  if (r.status !== 200) { check('TIMER create room', false, `${r.status} ${r.json?.code}`); return; }
  const id = r.json.room.id;
  await fn('room', y, {operation: 'join', code: r.json.room.code});
  for (const u of [x, y]) {
    const cur = await fn('room', u, {operation: 'get', roomId: id});
    await fn('room', u, {operation: 'setReady', roomId: id, ready: true, expectedVersion: cur.json.room.version});
  }
  r = await fn('room', x, {operation: 'start', roomId: id});
  const start = r.json?.match?.state;
  if (!start) { check('TIMER start', false, `${r.status} ${r.json?.code}`); return; }
  const beat = setInterval(() => { for (const u of [x, y]) fn('room', u, {operation: 'heartbeat', roomId: id}).catch(() => {}); }, 10_000);
  let state = start;
  const t0 = Date.now();
  while (Date.now() - t0 < 75_000 && state.version === start.version) {
    await sleep(3000);
    state = (await fn('room', x, {operation: 'get', roomId: id})).json.match.state;
  }
  clearInterval(beat);
  const idleColor = start.players[start.activeSeat].color;
  check('TIMER idle turn skipped by server after deadline', state.version > start.version &&
    (state.missedTurns?.[idleColor] ?? 0) >= 1, `after ${Math.round((Date.now() - t0) / 1000)}s missed=${JSON.stringify(state.missedTurns)}`);
  await leaveAll(id, [x, y]);
}

// A player who dropped out past the 90 s reconnect window must still be
// able to forfeit, leave and play again (migration 202612110001).
async function expiredLeave() {
  const [x, y] = [users[2], users[3]];
  let r = await fn('room', x, {operation: 'create', playerCount: 2, mode: 'individual'});
  if (r.status !== 200) { check('EXPIRED create room', false, `${r.status} ${r.json?.code}`); return; }
  const id = r.json.room.id;
  await fn('room', y, {operation: 'join', code: r.json.room.code});
  for (const u of [x, y]) {
    const cur = await fn('room', u, {operation: 'get', roomId: id});
    await fn('room', u, {operation: 'setReady', roomId: id, ready: true, expectedVersion: cur.json.room.version});
  }
  r = await fn('room', x, {operation: 'start', roomId: id});
  if (!r.json?.match) { check('EXPIRED start', false, `${r.status} ${r.json?.code}`); return; }
  // y keeps heartbeating; x goes silent long enough to expire (30 s + 90 s).
  const beat = setInterval(() => fn('room', y, {operation: 'heartbeat', roomId: id}).catch(() => {}), 10_000);
  await sleep(130_000);
  clearInterval(beat);
  const hb = await fn('room', x, {operation: 'heartbeat', roomId: id});
  check('EXPIRED reconnect refused after window', hb.status >= 400, `${hb.status} ${hb.json?.code ?? ''}`);
  const snapX = (await fn('room', x, {operation: 'get', roomId: id})).json;
  const st = snapX?.match?.state;
  const xColor = snapX?.members?.find(m => m.user_id === x.id)?.color;
  if (st && (st.phase === 'finished' || xColor in (st.forfeitRanks ?? {}))) {
    check('EXPIRED player can still forfeit', true, 'already released by the turn timer (3 missed turns)');
  } else {
    r = await fn('room', x, {operation: 'forfeit', roomId: id, actionId: randomUUID(), expectedVersion: st?.version});
    check('EXPIRED player can still forfeit', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  }
  r = await fn('room', x, {operation: 'leave', roomId: id});
  check('EXPIRED player can leave after forfeit', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  r = await fn('room', x, {operation: 'create', playerCount: 2, mode: 'individual'});
  check('EXPIRED player can start a new room', r.status === 200, `${r.status} ${r.json?.code ?? ''}`);
  if (r.status === 200) await fn('room', x, {operation: 'leave', roomId: r.json.room.id});
  await leaveAll(id, [y]);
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
  if (process.argv.includes('--only-full')) await fullMatch();
  else if (process.argv.includes('--only-voice')) {
    await adminSignIn();
    const [a, b, c] = users;
    let r = await fn('room', c, {operation: 'create', playerCount: 2, mode: 'individual'});
    roomId = r.json.room.id;
    await fn('room', b, {operation: 'join', code: r.json.room.code});
    for (const u of [c, b]) { const cur = await fn('room', u, {operation: 'get', roomId}); await fn('room', u, {operation: 'setReady', roomId, ready: true, expectedVersion: cur.json.room.version}); }
    r = await fn('room', c, {operation: 'start', roomId});
    await voice(r.json.match.id);
    await leaveAll(roomId, [c, b]);
  }
  else if (process.argv.includes('--only-extra')) { await sathiRoom(); await turnTimeout(); await expiredLeave(); }
  else {
  await adminSignIn();
  await profiles();
  if (await privateRoom()) {
    const matchId = await gameplay();
    await chat(matchId);
  }
  await matchmaking();
  await sathiRoom();
  await turnTimeout();
  await expiredLeave();
  await fullMatch();
  await adminConsole();
  }
} catch (e) {
  check('script', false, e.message);
} finally {
  await cleanup();
  const failed = results.filter(r => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exitCode = failed ? 1 : 0;
}
