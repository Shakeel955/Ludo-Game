// Random matchmaking edge function (FR-010/017/018, UI-09).
// SOURCE ONLY — NOT DEPLOYED. Do not deploy without owner signoff on the
// live backend (G-TECH/G-BACKEND) and the production Supabase project.
// Requires migration 202611240001_matchmaking.sql. No keys or URLs in
// source; credentials exist only in the Edge runtime (see _shared/service.ts).
//
// Operations (POST, authenticated):
//   enqueue {mode, seatCount, humanSeats, aiSeats, friendId?, friendName?}
//     → {ticket} — one active ticket per player (FR-018, also enforced by
//     a partial unique index); Sathi is four humans, never AI.
//   cancel {ticketId} → {ticket} — only the owner, only while searching.
//     A cancelled ticket is never assigned to a match.
//   status {ticketId} → {ticket, match?} — the ticket plus the matched
//     seats (with team assignment) once matched.
//
// The matcher runs on every enqueue/status call: it expires overdue
// tickets, groups searching tickets by mode/seat count/human-AI mix
// (Individual and Sathi are never mixed, SRS §4.5), and forms matches
// with the same rules as lib/services/matchmaking_service.dart —
// Individual fills the exact requested AI seats with server bots, Sathi
// keeps a friend party on one team and fills only requested HUMAN seats.
// A ticket is assigned to at most one match: formMatch claims tickets
// with a single atomic UPDATE ... WHERE status='searching' RETURNING
// and aborts (releasing any partial claim) unless every ticket was
// claimed, so two concurrent matcher runs can never double-book a
// player or form two matches from the same tickets.
//
// Sathi friend consent is MUTUAL-ENQUEUE: a ticket naming a friend
// (friendId) can only be matched when that friend also holds an active
// searching ticket naming the inviter back. A one-sided invite never
// forms a match, and the bridge RPC (202611290001) re-checks that
// every human seat owns a matched ticket before creating any
// room_members row — an invited friend who never enqueued is never
// seated without consent.
//
// Bridge (202611280001_matchmaking_bridge.sql): once a match forms, the
// function builds the engine start state (same construction as the room
// function's begin) and calls start_matchmaking_match, which creates the
// playable rooms/room_members/matches rows. status then returns the
// bridged roomId/matchId alongside the seats so the client can open the
// online RoomSession. The bridge is best-effort and idempotent: pairing
// never rolls back if room creation hiccups, and status retries the
// bridge while a matched match has no room yet.
import '../_shared/engine.js';
import {ApiError, Service, body, cors, failure, reply} from '../_shared/service.ts';
import {roomCode, secureIndex} from '../_shared/random.ts';

declare global { var ludoCommand: (json: string) => string; }

type Ticket = {id: string; user_id: string; mode: string; seat_count: number;
  human_seats: number; ai_seats: number; friend_id: string | null;
  friend_name: string | null; status: string; match_id: string | null;
  timeout_seconds: number; created_at: string; expires_at: string};
type Match = {id: string; mode: string; seat_count: number; seats: Seat[];
  room_id?: string | null; play_match_id?: string | null};
type Seat = {user_id: string; color: string; team: number | null;
  is_ai: boolean; is_friend: boolean; display_name?: string};
const colors = ['red','green','yellow','blue'];
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const displayName = /^[A-Za-z0-9 _.-]{1,30}$/;

function validate(input: Record<string, unknown>, user: string) {
  const mode = String(input.mode ?? '');
  const seatCount = Number(input.seatCount);
  const humanSeats = Number(input.humanSeats);
  const aiSeats = Number(input.aiSeats);
  const friendId = typeof input.friendId === 'string' ? input.friendId : null;
  const friendName = typeof input.friendName === 'string' ? input.friendName : null;
  if (!['individual','sathi'].includes(mode) ||
      ![2,3,4].includes(seatCount) ||
      !Number.isInteger(humanSeats) || humanSeats < 1 ||
      !Number.isInteger(aiSeats) || aiSeats < 0 ||
      humanSeats + aiSeats !== seatCount) throw new ApiError(400,'INVALID_REQUEST');
  if (mode === 'sathi') {
    if (seatCount !== 4 || humanSeats !== 4 || aiSeats !== 0) throw new ApiError(400,'INVALID_REQUEST');
  } else if (friendId !== null) throw new ApiError(400,'INVALID_REQUEST');
  if (friendId !== null && (!uuid.test(friendId) || friendId === user ||
      (friendName !== null && !displayName.test(friendName)))) throw new ApiError(400,'INVALID_REQUEST');
  return {mode, seatCount, humanSeats, aiSeats, friendId, friendName};
}

