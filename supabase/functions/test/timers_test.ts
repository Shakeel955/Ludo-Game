// Timer worker tests (action-deadline timeouts + room heartbeats) with an
// in-memory PostgREST + RPC fake, following the security_test.ts pattern.
// The fake commit_match_action mirrors the SQL in
// supabase/migrations/202611210002_rooms.sql (version check, timeout
// deadline check, version+1 transition), and match states come from the
// real rules engine (globalThis.ludoCommand, loaded via timers/index.ts).
// Run: deno test --allow-env supabase/functions/test/
import {handle as timers} from '../timers/index.ts';

declare global { var ludoCommand: (json: string) => string; }

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const TOKEN = 'fixture-scheduler-token-minimum-thirty-two-characters';
const MATCH_EXPIRED = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const MATCH_FUTURE = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const MATCH_FINISHED = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const ROOM_1 = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const rpcError = (message: string) => new Response(JSON.stringify({message}), {status: 400});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const timersReq = (token?: string) => new Request('http://localhost/function', {
  method: 'POST',
  headers: token === undefined ? {} : {authorization: `Bearer ${token}`},
  body: '{}',
});

type GameState = {
  version: number; phase: string; activeSeat: number;
  players: Array<{color: string; [key: string]: unknown}>;
  [key: string]: unknown;
};
function freshState(): GameState {
  const out = JSON.parse(globalThis.ludoCommand(JSON.stringify({
    action: 'start', mode: 'individual', starter: 1,
    players: [{color: 'red', name: 'Red'}, {color: 'yellow', name: 'Yellow'}],
  }))) as {ok: boolean; state: GameState};
  assert(out.ok === true, 'engine start must succeed');
  return out.state;
}

type MatchRow = {id: string; state: GameState; version: number; action_deadline: string | null};
type ActionRow = {match_id: string; action_id: string; user_id: string | null; request_hash: string; state: GameState};

function makeFake(seed: {matches: MatchRow[]; rooms?: Array<{id: string; status: string}>}) {
  const matches = seed.matches;
  const rooms = seed.rooms ?? [{id: ROOM_1, status: 'playing'}];
  const actions: ActionRow[] = [];
  const presence: string[] = [];
  const commits: Array<Record<string, unknown>> = [];
  let fetchCalls = 0;
  let forceCommitError: string | null = null;
  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    fetchCalls++;
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    const bodyText = typeof options?.body === 'string' ? options.body : '';
    const payload = bodyText ? JSON.parse(bodyText) : null;
    if (path.endsWith('/rest/v1/matches') && method === 'GET') {
      // action_deadline=lte.<now>: only overdue matches are returned.
      const cutoff = Date.parse((q.get('action_deadline') ?? '').replace(/^lte\./, ''));
      return json(copy(matches
        .filter((m) => m.action_deadline !== null && Date.parse(m.action_deadline) <= cutoff)
        .map((m) => ({id: m.id, state: m.state, version: m.version}))));
    }
    if (path.endsWith('/rest/v1/rpc/commit_match_action') && method === 'POST') {
      commits.push(copy(payload) as Record<string, unknown>);
      if (forceCommitError !== null) return rpcError(forceCommitError);
      const game = matches.find((m) => m.id === payload.p_match);
      if (!game) return rpcError('MATCH_NOT_FOUND');
      const previous = actions.find((a) => a.match_id === game.id && a.action_id === payload.p_action);
      if (previous) {
        if (previous.user_id !== payload.p_user || previous.request_hash !== payload.p_hash) {
          return rpcError('ACTION_ID_REUSED');
        }
        return json(copy(previous.state));
      }
      if (game.version !== payload.p_expected) return rpcError('STALE_VERSION');
      if (payload.p_timeout) {
        if (game.action_deadline === null || Date.parse(game.action_deadline) > Date.now()) {
          return rpcError('NOT_EXPIRED');
        }
      }
      if ((payload.p_state as GameState).version !== payload.p_expected + 1) {
        return rpcError('INVALID_TRANSITION');
      }
      game.state = copy(payload.p_state) as GameState;
      game.version = payload.p_expected + 1;
      game.action_deadline = game.state.phase === 'finished'
        ? null : new Date(Date.now() + 30000).toISOString();
      actions.push({
        match_id: game.id, action_id: payload.p_action, user_id: payload.p_user,
        request_hash: payload.p_hash, state: copy(payload.p_state) as GameState,
      });
      return json(copy(payload.p_state));
    }
    if (path.endsWith('/rest/v1/rooms') && method === 'GET') {
      return json(copy(rooms.filter((r) => r.status === 'waiting' || r.status === 'playing')
        .map((r) => ({id: r.id}))));
    }
    if (path.endsWith('/rest/v1/rpc/room_presence') && method === 'POST') {
      presence.push(String(payload.p_room));
      return json(null);
    }
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };
  return {
    matches, actions, presence, commits, fetch,
    get fetchCalls() { return fetchCalls; },
    setForceCommitError(message: string | null) { forceCommitError = message; },
  };
}

