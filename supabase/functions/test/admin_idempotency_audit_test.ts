// Admin idempotency / audit / LAST_OWNER dev-stack tests
// (AT-ADM-09, AT-ADM-15, AT-ADM-20, AT-ADM-11 — dev-stack halves).
//
// In-memory PostgREST/RPC fake following the security_test.ts pattern
// (stubbed globalThis.fetch, no live database, no real keys). Unlike the
// looser fakes in security_test.ts / admin_enforcement_test.ts, this fake
// mirrors the SQL in supabase/migrations/202611210003_admin.sql,
// 202611240002_admin_sanctions.sql and 202611290002_admin_enforcement.sql
// faithfully for the mutation RPCs under test:
//   * RPC parameter names are validated exactly like PostgREST
//     (unknown/missing parameter -> PGRST202), so a handler/SQL parameter
//     drift fails here instead of only failing live.
//   * Idempotency: admin_audit is looked up by action_id BEFORE the
//     version check; an identical retry returns the stored receipt with
//     no second business write and no second audit row; reusing the
//     action_id for a different payload raises ACTION_ID_REUSED.
//   * Version guards (STALE_REPORT / STALE_SANCTION / STALE_ROLE) run
//     only for fresh action ids.
//   * Every allowed mutation writes exactly one admin_audit row with
//     actor/action/target/reason/outcome/occurred_at; note bodies and
//     reauthentication passwords never enter the audit row.
//   * admin_change_role LAST_OWNER: self-demotion of the final active
//     owner is rejected (mock-level mirror of the SQL owner count; the
//     real SQL still needs a live/PGlite run — see AT-ADM-11).
//
// Run: deno test --allow-env --allow-read --allow-net \
//   supabase/functions/test/admin_idempotency_audit_test.ts
import {handle as admin} from '../admin/index.ts';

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
const ACT1 = '88888888-8888-4888-8888-888888888888';
const ACT2 = '99999999-9999-4999-8999-999999999999';
const ACT3 = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const ACT4 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const NOTE_BODY = 'CONFIDENTIAL-NOTE-BODY-123';

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const rpcError = (message: string) => new Response(JSON.stringify({message}), {status: 400});
const req = (user: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${user}`}, body: JSON.stringify(data),
});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
const trim = (value: unknown) => String(value ?? '').trim();

// Exact RPC parameter names from the migration SQL. PostgREST rejects a
// call whose JSON keys do not match the function signature; the fake does
// the same so handler/SQL drift is caught in the dev stack.
const RPC_PARAMS: Record<string, string[]> = {
  admin_review_report: ['p_staff', 'p_report', 'p_expected', 'p_status', 'p_reason', 'p_action'],
  admin_sanction_player: ['p_staff', 'p_target', 'p_action', 'p_reason', 'p_action_id', 'p_duration_days', 'p_expected'],
  admin_change_role: ['p_staff', 'p_target', 'p_role', 'p_reason', 'p_action_id', 'p_expected'],
  admin_add_report_note: ['p_staff', 'p_report', 'p_body', 'p_action_id'],
  admin_log_denied: ['p_actor', 'p_action', 'p_target', 'p_reason', 'p_action_id'],
};

type StaffRow = {user_id: string; role: string; active: boolean; version: number};
type ReportRow = {id: string; target_id: string; status: string; assigned_staff: string | null; version: number};
type SanctionRow = {user_id: string; action: string; reason: string; expires_at: string | null; active: boolean; action_id: string};
type AuditRow = {
  action_id: string; actor_id: string; action: string; target: string;
  reason: string; details: Record<string, unknown>; outcome: string; occurred_at: string;
};
type NoteRow = {id: string; report_id: string; author_id: string; body: string};

function makeFake() {
  const staff: StaffRow[] = [
    {user_id: OWNER, role: 'owner_admin', active: true, version: 0},
    {user_id: MOD, role: 'moderator', active: true, version: 0},
    {user_id: MOD2, role: 'moderator', active: true, version: 0},
  ];
  const reports: ReportRow[] = [
    {id: REPORT, target_id: PLAYER, status: 'open', assigned_staff: null, version: 0},
  ];
  const profiles = new Set([OWNER, MOD, PLAYER]);
  const sanctions: SanctionRow[] = [];
  const audit: AuditRow[] = [];
  const notes: NoteRow[] = [];
  const rpcCalls: {path: string; body: Record<string, unknown>}[] = [];
  let seq = 0;
  const stamp = () => new Date(Date.UTC(2026, 10, 28) + (++seq) * 1000).toISOString();
  const auditByAction = (actionId: string) => audit.find((r) => r.action_id === actionId);
  const writeAudit = (row: Omit<AuditRow, 'occurred_at' | 'outcome'> & {outcome?: string}) => {
    audit.push({...row, outcome: row.outcome ?? 'allowed', occurred_at: stamp()});
  };
  const staffOf = (userId: string) => staff.find((s) => s.user_id === userId && s.active);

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
      return payload.password === 'owner-password' && String(payload.email).startsWith('1111')
        ? json({user: {id: OWNER}})
        : json({message: 'invalid'}, 400);
    }
    const payload = options?.body ? JSON.parse(String(options.body)) as Record<string, unknown> : null;
    if (path.endsWith('/rest/v1/admin_accounts') && method === 'GET') {
      const userId = (q.get('user_id') ?? '').replace(/^eq\./, '');
      if (userId) {
        return json(copy(staff.filter((s) => s.user_id === userId && s.active).map((s) => ({role: s.role}))));
      }
      return json(copy(staff));
    }
    if (path.endsWith('/rest/v1/admin_audit') && method === 'GET') {
      let rows = [...audit].sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));
      const actor = (q.get('actor_id') ?? '').replace(/^eq\./, '');
      const action = (q.get('action') ?? '').replace(/^eq\./, '');
      const gte = (q.get('occurred_at') ?? '');
      if (actor) rows = rows.filter((r) => r.actor_id === actor);
      if (action) rows = rows.filter((r) => r.action === action);
      void gte;
      if ((q.get('select') ?? '') === 'id') return json(rows.map((r) => ({id: r.action_id})));
      const offset = Number(q.get('offset') ?? 0);
      const limit = Number(q.get('limit') ?? rows.length);
      return json(copy(rows.slice(offset, offset + limit).map((r) => ({
        actor_id: r.actor_id, action: r.action, target: r.target,
        reason: r.reason, outcome: r.outcome, occurred_at: r.occurred_at,
      }))));
    }
    if (path.includes('/rest/v1/rpc/') && method === 'POST' && payload) {
      const fn = path.split('/rpc/')[1];
      rpcCalls.push({path, body: payload});
      const expected = RPC_PARAMS[fn];
      if (expected) {
        const keys = Object.keys(payload).sort();
        if (JSON.stringify(keys) !== JSON.stringify([...expected].sort())) {
          return json({code: 'PGRST202',
            message: `Could not find the function public.${fn}(${keys.join(', ')}) in the schema cache`}, 404);
        }
      }
      // admin_review_report (202611210003): staff -> status -> report +
      // moderator scope -> idempotency -> STALE_REPORT -> update + audit.
      if (fn === 'admin_review_report') {
        const actor = staffOf(String(payload.p_staff));
        if (!actor) return rpcError('ACCESS_DENIED');
        if (!['reviewed', 'resolved'].includes(String(payload.p_status))) return rpcError('INVALID_STATUS');
        const report = reports.find((r) => r.id === payload.p_report);
        if (!report || (actor.role === 'moderator' && report.assigned_staff !== payload.p_staff)) {
          return rpcError('ACCESS_DENIED');
        }
        const previous = auditByAction(String(payload.p_action));
        if (previous) {
          if (previous.actor_id !== payload.p_staff || previous.action !== 'review_report' ||
              previous.target !== String(payload.p_report) ||
              previous.details.status !== payload.p_status || previous.reason !== trim(payload.p_reason)) {
            return rpcError('ACTION_ID_REUSED');
          }
          return json(copy(previous.details));
        }
        if (report.version !== payload.p_expected) return rpcError('STALE_REPORT');
        report.status = String(payload.p_status);
        report.version += 1;
        const receipt = {status: payload.p_status, version: Number(payload.p_expected) + 1};
        writeAudit({action_id: String(payload.p_action), actor_id: String(payload.p_staff),
          action: 'review_report', target: String(payload.p_report),
          reason: trim(payload.p_reason), details: receipt});
        return json(copy(receipt));
      }
      // admin_sanction_player (202611290002, 7-arg): staff -> scope ->
      // action/duration -> profile -> idempotency -> STALE_SANCTION.
      if (fn === 'admin_sanction_player') {
        const actor = staffOf(String(payload.p_staff));
        if (!actor) return rpcError('ACCESS_DENIED');
        if (actor.role === 'moderator' &&
            !reports.some((r) => r.target_id === payload.p_target && r.assigned_staff === payload.p_staff)) {
          return rpcError('ACCESS_DENIED');
        }
        if (!['warning', 'chat_restriction', 'suspension'].includes(String(payload.p_action))) {
          return rpcError('INVALID_ACTION');
        }
        let expires: string | null = null;
        if (payload.p_action === 'warning') {
          if (payload.p_duration_days !== null) return rpcError('INVALID_DURATION');
        } else {
          const days = payload.p_duration_days;
          if (typeof days !== 'number' || days < 1 || days > 365) return rpcError('INVALID_DURATION');
          expires = new Date(Date.now() + days * 86400000).toISOString();
        }
        if (!profiles.has(String(payload.p_target))) return rpcError('PLAYER_NOT_FOUND');
        const previous = auditByAction(String(payload.p_action_id));
        if (previous) {
          if (previous.actor_id !== payload.p_staff || previous.action !== 'sanction_player' ||
              previous.target !== String(payload.p_target) ||
              previous.details.sanction !== payload.p_action || previous.reason !== trim(payload.p_reason)) {
            return rpcError('ACTION_ID_REUSED');
          }
          return json(copy(previous.details));
        }
        const currentVersion = sanctions.filter((s) => s.user_id === payload.p_target).length;
        if (currentVersion !== payload.p_expected) return rpcError('STALE_SANCTION');
        sanctions.push({user_id: String(payload.p_target), action: String(payload.p_action),
          reason: trim(payload.p_reason), expires_at: expires, active: true,
          action_id: String(payload.p_action_id)});
        const receipt = {sanction: payload.p_action, target: String(payload.p_target),
          expires_at: expires, active: true, version: Number(payload.p_expected) + 1};
        writeAudit({action_id: String(payload.p_action_id), actor_id: String(payload.p_staff),
          action: 'sanction_player', target: String(payload.p_target),
          reason: trim(payload.p_reason), details: receipt});
        return json(copy(receipt));
      }
      // admin_change_role (202611240002): owner staff -> role -> target ->
      // idempotency -> STALE_ROLE -> LAST_OWNER (self-demotion only).
      if (fn === 'admin_change_role') {
        const actor = staffOf(String(payload.p_staff));
        if (!actor || actor.role !== 'owner_admin') return rpcError('ACCESS_DENIED');
        if (!['owner_admin', 'moderator'].includes(String(payload.p_role))) return rpcError('INVALID_ROLE');
        const target = staff.find((s) => s.user_id === payload.p_target);
        if (!target) return rpcError('STAFF_NOT_FOUND');
        const previous = auditByAction(String(payload.p_action_id));
        if (previous) {
          if (previous.actor_id !== payload.p_staff || previous.action !== 'change_role' ||
              previous.target !== String(payload.p_target) ||
              previous.details.role !== payload.p_role || previous.reason !== trim(payload.p_reason)) {
            return rpcError('ACTION_ID_REUSED');
          }
          return json(copy(previous.details));
        }
        if (target.version !== payload.p_expected) return rpcError('STALE_ROLE');
        if (payload.p_target === payload.p_staff && payload.p_role !== 'owner_admin') {
          const otherOwners = staff.filter((s) =>
            s.role === 'owner_admin' && s.active && s.user_id !== payload.p_staff).length;
          if (otherOwners === 0) return rpcError('LAST_OWNER');
        }
        target.role = String(payload.p_role);
        target.version += 1;
        const receipt = {role: payload.p_role, target: String(payload.p_target),
          version: Number(payload.p_expected) + 1};
        writeAudit({action_id: String(payload.p_action_id), actor_id: String(payload.p_staff),
          action: 'change_role', target: String(payload.p_target),
          reason: trim(payload.p_reason), details: receipt});
        return json(copy(receipt));
      }
      // admin_add_report_note (202611290002): audited WITHOUT the body.
      if (fn === 'admin_add_report_note') {
        const actor = staffOf(String(payload.p_staff));
        if (!actor) return rpcError('ACCESS_DENIED');
        if (trim(payload.p_body).length < 1 || String(payload.p_body).length > 1000) return rpcError('INVALID_NOTE');
        const report = reports.find((r) => r.id === payload.p_report);
        if (!report || (actor.role === 'moderator' && report.assigned_staff !== payload.p_staff)) {
          return rpcError('ACCESS_DENIED');
        }
        const previous = auditByAction(String(payload.p_action_id));
        if (previous) {
          if (previous.actor_id !== payload.p_staff || previous.action !== 'add_note' ||
              previous.target !== String(payload.p_report)) return rpcError('ACTION_ID_REUSED');
          return json(copy(previous.details));
        }
        const noteId = `note-${notes.length + 1}`;
        notes.push({id: noteId, report_id: String(payload.p_report),
          author_id: String(payload.p_staff), body: trim(payload.p_body)});
        const receipt = {note_id: noteId, report_id: String(payload.p_report)};
        writeAudit({action_id: String(payload.p_action_id), actor_id: String(payload.p_staff),
          action: 'add_note', target: String(payload.p_report),
          reason: 'Internal case note', details: receipt});
        return json(copy(receipt));
      }
      if (fn === 'admin_log_denied') {
        if (!auditByAction(String(payload.p_action_id))) {
          writeAudit({action_id: String(payload.p_action_id), actor_id: String(payload.p_actor),
            action: String(payload.p_action), target: String(payload.p_target ?? ''),
            reason: trim(payload.p_reason) || 'Denied admin call',
            details: {outcome: 'denied'}, outcome: 'denied'});
        }
        return json(null, 204);
      }
      return json({ok: true});
    }
    return json([]);
  };
  return {staff, reports, sanctions, audit, notes, rpcCalls, fetch};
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

async function adminCall(user: string, data: Record<string, unknown>) {
  const res = await admin(req(user, data));
  return {status: res.status, body: await res.json() as Record<string, unknown> & {code?: string}};
}

Deno.test('AT-ADM-09 reviewReport double-submit returns the same receipt, one write, one audit row', async () => {
  await withFake(async (fake) => {
    const payload = {operation: 'reviewReport', id: REPORT, actionId: ACT1,
      expectedVersion: 0, decision: 'resolved', reason: 'reviewed evidence'};
    const first = await adminCall(OWNER, payload);
    assert(first.status === 200, `first review: ${first.status} ${JSON.stringify(first.body)}`);
    assert(JSON.stringify(first.body.result) === JSON.stringify({status: 'resolved', version: 1}),
      `receipt: ${JSON.stringify(first.body.result)}`);
    // Exact retry (double-click / network retry): the stored receipt is
    // returned even though expectedVersion 0 is now stale — idempotency
    // is checked before the version guard, per the SQL.
    const retry = await adminCall(OWNER, payload);
    assert(retry.status === 200, `retry review: ${retry.status}`);
    assert(JSON.stringify(retry.body.result) === JSON.stringify(first.body.result),
      'retry returns the identical receipt');
    assert(fake.reports[0].version === 1 && fake.reports[0].status === 'resolved',
      'report written exactly once');
    assert(fake.audit.filter((r) => r.action_id === ACT1).length === 1, 'exactly one audit row');
    // Same action id, different decision: rejected, still no second write.
    const reused = await adminCall(OWNER, {...payload, decision: 'reviewed'});
    assert(reused.status === 409 && reused.body.code === 'ACTION_ID_REUSED',
      `reuse: ${reused.status} ${reused.body.code}`);
    assert(fake.reports[0].version === 1, 'reuse attempt wrote nothing');
    assert(fake.audit.length === 1, 'reuse attempt added no audit row');
    // Fresh action id with the stale version: the version guard fires.
    const stale = await adminCall(OWNER, {...payload, actionId: ACT2});
    assert(stale.status === 409 && stale.body.code === 'STALE_REPORT',
      `stale: ${stale.status} ${stale.body.code}`);
  });
});

Deno.test('AT-ADM-09 sanction double-submit records one sanction and one audit row', async () => {
  await withFake(async (fake) => {
    const payload = {operation: 'sanction', id: PLAYER, action: 'warning',
      reason: 'first warning', actionId: ACT1, expectedVersion: 0};
    const first = await adminCall(OWNER, payload);
    assert(first.status === 200, `first sanction: ${first.status} ${JSON.stringify(first.body)}`);
    const retry = await adminCall(OWNER, payload);
    assert(retry.status === 200, `retry sanction: ${retry.status}`);
    assert(JSON.stringify(retry.body.result) === JSON.stringify(first.body.result),
      'retry returns the identical sanction receipt');
    assert(fake.sanctions.length === 1, 'exactly one sanction recorded');
    assert(fake.audit.filter((r) => r.action_id === ACT1).length === 1, 'exactly one audit row');
    const reused = await adminCall(OWNER, {operation: 'sanction', id: PLAYER,
      action: 'chat_restriction', reason: 'first warning', actionId: ACT1,
      expectedVersion: 0, durationDays: 3});
    assert(reused.status === 409 && reused.body.code === 'ACTION_ID_REUSED',
      `reuse: ${reused.status} ${reused.body.code}`);
    assert(fake.sanctions.length === 1, 'reuse attempt recorded no second sanction');
    // Fresh action id, stale sanction-count version: STALE_SANCTION.
    const stale = await adminCall(OWNER, {...payload, actionId: ACT2, reason: 'second warning'});
    assert(stale.status === 409 && stale.body.code === 'STALE_SANCTION',
      `stale: ${stale.status} ${stale.body.code}`);
    assert(fake.sanctions.length === 1, 'stale attempt recorded nothing');
  });
});

Deno.test('AT-ADM-15 changeRole double-submit applies once; STALE_ROLE and reuse surface as 409', async () => {
  await withFake(async (fake) => {
    const payload = {operation: 'changeRole', id: MOD, role: 'owner_admin',
      reason: 'promoting moderator', actionId: ACT1, expectedVersion: 0,
      password: 'owner-password'};
    const first = await adminCall(OWNER, payload);
    assert(first.status === 200, `first changeRole: ${first.status} ${JSON.stringify(first.body)}`);
    assert(JSON.stringify(first.body.result) ===
      JSON.stringify({role: 'owner_admin', target: MOD, version: 1}),
      `receipt: ${JSON.stringify(first.body.result)}`);
    const retry = await adminCall(OWNER, payload);
    assert(retry.status === 200, `retry changeRole: ${retry.status} ${JSON.stringify(retry.body)}`);
    assert(JSON.stringify(retry.body.result) === JSON.stringify(first.body.result),
      'retry returns the identical role receipt (not STALE_ROLE)');
    assert(fake.staff.find((s) => s.user_id === MOD)?.version === 1, 'role version bumped once');
    assert(fake.audit.filter((r) => r.action_id === ACT1).length === 1, 'exactly one audit row');
    const reused = await adminCall(OWNER, {...payload, role: 'moderator'});
    assert(reused.status === 409 && reused.body.code === 'ACTION_ID_REUSED',
      `reuse: ${reused.status} ${reused.body.code}`);
    const stale = await adminCall(OWNER, {...payload, actionId: ACT2, reason: 'stale retry'});
    assert(stale.status === 409 && stale.body.code === 'STALE_ROLE',
      `stale: ${stale.status} ${stale.body.code}`);
    assert(fake.staff.find((s) => s.user_id === MOD)?.version === 1, 'no extra version bump');
    // The reauthentication password never reaches the RPC or the audit log.
    const rpc = fake.rpcCalls.find((c) => c.path.includes('admin_change_role'));
    assert(rpc && !('password' in rpc.body), 'password never reaches the RPC payload');
    assert(!JSON.stringify(fake.audit).includes('owner-password'), 'password absent from audit');
  });
});

Deno.test('AT-ADM-20 mutations write attributable audit rows with no secrets or message bodies', async () => {
  await withFake(async (fake) => {
    assert((await adminCall(OWNER, {operation: 'sanction', id: PLAYER, action: 'warning',
      reason: 'first warning', actionId: ACT1, expectedVersion: 0})).status === 200);
    assert((await adminCall(OWNER, {operation: 'addNote', id: REPORT,
      note: NOTE_BODY, actionId: ACT2})).status === 200);
    assert((await adminCall(OWNER, {operation: 'changeRole', id: MOD, role: 'owner_admin',
      reason: 'promoting moderator', actionId: ACT3, expectedVersion: 0,
      password: 'owner-password'})).status === 200);
    assert(fake.audit.length === 3, `audit rows: ${fake.audit.length}`);
    for (const row of fake.audit) {
      for (const key of ['actor_id', 'action', 'target', 'reason', 'occurred_at', 'outcome']) {
        assert(key in row && String(row[key as keyof AuditRow]).length > 0, `audit row carries ${key}`);
      }
      assert(row.actor_id === OWNER && row.outcome === 'allowed', 'allowed outcome, owner actor');
      assert(!Number.isNaN(Date.parse(row.occurred_at)), 'occurred_at is a timestamp');
    }
    const byAction = Object.fromEntries(fake.audit.map((r) => [r.action, r]));
    assert(byAction.sanction_player.target === PLAYER && byAction.sanction_player.reason === 'first warning');
    assert(byAction.change_role.target === MOD && byAction.change_role.reason === 'promoting moderator');
    // The note audit records THAT a note was added, never the body.
    assert(byAction.add_note.reason === 'Internal case note');
    assert(fake.notes.length === 1 && fake.notes[0].body === NOTE_BODY, 'note stored in report_notes');
    const serialized = JSON.stringify(fake.audit);
    assert(!serialized.includes(NOTE_BODY), 'note body absent from audit log');
    assert(!serialized.includes('owner-password'), 'reauth password absent from audit log');
    for (const forbidden of ['"password"', '"token"', '"secret"', '"body"']) {
      assert(!serialized.toLowerCase().includes(forbidden), `audit has no ${forbidden} field`);
    }
    // The filtered audit read (AT-ADM-20 console half) returns the same
    // attributable fields through the handler.
    const filtered = await adminCall(OWNER, {operation: 'audit', actor: OWNER, action: 'sanction_player'});
    assert(filtered.status === 200, `audit read: ${filtered.status}`);
    const rows = filtered.body.rows as Record<string, unknown>[];
    assert(rows.length === 1 && rows[0].action === 'sanction_player' && rows[0].target === PLAYER);
    assert(rows[0].actor_id === OWNER && rows[0].reason === 'first warning' && 'occurred_at' in rows[0]);
    assert(!JSON.stringify(rows).includes(NOTE_BODY), 'filtered read carries no note body');
    // Denied calls are attributable too (outcome=denied), and a moderator
    // audit read stays scoped to the moderator's own entries. MOD2 is
    // used here because MOD was promoted to owner_admin above.
    assert((await adminCall(MOD2, {operation: 'revenue'})).status === 403);
    const denied = fake.audit.find((r) => r.outcome === 'denied');
    assert(denied && denied.actor_id === MOD2 && denied.action === 'revenue', 'denied row recorded');
    const modAudit = await adminCall(MOD2, {operation: 'audit'});
    assert(modAudit.status === 200);
    const modRows = modAudit.body.rows as Record<string, unknown>[];
    assert(modRows.length === 1 && modRows[0].actor_id === MOD2, 'moderator sees only own audit rows');
  });
});

Deno.test('AT-ADM-11 final owner cannot demote themselves (mock-level LAST_OWNER mirror)', async () => {
  await withFake(async (fake) => {
    // OWNER is the only active owner_admin: self-demotion is rejected.
    const blocked = await adminCall(OWNER, {operation: 'changeRole', id: OWNER,
      role: 'moderator', reason: 'stepping down', actionId: ACT1, expectedVersion: 0,
      password: 'owner-password'});
    assert(blocked.status === 409 && blocked.body.code === 'LAST_OWNER',
      `last owner: ${blocked.status} ${blocked.body.code}`);
    assert(fake.staff.find((s) => s.user_id === OWNER)?.role === 'owner_admin', 'role unchanged');
    assert(fake.staff.find((s) => s.user_id === OWNER)?.version === 0, 'version unchanged');
    assert(fake.audit.filter((r) => r.action_id === ACT1).length === 0, 'rejection wrote no audit row');
    // With a second active owner in place, the same demotion is allowed.
    assert((await adminCall(OWNER, {operation: 'changeRole', id: MOD, role: 'owner_admin',
      reason: 'second owner', actionId: ACT2, expectedVersion: 0,
      password: 'owner-password'})).status === 200);
    const allowed = await adminCall(OWNER, {operation: 'changeRole', id: OWNER,
      role: 'moderator', reason: 'stepping down', actionId: ACT3, expectedVersion: 0,
      password: 'owner-password'});
    assert(allowed.status === 200, `demotion with second owner: ${allowed.status}`);
    assert(fake.staff.find((s) => s.user_id === OWNER)?.role === 'moderator');
    // Demoting another owner while the caller remains owner is allowed
    // by the SQL rule (the caller is still an owner afterwards).
    void ACT4;
  });
});
