// Deploy-blocker regression tests: RPC error-code surfacing through
// _shared/service.ts (raised codes must reach clients with the right
// HTTP status instead of being masked as 503), room-code collision
// retry on the create path, and frozen-ruleset rejection (FR-046).
// Run: deno test --allow-env supabase/functions/test/
import '../_shared/engine.js';
import {handle as room} from '../room/index.ts';
import {ApiError, Service} from '../_shared/service.ts';

declare global { var ludoCommand: (json: string) => string; }

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});

async function expectRpcError(
  body: Record<string, unknown>, status: number, code: string,
) {
  const original = globalThis.fetch;
  globalThis.fetch = async () => json(body, 400);
  try {
    const service = new Service('http://localhost:54321', 'fixture');
    let caught: unknown = null;
    try {
      await service.request('/rest/v1/rpc/anything', {method: 'POST', body: '{}'});
    } catch (error) {
      caught = error;
    }
    assert(caught instanceof ApiError, `expected ApiError, got ${String(caught)}`);
    assert((caught as ApiError).status === status,
      `${code}: expected HTTP ${status}, got ${(caught as ApiError).status}`);
    assert((caught as ApiError).code === code,
      `expected code ${code}, got ${(caught as ApiError).code}`);
  } finally {
    globalThis.fetch = original;
  }
}

Deno.test('Raised RPC codes surface with real codes and HTTP statuses', async () => {
  // 409 conflicts with current state.
  await expectRpcError({code: 'P0001', message: 'FORFEIT_REQUIRED'}, 409, 'FORFEIT_REQUIRED');
  await expectRpcError({code: 'P0001', message: 'LAST_OWNER'}, 409, 'LAST_OWNER');
  await expectRpcError({code: 'P0001', message: 'COLORS_FIXED'}, 409, 'COLORS_FIXED');
  await expectRpcError({code: 'P0001', message: 'FRIEND_CONSENT_REQUIRED'}, 409, 'FRIEND_CONSENT_REQUIRED');
  await expectRpcError({code: 'P0001', message: 'RULESET_MISMATCH'}, 409, 'RULESET_MISMATCH');
  // 404 missing rows.
  await expectRpcError({code: 'P0001', message: 'PROFILE_NOT_FOUND'}, 404, 'PROFILE_NOT_FOUND');
  await expectRpcError({code: 'P0001', message: 'MATCH_NOT_FOUND'}, 404, 'MATCH_NOT_FOUND');
  await expectRpcError({code: 'P0001', message: 'PLAYER_NOT_FOUND'}, 404, 'PLAYER_NOT_FOUND');
  await expectRpcError({code: 'P0001', message: 'STAFF_NOT_FOUND'}, 404, 'STAFF_NOT_FOUND');
  // 400 invalid values.
  await expectRpcError({code: 'P0001', message: 'INVALID_SEATS'}, 400, 'INVALID_SEATS');
  await expectRpcError({code: 'P0001', message: 'INVALID_START'}, 400, 'INVALID_START');
  await expectRpcError({code: 'P0001', message: 'INVALID_TRANSITION'}, 400, 'INVALID_TRANSITION');
  await expectRpcError({code: 'P0001', message: 'INVALID_OPERATION'}, 400, 'INVALID_OPERATION');
  await expectRpcError({code: 'P0001', message: 'INVALID_ACTION'}, 400, 'INVALID_ACTION');
  await expectRpcError({code: 'P0001', message: 'INVALID_DECISION'}, 400, 'INVALID_DECISION');
  await expectRpcError({code: 'P0001', message: 'INVALID_DURATION'}, 400, 'INVALID_DURATION');
  await expectRpcError({code: 'P0001', message: 'INVALID_FILTER'}, 400, 'INVALID_FILTER');
  await expectRpcError({code: 'P0001', message: 'INVALID_ROLE'}, 400, 'INVALID_ROLE');
  await expectRpcError({code: 'P0001', message: 'INVALID_STATUS'}, 400, 'INVALID_STATUS');
  // Unique violation maps to the retryable collision code.
  await expectRpcError(
    {code: '23505', message: 'duplicate key value violates unique constraint "rooms_code_key"'},
    409, 'CODE_COLLISION');
  // Unknown failures stay masked as 503 (no internals leak).
  await expectRpcError({code: 'XX000', message: 'internal boom'}, 503, 'SERVICE_UNAVAILABLE');
});

Deno.test('Room create retries with a fresh code on collision', async () => {
  const original = globalThis.fetch;
  const user = '11111111-1111-4111-8111-111111111111';
  const roomId = '33333333-3333-4333-8333-333333333333';
  const codes: string[] = [];
  globalThis.fetch = async (url, options) => {
    const path = String(url);
    if (path.endsWith('/auth/v1/user')) return json({id: user});
    if (path.includes('/rpc/create_private_room')) {
      const payload = JSON.parse(String(options?.body ?? '{}'));
      codes.push(payload.p_code);
      if (codes.length === 1) {
        return json({code: '23505',
          message: 'duplicate key value violates unique constraint "rooms_code_key"'}, 409);
      }
      return json(roomId);
    }
    if (path.includes('/room_members?')) {
      return json([{user_id: user, color: 'red', join_order: 1,
        connected: true, disconnected_at: null, mic_on: false}]);
    }
    if (path.includes('/rooms?')) {
      return json([{id: roomId, code: codes[1], host_id: user, player_count: 2,
        mode: 'individual', status: 'waiting', version: 0}]);
    }
    if (path.includes('/matches?')) return json([]);
    if (path.includes('/profiles?')) return json([{user_id: user, display_name: 'Shakeel'}]);
    if (path.includes('/profile_photos?')) return json([]);
    if (path.includes('/player_sanctions?')) return json([]);
    throw Error(`Unexpected request: ${path}`);
  };
  try {
    const result = await room(new Request('http://localhost/function', {
      method: 'POST',
      headers: {authorization: `Bearer ${user}`},
      body: JSON.stringify({operation: 'create', playerCount: 2, mode: 'individual'}),
    }));
    assert(result.status === 200, `expected 200, got ${result.status}`);
    assert(codes.length === 2, `create retried once, got ${codes.length} calls`);
    assert(codes[0] !== codes[1], 'retry uses a fresh room code');
    const body = await result.json();
    assert(body.room?.id === roomId, 'snapshot of the created room returned');
  } finally {
    globalThis.fetch = original;
  }
});

Deno.test('Engine stamps the frozen ruleset and rejects foreign rulesets (FR-046)', () => {
  const engine = (input: Record<string, unknown>) =>
    JSON.parse(globalThis.ludoCommand(JSON.stringify(input)));
  const started = engine({action: 'start', mode: 'individual', starter: 0,
    players: [{color: 'red', name: 'Red'}, {color: 'yellow', name: 'Yellow'}]});
  assert(started.ok, 'start succeeds');
  assert(started.state.ruleset === 'owner-2026-11-21-offline-v4',
    `start state carries the frozen ruleset, got ${started.state.ruleset}`);
  const actor = started.state.players[started.state.activeSeat].color;
  const foreign = {...started.state, ruleset: 'some-other-ruleset'};
  const rolled = engine({action: 'roll', state: foreign, actor,
    expectedVersion: foreign.version, value: 3});
  assert(!rolled.ok, 'a state claiming a foreign ruleset is rejected, never migrated');
});
