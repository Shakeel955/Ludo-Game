// AT-06 / AT-52 dev-stack close-out tests for the room handler.
//
// AT-06 (SRS): "Invalid, expired, full, in-progress room" -> "User sees
// specific error and cannot become member". Each rejection below is
// driven through the real room handler (../room/index.ts) against a
// stateful in-memory PostgREST/RPC fake that mirrors
// join_private_room (supabase/migrations/202611210002_rooms.sql, as
// amended by 202611290002_admin_enforcement.sql) check-for-check and in
// the same order. "Zero writes" is asserted as a byte-identical store
// (rooms + room_members + matches + match_actions) before/after the
// rejected join, plus no start_private_match / commit_match_action /
// room_presence call. For malformed codes the join RPC is never called
// at all (edge validation runs first).
//
// AT-52 (SRS): "Four human friends share code or link" -> "All exact
// invited human seats join pending room, human Ready required, no
// unrequested bot fill". The lifecycle test creates a 4-player
// Individual room, joins three more humans by code, proves the room
// does NOT auto-start when full (FR-015/016: every human must mark
// Ready, then the host starts), and starts with exactly those four
// human seats (no bot fill), then commits the first roll/roll/move
// through the real handler + rules engine.
//
// Dev-stack only: no live database, no real keys. The fake proves the
// handler surfaces the specific RPC codes and adds no writes of its
// own; the SQL enforcement itself still needs the live backend.
// Run: deno test --allow-env --allow-read --allow-net supabase/functions/test/
import '../_shared/engine.js';
import {handle as room} from '../room/index.ts';

declare global { var ludoCommand: (json: string) => string; }

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const D = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const E = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'; // outsider: never seeded as a member
const TOKENS: Record<string, string> = {
  'token-a': A, 'token-b': B, 'token-c': C, 'token-d': D, 'token-e': E,
};
const PROFILES = [
  {user_id: A, display_name: 'Ayesha'},
  {user_id: B, display_name: 'Bilal'},
  {user_id: C, display_name: 'Chen'},
  {user_id: D, display_name: 'Dana'},
  {user_id: E, display_name: 'Elias'},
];
const COLORS = ['red', 'green', 'yellow', 'blue'];

type RoomRow = {id: string; code: string; host_id: string; player_count: number;
  mode: string; status: string; version: number};
type MemberRow = {room_id: string; user_id: string; color: string; join_order: number;
  connected: boolean; disconnected_at: string | null; mic_on: boolean; left_at: string | null;
  is_ready: boolean};
type MatchRow = {id: string; room_id: string; state: unknown; version: number;
  action_deadline: string | null};
type ActionRow = {match_id: string; action_id: string; user_id: string;
  request_hash: string; state: unknown};
type GameState = {version: number; phase: string; activeSeat: number; mode: string;
  players: Array<{color: string; name: string; progress: number[]}>;
  pending: Array<{id: number; value: number}>};

