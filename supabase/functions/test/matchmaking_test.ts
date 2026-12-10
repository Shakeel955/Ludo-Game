// Matchmaking edge-function tests (FR-010/017/018) with an in-memory
// PostgREST fake, following the security_test.ts pattern: stubbed
// globalThis.fetch, no live database, no real keys.
// Run: deno test --allow-env supabase/functions/test/
import {handle as matchmaking} from '../matchmaking/index.ts';

const assert = (condition: unknown, message = 'Assertion failed') => {
  if (!condition) throw Error(message);
};
Deno.env.set('SUPABASE_URL', 'http://localhost:54321');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'fixture-only-not-a-real-service-key');

const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const D = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const E = 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee';
const F = 'ffffffff-ffff-4fff-8fff-ffffffffffff';
const G = '11111111-1111-4111-8111-111111111111';
const H = '22222222-2222-4222-8222-222222222222';
const KNOWN = new Set([A, B, C, D, E, F, G, H]);

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), {status});
const req = (user: string, data: unknown) => new Request('http://localhost/function', {
  method: 'POST', headers: {authorization: `Bearer ${user}`}, body: JSON.stringify(data),
});
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

type TicketRow = {
  id: string; user_id: string; mode: string; seat_count: number;
  human_seats: number; ai_seats: number; friend_id: string | null;
  friend_name: string | null; status: string; match_id: string | null;
  timeout_seconds: number; created_at: string; expires_at: string;
};
type SeatRow = {user_id: string; color: string; team: number | null; is_ai: boolean; is_friend: boolean};
type MatchRow = {id: string; mode: string; seat_count: number; seats: SeatRow[]};

function makeFake() {
  const tickets: TicketRow[] = [];
  const matches: MatchRow[] = [];
  const busy = new Set<string>(); // users seated in a waiting/playing room
  let seq = 0;
  const base = Date.now();
  const stamp = () => new Date(base + (++seq) * 1000).toISOString();
  const fetch = async (url: string | URL | Request, options?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname;
    const q = u.searchParams;
    const method = options?.method ?? 'GET';
    if (path.endsWith('/rest/v1/room_members') && method === 'GET') {
      const user = (q.get('user_id') ?? '').replace(/^eq\./, '');
      return json(busy.has(user) ? [{room_id: 'room-1', rooms: {status: 'playing'}}] : []);
    }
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
    // Expire overdue searching tickets (PATCH ...?status=eq.searching&expires_at=lt.<now>).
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
    // This handler runs synchronously, so a claim is atomic in the fake
    // just as the single UPDATE is atomic in Postgres.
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
      // tryMatch listing: searching only, oldest first.
      return json(copy(tickets.filter((t) => t.status === 'searching')
        .sort((a, b) => a.created_at.localeCompare(b.created_at))));
    }
    if (path.endsWith('/rest/v1/matchmaking_matches') && method === 'POST') {
      const row: MatchRow = {
        id: crypto.randomUUID(), mode: payload.mode,
        seat_count: payload.seat_count, seats: payload.seats,
      };
      matches.push(row);
      return json([copy(row)], 201);
    }
    if (path.endsWith('/rest/v1/matchmaking_matches') && method === 'GET') {
      const id = (q.get('id') ?? '').replace(/^eq\./, '');
      return json(copy(matches.filter((m) => m.id === id)));
    }
    throw Error(`Unexpected request: ${method} ${path}?${q.toString()}`);
  };
  return {tickets, matches, busy, fetch};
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

type TicketView = {id: string; status: string; match_id: string | null; mode: string};
type EnqueueBody = {ticket: TicketView; match?: {id: string; seats: SeatRow[]}};

async function enqueue(user: string, data: Record<string, unknown>) {
  const res = await matchmaking(req(user, {operation: 'enqueue', ...data}));
  return {status: res.status, body: await res.json() as EnqueueBody & {code?: string}};
}
async function statusOf(user: string, ticketId: string) {
  const res = await matchmaking(req(user, {operation: 'status', ticketId}));
  return {status: res.status, body: await res.json() as EnqueueBody & {code?: string}};
}