async function expire(service: Service) {
  // Tickets past expires_at leave 'searching' without ever being matched.
  await service.request(
    `/rest/v1/matchmaking_tickets?status=eq.searching&expires_at=lt.${encodeURIComponent(new Date().toISOString())}`,
    {method:'PATCH', body: JSON.stringify({status:'timedOut'})});
}

async function ticketById(service: Service, id: string, user: string): Promise<Ticket> {
  const rows: Ticket[] = await service.request(
    `/rest/v1/matchmaking_tickets?id=eq.${id}&select=*`);
  if (!rows[0] || rows[0].user_id !== user) throw new ApiError(404,'TICKET_NOT_FOUND');
  return rows[0];
}

function individualSeats(members: Ticket[], aiSeats: number): Seat[] {
  const seats: Seat[] = members.map((m, i) => ({
    user_id: m.user_id, color: colors[i], team: null, is_ai: false, is_friend: false}));
  for (let i = 0; i < aiSeats; i++) {
    const color = colors[members.length + i];
    seats.push({user_id: `ai:${color}`, color, team: null, is_ai: true, is_friend: false});
  }
  return seats.sort((a,b) => colors.indexOf(a.color) - colors.indexOf(b.color));
}

// Groups Sathi tickets into matchable units under mutual-enqueue
// consent: a ticket naming a friend pairs only with that friend's own
// searching ticket naming the inviter back (unit of 2); a one-sided
// invite is unconsented and excluded until the friend enqueues; a
// ticket without a friend is a solo unit of 1. Units keep arrival
// order of their earliest ticket.
function sathiUnits(tickets: Ticket[]): Ticket[][] {
  const units: Ticket[][] = [];
  const used = new Set<string>();
  for (const t of tickets) {
    if (used.has(t.id)) continue;
    if (t.friend_id === null) {
      units.push([t]);
      used.add(t.id);
      continue;
    }
    const partner = tickets.find((x) =>
      x.id !== t.id && !used.has(x.id) &&
      x.user_id === t.friend_id && x.friend_id === t.user_id);
    if (!partner) continue; // friend has not consented (no mutual ticket)
    units.push([t, partner]);
    used.add(t.id);
    used.add(partner.id);
  }
  return units;
}

// Packs units into two teams of exactly 2 without splitting a party:
// each unit joins Team A while it fits, else Team B while it fits,
// else it stays queued. Returns null when no full 2v2 can be formed.
function packSathi(units: Ticket[][]): {teamA: Ticket[]; teamB: Ticket[]} | null {
  const teamA: Ticket[] = [];
  const teamB: Ticket[] = [];
  for (const unit of units) {
    if (teamA.length + unit.length <= 2) teamA.push(...unit);
    else if (teamB.length + unit.length <= 2) teamB.push(...unit);
  }
  return teamA.length === 2 && teamB.length === 2 ? {teamA, teamB} : null;
}

function sathiSeats(teamA: Ticket[], teamB: Ticket[]): Seat[] {
  // Team A takes Red + Yellow, Team B takes Green + Blue (SRS §4.4).
  // In a mutual party the later-arriving ticket owner is the invited
  // friend (is_friend); solos are never flagged.
  const members = [...teamA, ...teamB];
  // Index-based (not timestamp-based) so equal created_at values can
  // never flag both or neither party member.
  const isFriend = (t: Ticket) => {
    const self = members.indexOf(t);
    return members.some((x, i) => i < self && x.friend_id === t.user_id);
  };
  const teamColors = ['red','yellow','green','blue'];
  return members.map((t, i) => ({
    user_id: t.user_id, color: teamColors[i], team: i < 2 ? 0 : 1,
    is_ai: false, is_friend: isFriend(t),
  })).sort((a,b) => colors.indexOf(a.color) - colors.indexOf(b.color));
}