function makeFake() {
  const rooms: RoomRow[] = [];
  const members: MemberRow[] = [];
  const matches: MatchRow[] = [];
  const actions: ActionRow[] = [];
  const counters = {joinRpc: 0, createRpc: 0, startRpc: 0, commitRpc: 0,
    presenceRpc: 0, nonAuthRequests: 0};
  let roomSeq = 0;
  let matchSeq = 0;
  let joinSeq = 0;
  const nextRoomId = () => `11111111-1111-4111-8111-${String(++roomSeq).padStart(12, '0')}`;
  const nextMatchId = () => `22222222-2222-4222-8222-${String(++matchSeq).padStart(12, '0')}`;

  const activeMembers = (roomId: string) =>
    members.filter((m) => m.room_id === roomId && m.left_at === null);
  const inActiveRoom = (userId: string) => members.some((m) =>
    m.user_id === userId && m.left_at === null &&
    ['waiting', 'playing'].includes(rooms.find((r) => r.id === m.room_id)?.status ?? ''));
  const rpcError = (code: string) => json({code: 'P0001', message: code}, 400);

  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    const rawHeaders = (options as {headers?: unknown} | undefined)?.headers;
    const auth = rawHeaders instanceof Headers
      ? rawHeaders.get('authorization') ?? ''
      : (rawHeaders as Record<string, string> | undefined)?.['authorization'] ?? '';
    if (path.endsWith('/auth/v1/user')) {
      const token = auth.replace(/^Bearer\s+/i, '');
      const id = TOKENS[token];
      return id ? json({id}) : json({message: 'invalid'}, 401);
    }
    counters.nonAuthRequests++;
    const bodyText = typeof options?.body === 'string' ? options.body : '';
    const payload = bodyText ? JSON.parse(bodyText) : null;
    const eq = (key: string) => (q.get(key) ?? '').replace(/^eq\./, '');

    if (path.endsWith('/rest/v1/rpc/create_private_room') && method === 'POST') {
      counters.createRpc++;
      if (!PROFILES.some((p) => p.user_id === payload.p_user)) return rpcError('PROFILE_NOT_FOUND');
      if (inActiveRoom(payload.p_user)) return rpcError('ALREADY_IN_ROOM');
      const id = nextRoomId();
      rooms.push({id, code: payload.p_code, host_id: payload.p_user,
        player_count: payload.p_count, mode: payload.p_mode, status: 'waiting', version: 0});
      members.push({room_id: id, user_id: payload.p_user, color: 'red',
        join_order: ++joinSeq, connected: true, disconnected_at: null, mic_on: false, left_at: null,
        is_ready: false});
      return json(id);
    }
    if (path.endsWith('/rest/v1/rpc/join_private_room') && method === 'POST') {
      counters.joinRpc++;
      // Mirrors join_private_room check order exactly (202611210002 +
      // 202611290002 suspension backstop; no sanctions are seeded, so
      // the sanction check never fires here).
      if (!PROFILES.some((p) => p.user_id === payload.p_user)) return rpcError('PROFILE_NOT_FOUND');
      const target = rooms.find((r) => r.code === payload.p_code);
      if (!target || ['finished', 'closed'].includes(target.status)) return rpcError('ROOM_UNAVAILABLE');
      const existing = members.find((m) =>
        m.room_id === target.id && m.user_id === payload.p_user && m.left_at === null);
      if (existing) {
        if (existing.disconnected_at !== null &&
            Date.parse(existing.disconnected_at) <= Date.now() - 90_000) {
          return rpcError('RECONNECT_EXPIRED');
        }
        return json(target.id); // reconnect: never add a duplicate seat
      }
      if (target.status !== 'waiting') return rpcError('MATCH_ALREADY_STARTED');
      if (inActiveRoom(payload.p_user)) return rpcError('ALREADY_IN_ROOM');
      if (activeMembers(target.id).length >= target.player_count) return rpcError('ROOM_FULL');
      const palette = target.player_count === 2 ? ['red', 'yellow']
        : target.player_count === 3 ? ['red', 'green', 'yellow'] : COLORS;
      const assigned = palette.find((c) =>
        !activeMembers(target.id).some((m) => m.color === c))!;
      members.push({room_id: target.id, user_id: payload.p_user, color: assigned,
        join_order: ++joinSeq, connected: true, disconnected_at: null, mic_on: false, left_at: null,
        is_ready: false});
      target.version += 1;
      return json(target.id);
    }
    if (path.endsWith('/rest/v1/rpc/set_room_ready') && method === 'POST') {
      // Mirrors set_room_ready (202611290003): waiting room, version
      // check, member check, then flag + room version bump.
      const target = rooms.find((r) => r.id === payload.p_room);
      if (!target || target.status === 'closed') return rpcError('ROOM_UNAVAILABLE');
      if (target.status !== 'waiting') return rpcError('MATCH_ALREADY_STARTED');
      if (target.version !== payload.p_expected) return rpcError('STALE_ROOM');
      const member = activeMembers(target.id).find((m) => m.user_id === payload.p_user);
      if (!member) return rpcError('NOT_A_MEMBER');
      member.is_ready = payload.p_ready;
      target.version += 1;
      return json(target.version);
    }
    if (path.endsWith('/rest/v1/rpc/start_private_match') && method === 'POST') {
      counters.startRpc++;
      const target = rooms.find((r) => r.id === payload.p_room);
      if (!target) return rpcError('ROOM_UNAVAILABLE');
      if (target.status === 'playing') {
        return json(matches.find((m) => m.room_id === target.id)?.id ?? null);
      }
      if (target.status !== 'waiting' || target.version !== payload.p_expected) {
        return rpcError('STALE_ROOM');
      }
      if (!activeMembers(target.id).some((m) => m.user_id === payload.p_user)) {
        return rpcError('NOT_A_MEMBER');
      }
      if (activeMembers(target.id).length !== target.player_count) return rpcError('ROOM_NOT_FULL');
      if (activeMembers(target.id).some((m) => !m.is_ready)) return rpcError('NOT_READY');
      const id = nextMatchId();
      matches.push({id, room_id: target.id, state: copy(payload.p_state), version: 0,
        action_deadline: new Date(Date.now() + 30000).toISOString()});
      target.status = 'playing';
      target.version += 1;
      return json(id);
    }
    if (path.endsWith('/rest/v1/rpc/commit_match_action') && method === 'POST') {
      counters.commitRpc++;
      const game = matches.find((m) => m.id === payload.p_match);
      if (!game) return rpcError('MATCH_NOT_FOUND');
      const previous = actions.find((a) =>
        a.match_id === game.id && a.action_id === payload.p_action);
      if (previous) {
        if (previous.user_id !== payload.p_user || previous.request_hash !== payload.p_hash) {
          return rpcError('ACTION_ID_REUSED');
        }
        return json(copy(previous.state));
      }
      if (game.version !== payload.p_expected) return rpcError('STALE_VERSION');
      actions.push({match_id: game.id, action_id: payload.p_action, user_id: payload.p_user,
        request_hash: payload.p_hash, state: copy(payload.p_state)});
      game.state = copy(payload.p_state);
      game.version = payload.p_expected + 1;
      return json(copy(payload.p_state));
    }
    if (path.endsWith('/rest/v1/rpc/room_presence') && method === 'POST') {
      counters.presenceRpc++;
      return json({});
    }
    if (path.endsWith('/rest/v1/rooms') && method === 'GET') {
      return json(copy(rooms.filter((r) => r.id === eq('id'))));
    }
    if (path.endsWith('/rest/v1/room_members') && method === 'GET') {
      return json(copy(members.filter((m) =>
        m.room_id === eq('room_id') && m.left_at === null)
        .sort((x, y) => x.join_order - y.join_order)
        .map((m) => ({user_id: m.user_id, color: m.color, join_order: m.join_order,
          connected: m.connected, disconnected_at: m.disconnected_at, mic_on: m.mic_on,
          is_ready: m.is_ready}))));
    }
    if (path.endsWith('/rest/v1/matches') && method === 'GET') {
      return json(copy(matches.filter((m) => m.room_id === eq('room_id'))
        .map((m) => ({id: m.id, state: m.state, version: m.version,
          action_deadline: m.action_deadline}))));
    }
    if (path.endsWith('/rest/v1/match_actions') && method === 'GET') {
      return json(copy(actions.filter((a) =>
        a.match_id === eq('match_id') && a.action_id === eq('action_id'))
        .map((a) => ({user_id: a.user_id, request_hash: a.request_hash, state: a.state}))));
    }
    if (path.endsWith('/rest/v1/profiles') && method === 'GET') {
      const filter = q.get('user_id') ?? '';
      const ids = filter.startsWith('in.(') ? filter.slice(4, -1).split(',') : [];
      return json(copy(PROFILES.filter((p) => ids.length === 0 || ids.includes(p.user_id))));
    }
    if (path.endsWith('/rest/v1/profile_photos') && method === 'GET') return json([]);
    if (path.endsWith('/rest/v1/player_sanctions') && method === 'GET') return json([]);
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };

  const seedRoom = (row: Partial<RoomRow> & {code: string}): RoomRow => {
    const full: RoomRow = {id: nextRoomId(), host_id: A, player_count: 2,
      mode: 'individual', status: 'waiting', version: 0, ...row};
    rooms.push(full);
    return full;
  };
  const seedMember = (roomId: string, userId: string, color: string,
    extra: Partial<MemberRow> = {}): MemberRow => {
    const row: MemberRow = {room_id: roomId, user_id: userId, color,
      join_order: ++joinSeq, connected: true, disconnected_at: null,
      mic_on: false, left_at: null, is_ready: false, ...extra};
    members.push(row);
    return row;
  };
  const seedMatch = (roomId: string, state: GameState): MatchRow => {
    const row: MatchRow = {id: nextMatchId(), room_id: roomId, state: copy(state),
      version: 0, action_deadline: new Date(Date.now() + 30000).toISOString()};
    matches.push(row);
    return row;
  };
  const storeSnapshot = () => JSON.stringify({rooms, members, matches, actions});

  return {rooms, members, matches, actions, counters, fetch,
    seedRoom, seedMember, seedMatch, storeSnapshot};
}

