// AT-ADM-05 dev-stack: admin user directory pages 100+ users in
// bounded stable pages with only safe fields (ADM-FR-006/007). The
// fake mirrors admin_list_profiles (202611290002): 25-row pages,
// display_name/user_id/created_at/sanction_state only.
// Run: deno test --allow-env supabase/functions/test/
import {handle as admin} from '../admin/index.ts';

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const OWNER = '11111111-1111-4111-8111-111111111111';
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const req = (data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${OWNER}`}, body: JSON.stringify(data),
});

// 120 fixture profiles, ids stable and sortable by insertion order.
const PROFILES = Array.from({length: 120}, (_, i) => ({
  user_id: `99999999-9999-4999-8999-${String(i).padStart(12, '0')}`,
  display_name: `Player ${String(i).padStart(3, '0')}`,
  created_at: '2026-11-01T00:00:00Z',
  sanction_state: 'clear',
}));

Deno.test('AT-ADM-05 user search pages 120 users in bounded stable pages', async () => {
  const original = globalThis.fetch;
  const offsets: number[] = [];
  globalThis.fetch = async (url, options) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const method = options?.method ?? 'GET';
    if (path.endsWith('/auth/v1/user')) return json({id: OWNER});
    if (path.endsWith('/rest/v1/admin_accounts') && method === 'GET') {
      return json([{role: 'owner_admin'}]);
    }
    if (path.endsWith('/rest/v1/rpc/admin_list_profiles') && method === 'POST') {
      const payload = JSON.parse(String(options?.body ?? '{}'));
      offsets.push(payload.p_offset);
      return json(PROFILES.slice(payload.p_offset, payload.p_offset + 25));
    }
    throw Error(`Unexpected request: ${method} ${path}`);
  };
  try {
    const page1 = await admin(req({operation: 'users', offset: 0, query: '', status: 'all'}));
    assert(page1.status === 200, `page1 ${page1.status} ${await page1.clone().text()}`);
    const body1 = await page1.json() as {rows: typeof PROFILES; hasMore: boolean};
    assert(body1.rows.length === 25, `page1 rows ${body1.rows.length}`);
    assert(body1.hasMore === true, 'page1 hasMore');
    assert(body1.rows[0].display_name === 'Player 000');
    // Only safe directory fields reach the console (ADM-FR-007).
    for (const row of body1.rows) {
      assert(Object.keys(row).sort().join(',') ===
        'created_at,display_name,sanction_state,user_id',
        `unsafe fields ${Object.keys(row)}`);
    }
    const page5 = await admin(req({operation: 'users', offset: 100, query: '', status: 'all'}));
    const body5 = await page5.json() as {rows: typeof PROFILES; hasMore: boolean};
    assert(body5.rows.length === 20, `page5 rows ${body5.rows.length}`);
    assert(body5.hasMore === false, 'final page hasMore false');
    assert(body5.rows[0].display_name === 'Player 100');
    assert(body5.rows[19].display_name === 'Player 119');
    const beyond = await admin(req({operation: 'users', offset: 125, query: '', status: 'all'}));
    const bodyBeyond = await beyond.json() as {rows: unknown[]; hasMore: boolean};
    assert(bodyBeyond.rows.length === 0 && bodyBeyond.hasMore === false);
    // The handler probes exactly one page ahead for hasMore.
    assert(offsets.join(',') === '0,25,100,125', `offsets ${offsets}`);
    // Invalid filters are rejected before any RPC call.
    const bad = await admin(req({operation: 'users', offset: 0, query: '', status: 'bogus'}));
    assert(bad.status === 400 && (await bad.json()).code === 'INVALID_FILTER');
    const long = await admin(req({operation: 'users', offset: 0, query: 'x'.repeat(65), status: 'all'}));
    assert(long.status === 400 && (await long.json()).code === 'INVALID_FILTER');
  } finally {
    globalThis.fetch = original;
  }
});
