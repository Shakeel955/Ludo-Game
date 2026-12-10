// Matchmaking bridge + AI driver tests (FR-010/017/018) with in-memory
// PostgREST/RPC fakes, following the security_test.ts pattern: stubbed
// globalThis.fetch, no live database, no real keys. Match states come
// from the real compiled rules engine (globalThis.ludoCommand).
// Run: deno test --allow-env supabase/functions/test/
import {handle as matchmaking} from '../matchmaking/index.ts';
import {handle as timers} from '../timers/index.ts';

declare global { var ludoCommand: (json: string) => string; }

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const KNOWN = new Set([A, B]);
const ROOM = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const PLAY = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const TOKEN = 'fixture-scheduler-token-minimum-thirty-two-characters';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const req = (user: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${user}`}, body: JSON.stringify(data),
});

type TicketRow = {
  id: string; user_id: string; mode: string; seat_count: number;
  human_seats: number; ai_seats: number; friend_id: string | null;
  friend_name: string | null; status: string; match_id: string | null;
  timeout_seconds: number; created_at: string; expires_at: string;
};
type SeatRow = {user_id: string; color: string; team: number | null;
  is_ai: boolean; is_friend: boolean; display_name?: string};
type MatchRow = {id: string; mode: string; seat_count: number; seats: SeatRow[];
  room_id: string | null; play_match_id: string | null};
type StartState = {version: number; mode: string;
  players: Array<{color: string; seatType: string}>};

function makeMatchmakingFake() {
  const tickets: TicketRow[] = [];
  const matches: MatchRow[] = [];
  const bridgeCalls: Array<Record<string, unknown>> = [];
  let seq = 0;
  const base = Date.now();
  const stamp = () => new Date(base + (++seq) * 1000).toISOString();
  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    // Enqueue's one-active-room guard: nobody here is seated elsewhere.
    if (path.endsWith('/rest/v1/room_members') && method === 'GET') return json([]);
    const rawHeaders = (options as {headers?: unknown} | undefined)?.headers;
    const auth = rawHeaders instanceof Headers
      ? rawHeaders.get('authorization') ?? ''
      : (rawHeaders as Record<string, string> | undefined)?.['authorization'] ?? '';
    if (path.endsWith('/auth/v1/user')) {
      const token = auth.replace(/^Bearer\s+/i, '');
      return KNOWN.has(token) ? json({id: token}) : json({message: 'invalid'}, 401);
    }
    const bodyText = typeof options?.body === 'string' ? options.body : '';
    const payload = bodyText ? JSON.parse(bodyText) : null;
    if (path.endsWith('/rest/v1/player_sanctions') && method === 'GET') {
      return json([]);
    }
    if (path.endsWith('/rest/v1/matchmaking_tickets') && method === 'PATCH' && q.has('expires_at')) {
      const cutoff = Date.parse((q.get('expires_at') ?? '').replace(/^lt\./, ''));
      for (const t of tickets) {
        if (t.status === 'searching' && Date.parse(t.expires_at) < cutoff) t.status = 'timedOut';
      }
      return json([]);
    }
    // Ticket updates honour the id (eq/in), status and match_id filters
    // and return the updated rows (Prefer: return=representation), so
    // the atomic claim in formMatch sees exactly the rows it claimed.
    if (path.endsWith('/rest/v1/matchmaking_tickets') && method === 'PATCH' && q.has('id')) {
      const idFilter = q.get('id') ?? '';
      const ids = idFilter.startsWith('in.(')
        ? idFilter.slice(4, -1).split(',').filter(Boolean)
        : [idFilter.replace(/^eq\./, '')];
      const statusFilter = (q.get('status') ?? '').replace(/^eq\./, '');
      const matchNullOnly = q.get('match_id') === 'is.null';
      const updated: TicketRow[] = [];
      for (const t of tickets) {
        if (!ids.includes(t.id)) continue;
        if (statusFilter && t.status !== statusFilter) continue;
        if (matchNullOnly && t.match_id !== null) continue;
        if (typeof payload?.status === 'string') t.status = payload.status;
        if ('match_id' in (payload ?? {})) t.match_id = payload.match_id;
        updated.push(t);
      }
      return json(copy(updated));
    }
    if (path.endsWith('/rest/v1/matchmaking_tickets') && method === 'POST') {
      const created = stamp();
      const row: TicketRow = {
        id: crypto.randomUUID(), user_id: payload.user_id, mode: payload.mode,
        seat_count: payload.seat_count, human_seats: payload.human_seats,
        ai_seats: payload.ai_seats, friend_id: payload.friend_id ?? null,
        friend_name: payload.friend_name ?? null, status: 'searching',
        match_id: null, timeout_seconds: 60, created_at: created,
        expires_at: new Date(Date.parse(created) + 60000).toISOString(),
      };
      tickets.push(row);
      return json([copy(row)], 201);
    }
    if (path.endsWith('/rest/v1/matchmaking_tickets') && method === 'GET') {
      if (q.has('id')) {
        const id = (q.get('id') ?? '').replace(/^eq\./, '');
        return json(copy(tickets.filter((t) => t.id === id)));
      }
      if (q.has('user_id')) {
        const user = (q.get('user_id') ?? '').replace(/^eq\./, '');
        return json(copy(tickets.filter((t) => t.user_id === user && t.status === 'searching')
          .map((t) => ({id: t.id}))));
      }
      return json(copy(tickets.filter((t) => t.status === 'searching')
        .sort((a, b) => a.created_at.localeCompare(b.created_at))));
    }
    if (path.endsWith('/rest/v1/matchmaking_matches') && method === 'POST') {
      const row: MatchRow = {
        id: crypto.randomUUID(), mode: payload.mode,
        seat_count: payload.seat_count, seats: payload.seats,
        room_id: null, play_match_id: null,
      };
      matches.push(row);
      return json([copy(row)], 201);
    }
    if (path.endsWith('/rest/v1/matchmaking_matches') && method === 'GET') {
      const id = (q.get('id') ?? '').replace(/^eq\./, '');
      return json(copy(matches.filter((m) => m.id === id)));
    }
    if (path.endsWith('/rest/v1/profiles') && method === 'GET') {
      return json([{user_id: A, display_name: 'Ayesha'}, {user_id: B, display_name: 'Bilal'}]);
    }
    if (path.endsWith('/rest/v1/rpc/start_matchmaking_match') && method === 'POST') {
      bridgeCalls.push(copy(payload) as Record<string, unknown>);
      const match = matches.find((m) => m.id === payload.p_matchmaking_match);
      if (!match) return json({message: 'ROOM_UNAVAILABLE'}, 400);
      // Idempotent, mirroring the SQL: an already-bridged match returns
      // the same room instead of creating a second one.
      if (match.room_id === null) {
        match.room_id = ROOM;
        match.play_match_id = PLAY;
      }
      return json({room_id: match.room_id, match_id: match.play_match_id});
    }
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };
  return {tickets, matches, bridgeCalls, fetch};
}

async function withMatchmakingFake<T>(
  fn: (fake: ReturnType<typeof makeMatchmakingFake>) => Promise<T>,
): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeMatchmakingFake();
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

type StatusBody = {ticket: {id: string; status: string};
  match?: {id: string; seats: SeatRow[]; room_id?: string; play_match_id?: string}};

Deno.test('Bridge: formed match creates the playable room once; status returns roomId', async () => {
  await withMatchmakingFake(async (fake) => {
    const first = await matchmaking(req(A, {operation: 'enqueue', mode: 'individual',
      seatCount: 2, humanSeats: 2, aiSeats: 0}));
    assert(first.status === 200);
    const firstBody = await first.json() as StatusBody;
    assert(firstBody.ticket.status === 'searching');
    assert(fake.bridgeCalls.length === 0, 'no bridge before a match forms');

    const second = await matchmaking(req(B, {operation: 'enqueue', mode: 'individual',
      seatCount: 2, humanSeats: 2, aiSeats: 0}));
    assert(second.status === 200);
    assert(fake.bridgeCalls.length === 1, `bridge called once, got ${fake.bridgeCalls.length}`);
    const call = fake.bridgeCalls[0];
    assert(call.p_matchmaking_match === fake.matches[0].id);
    assert(/^[A-Z0-9]{6}$/.test(String(call.p_code)), 'room code shape');
    const state = call.p_state as StartState;
    assert(state.version === 0 && state.mode === 'individual');
    assert(state.players.length === 2 && state.players.every((p) => p.seatType === 'human'));

    const status = await matchmaking(req(A, {operation: 'status', ticketId: firstBody.ticket.id}));
    assert(status.status === 200);
    const statusBody = await status.json() as StatusBody;
    assert(statusBody.ticket.status === 'matched');
    assert(statusBody.match?.room_id === ROOM, `room_id ${statusBody.match?.room_id}`);
    assert(statusBody.match?.play_match_id === PLAY);
    assert(statusBody.match?.seats[0].display_name === 'Ayesha');

    // Second status: same room, bridge not called again (idempotent).
    const again = await matchmaking(req(B, {operation: 'status',
      ticketId: fake.tickets.find((t) => t.user_id === B)!.id}));
    assert(again.status === 200);
    const againBody = await again.json() as StatusBody;
    assert(againBody.match?.room_id === ROOM);
    assert(fake.bridgeCalls.length === 1, 'bridge stays at one call');
    assert(fake.matches.length === 1, 'exactly one matchmaking match');
  });
});

Deno.test('Bridge: 2H+1AI start state marks the bot seat as AI', async () => {
  await withMatchmakingFake(async (fake) => {
    await matchmaking(req(A, {operation: 'enqueue', mode: 'individual',
      seatCount: 3, humanSeats: 2, aiSeats: 1}));
    const second = await matchmaking(req(B, {operation: 'enqueue', mode: 'individual',
      seatCount: 3, humanSeats: 2, aiSeats: 1}));
    assert(second.status === 200);
    assert(fake.bridgeCalls.length === 1);
    const state = fake.bridgeCalls[0].p_state as StartState;
    assert(state.players.length === 3);
    const bots = state.players.filter((p) => p.seatType === 'ai');
    assert(bots.length === 1 && bots[0].color === 'yellow', `bot seat ${JSON.stringify(bots)}`);
    assert(fake.matches[0].seats.find((s) => s.is_ai)?.display_name === 'AI');
  });
});

// --- AI driver (timers) ---

type GameState = {version: number; phase: string; activeSeat: number; mode: string;
  players: Array<{color: string; seatType: string; progress: number[]}>;
  pending: Array<{id: number; value: number}>; [key: string]: unknown};

function engine(input: Record<string, unknown>): {ok: boolean; state?: GameState} {
  return JSON.parse(globalThis.ludoCommand(JSON.stringify(input)));
}

function aiMovementState(): GameState {
  // Red human, Yellow AI; Yellow starts, rolls 6 then 2 → movement with
  // pending [6, 2], all Yellow tokens still in the yard.
  const started = engine({action: 'start', mode: 'individual', starter: 1,
    players: [{color: 'red', name: 'Red', seatType: 'human'},
      {color: 'yellow', name: 'AI', seatType: 'ai'}]});
  assert(started.ok && started.state);
  const rolled6 = engine({action: 'roll', state: started.state, actor: 'yellow',
    expectedVersion: 0, value: 6});
  assert(rolled6.ok && rolled6.state);
  const rolled2 = engine({action: 'roll', state: rolled6.state, actor: 'yellow',
    expectedVersion: 1, value: 2});
  assert(rolled2.ok && rolled2.state);
  assert(rolled2.state!.phase === 'movement');
  return rolled2.state!;
}

function humanState(): GameState {
  const started = engine({action: 'start', mode: 'individual', starter: 0,
    players: [{color: 'red', name: 'Red', seatType: 'human'},
      {color: 'yellow', name: 'AI', seatType: 'ai'}]});
  assert(started.ok && started.state);
  return started.state!;
}

type TimersMatch = {id: string; state: GameState; version: number; action_deadline: string | null};

function makeTimersFake(seed: TimersMatch[]) {
  const matches = seed;
  const commits: Array<Record<string, unknown>> = [];
  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    const bodyText = typeof options?.body === 'string' ? options.body : '';
    const payload = bodyText ? JSON.parse(bodyText) : null;
    if (path.endsWith('/rest/v1/matches') && method === 'GET') {
      const filter = q.get('action_deadline') ?? '';
      const rows = filter.startsWith('lte.')
        ? matches.filter((m) => m.action_deadline !== null &&
            Date.parse(m.action_deadline) <= Date.parse(filter.slice(4)))
        : matches.filter((m) => m.action_deadline !== null);
      return json(copy(rows.map((m) => ({id: m.id, state: m.state, version: m.version}))));
    }
    if (path.endsWith('/rest/v1/rpc/commit_match_action') && method === 'POST') {
      commits.push(copy(payload) as Record<string, unknown>);
      const game = matches.find((m) => m.id === payload.p_match);
      if (!game) return json({message: 'MATCH_NOT_FOUND'}, 400);
      if (game.version !== payload.p_expected) return json({message: 'STALE_VERSION'}, 400);
      game.state = copy(payload.p_state) as GameState;
      game.version = payload.p_expected + 1;
      game.action_deadline = game.state.phase === 'finished'
        ? null : new Date(Date.now() + 30000).toISOString();
      return json(copy(payload.p_state));
    }
    if (path.endsWith('/rest/v1/rooms') && method === 'GET') return json([]);
    if (path.endsWith('/rest/v1/rpc/room_presence') && method === 'POST') return json(null);
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };
  return {matches, commits, fetch};
}

async function withTimersFake<T>(
  seed: TimersMatch[],
  fn: (fake: ReturnType<typeof makeTimersFake>) => Promise<T>,
): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeTimersFake(seed);
  globalThis.fetch = fake.fetch as typeof fetch;
  Deno.env.set('INTERNAL_JOB_TOKEN', TOKEN);
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
    Deno.env.delete('INTERNAL_JOB_TOKEN');
  }
}

const timersReq = () => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${TOKEN}`}, body: '{}',
});
const future = () => new Date(Date.now() + 30000).toISOString();
const past = () => new Date(Date.now() - 1000).toISOString();