async function tryMatch(service: Service) {
  const tickets: Ticket[] = await service.request(
    '/rest/v1/matchmaking_tickets?status=eq.searching&order=created_at&select=*&limit=200');
  const groups = new Map<string, Ticket[]>();
  for (const t of tickets) {
    const key = `${t.mode}/${t.seat_count}/${t.human_seats}/${t.ai_seats}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(t);
  }
  for (const group of groups.values()) {
    if (group[0].mode === 'individual') {
      const need = group[0].human_seats;
      const aiSeats = group[0].ai_seats;
      while (group.length >= need) {
        const members = group.splice(0, need);
        await formMatch(service, 'individual', members, individualSeats(members, aiSeats));
      }
    } else {
      while (true) {
        const packed = packSathi(sathiUnits(group));
        if (!packed) break;
        const members = [...packed.teamA, ...packed.teamB];
        for (const m of members) group.splice(group.indexOf(m), 1);
        await formMatch(service, 'sathi', members, sathiSeats(packed.teamA, packed.teamB));
      }
    }
  }
}

function engine(input: Record<string, unknown>) {
  const result = JSON.parse(globalThis.ludoCommand(JSON.stringify(input)));
  if (!result.ok) throw new ApiError(409, result.code);
  return result.state;
}

// Display names for the matched card and the start state. Best-effort:
// a profile hiccup must never block pairing.
async function enrichNames(service: Service, seats: Seat[]): Promise<Seat[]> {
  try {
    const ids = seats.filter((s) => !s.is_ai).map((s) => s.user_id).join(',');
    const profiles: {user_id: string; display_name: string}[] = ids
      ? await service.request(`/rest/v1/profiles?user_id=in.(${ids})&select=user_id,display_name`)
      : [];
    return seats.map((s) => ({
      ...s,
      display_name: s.is_ai
        ? 'AI'
        : profiles.find((p) => p.user_id === s.user_id)?.display_name ?? 'Player',
    }));
  } catch (_) {
    return seats.map((s) => ({...s, display_name: s.is_ai ? 'AI' : 'Player'}));
  }
}

// Creates the playable online match for a formed matchmaking match via
// the start_matchmaking_match RPC (idempotent in SQL). Returns the
// bridged ids, or null when the bridge could not run — pairing stands
// either way and status retries while room_id is still null.
async function bridge(service: Service, match: Match): Promise<{room_id: string; match_id: string} | null> {
  const players = match.seats.map((s) => ({
    color: s.color,
    name: s.display_name ?? (s.is_ai ? 'AI' : 'Player'),
    seatType: s.is_ai ? 'ai' : 'human',
    difficulty: 'easy',
  })).sort((a, b) => colors.indexOf(a.color) - colors.indexOf(b.color));
  let state;
  try {
    state = engine({action: 'start', mode: match.mode,
      starter: secureIndex(players.length), players});
  } catch (_) {
    return null;
  }
  // The bridge mints a random room code; retry collisions with a fresh
  // code (up to 3 attempts). Any other failure (including
  // FRIEND_CONSENT_REQUIRED from the consent backstop) leaves the
  // match pending — status retries the bridge on later polls.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const bridged = await service.request('/rest/v1/rpc/start_matchmaking_match', {
        method: 'POST',
        body: JSON.stringify({p_matchmaking_match: match.id, p_code: roomCode(), p_state: state}),
      });
      if (!bridged || typeof bridged.room_id !== 'string') return null;
      return {room_id: bridged.room_id, match_id: bridged.match_id};
    } catch (error) {
      if (error instanceof ApiError && error.code === 'CODE_COLLISION' && attempt < 2) continue;
      return null;
    }
  }
  return null;
}

// Releases tickets claimed by a formMatch attempt that could not
// complete, so the players stay searchable. Only rows still matched
// with no match id are touched — a completed assignment is never undone.
async function releaseClaim(service: Service, claimed: Ticket[]) {
  if (claimed.length === 0) return;
  const ids = claimed.map((t) => t.id).join(',');
  try {
    await service.request(
      `/rest/v1/matchmaking_tickets?id=in.(${ids})&status=eq.matched&match_id=is.null`,
      {method:'PATCH', body: JSON.stringify({status:'searching'})});
  } catch (_) { /* best-effort: expiry also clears stuck claims */ }
}

async function formMatch(service: Service, mode: string, members: Ticket[], seats: Seat[]) {
  const named = await enrichNames(service, seats);
  const ids = members.map((m) => m.id).join(',');
  // Atomic claim BEFORE inserting the match: one UPDATE flips every
  // ticket still 'searching' to 'matched' and returns the claimed
  // rows. A concurrent matcher run (or a cancel) that touched any of
  // these tickets first makes the claimed count differ from the
  // expected member count — abort and release any partial claim
  // instead of forming a duplicate or half-empty match.
  const claimed: Ticket[] = await service.request(
    `/rest/v1/matchmaking_tickets?id=in.(${ids})&status=eq.searching`,
    {method:'PATCH', headers:{Prefer:'return=representation'},
     body: JSON.stringify({status:'matched'})});
  if (!Array.isArray(claimed) || claimed.length !== members.length) {
    await releaseClaim(service, Array.isArray(claimed) ? claimed : []);
    return;
  }
  let match: Match[];
  try {
    match = await service.request('/rest/v1/matchmaking_matches', {
      method:'POST',
      headers:{Prefer:'return=representation'},
      body: JSON.stringify({mode, seat_count: members[0].seat_count, seats: named}),
    });
  } catch (error) {
    await releaseClaim(service, claimed);
    throw error;
  }
  const matchId = match[0].id;
  await service.request(`/rest/v1/matchmaking_tickets?id=in.(${ids})`,
    {method:'PATCH', body: JSON.stringify({match_id: matchId})});
  // Bridge to a playable online room. Best-effort: if it cannot run now,
  // status retries it (the RPC is idempotent, so no duplicate rooms).
  await bridge(service, match[0]);
}

function present(t: Ticket, match: Match | null) {
  return {ticket: {id: t.id, user_id: t.user_id, mode: t.mode,
    seat_count: t.seat_count, human_seats: t.human_seats, ai_seats: t.ai_seats,
    friend_id: t.friend_id, friend_name: t.friend_name, status: t.status,
    match_id: t.match_id, timeout_seconds: t.timeout_seconds,
    created_at: t.created_at, expires_at: t.expires_at},
    ...(match ? {match: {id: match.id, mode: match.mode,
      seat_count: match.seat_count, seats: match.seats,
      // Present only once the bridge created the playable online room;
      // the client opens GameScreen(online: RoomSession) for room_id.
      ...(match.room_id ? {room_id: match.room_id, play_match_id: match.play_match_id ?? null} : {})}} : {})};
}

export async function handle(request: Request) {
  if (request.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (request.method !== 'POST') return reply({code:'METHOD_NOT_ALLOWED'}, 405);
  try {
    const service = Service.environment();
    const user = await service.user(request);
    const input = await body(request);
    if (['actor','state','players','status','match_id'].some(key => key in input)) {
      throw new ApiError(400,'SERVER_AUTHORITY_REQUIRED');
    }
    const operation = input.operation;
    await expire(service);
    if (operation === 'enqueue') {
      const req = validate(input, user);
      // Suspended players cannot enter matchmaking (ADM-FR-014/028);
      // chat restriction does not block playing.
      await service.assertNotSanctioned(user, ['suspension']);
      const existing: Ticket[] = await service.request(
        `/rest/v1/matchmaking_tickets?user_id=eq.${user}&status=eq.searching&select=id`);
      if (existing[0]) throw new ApiError(409,'ALREADY_SEARCHING');
      // One active room per player (same guard as create/join and the
      // bridge). Without this a player still seated in a live match is
      // paired, the bridge refuses with ALREADY_IN_ROOM, and the partner's
      // ticket is stranded as matched with no room (found by live E2E).
      const active = await service.request(
        `/rest/v1/room_members?user_id=eq.${user}&left_at=is.null&rooms.status=in.(waiting,playing)&select=room_id,rooms!inner(status)&limit=1`);
      if (active[0]) throw new ApiError(409,'ALREADY_IN_ROOM');
      const created: Ticket[] = await service.request('/rest/v1/matchmaking_tickets', {
        method:'POST',
        headers:{Prefer:'return=representation'},
        body: JSON.stringify({user_id: user, mode: req.mode,
          seat_count: req.seatCount, human_seats: req.humanSeats,
          ai_seats: req.aiSeats, friend_id: req.friendId,
          friend_name: req.friendName}),
      });
      await tryMatch(service);
      return reply(present(await ticketById(service, created[0].id, user), null));
    }
    if (typeof input.ticketId !== 'string' || !uuid.test(input.ticketId)) {
      throw new ApiError(400,'INVALID_TICKET');
    }
    if (operation === 'cancel') {
      const ticket = await ticketById(service, input.ticketId, user);
      if (ticket.status === 'searching') {
        await service.request(
          `/rest/v1/matchmaking_tickets?id=eq.${ticket.id}&status=eq.searching`,
          {method:'PATCH', body: JSON.stringify({status:'cancelled'})});
      }
      return reply(present(await ticketById(service, ticket.id, user), null));
    }
    if (operation === 'status') {
      await tryMatch(service);
      const ticket = await ticketById(service, input.ticketId, user);
      let match: Match | null = null;
      if (ticket.status === 'matched' && ticket.match_id !== null) {
        const rows: Match[] = await service.request(
          `/rest/v1/matchmaking_matches?id=eq.${ticket.match_id}&select=*`);
        match = rows[0] ?? null;
        // Bridge retry: a match formed while the bridge could not run
        // gets its playable room on a later status poll (idempotent).
        if (match && !match.room_id) {
          const bridged = await bridge(service, match);
          if (bridged) {
            match = {...match, room_id: bridged.room_id, play_match_id: bridged.match_id};
          }
        }
      }
      return reply(present(ticket, match));
    }
    throw new ApiError(400,'INVALID_OPERATION');
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