type Fake = ReturnType<typeof makeFake>;

async function withFake<T>(fn: (fake: Fake) => Promise<T>): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeFake();
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

const req = (token: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${token}`}, body: JSON.stringify(data),
});

function startState(players: Array<{color: string; name: string}>, starter = 0): GameState {
  const result = JSON.parse(globalThis.ludoCommand(JSON.stringify(
    {action: 'start', mode: 'individual', starter, players})));
  assert(result.ok, 'engine start succeeds');
  return result.state as GameState;
}

function assertNoWrites(fake: Fake, before: string, label: string) {
  assert(fake.storeSnapshot() === before, `${label}: store changed on a rejected join`);
  assert(fake.counters.startRpc === 0, `${label}: start_private_match called`);
  assert(fake.counters.commitRpc === 0, `${label}: commit_match_action called`);
  assert(fake.counters.presenceRpc === 0, `${label}: room_presence called`);
}

// --- AT-06: invalid / expired / full / in-progress room errors ---

Deno.test('AT-06 malformed room codes are rejected at the edge with zero database access', async () => {
  await withFake(async (fake) => {
    fake.seedRoom({code: 'ABC123'});
    const before = fake.storeSnapshot();
    for (const code of ['abc123', 'ABC12', 'ABC1234', 'AB-123', 'ABC 23', '', 123456]) {
      const result = await room(req('token-b', {operation: 'join', code}));
      assert(result.status === 400, `code ${JSON.stringify(code)}: expected 400, got ${result.status}`);
      assert((await result.json()).code === 'INVALID_CODE',
        `code ${JSON.stringify(code)}: expected INVALID_CODE`);
    }
    // Format validation runs before sanctions/RPC: only Auth was called.
    assert(fake.counters.joinRpc === 0, 'join RPC must not be called for malformed codes');
    assert(fake.counters.nonAuthRequests === 0,
      `expected no database access, got ${fake.counters.nonAuthRequests} requests`);
    assertNoWrites(fake, before, 'malformed codes');
  });
});

Deno.test('AT-06 unknown well-formed code returns ROOM_UNAVAILABLE and writes nothing', async () => {
  await withFake(async (fake) => {
    const seeded = fake.seedRoom({code: 'ABC123'});
    fake.seedMember(seeded.id, A, 'red');
    const before = fake.storeSnapshot();
    const result = await room(req('token-b', {operation: 'join', code: 'ZZZ999'}));
    assert(result.status === 409, `expected 409, got ${result.status}`);
    assert((await result.json()).code === 'ROOM_UNAVAILABLE');
    assert(fake.counters.joinRpc === 1, 'well-formed code reaches the join RPC once');
    assertNoWrites(fake, before, 'unknown code');
    assert(!fake.members.some((m) => m.user_id === B), 'joiner must not become a member');
  });
});

Deno.test('AT-06 expired rooms (closed/finished) return ROOM_UNAVAILABLE and write nothing', async () => {
  await withFake(async (fake) => {
    const closed = fake.seedRoom({code: 'OLD123', status: 'closed', version: 4});
    fake.seedMember(closed.id, A, 'red');
    const finished = fake.seedRoom({code: 'END123', status: 'finished', version: 9});
    fake.seedMember(finished.id, A, 'red');
    fake.seedMember(finished.id, B, 'yellow');
    const before = fake.storeSnapshot();
    for (const code of ['OLD123', 'END123']) {
      const result = await room(req('token-e', {operation: 'join', code}));
      assert(result.status === 409, `${code}: expected 409, got ${result.status}`);
      assert((await result.json()).code === 'ROOM_UNAVAILABLE', `${code}: expected ROOM_UNAVAILABLE`);
    }
    assert(fake.counters.joinRpc === 2, 'both expired joins reach the RPC and are refused there');
    assertNoWrites(fake, before, 'expired rooms');
    assert(!fake.members.some((m) => m.user_id === E), 'joiner must not become a member');
  });
});

Deno.test('AT-06 lapsed reconnect window returns RECONNECT_EXPIRED; live window reconnects once', async () => {
  await withFake(async (fake) => {
    const seeded = fake.seedRoom({code: 'REC123', player_count: 4});
    fake.seedMember(seeded.id, A, 'red');
    // B disconnected 120s ago: beyond the 90s reconnect window.
    fake.seedMember(seeded.id, B, 'green', {
      connected: false, disconnected_at: new Date(Date.now() - 120_000).toISOString()});
    const before = fake.storeSnapshot();
    const expired = await room(req('token-b', {operation: 'join', code: 'REC123'}));
    assert(expired.status === 409, `expected 409, got ${expired.status}`);
    assert((await expired.json()).code === 'RECONNECT_EXPIRED');
    assertNoWrites(fake, before, 'reconnect expired');

    // Same seat inside the window (10s ago) reconnects: 200, still one
    // member row, no version bump (SQL returns the existing seat).
    fake.members.find((m) => m.user_id === B)!.disconnected_at =
      new Date(Date.now() - 10_000).toISOString();
    const versionBefore = fake.rooms[0].version;
    const rejoined = await room(req('token-b', {operation: 'join', code: 'REC123'}));
    assert(rejoined.status === 200, `expected 200, got ${rejoined.status}`);
    const body = await rejoined.json() as {members: unknown[]};
    assert(body.members.length === 2, 'reconnect must not duplicate the seat');
    assert(fake.members.filter((m) => m.user_id === B).length === 1);
    assert(fake.rooms[0].version === versionBefore, 'reconnect must not bump the room version');
    assert(fake.counters.startRpc === 0 && fake.counters.commitRpc === 0);
  });
});

Deno.test('AT-06 full room returns ROOM_FULL and writes nothing', async () => {
  await withFake(async (fake) => {
    // Waiting room already at capacity (e.g. Sathi awaiting team
    // confirmation, or a start that has not landed yet).
    const seeded = fake.seedRoom({code: 'FUL123', player_count: 2, version: 1});
    fake.seedMember(seeded.id, A, 'red');
    fake.seedMember(seeded.id, B, 'yellow');
    const before = fake.storeSnapshot();
    const result = await room(req('token-e', {operation: 'join', code: 'FUL123'}));
    assert(result.status === 409, `expected 409, got ${result.status}`);
    assert((await result.json()).code === 'ROOM_FULL');
    assertNoWrites(fake, before, 'full room');
    assert(!fake.members.some((m) => m.user_id === E), 'joiner must not become a member');
    assert(fake.members.length === 2, 'member count unchanged');
  });
});

Deno.test('AT-06 in-progress room returns MATCH_ALREADY_STARTED for newcomers, writes nothing', async () => {
  await withFake(async (fake) => {
    const state = startState([{color: 'red', name: 'Ayesha'}, {color: 'yellow', name: 'Bilal'}]);
    const seeded = fake.seedRoom({code: 'RUN123', status: 'playing', version: 3});
    fake.seedMember(seeded.id, A, 'red');
    fake.seedMember(seeded.id, B, 'yellow');
    fake.seedMatch(seeded.id, state);
    const before = fake.storeSnapshot();
    const result = await room(req('token-e', {operation: 'join', code: 'RUN123'}));
    assert(result.status === 409, `expected 409, got ${result.status}`);
    assert((await result.json()).code === 'MATCH_ALREADY_STARTED');
    assertNoWrites(fake, before, 'in-progress room');
    assert(!fake.members.some((m) => m.user_id === E), 'joiner must not become a member');

    // An existing member reconnecting to the same in-progress room is
    // not a new join: SQL returns the existing seat (200 snapshot).
    const reconnect = await room(req('token-b', {operation: 'join', code: 'RUN123'}));
    assert(reconnect.status === 200, `member reconnect: expected 200, got ${reconnect.status}`);
    const body = await reconnect.json() as {members: unknown[]; match: unknown};
    assert(body.members.length === 2, 'reconnect must not duplicate the seat');
    assert(body.match !== null, 'reconnect snapshot carries the live match');
    assert(fake.members.length === 2, 'member count unchanged after reconnect');
    assert(fake.counters.startRpc === 0 && fake.counters.commitRpc === 0);
  });
});

// --- AT-52: four human friends share a code ---

Deno.test('AT-52 four friends join by code, match starts with exact human seats, first moves commit', async () => {
  const originalRandom = crypto.getRandomValues;
  // Deterministic server randomness: 6 draws mint code AAAAAA, 1 draw
  // picks starter seat 0 (Red), then rolls draw 5 (die 6) and 0 (die 1).
  const randomQueue = [0, 0, 0, 0, 0, 0, 0, 5, 0];
  try {
    Object.defineProperty(crypto, 'getRandomValues', {value: (array: ArrayBufferView) => {
      (array as Uint32Array)[0] = randomQueue.shift() ?? 0;
      return array;
    }, configurable: true});
    await withFake(async (fake) => {
      const actionId = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

      // Host creates a 4-player Individual room.
      const created = await room(req('token-a',
        {operation: 'create', playerCount: 4, mode: 'individual'}));
      assert(created.status === 200, `create: expected 200, got ${created.status}`);
      const createdBody = await created.json() as {
        room: {id: string; code: string; status: string}; members: unknown[]; match: unknown};
      assert(createdBody.room.code === 'AAAAAA', `code ${createdBody.room.code}`);
      assert(createdBody.members.length === 1, 'host seated first');
      assert(createdBody.match === null, 'no match before the room fills');
      const roomId = createdBody.room.id;

      // Friends 2 and 3 join by code; room still pending, no bot fill.
      for (const [token, count] of [['token-b', 2], ['token-c', 3]] as const) {
        const joined = await room(req(token, {operation: 'join', code: 'AAAAAA'}));
        assert(joined.status === 200, `join ${token}: expected 200, got ${joined.status}`);
        const body = await joined.json() as {members: unknown[]; match: unknown};
        assert(body.members.length === count, `members ${body.members.length} != ${count}`);
        assert(body.match === null, 'match must not start before all four humans join');
      }
      assert(fake.counters.startRpc === 0, 'no start before the fourth join');
      assert(fake.matches.length === 0);

      // Fourth friend joins: room fills but must NOT auto-start
      // (FR-016). The host start is rejected until everyone is Ready.
      const fourth = await room(req('token-d', {operation: 'join', code: 'AAAAAA'}));
      assert(fourth.status === 200, `fourth join: expected 200, got ${fourth.status}`);
      const fourthBody = await fourth.json() as {
        room: {status: string; version: number};
        members: Array<{user_id: string; color: string; username: string; is_ready: boolean}>;
        match: {state: GameState} | null};
      assert(fourthBody.members.length === 4, 'exactly four human seats');
      assert(fourthBody.room.status === 'waiting', 'room still waiting after the fourth join');
      assert(fourthBody.match === null, 'no auto-start on the fourth join');
      assert(fourthBody.members.every((m) => m.is_ready === false), 'nobody is Ready yet');
      const early = await room(req('token-a', {operation: 'start', roomId}));
      assert(early.status === 409, `early start: expected 409, got ${early.status}`);
      assert((await early.json()).code === 'NOT_READY', 'early start is NOT_READY');
      assert(fake.counters.startRpc === 0, 'no start committed before Ready');
      // Every human marks Ready (version-checked), then the host starts.
      let version = fourthBody.room.version;
      for (const token of ['token-a', 'token-b', 'token-c', 'token-d']) {
        const ready = await room(req(token,
          {operation: 'setReady', roomId, ready: true, expectedVersion: version}));
        assert(ready.status === 200, `setReady ${token}: expected 200, got ${ready.status}`);
        version = (await ready.json() as {room: {version: number}}).room.version;
      }
      const started = await room(req('token-a', {operation: 'start', roomId}));
      assert(started.status === 200, `start: expected 200, got ${started.status}`);
      const startedBody = await started.json() as {
        room: {status: string};
        members: Array<{user_id: string; color: string; username: string; is_ready: boolean}>;
        match: {state: GameState} | null};
      assert(startedBody.room.status === 'playing', 'room is playing after host start');
      assert(startedBody.match !== null, 'match started by the host');
      // From here the original fourth-join assertions apply to the
      // started snapshot (same seats, usernames and start state).
      fourthBody.members = startedBody.members;
      fourthBody.match = startedBody.match;
      // Exact invited seats in join order, SQL colour palette, no bot.
      const seats = fourthBody.members.map((m) => `${m.user_id}:${m.color}`).join(',');
      assert(seats === `${A}:red,${B}:green,${C}:yellow,${D}:blue`, `seats ${seats}`);
      assert(fourthBody.members.map((m) => m.username).join(',') ===
        'Ayesha,Bilal,Chen,Dana', 'usernames beside seats');
      const state0 = fourthBody.match!.state;
      assert(state0.version === 0, `start version ${state0.version}`);
      assert(state0.mode === 'individual');
      assert(state0.players.length === 4, 'four players in the match state');
      assert(state0.players.map((p) => p.color).join(',') === 'red,green,yellow,blue',
        'player colours in canonical order');
      assert(fake.matches.length === 1, 'exactly one match row');
      assert(fake.counters.startRpc === 1, 'start committed exactly once');
      assert(!fake.members.some((m) => m.user_id === E), 'no unrequested seat filled');

      // Starter is Red (host). First roll 6, second roll 1, then the
      // 6 moves token 0 out of the yard: three commits, versions 1..3.
      assert(state0.players[state0.activeSeat].color === 'red', 'Red starts');
      const roll1 = await room(req('token-a',
        {operation: 'roll', roomId, actionId: actionId(1), expectedVersion: 0}));
      assert(roll1.status === 200, `roll1: expected 200, got ${roll1.status}`);
      const state1 = (await roll1.json() as {state: GameState}).state;
      assert(state1.version === 1 && state1.pending[0].value === 6,
        `roll1 pending ${JSON.stringify(state1.pending)}`);

      const roll2 = await room(req('token-a',
        {operation: 'roll', roomId, actionId: actionId(2), expectedVersion: 1}));
      assert(roll2.status === 200, `roll2: expected 200, got ${roll2.status}`);
      const state2 = (await roll2.json() as {state: GameState}).state;
      assert(state2.version === 2, `roll2 version ${state2.version}`);
      assert(state2.pending.map((p) => p.value).join(',') === '6,1');
      assert(state2.phase === 'movement', `phase ${state2.phase}`);

      const move = await room(req('token-a',
        {operation: 'move', roomId, actionId: actionId(3), expectedVersion: 2,
          rollId: state2.pending[0].id, token: 0}));
      assert(move.status === 200, `move: expected 200, got ${move.status}`);
      const state3 = (await move.json() as {state: GameState}).state;
      assert(state3.version === 3, `move version ${state3.version}`);
      const red = state3.players.find((p) => p.color === 'red')!;
      assert(red.progress[0] === 0, `red token 0 progress ${red.progress[0]}`);
      assert(state3.pending.length === 1, 'the 1 remains pending after spending the 6');
      assert(fake.counters.commitRpc === 3, `commits ${fake.counters.commitRpc}`);
      assert(fake.actions.length === 3, 'three committed actions recorded');

      // Turn authority: Green cannot roll on Red's turn, nothing commits.
      const forbidden = await room(req('token-b',
        {operation: 'roll', roomId, actionId: actionId(4), expectedVersion: 3}));
      assert(forbidden.status === 403, `expected 403, got ${forbidden.status}`);
      assert((await forbidden.json()).code === 'NOT_YOUR_TURN');
      assert(fake.counters.commitRpc === 3, 'no commit for the out-of-turn roll');
      assert(fake.actions.length === 3);
    });
  } finally {
    Object.defineProperty(crypto, 'getRandomValues',
      {value: originalRandom, configurable: true});
  }
});