Deno.test('AI driver: AI seat in movement commits bot moves, turn passes to human', async () => {
  const state = aiMovementState();
  await withTimersFake([{id: PLAY, state, version: 2, action_deadline: future()}], async (fake) => {
    const res = await timers(timersReq());
    assert(res.status === 200);
    const body = await res.json() as {expiredActions: number; aiActions: number};
    assert(body.aiActions === 2, `aiActions ${body.aiActions}`);
    assert(body.expiredActions === 0);
    assert(fake.commits.length === 2);
    for (const commit of fake.commits) {
      assert(commit.p_bot === true, 'bot commit flag');
      assert(commit.p_user === null, 'bot commits carry no user');
      assert(String(commit.p_hash).startsWith('ai:'));
      assert(/^[0-9a-f-]{36}$/.test(String(commit.p_action)), 'deterministic uuid action id');
    }
    assert(fake.commits[0].p_expected === 2 && fake.commits[1].p_expected === 3);
    const final = fake.matches[0].state;
    const yellow = final.players.find((p) => p.color === 'yellow')!;
    // 6 brought a token out, 2 moved it: exactly one token at progress 2.
    assert(yellow.progress.filter((p) => p === 2).length === 1, `progress ${yellow.progress}`);
    assert(yellow.progress.filter((p) => p === -1).length === 3);
    assert(final.players[final.activeSeat].color === 'red', 'turn passed to the human');
  });
});

Deno.test('AI driver: human seat is never bot-driven; expired human still times out', async () => {
  await withTimersFake([{id: PLAY, state: humanState(), version: 0, action_deadline: future()}], async (fake) => {
    const res = await timers(timersReq());
    assert(res.status === 200);
    const body = await res.json() as {expiredActions: number; aiActions: number};
    assert(body.aiActions === 0 && body.expiredActions === 0);
    assert(fake.commits.length === 0, 'no commits while the human deadline is open');
  });
  await withTimersFake([{id: PLAY, state: humanState(), version: 0, action_deadline: past()}], async (fake) => {
    const res = await timers(timersReq());
    assert(res.status === 200);
    const body = await res.json() as {expiredActions: number; aiActions: number};
    assert(body.aiActions === 0 && body.expiredActions === 1);
    assert(fake.commits.length === 1);
    assert(fake.commits[0].p_timeout === true, 'human timeout behaviour unchanged');
    assert(fake.commits[0].p_bot !== true);
  });
});