Deno.test('Matchmaking rejects invalid seat requests with 400 and creates no ticket', async () => {
  await withFake(async (fake) => {
    const cases: Array<[string, Record<string, unknown>]> = [
      // Sathi with an AI seat (Sathi is four humans, never AI).
      [A, {mode: 'sathi', seatCount: 4, humanSeats: 3, aiSeats: 1}],
      // AI-only Individual (no human seat at all).
      [A, {mode: 'individual', seatCount: 2, humanSeats: 0, aiSeats: 2}],
      // Seat-sum mismatch.
      [A, {mode: 'individual', seatCount: 4, humanSeats: 2, aiSeats: 1}],
      // Self as friend.
      [A, {mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0, friendId: A}],
      // friendId on Individual.
      [A, {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0, friendId: B}],
      // Unknown mode / seat count outside 2-4.
      [A, {mode: 'teams', seatCount: 2, humanSeats: 2, aiSeats: 0}],
      [A, {mode: 'individual', seatCount: 5, humanSeats: 5, aiSeats: 0}],
    ];
    for (const [user, data] of cases) {
      const res = await enqueue(user, data);
      assert(res.status === 400, `expected 400 for ${JSON.stringify(data)}, got ${res.status}`);
      assert(res.body.code === 'INVALID_REQUEST', `expected INVALID_REQUEST, got ${res.body.code}`);
    }
    assert(fake.tickets.length === 0, 'invalid requests must not create tickets');
    assert(fake.matches.length === 0, 'invalid requests must not create matches');
  });
});

Deno.test('Matchmaking double-enqueue returns 409 ALREADY_SEARCHING', async () => {
  await withFake(async (fake) => {
    const first = await enqueue(A, {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0});
    assert(first.status === 200, `first enqueue ${first.status}`);
    assert(first.body.ticket.status === 'searching');
    const second = await enqueue(A, {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0});
    assert(second.status === 409, `second enqueue ${second.status}`);
    assert(second.body.code === 'ALREADY_SEARCHING', `code ${second.body.code}`);
    assert(fake.tickets.length === 1, 'only one active ticket per player');
  });
});

Deno.test('Player seated in a live room cannot enqueue (409 ALREADY_IN_ROOM)', async () => {
  await withFake(async (fake) => {
    fake.busy.add(A);
    const blocked = await enqueue(A, {mode: 'individual', seatCount: 3, humanSeats: 2, aiSeats: 1});
    assert(blocked.status === 409, `status ${blocked.status}`);
    assert(blocked.body.code === 'ALREADY_IN_ROOM', `code ${blocked.body.code}`);
    // The partner is never paired with the busy player, so no match
    // can be stranded without a room.
    const partner = await enqueue(B, {mode: 'individual', seatCount: 3, humanSeats: 2, aiSeats: 1});
    assert(partner.status === 200 && partner.body.ticket.status === 'searching');
    assert(fake.tickets.length === 1 && fake.matches.length === 0);
  });
});

Deno.test('Individual 2H+1AI forms only with two humans and exactly one AI seat', async () => {
  await withFake(async (fake) => {
    const spec = {mode: 'individual', seatCount: 3, humanSeats: 2, aiSeats: 1};
    const first = await enqueue(A, spec);
    assert(first.status === 200);
    assert(first.body.ticket.status === 'searching', 'one human alone must keep searching');
    assert(fake.matches.length === 0, 'no match with a single human ticket');
    const second = await enqueue(B, spec);
    assert(second.status === 200);
    assert(second.body.ticket.status === 'matched', 'second human completes the match');
    // Enqueue never embeds the match; seats come from status.
    assert(second.body.match === undefined, 'enqueue response must not embed match');
    assert(fake.matches.length === 1);
    const view = await statusOf(B, second.body.ticket.id);
    assert(view.status === 200);
    assert(view.body.ticket.status === 'matched');
    const seats = view.body.match?.seats ?? [];
    assert(seats.length === 3, `expected 3 seats, got ${seats.length}`);
    const humans = seats.filter((s) => !s.is_ai);
    const ais = seats.filter((s) => s.is_ai);
    assert(humans.length === 2, `expected 2 humans, got ${humans.length}`);
    assert(ais.length === 1, `expected exactly 1 AI seat, got ${ais.length}`);
    assert(ais[0].user_id === 'ai:yellow', `AI seat ${ais[0].user_id}`);
    assert(humans.map((s) => s.user_id).sort().join(',') === [A, B].sort().join(','));
    assert(seats.every((s) => s.team === null), 'Individual seats have no team');
    // The first player's ticket is matched to the same match.
    const firstView = await statusOf(A, first.body.ticket.id);
    assert(firstView.body.ticket.status === 'matched');
    assert(firstView.body.match?.id === view.body.match?.id);
  });
});