async function withFake<T>(
  seed: {matches: MatchRow[]; rooms?: Array<{id: string; status: string}>},
  fn: (fake: ReturnType<typeof makeFake>) => Promise<T>,
): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeFake(seed);
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

async function withToken<T>(value: string | undefined, fn: () => Promise<T>): Promise<T> {
  const prior = Deno.env.get('INTERNAL_JOB_TOKEN');
  if (value === undefined) Deno.env.delete('INTERNAL_JOB_TOKEN');
  else Deno.env.set('INTERNAL_JOB_TOKEN', value);
  try {
    return await fn();
  } finally {
    if (prior === undefined) Deno.env.delete('INTERNAL_JOB_TOKEN');
    else Deno.env.set('INTERNAL_JOB_TOKEN', prior);
  }
}

const past = () => new Date(Date.now() - 60000).toISOString();
const future = () => new Date(Date.now() + 60000).toISOString();

Deno.test('Timer worker rejects wrong or absent tokens with zero database calls', async () => {
  await withToken(TOKEN, async () => {
    await withFake({matches: [{id: MATCH_EXPIRED, state: freshState(), version: 0, action_deadline: past()}]},
      async (fake) => {
        for (const token of [undefined, 'wrong-scheduler-token-value', 'fixture-user-token']) {
          const res = await timers(timersReq(token));
          assert(res.status === 401, `token ${String(token)}: ${res.status}`);
          assert((await res.json() as {code?: string}).code === 'NOT_AUTHORIZED');
        }
        assert(fake.fetchCalls === 0, 'unauthorized calls must not touch the database');
        assert(fake.commits.length === 0 && fake.actions.length === 0);
        // Non-POST is rejected before auth, also without database calls.
        const get = await timers(new Request('http://localhost/function', {method: 'GET'}));
        assert(get.status === 405);
        assert(fake.fetchCalls === 0);
      });
  });
  // Without a configured (or long-enough) secret the worker stays unavailable.
  for (const value of [undefined, 'too-short']) {
    await withToken(value, async () => {
      await withFake({matches: []}, async (fake) => {
        const res = await timers(timersReq(TOKEN));
        assert(res.status === 503, `secret ${String(value)}: ${res.status}`);
        assert((await res.json() as {code?: string}).code === 'SCHEDULER_UNCONFIGURED');
        assert(fake.fetchCalls === 0, 'unconfigured worker must not touch the database');
      });
    });
  }
});

