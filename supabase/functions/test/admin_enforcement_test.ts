// Admin enforcement + workflow tests (ADM-FR-003/011/012/014/015/021/
// 022/023/028): report assignment, sanction enforcement + expiry,
// role-change reauthentication, staff deactivation, denied-attempt
// audit logging and conflict-code surfacing. In-memory PostgREST/RPC
// fakes mirror 202611290002_admin_enforcement.sql.
// Run: deno test --allow-env supabase/functions/test/
import {handle as admin} from '../admin/index.ts';
import {handle as communication} from '../communication/index.ts';
import {handle as room} from '../room/index.ts';

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const OWNER = '11111111-1111-4111-8111-111111111111';
const MOD = '22222222-2222-4222-8222-222222222222';
const MOD2 = '33333333-3333-4333-8333-333333333333';
const PLAYER = '44444444-4444-4444-8444-444444444444';
const REPORT = '55555555-5555-4555-8555-555555555555';
const MATCH = '66666666-6666-4666-8666-666666666666';
const ROOM = '77777777-7777-4777-8777-777777777777';
const ACT = '88888888-8888-4888-8888-888888888888';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const rpcError = (message: string) => new Response(JSON.stringify({message}), {status: 400});
const req = (user: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${user}`}, body: JSON.stringify(data),
});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

type StaffRow = {user_id: string; role: string; active: boolean; version: number};
type ReportRow = {
  id: string; match_id: string; reporter_id: string; target_id: string;
  category: string; evidence_excerpt: string; status: string;
  assigned_staff: string | null; version: number; created_at: string;
};
type SanctionRow = {user_id: string; action: string; expires_at: string | null; active: boolean};

function makeAdminFake() {
  const staff: StaffRow[] = [
    {user_id: OWNER, role: 'owner_admin', active: true, version: 0},
    {user_id: MOD, role: 'moderator', active: true, version: 0},
    {user_id: MOD2, role: 'moderator', active: true, version: 0},
  ];
  const reports: ReportRow[] = [{
    id: REPORT, match_id: MATCH, reporter_id: PLAYER, target_id: PLAYER,
    category: 'Spam', evidence_excerpt: 'fixture evidence', status: 'open',
    assigned_staff: null, version: 0, created_at: '2026-11-28T00:00:00Z',
  }];
  const sanctions: SanctionRow[] = [];
  const rpcCalls: {path: string; body: Record<string, unknown>}[] = [];
  const deniedLogs: Record<string, unknown>[] = [];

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
      return json({id: token, email: `${token.slice(0, 4)}@fixture.test`});
    }
    if (path.endsWith('/auth/v1/token')) {
      const payload = JSON.parse(String(options?.body ?? '{}'));
      // Only the owner's fixture password reauthenticates, as the owner.
      return payload.password === 'owner-password' && String(payload.email).startsWith('1111')
        ? json({user: {id: OWNER}})
        : json({message: 'invalid'}, 400);
    }
    const payload = options?.body ? JSON.parse(String(options.body)) : null;
    if (path.endsWith('/rest/v1/admin_accounts') && method === 'GET') {
      const userId = (q.get('user_id') ?? '').replace(/^eq\./, '');
      if (userId) {
        return json(copy(staff.filter((s) => s.user_id === userId && s.active)
          .map((s) => ({role: s.role}))));
      }
      return json(copy(staff));
    }
    if (path.endsWith('/rest/v1/reports') && method === 'GET') {
      let rows = reports;
      const assignedTo = (q.get('assigned_staff') ?? '').replace(/^eq\./, '');
      const idFilter = (q.get('id') ?? '').replace(/^eq\./, '');
      const targetFilter = (q.get('target_id') ?? '').replace(/^eq\./, '');
      if (assignedTo) rows = rows.filter((r) => r.assigned_staff === assignedTo);
      if (idFilter) rows = rows.filter((r) => r.id === idFilter);
      if (targetFilter) rows = rows.filter((r) => r.target_id === targetFilter);
      if ((q.get('select') ?? '') === 'id') return json(rows.map((r) => ({id: r.id})));
      return json(copy(rows));
    }
    if (path.endsWith('/rest/v1/report_notes') && method === 'GET') return json([]);
    if (path.endsWith('/rest/v1/player_sanctions') && method === 'GET') {
      const userId = (q.get('user_id') ?? '').replace(/^eq\./, '');
      return json(copy(sanctions.filter((s) => s.user_id === userId)
        .map((s, i) => ({id: `s${i}`, reason: 'fixture', created_at: '2026-11-28T00:00:00Z', ...s}))));
    }
    if (path.includes('/rest/v1/rpc/') && method === 'POST') {
      rpcCalls.push({path, body: payload});
      if (path.endsWith('/rpc/admin_assign_report')) {
        const staffRow = staff.find((s) => s.user_id === payload.p_staff);
        if (!staffRow?.active || staffRow.role !== 'owner_admin') return rpcError('ACCESS_DENIED');
        const report = reports.find((r) => r.id === payload.p_report);
        if (!report) return rpcError('CASE_UNAVAILABLE');
        if (report.version !== payload.p_expected) return rpcError('STALE_REPORT');
        report.assigned_staff = payload.p_assignee;
        report.version += 1;
        return json({assigned_staff: payload.p_assignee, version: report.version});
      }
      if (path.endsWith('/rpc/admin_set_staff_active')) {
        const staffRow = staff.find((s) => s.user_id === payload.p_staff);
        if (!staffRow?.active || staffRow.role !== 'owner_admin') return rpcError('ACCESS_DENIED');
        const target = staff.find((s) => s.user_id === payload.p_target);
        if (!target) return rpcError('STAFF_NOT_FOUND');
        if (target.version !== payload.p_expected) return rpcError('STALE_ROLE');
        if (!payload.p_active && target.role === 'owner_admin' &&
            !staff.some((s) => s.role === 'owner_admin' && s.active && s.user_id !== target.user_id)) {
          return rpcError('LAST_OWNER');
        }
        target.active = payload.p_active;
        target.version += 1;
        return json({active: target.active, version: target.version});
      }
      if (path.endsWith('/rpc/admin_sanction_player')) {
        const count = sanctions.filter((s) => s.user_id === payload.p_target).length;
        if (count !== payload.p_expected) return rpcError('STALE_SANCTION');
        sanctions.push({
          user_id: payload.p_target, action: payload.p_action, active: true,
          expires_at: payload.p_duration_days
            ? new Date(Date.now() + payload.p_duration_days * 86400000).toISOString()
            : null,
        });
        return json({sanction: payload.p_action, version: count + 1});
      }
      if (path.endsWith('/rpc/admin_change_role')) {
        const target = staff.find((s) => s.user_id === payload.p_target);
        if (!target) return rpcError('STAFF_NOT_FOUND');
        if (target.version !== payload.p_expected) return rpcError('STALE_ROLE');
        target.role = payload.p_role;
        target.version += 1;
        return json({role: target.role, version: target.version});
      }
      if (path.endsWith('/rpc/admin_log_denied')) {
        deniedLogs.push(payload);
        return json(null, 204);
      }
      return json({ok: true});
    }
    return json([]);
  };
  return {staff, reports, sanctions, rpcCalls, deniedLogs, fetch};
}

async function withAdminFake<T>(fn: (fake: ReturnType<typeof makeAdminFake>) => Promise<T>): Promise<T> {
  const original = globalThis.fetch;
  const fake = makeAdminFake();
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

async function adminCall(user: string, data: Record<string, unknown>) {
  const res = await admin(req(user, data));
  return {status: res.status, body: await res.json() as Record<string, unknown> & {code?: string}};
}

Deno.test('ADM-FR-011/012 assignment: moderator sees the case only after the owner assigns it', async () => {
  await withAdminFake(async (fake) => {
    // Unassigned: the moderator's queue is empty and the case is 404.
    const emptyQueue = await adminCall(MOD, {operation: 'reports'});
    assert(emptyQueue.status === 200);
    assert((emptyQueue.body.rows as unknown[]).length === 0, 'unassigned moderator queue is empty');
    const hidden = await adminCall(MOD, {operation: 'report', id: REPORT});
    assert(hidden.status === 404 && hidden.body.code === 'CASE_UNAVAILABLE');
    // A moderator cannot assign (owner-only) — 403, and the denial is logged.
    const modAssign = await adminCall(MOD, {operation: 'assignReport', id: REPORT, assignee: MOD,
      reason: 'taking this case', actionId: ACT, expectedVersion: 0});
    assert(modAssign.status === 403);
    assert(fake.deniedLogs.some((d) => d.p_action === 'assignReport' && d.p_actor === MOD),
      'denied assign attempt is audit-logged');
    // The owner assigns to MOD; MOD can now read the case, MOD2 still cannot.
    const assigned = await adminCall(OWNER, {operation: 'assignReport', id: REPORT, assignee: MOD,
      reason: 'spam queue triage', actionId: ACT, expectedVersion: 0});
    assert(assigned.status === 200, `assign: ${assigned.status}`);
    const visible = await adminCall(MOD, {operation: 'report', id: REPORT});
    assert(visible.status === 200, 'assigned moderator can read the case');
    const stillHidden = await adminCall(MOD2, {operation: 'report', id: REPORT});
    assert(stillHidden.status === 404, 'other moderator still gets 404');
    // A stale-version assign surfaces the real 409 conflict code.
    const stale = await adminCall(OWNER, {operation: 'assignReport', id: REPORT, assignee: MOD2,
      reason: 'reassign', actionId: ACT, expectedVersion: 0});
    assert(stale.status === 409 && stale.body.code === 'STALE_REPORT', `stale assign: ${stale.status} ${stale.body.code}`);
  });
});

Deno.test('ADM-FR-003/021 changeRole requires password reauthentication before any write', async () => {
  await withAdminFake(async (fake) => {
    const base = {operation: 'changeRole', id: MOD, role: 'owner_admin',
      reason: 'promoting moderator', actionId: ACT, expectedVersion: 0};
    const noPassword = await adminCall(OWNER, base);
    assert(noPassword.status === 401 && noPassword.body.code === 'REAUTH_REQUIRED');
    const wrongPassword = await adminCall(OWNER, {...base, password: 'not-the-password'});
    assert(wrongPassword.status === 401 && wrongPassword.body.code === 'REAUTH_FAILED');
    assert(!fake.rpcCalls.some((c) => c.path.includes('admin_change_role')),
      'no role RPC call happens without successful reauth');
    assert(fake.staff.find((s) => s.user_id === MOD)?.role === 'moderator', 'role unchanged');
    const ok = await adminCall(OWNER, {...base, password: 'owner-password'});
    assert(ok.status === 200, `reauthenticated change: ${ok.status}`);
    assert(fake.staff.find((s) => s.user_id === MOD)?.role === 'owner_admin');
    const rpc = fake.rpcCalls.find((c) => c.path.includes('admin_change_role'));
    assert(rpc && !('password' in rpc.body), 'password never reaches the RPC');
  });
});

Deno.test('ADM-FR-003 staff deactivation denies the very next call; final owner protected', async () => {
  await withAdminFake(async (fake) => {
    const deactivated = await adminCall(OWNER, {operation: 'setStaffActive', id: MOD, active: false,
      reason: 'left the team', actionId: ACT, expectedVersion: 0});
    assert(deactivated.status === 200, `deactivate: ${deactivated.status}`);
    const nextCall = await adminCall(MOD, {operation: 'session'});
    assert(nextCall.status === 403 && nextCall.body.code === 'ACCESS_DENIED',
      'deactivated staff is denied immediately');
    // Moderators cannot deactivate anyone.
    const modAttempt = await adminCall(MOD2, {operation: 'setStaffActive', id: MOD, active: true,
      reason: 'reactivate please', actionId: ACT, expectedVersion: 1});
    assert(modAttempt.status === 403);
    // The final active owner cannot be deactivated (LAST_OWNER, 409).
    const lastOwner = await adminCall(OWNER, {operation: 'setStaffActive', id: OWNER, active: false,
      reason: 'stepping down', actionId: ACT, expectedVersion: 0});
    assert(lastOwner.status === 409 && lastOwner.body.code === 'LAST_OWNER',
      `last owner: ${lastOwner.status} ${lastOwner.body.code}`);
    // Reactivation restores access.
    const reactivated = await adminCall(OWNER, {operation: 'setStaffActive', id: MOD, active: true,
      reason: 'returned to the team', actionId: ACT, expectedVersion: 1});
    assert(reactivated.status === 200);
    assert((await adminCall(MOD, {operation: 'session'})).status === 200);
    void fake;
  });
});

Deno.test('ADM-FR-023 sanction expected-version conflicts surface as 409 STALE_SANCTION', async () => {
  await withAdminFake(async (fake) => {
    const first = await adminCall(OWNER, {operation: 'sanction', id: PLAYER, action: 'warning',
      reason: 'first warning', actionId: ACT, expectedVersion: 0});
    assert(first.status === 200, `first sanction: ${first.status}`);
    // Replaying with the old version (double-click / stale console) conflicts.
    const stale = await adminCall(OWNER, {operation: 'sanction', id: PLAYER, action: 'warning',
      reason: 'second warning', actionId: ACT, expectedVersion: 0});
    assert(stale.status === 409 && stale.body.code === 'STALE_SANCTION');
    assert(fake.sanctions.length === 1, 'only one sanction was recorded');
    const fresh = await adminCall(OWNER, {operation: 'sanction', id: PLAYER, action: 'chat_restriction',
      reason: 'repeated spam', actionId: ACT, expectedVersion: 1, durationDays: 3});
    assert(fresh.status === 200);
    const list = await adminCall(OWNER, {operation: 'sanctions', id: PLAYER});
    const summary = list.body.summary as {state: string; version: number; chatRestrictedUntil: string};
    assert(summary.state === 'chat_restricted' && summary.version === 2);
    assert(summary.chatRestrictedUntil !== null);
  });
});

Deno.test('ADM-FR-022 denied admin calls are audit-logged with the denied outcome', async () => {
  await withAdminFake(async (fake) => {
    const denied = await adminCall(MOD, {operation: 'revenue'});
    assert(denied.status === 403);
    assert(fake.deniedLogs.length === 1);
    assert(fake.deniedLogs[0].p_actor === MOD && fake.deniedLogs[0].p_action === 'revenue');
    // A non-staff identity is denied and logged too.
    const outsider = await adminCall(PLAYER, {operation: 'dashboard'});
    assert(outsider.status === 403);
    assert(fake.deniedLogs.some((d) => d.p_actor === PLAYER && d.p_action === 'dashboard'));
    // Allowed calls write no denied entry.
    const before = fake.deniedLogs.length;
    assert((await adminCall(OWNER, {operation: 'session'})).status === 200);
    assert(fake.deniedLogs.length === before);
  });
});

// --- Enforcement in communication + room ---------------------------------

function makePlayFake() {
  const sanctions: SanctionRow[] = [];
  const members = [
    {room_id: ROOM, user_id: PLAYER, color: 'red', disconnected_at: null, left_at: null, mic_on: false},
  ];
  const rpcCalls: string[] = [];
  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    const rawHeaders = (options as {headers?: unknown} | undefined)?.headers;
    const auth = rawHeaders instanceof Headers
      ? rawHeaders.get('authorization') ?? ''
      : (rawHeaders as Record<string, string> | undefined)?.['authorization'] ?? '';
    if (path.endsWith('/auth/v1/user')) return json({id: auth.replace(/^Bearer\s+/i, '')});
    const payload = options?.body ? JSON.parse(String(options.body)) : null;
    if (path.endsWith('/rest/v1/player_sanctions') && method === 'GET') {
      const userId = (q.get('user_id') ?? '').replace(/^eq\./, '');
      return json(copy(sanctions.filter((s) => s.user_id === userId && s.active)));
    }
    if (path.endsWith('/rest/v1/matches') && method === 'GET') {
      return json([{id: MATCH, room_id: ROOM, state: {phase: 'rolling', forfeitRanks: {}}}]);
    }
    if (path.endsWith('/rest/v1/room_members') && method === 'GET') return json(copy(members));
    if (path.endsWith('/rest/v1/player_blocks') && method === 'GET') return json([]);
    if (path.endsWith('/rest/v1/rpc/send_match_chat') && method === 'POST') {
      rpcCalls.push('send_match_chat');
      return json({id: payload.p_action, match_id: MATCH, sender_id: payload.p_user,
        body: payload.p_body, created_at: '2026-11-28T00:00:00Z'});
    }
    if (path.endsWith('/rest/v1/rpc/join_private_room') && method === 'POST') {
      rpcCalls.push('join_private_room');
      return json(ROOM);
    }
    if (path.endsWith('/rest/v1/rpc/create_private_room') && method === 'POST') {
      rpcCalls.push('create_private_room');
      return json(ROOM);
    }
    if (path.endsWith('/rest/v1/rooms') && method === 'GET') {
      return json([{id: ROOM, code: 'ABC123', host_id: PLAYER, player_count: 2,
        mode: 'individual', status: 'waiting', version: 0}]);
    }
    if (path.endsWith('/rest/v1/profiles') && method === 'GET') {
      return json([{user_id: PLAYER, display_name: 'Player'}]);
    }
    if (path.endsWith('/rest/v1/profile_photos') && method === 'GET') return json([]);
    if (path.endsWith('/rest/v1/matches') && method === 'GET') return json([]);
    return json([]);
  };
  return {sanctions, rpcCalls, fetch};
}

async function withPlayFake<T>(fn: (fake: ReturnType<typeof makePlayFake>) => Promise<T>): Promise<T> {
  const original = globalThis.fetch;
  const fake = makePlayFake();
  globalThis.fetch = fake.fetch as typeof fetch;
  try {
    return await fn(fake);
  } finally {
    globalThis.fetch = original;
  }
}

Deno.test('ADM-FR-014 chat restriction blocks send with 403 SANCTIONED; expiry lifts it', async () => {
  await withPlayFake(async (fake) => {
    const send = () => communication(req(PLAYER, {operation: 'send', matchId: MATCH, text: 'hello', actionId: ACT}));
    // Unrestricted: the send reaches the RPC.
    assert((await send()).status === 200);
    assert(fake.rpcCalls.includes('send_match_chat'));
    // Active chat restriction: blocked before the RPC.
    fake.sanctions.push({user_id: PLAYER, action: 'chat_restriction', active: true,
      expires_at: new Date(Date.now() + 86400000).toISOString()});
    const restricted = await send();
    assert(restricted.status === 403);
    assert((await restricted.json() as {code?: string}).code === 'SANCTIONED');
    assert(fake.rpcCalls.filter((c) => c === 'send_match_chat').length === 1,
      'restricted send never reaches the RPC');
    // Expired restriction: allowed again.
    fake.sanctions[0].expires_at = new Date(Date.now() - 1000).toISOString();
    assert((await send()).status === 200, 'expired sanction does not block');
    // A warning never blocks chat.
    fake.sanctions.push({user_id: PLAYER, action: 'warning', active: true, expires_at: null});
    assert((await send()).status === 200, 'warning does not block chat');
  });
});

Deno.test('ADM-FR-014/028 suspension blocks room join and create with 403 SANCTIONED', async () => {
  await withPlayFake(async (fake) => {
    fake.sanctions.push({user_id: PLAYER, action: 'suspension', active: true,
      expires_at: new Date(Date.now() + 86400000).toISOString()});
    const joined = await room(req(PLAYER, {operation: 'join', code: 'ABC123'}));
    assert(joined.status === 403);
    assert((await joined.json() as {code?: string}).code === 'SANCTIONED');
    const created = await room(req(PLAYER, {operation: 'create', playerCount: 2, mode: 'individual'}));
    assert(created.status === 403);
    assert((await created.json() as {code?: string}).code === 'SANCTIONED');
    assert(!fake.rpcCalls.includes('join_private_room') && !fake.rpcCalls.includes('create_private_room'),
      'suspended player never reaches the room RPCs');
    // Chat restriction alone does not block rooms.
    fake.sanctions[0].action = 'chat_restriction';
    const allowed = await room(req(PLAYER, {operation: 'join', code: 'ABC123'}));
    assert(allowed.status === 200, `chat-restricted join: ${allowed.status}`);
    assert(fake.rpcCalls.includes('join_private_room'));
  });
});