Deno.test('Sathi mutual party plus two solos forms with the party on Team A', async () => {
  await withFake(async (fake) => {
    const party = await enqueue(A, {
      mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0, friendId: F, friendName: 'Friend',
    });
    assert(party.status === 200);
    assert(party.body.ticket.status === 'searching');
    const solo1 = await enqueue(B, {mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0});
    assert(solo1.body.ticket.status === 'searching', 'unconsented invite + one solo cannot match');
    assert(fake.matches.length === 0);
    // Mutual consent: the invited friend enqueues naming the inviter back.
    const friend = await enqueue(F, {
      mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0, friendId: A, friendName: 'Inviter',
    });
    assert(friend.body.ticket.status === 'searching', 'party + one solo is only 3 humans');
    assert(fake.matches.length === 0);
    const solo2 = await enqueue(C, {mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0});
    assert(solo2.body.ticket.status === 'matched', 'mutual party + two solos makes four humans');
    assert(fake.matches.length === 1);
    const view = await statusOf(A, party.body.ticket.id);
    const seats = view.body.match?.seats ?? [];
    assert(seats.length === 4, `expected 4 seats, got ${seats.length}`);
    assert(seats.every((s) => !s.is_ai), 'Sathi never has AI seats');
    const byUser = new Map(seats.map((s) => [s.user_id, s]));
    assert(byUser.get(A)?.team === 0, 'inviter on Team A');
    assert(byUser.get(F)?.team === 0, 'consenting friend on Team A with inviter');
    assert(byUser.get(F)?.is_friend === true, 'friend seat flagged is_friend');
    assert(byUser.get(A)?.is_friend === false);
    assert(byUser.get(B)?.team === 1 && byUser.get(C)?.team === 1, 'solos on Team B');
    // Team A is Red + Yellow, Team B is Green + Blue (SRS §4.4).
    assert(byUser.get(A)?.color === 'red' && byUser.get(F)?.color === 'yellow');
    assert(byUser.get(B)?.color === 'green' && byUser.get(C)?.color === 'blue');
  });
});

Deno.test('Sathi one-sided invite never matches without friend consent', async () => {
  await withFake(async (fake) => {
    const solo = {mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0};
    const invite = await enqueue(A, {...solo, friendId: F, friendName: 'Friend'});
    assert(invite.body.ticket.status === 'searching');
    // Three solos arrive; counting the unconsented friend would make
    // four humans, but the friend never enqueued — no match may form.
    for (const u of [B, C, D]) {
      const s = await enqueue(u, solo);
      assert(s.body.ticket.status === 'searching');
    }
    assert(fake.matches.length === 0, 'one-sided invite must not form a match');
    // A fourth solo completes a match of solos only.
    const s4 = await enqueue(G, solo);
    assert(s4.body.ticket.status === 'matched');
    assert(fake.matches.length === 1);
    const seats = fake.matches[0].seats;
    assert(!seats.some((s) => s.user_id === A || s.user_id === F),
      'neither the inviter nor the unconsented friend may be seated');
    const inviteView = await statusOf(A, invite.body.ticket.id);
    assert(inviteView.body.ticket.status === 'searching', 'invite stays pending without consent');
    assert(inviteView.body.match === undefined);
  });
});

