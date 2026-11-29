// Communication edge-function tests (chat, block, report, voice tokens)
// with an in-memory PostgREST + RPC fake, following the security_test.ts
// pattern. The fake RPCs mirror supabase/migrations/202611210004_communication.sql
// (send_match_chat / block_match_player / report_match_message), including
// idempotency keys and the SQL link check; the 2-second chat rate limit is
// deliberately not enforced so back-to-back sends stay deterministic.
// Run: deno test --allow-env supabase/functions/test/
import {handle as communication} from '../communication/index.ts';

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const MATCH_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const ROOM_ID = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const UNKNOWN_MATCH = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
const KNOWN = new Set([A, B, C]);

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const rpcError = (message: string) => new Response(JSON.stringify({message}), {status: 400});
const req = (user: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${user}`}, body: JSON.stringify(data),
});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const act = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
// Same link pattern as send_match_chat in the migration.
const LINK = /([a-z][a-z0-9+.-]*:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}([/ :?#]|$))/i;

type MatchRow = {id: string; room_id: string; state: {phase: string; forfeitRanks: Record<string, number>}};
type MemberRow = {
  room_id: string; user_id: string; color: string;
  disconnected_at: string | null; left_at: string | null; mic_on: boolean;
};
type ChatRow = {id: string; match_id: string; sender_id: string; body: string; created_at: string};
type ReportRow = {
  id: string; match_id: string; reporter_id: string; target_id: string;
  category: string; evidence_excerpt: string; chat_message_id: string;
};

function makeFake() {
  const matches: MatchRow[] = [{
    id: MATCH_ID, room_id: ROOM_ID, state: {phase: 'rolling', forfeitRanks: {}},
  }];
  const members: MemberRow[] = [
    {room_id: ROOM_ID, user_id: A, color: 'red', disconnected_at: null, left_at: null, mic_on: false},
    {room_id: ROOM_ID, user_id: B, color: 'yellow', disconnected_at: null, left_at: null, mic_on: false},
  ];
  const blocks: Array<{blocker_id: string; blocked_id: string}> = [];
  const sanctions: Array<{user_id: string; action: string; expires_at: string | null; active: boolean}> = [];
  const chats: ChatRow[] = [];
  const reports: ReportRow[] = [];
  const rpcCalls: string[] = [];
  let seq = 0;
  const base = Date.now();
  const stamp = () => new Date(base + (++seq) * 1000).toISOString();
  const isMember = (room: string, user: string) =>
    members.some((m) => m.room_id === room && m.user_id === user && m.left_at === null);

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
      return KNOWN.has(token) ? json({id: token}) : json({message: 'invalid'}, 401);
    }
    const bodyText = typeof options?.body === 'string' ? options.body : '';
    const payload = bodyText ? JSON.parse(bodyText) : null;
    if (path.endsWith('/rest/v1/matches') && method === 'GET') {
      const id = (q.get('id') ?? '').replace(/^eq\./, '');
      return json(copy(matches.filter((m) => m.id === id)));
    }
    if (path.endsWith('/rest/v1/room_members') && method === 'GET') {
      const room = (q.get('room_id') ?? '').replace(/^eq\./, '');
      const user = (q.get('user_id') ?? '').replace(/^eq\./, '');
      return json(copy(members.filter((m) =>
        m.room_id === room && m.user_id === user && m.left_at === null)));
    }
    if (path.endsWith('/rest/v1/room_members') && method === 'PATCH') {
      const room = (q.get('room_id') ?? '').replace(/^eq\./, '');
      const user = (q.get('user_id') ?? '').replace(/^eq\./, '');
      const m = members.find((x) => x.room_id === room && x.user_id === user);
      if (m && typeof payload?.mic_on === 'boolean') m.mic_on = payload.mic_on;
      return json([]);
    }
    if (path.endsWith('/rest/v1/player_blocks') && method === 'GET') {
      const user = (q.get('or') ?? '').match(/[0-9a-f-]{36}/i)?.[0] ?? '';
      return json(copy(blocks.filter((b) => b.blocker_id === user || b.blocked_id === user)));
    }
    if (path.endsWith('/rest/v1/player_sanctions') && method === 'GET') {
      const user = (q.get('user_id') ?? '').replace(/^eq\./, '');
      return json(copy(sanctions.filter((s) => s.user_id === user && s.active)));
    }
    if (path.endsWith('/rest/v1/match_chat') && method === 'GET') {
      const matchId = (q.get('match_id') ?? '').replace(/^eq\./, '');
      // PostgREST order=created_at.desc&limit=100, as the handler requests.
      return json(copy(chats.filter((c) => c.match_id === matchId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 100)));
    }
    if (path.endsWith('/rest/v1/rpc/send_match_chat') && method === 'POST') {
      rpcCalls.push('send_match_chat');
      const game = matches.find((m) => m.id === payload.p_match);
      if (!game || game.state.phase === 'finished' || !isMember(game.room_id, payload.p_user)) {
        return rpcError('NOT_A_MEMBER');
      }
      const trimmed = String(payload.p_body).trim();
      const previous = chats.find((c) => c.id === payload.p_action);
      if (previous) {
        if (previous.sender_id !== payload.p_user || previous.match_id !== payload.p_match ||
            previous.body !== trimmed) return rpcError('ACTION_ID_REUSED');
        return json(copy(previous));
      }
      if (Array.from(trimmed).length < 1 || Array.from(trimmed).length > 280 ||
          LINK.test(String(payload.p_body))) return rpcError('INVALID_MESSAGE');
      const row: ChatRow = {
        id: payload.p_action, match_id: payload.p_match, sender_id: payload.p_user,
        body: trimmed, created_at: stamp(),
      };
      chats.push(row);
      return json(copy(row));
    }
    if (path.endsWith('/rest/v1/rpc/block_match_player') && method === 'POST') {
      rpcCalls.push('block_match_player');
      const game = matches.find((m) => m.id === payload.p_match);
      const targetKnown = game !== undefined &&
        members.some((m) => m.room_id === game.room_id && m.user_id === payload.p_target);
      if (!game || !isMember(game.room_id, payload.p_user) || !targetKnown) {
        return rpcError('NOT_A_MEMBER');
      }
      if (!blocks.some((b) => b.blocker_id === payload.p_user && b.blocked_id === payload.p_target)) {
        blocks.push({blocker_id: payload.p_user, blocked_id: payload.p_target});
      }
      return json(null);
    }
    if (path.endsWith('/rest/v1/rpc/report_match_message') && method === 'POST') {
      rpcCalls.push('report_match_message');
      const message = chats.find((c) => c.id === payload.p_message);
      if (!message || message.sender_id === payload.p_user) return rpcError('INVALID_REPORT');
      const game = matches.find((m) => m.id === message.match_id);
      if (!game || !isMember(game.room_id, payload.p_user)) return rpcError('NOT_A_MEMBER');
      const previous = reports.find((r) => r.id === payload.p_action);
      if (previous) {
        if (previous.reporter_id !== payload.p_user ||
            previous.chat_message_id !== payload.p_message ||
            previous.category !== payload.p_category) return rpcError('ACTION_ID_REUSED');
        return json(previous.id);
      }
      reports.push({
        id: payload.p_action, match_id: message.match_id, reporter_id: payload.p_user,
        target_id: message.sender_id, category: payload.p_category,
        evidence_excerpt: message.body, chat_message_id: payload.p_message,
      });
      return json(payload.p_action);
    }
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };
  return {matches, members, blocks, sanctions, chats, reports, rpcCalls, fetch};
}

async function withFake<T>(fn: (fake: ReturnType<typeof makeFake>) => Promise<T>): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeFake();
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

async function call(user: string, data: Record<string, unknown>) {
  const res = await communication(req(user, {matchId: MATCH_ID, ...data}));
  return {status: res.status, body: await res.json() as Record<string, unknown> & {code?: string}};
}

Deno.test('Communication rejects non-members with 403 before any RPC', async () => {
  await withFake(async (fake) => {
    for (const data of [
      {operation: 'chat'},
      {operation: 'send', text: 'hello', actionId: act(1)},
      {operation: 'voiceToken'},
      {operation: 'mutedIds'},
    ]) {
      const res = await call(C, data);
      assert(res.status === 403, `${data.operation} by non-member: ${res.status}`);
      assert(res.body.code === 'NOT_A_MEMBER', `code ${res.body.code}`);
    }
    assert(fake.rpcCalls.length === 0, 'non-member must never reach an RPC');
    assert(fake.chats.length === 0);
    // An unknown match is also 403 (no membership can be established).
    const missing = await communication(req(A, {operation: 'chat', matchId: UNKNOWN_MATCH}));
    assert(missing.status === 403);
    assert((await missing.json() as {code?: string}).code === 'NOT_A_MEMBER');
    // A malformed match id is 400.
    const malformed = await communication(req(A, {operation: 'chat', matchId: 'nope'}));
    assert(malformed.status === 400);
    assert((await malformed.json() as {code?: string}).code === 'INVALID_MATCH');
  });
});

Deno.test('Communication send validation rejects empty, overlong and link messages', async () => {
  await withFake(async (fake) => {
    // Empty / whitespace-only / over-280 are rejected by the edge function
    // itself, before the RPC is called.
    for (const text of ['', '   ', 'a'.repeat(281)]) {
      const res = await call(A, {operation: 'send', text, actionId: act(2)});
      assert(res.status === 400, `text length ${text.length}: ${res.status}`);
      assert(res.body.code === 'INVALID_MESSAGE', `code ${res.body.code}`);
    }
    assert(fake.rpcCalls.length === 0, 'edge validation must run before the RPC');
    // Exactly 280 characters is accepted (boundary).
    const ok = await call(A, {operation: 'send', text: 'a'.repeat(280), actionId: act(3)});
    assert(ok.status === 200, `280-char send: ${ok.status}`);
    assert(fake.chats.length === 1);
    // Links pass the edge length check but are rejected by the SQL RPC
    // (INVALID_MESSAGE), which the service layer maps back to 400.
    for (const [i, text] of ['see https://example.com now', 'visit www.example.com', 'go to example.com please'].entries()) {
      const res = await call(A, {operation: 'send', text, actionId: act(10 + i)});
      assert(res.status === 400, `link "${text}": ${res.status}`);
      assert(res.body.code === 'INVALID_MESSAGE', `code ${res.body.code}`);
    }
    assert(fake.chats.length === 1, 'link messages must not be stored');
  });
});

Deno.test('Communication resend with the same actionId returns the same message', async () => {
  await withFake(async (fake) => {
    const first = await call(A, {operation: 'send', text: 'good move', actionId: act(30)});
    assert(first.status === 200);
    const firstMsg = first.body.message as ChatRow;
    assert(firstMsg.id === act(30) && firstMsg.body === 'good move' && firstMsg.sender_id === A);
    const again = await call(A, {operation: 'send', text: 'good move', actionId: act(30)});
    assert(again.status === 200, `idempotent resend: ${again.status}`);
    const againMsg = again.body.message as ChatRow;
    assert(againMsg.id === firstMsg.id && againMsg.body === firstMsg.body &&
      againMsg.created_at === firstMsg.created_at, 'resend returns the original row');
    assert(fake.chats.length === 1, 'resend must not store a second message');
    // Same actionId with different text is a conflict, never an overwrite.
    const reused = await call(A, {operation: 'send', text: 'different text', actionId: act(30)});
    assert(reused.status === 409, `reused actionId: ${reused.status}`);
    assert(reused.body.code === 'ACTION_ID_REUSED', `code ${reused.body.code}`);
    assert(fake.chats.length === 1);
    assert(fake.chats[0].body === 'good move');
  });
});

Deno.test('Block mutes both directions in chat fetch and voiceToken mutedIds', async () => {
  const priorUrl = Deno.env.get('LIVEKIT_URL');
  const priorKey = Deno.env.get('LIVEKIT_API_KEY');
  const priorSecret = Deno.env.get('LIVEKIT_API_SECRET');
  Deno.env.set('LIVEKIT_URL', 'wss://voice.fixture.test');
  Deno.env.set('LIVEKIT_API_KEY', 'fixture-key');
  Deno.env.set('LIVEKIT_API_SECRET', 'test-only-livekit-signing-secret-not-for-deployment');
  try {
    await withFake(async (fake) => {
      assert((await call(A, {operation: 'send', text: 'hello from a', actionId: act(40)})).status === 200);
      assert((await call(B, {operation: 'send', text: 'hello from b', actionId: act(41)})).status === 200);
      const before = await call(A, {operation: 'chat'});
      const beforeMsgs = before.body.messages as ChatRow[];
      assert(beforeMsgs.length === 2, 'both messages visible before block');
      assert(beforeMsgs[0].body === 'hello from a' && beforeMsgs[1].body === 'hello from b',
        'chat returns chronological order');
      const blocked = await call(A, {operation: 'block', targetId: B});
      assert(blocked.status === 200 && blocked.body.blocked === true);
      assert(fake.blocks.length === 1);
      // Chat: each side stops seeing the other.
      const aChat = (await call(A, {operation: 'chat'})).body.messages as ChatRow[];
      assert(aChat.length === 1 && aChat[0].sender_id === A, 'A no longer sees B');
      const bChat = (await call(B, {operation: 'chat'})).body.messages as ChatRow[];
      assert(bChat.length === 1 && bChat[0].sender_id === B, 'B no longer sees A');
      // mutedIds operation and voiceToken agree in both directions.
      assert(JSON.stringify((await call(A, {operation: 'mutedIds'})).body.mutedIds) === JSON.stringify([B]));
      assert(JSON.stringify((await call(B, {operation: 'mutedIds'})).body.mutedIds) === JSON.stringify([A]));
      const aVoice = await call(A, {operation: 'voiceToken'});
      assert(aVoice.status === 200);
      assert(aVoice.body.url === 'wss://voice.fixture.test');
      assert(JSON.stringify(aVoice.body.mutedIds) === JSON.stringify([B]), 'A voice mutes B');
      const bVoice = await call(B, {operation: 'voiceToken'});
      assert(JSON.stringify(bVoice.body.mutedIds) === JSON.stringify([A]), 'B voice mutes A');
    });
  } finally {
    if (priorUrl) Deno.env.set('LIVEKIT_URL', priorUrl); else Deno.env.delete('LIVEKIT_URL');
    if (priorKey) Deno.env.set('LIVEKIT_API_KEY', priorKey); else Deno.env.delete('LIVEKIT_API_KEY');
    if (priorSecret) Deno.env.set('LIVEKIT_API_SECRET', priorSecret); else Deno.env.delete('LIVEKIT_API_SECRET');
  }
});

Deno.test('Reporting your own message returns 400 and stores nothing', async () => {
  await withFake(async (fake) => {
    assert((await call(A, {operation: 'send', text: 'my own words', actionId: act(50)})).status === 200);
    const own = await call(A, {operation: 'report', messageId: act(50), actionId: act(51), category: 'spam'});
    assert(own.status === 400, `own report: ${own.status}`);
    assert(own.body.code === 'INVALID_REPORT', `code ${own.body.code}`);
    assert(fake.reports.length === 0, 'own-message report must not be stored');
    // Control: the other member can report the same message.
    const other = await call(B, {operation: 'report', messageId: act(50), actionId: act(52), category: 'spam'});
    assert(other.status === 200, `other report: ${other.status}`);
    assert(other.body.reportId === act(52));
    assert(fake.reports.length === 1);
    assert(fake.reports[0].target_id === A && fake.reports[0].reporter_id === B);
  });
});

Deno.test('Duplicate report actionId returns the same reportId', async () => {
  await withFake(async (fake) => {
    assert((await call(A, {operation: 'send', text: 'report me', actionId: act(60)})).status === 200);
    const first = await call(B, {operation: 'report', messageId: act(60), actionId: act(61), category: 'abuse'});
    assert(first.status === 200);
    assert(first.body.reportId === act(61));
    const again = await call(B, {operation: 'report', messageId: act(60), actionId: act(61), category: 'abuse'});
    assert(again.status === 200, `duplicate report: ${again.status}`);
    assert(again.body.reportId === first.body.reportId, 'same reportId on retry');
    assert(fake.reports.length === 1, 'retry must not store a second report');
    // Same actionId with a different category conflicts.
    const conflict = await call(B, {operation: 'report', messageId: act(60), actionId: act(61), category: 'spam'});
    assert(conflict.status === 409, `conflicting reuse: ${conflict.status}`);
    assert(conflict.body.code === 'ACTION_ID_REUSED', `code ${conflict.body.code}`);
    assert(fake.reports.length === 1);
  });
});

Deno.test('Communication rejects finished matches and invalid operations', async () => {
  await withFake(async (fake) => {
    fake.matches[0].state.phase = 'finished';
    const finished = await call(A, {operation: 'chat'});
    assert(finished.status === 403, `finished chat: ${finished.status}`);
    assert(finished.body.code === 'MATCH_FINISHED', `code ${finished.body.code}`);
    fake.matches[0].state.phase = 'rolling';
    const unknown = await call(A, {operation: 'shout'});
    assert(unknown.status === 400);
    assert(unknown.body.code === 'INVALID_OPERATION');
    const badBlock = await call(A, {operation: 'block', targetId: 'not-a-uuid'});
    assert(badBlock.status === 400);
    assert(badBlock.body.code === 'INVALID_PLAYER');
    const badReport = await call(A, {operation: 'report', messageId: act(70), actionId: act(71), category: ''});
    assert(badReport.status === 400);
    assert(badReport.body.code === 'INVALID_REPORT');
    assert(fake.rpcCalls.length === 0, 'invalid operations never reach an RPC');
  });
});