Deno.test('Timer worker commits an expired match timeout exactly once', async () => {
  await withToken(TOKEN, async () => {
    const state = freshState();
    assert(state.version === 0 && state.phase === 'rolling');
    await withFake({matches: [{id: MATCH_EXPIRED, state, version: 0, action_deadline: past()}]},
      async (fake) => {
        const res = await timers(timersReq(TOKEN));
        assert(res.status === 200, `timers: ${res.status}`);
        const body = await res.json() as {expiredActions: number};
        assert(body.expiredActions === 1, `expiredActions ${body.expiredActions}`);
        assert(fake.commits.length === 1, 'exactly one commit attempt');
        assert(fake.actions.length === 1, 'exactly one committed action');
        const commit = fake.commits[0];
        assert(commit.p_match === MATCH_EXPIRED);
        assert(commit.p_user === null, 'timeout commits as the system, not a player');
        assert(commit.p_hash === 'timeout:0', `hash ${String(commit.p_hash)}`);
        assert(commit.p_expected === 0 && commit.p_timeout === true);
        const match = fake.matches[0];
        assert(match.version === 1, `version ${match.version}, expected 1`);
        assert(match.state.version === 1, 'state version increments with the row version');
        assert(match.state.activeSeat === 0, 'timeout passes the turn (starter was seat 1)');
        assert(fake.presence.length === 1 && fake.presence[0] === ROOM_1,
          'room heartbeat still runs after timeouts');
      });
  });
});

Deno.test('Timer worker skips non-expired and finished matches', async () => {
  await withToken(TOKEN, async () => {
    const finishedState = freshState();
    finishedState.phase = 'finished';
    await withFake({
      matches: [
        {id: MATCH_EXPIRED, state: freshState(), version: 0, action_deadline: past()},
        {id: MATCH_FUTURE, state: freshState(), version: 0, action_deadline: future()},
        {id: MATCH_FINISHED, state: finishedState, version: 7, action_deadline: past()},
      ],
    }, async (fake) => {
      const res = await timers(timersReq(TOKEN));
      assert(res.status === 200);
      const body = await res.json() as {expiredActions: number};
      assert(body.expiredActions === 1, `only the expired active match times out, got ${body.expiredActions}`);
      assert(fake.commits.length === 1);
      assert(fake.commits[0].p_match === MATCH_EXPIRED);
      const byId = new Map(fake.matches.map((m) => [m.id, m]));
      assert(byId.get(MATCH_EXPIRED)?.version === 1);
      assert(byId.get(MATCH_FUTURE)?.version === 0, 'non-expired match untouched');
      assert(byId.get(MATCH_FUTURE)?.state.version === 0);
      assert(byId.get(MATCH_FINISHED)?.version === 7, 'finished match untouched');
      assert(fake.actions.length === 1 && fake.actions[0].match_id === MATCH_EXPIRED);
    });
  });
});

Deno.test('Timer worker swallows a 409 commit conflict without error', async () => {
  await withToken(TOKEN, async () => {
    await withFake({matches: [{id: MATCH_EXPIRED, state: freshState(), version: 0, action_deadline: past()}]},
      async (fake) => {
        // Simulate a player action (or another worker) committing first:
        // the version check fails with STALE_VERSION, mapped to 409.
        fake.setForceCommitError('STALE_VERSION');
        const res = await timers(timersReq(TOKEN));
        assert(res.status === 200, `conflict must not fail the run: ${res.status}`);
        const body = await res.json() as {expiredActions: number};
        assert(body.expiredActions === 0, 'conflicting commit is not counted');
        assert(fake.commits.length === 1, 'one commit was attempted');
        assert(fake.actions.length === 0, 'nothing was committed by this worker');
        assert(fake.matches[0].version === 0, 'winning state is never overwritten');
        assert(fake.presence.length === 1, 'heartbeats still run after a swallowed conflict');
      });
  });
});

Deno.test('Timer worker does not swallow non-409 commit failures', async () => {
  await withToken(TOKEN, async () => {
    await withFake({matches: [{id: MATCH_EXPIRED, state: freshState(), version: 0, action_deadline: past()}]},
      async (fake) => {
        // An unknown commit failure is not in any allow-list, so the
        // service layer surfaces it as 503 and the worker must propagate
        // it. (INVALID_TRANSITION used to serve as the example here; it
        // now surfaces as its real 400 code — see error_codes_test.ts.)
        fake.setForceCommitError('INTERNAL_BOOM');
        const res = await timers(timersReq(TOKEN));
        assert(res.status === 503, `non-409 failure: ${res.status}`);
        assert((await res.json() as {code?: string}).code === 'SERVICE_UNAVAILABLE');
        assert(fake.actions.length === 0);
      });
  });
});