Deno.test('Sathi party is never split to fill a match', async () => {
  await withFake(async (fake) => {
    const solo = {mode: 'sathi', seatCount: 4, humanSeats: 4, aiSeats: 0};
    const s1 = await enqueue(A, solo);
    const s2 = await enqueue(B, solo);
    const s3 = await enqueue(C, solo);
    // Three solos (3 humans) + a mutual party of 2 would need 5 seats:
    // no match, and the party must not be split to fill the last seat.
    const party = await enqueue(D, {...solo, friendId: E, friendName: 'Pal'});
    const partyFriend = await enqueue(E, {...solo, friendId: D, friendName: 'Host'});
    assert(party.body.ticket.status === 'searching');
    assert(partyFriend.body.ticket.status === 'searching');
    assert(fake.matches.length === 0, 'party must not be split to complete four');
    for (const t of [s1, s2, s3]) assert(t.body.ticket.status === 'searching');
    // A fourth solo completes a match of solos; the party stays whole.
    const s4 = await enqueue(G, solo);
    assert(s4.body.ticket.status === 'matched');
    assert(fake.matches.length === 1);
    const seats = fake.matches[0].seats;
    assert(seats.length === 4);
    assert(!seats.some((s) => s.user_id === D || s.user_id === E),
      'neither party member may appear in the solo match');
    const partyView = await statusOf(D, party.body.ticket.id);
    assert(partyView.body.ticket.status === 'searching', 'party ticket remains searching, unsplit');
    assert(partyView.body.match === undefined);
  });
});

Deno.test('Concurrent matcher runs form exactly one match (atomic claim)', async () => {
  await withFake(async (fake) => {
    const spec = {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0};
    const a = await enqueue(A, spec);
    assert(a.body.ticket.status === 'searching');
    // Seed a second searching ticket directly so no match has formed
    // yet, then race two status polls: both run tryMatch over the same
    // two tickets, but the atomic claim lets only one form a match.
    const later = new Date(Date.now() + 5000).toISOString();
    fake.tickets.push({
      id: crypto.randomUUID(), user_id: B, mode: 'individual', seat_count: 2,
      human_seats: 2, ai_seats: 0, friend_id: null, friend_name: null,
      status: 'searching', match_id: null, timeout_seconds: 60,
      created_at: later, expires_at: new Date(Date.now() + 60000).toISOString(),
    });
    const bTicket = fake.tickets[fake.tickets.length - 1];
    const [ra, rb] = await Promise.all([
      statusOf(A, a.body.ticket.id),
      statusOf(B, bTicket.id),
    ]);
    assert(ra.status === 200 && rb.status === 200);
    assert(fake.matches.length === 1, `exactly one match, got ${fake.matches.length}`);
    const matched = fake.tickets.filter((t) => t.status === 'matched');
    assert(matched.length === 2, 'both tickets matched exactly once');
    assert(matched.every((t) => t.match_id === fake.matches[0].id),
      'both tickets point at the single match');
    assert(ra.body.ticket.status === 'matched' && rb.body.ticket.status === 'matched');
    // A racing poll may read its ticket in the brief window between the
    // atomic claim and the match_id write; the next poll (the client's
    // watch stream polls continuously) must show both players the same
    // single match.
    const [va, vb] = await Promise.all([
      statusOf(A, a.body.ticket.id),
      statusOf(B, bTicket.id),
    ]);
    assert(va.body.match?.id === fake.matches[0].id, 'A sees the single match');
    assert(vb.body.match?.id === fake.matches[0].id, 'B sees the single match');
  });
});

Deno.test('Cancelled matchmaking ticket is never matched', async () => {
  await withFake(async (fake) => {
    const spec = {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0};
    const a = await enqueue(A, spec);
    const cancelRes = await matchmaking(req(A, {operation: 'cancel', ticketId: a.body.ticket.id}));
    assert(cancelRes.status === 200);
    const cancelled = await cancelRes.json() as EnqueueBody;
    assert(cancelled.ticket.status === 'cancelled');
    const b = await enqueue(B, spec);
    assert(b.body.ticket.status === 'searching', 'cancelled ticket must not pair with B');
    assert(fake.matches.length === 0);
    const c = await enqueue(C, spec);
    assert(c.body.ticket.status === 'matched', 'B + C form the match instead');
    assert(fake.matches.length === 1);
    const seatUsers = fake.matches[0].seats.map((s) => s.user_id).sort().join(',');
    assert(seatUsers === [B, C].sort().join(','), `seats ${seatUsers}`);
    const aView = await statusOf(A, a.body.ticket.id);
    assert(aView.body.ticket.status === 'cancelled', 'cancelled ticket keeps its status');
    assert(aView.body.match === undefined);
  });
});

Deno.test('Expired matchmaking ticket becomes timedOut and is never matched', async () => {
  await withFake(async (fake) => {
    const spec = {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0};
    const a = await enqueue(A, spec);
    // Force expiry in the store; the next call's expire pass must retire it.
    const row = fake.tickets.find((t) => t.id === a.body.ticket.id)!;
    row.expires_at = new Date(Date.now() - 1000).toISOString();
    const b = await enqueue(B, spec);
    assert(b.body.ticket.status === 'searching', 'expired ticket must not pair with B');
    assert(fake.matches.length === 0);
    const aView = await statusOf(A, a.body.ticket.id);
    assert(aView.body.ticket.status === 'timedOut', `expected timedOut, got ${aView.body.ticket.status}`);
    assert(aView.body.match === undefined);
    const c = await enqueue(C, spec);
    assert(c.body.ticket.status === 'matched', 'B + C match; expired ticket stays out');
    assert(fake.matches.length === 1);
    assert(!fake.matches[0].seats.some((s) => s.user_id === A));
    const aAgain = await statusOf(A, a.body.ticket.id);
    assert(aAgain.body.ticket.status === 'timedOut');
  });
});

Deno.test('Matchmaking status after a match returns the seats', async () => {
  await withFake(async () => {
    const spec = {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0};
    const a = await enqueue(A, spec);
    const before = await statusOf(A, a.body.ticket.id);
    assert(before.body.ticket.status === 'searching');
    assert(before.body.match === undefined, 'no match embedded while searching');
    const b = await enqueue(B, spec);
    assert(b.body.ticket.status === 'matched');
    const after = await statusOf(A, a.body.ticket.id);
    assert(after.body.ticket.status === 'matched');
    assert(after.body.ticket.match_id !== null);
    const seats = after.body.match?.seats ?? [];
    assert(seats.length === 2, `expected 2 seats, got ${seats.length}`);
    // Individual seats take colors in arrival order: red, then green.
    assert(seats[0].user_id === A && seats[0].color === 'red');
    assert(seats[1].user_id === B && seats[1].color === 'green');
    assert(seats.every((s) => !s.is_ai && s.team === null));
  });
});

Deno.test('Accessing another player matchmaking ticket returns 404', async () => {
  await withFake(async () => {
    const a = await enqueue(A, {mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0});
    const peek = await statusOf(B, a.body.ticket.id);
    assert(peek.status === 404, `status by non-owner ${peek.status}`);
    assert(peek.body.code === 'TICKET_NOT_FOUND');
    const cancelRes = await matchmaking(req(B, {operation: 'cancel', ticketId: a.body.ticket.id}));
    assert(cancelRes.status === 404, `cancel by non-owner ${cancelRes.status}`);
    assert((await cancelRes.json() as {code?: string}).code === 'TICKET_NOT_FOUND');
    // Unknown ticket ids are also 404; malformed ids are 400.
    const missing = await statusOf(A, H);
    assert(missing.status === 404);
    const malformed = await matchmaking(req(A, {operation: 'status', ticketId: 'not-a-uuid'}));
    assert(malformed.status === 400);
    assert((await malformed.json() as {code?: string}).code === 'INVALID_TICKET');
    // The owner's ticket is untouched by the foreign cancel attempt.
    const own = await statusOf(A, a.body.ticket.id);
    assert(own.body.ticket.status === 'searching');
  });
});

Deno.test('Matchmaking rejects client-supplied status and unknown operations', async () => {
  await withFake(async (fake) => {
    const forged = await matchmaking(req(A, {
      operation: 'enqueue', mode: 'individual', seatCount: 2, humanSeats: 2, aiSeats: 0,
      status: 'matched',
    }));
    assert(forged.status === 400);
    assert((await forged.json() as {code?: string}).code === 'SERVER_AUTHORITY_REQUIRED');
    assert(fake.tickets.length === 0);
    const unknown = await matchmaking(req(A, {operation: 'teleport', ticketId: A}));
    assert(unknown.status === 400);
    assert((await unknown.json() as {code?: string}).code === 'INVALID_OPERATION');
  });
});
