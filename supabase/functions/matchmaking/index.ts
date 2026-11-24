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
// A ticket is assigned to at most one match: matching only ever updates
// tickets still in status 'searching'.
import {ApiError, Service, body, cors, failure, reply} from '../_shared/service.ts';

type Ticket = {id: string; user_id: string; mode: string; seat_count: number;
  human_seats: number; ai_seats: number; friend_id: string | null;
  friend_name: string | null; status: string; match_id: string | null;
  timeout_seconds: number; created_at: string; expires_at: string};
type Match = {id: string; mode: string; seat_count: number; seats: Seat[]};
type Seat = {user_id: string; color: string; team: number | null;
  is_ai: boolean; is_friend: boolean};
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

function partySize(t: Ticket): number { return t.friend_id === null ? 1 : 2; }

function individualSeats(members: Ticket[], aiSeats: number): Seat[] {
  const seats: Seat[] = members.map((m, i) => ({
    user_id: m.user_id, color: colors[i], team: null, is_ai: false, is_friend: false}));
  for (let i = 0; i < aiSeats; i++) {
    const color = colors[members.length + i];
    seats.push({user_id: `ai:${color}`, color, team: null, is_ai: true, is_friend: false});
  }
  return seats.sort((a,b) => colors.indexOf(a.color) - colors.indexOf(b.color));
}

function sathiSeats(members: Ticket[]): Seat[] {
  // Expand in arrival order, inviter first then the invited friend, so a
  // party is never split. Team A (first two players) takes Red + Yellow,
  // Team B takes Green + Blue (SRS §4.4).
  const players: {user_id: string; is_friend: boolean}[] = [];
  for (const m of members) {
    players.push({user_id: m.user_id, is_friend: false});
    if (m.friend_id !== null) players.push({user_id: m.friend_id, is_friend: true});
  }
  const teamColors = ['red','yellow','green','blue'];
  const teams = [0,0,1,1];
  return players.map((p, i) => ({
    user_id: p.user_id, color: teamColors[i], team: teams[i], is_ai: false, is_friend: p.is_friend,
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
        const members: Ticket[] = [];
        let humans = 0;
        for (const t of group) {
          if (humans + partySize(t) > 4) continue;
          members.push(t);
          humans += partySize(t);
          if (humans === 4) break;
        }
        if (humans !== 4) break;
        for (const m of members) group.splice(group.indexOf(m), 1);
        await formMatch(service, 'sathi', members, sathiSeats(members));
      }
    }
  }
}

async function formMatch(service: Service, mode: string, members: Ticket[], seats: Seat[]) {
  const match: Match[] = await service.request('/rest/v1/matchmaking_matches', {
    method:'POST',
    headers:{Prefer:'return=representation'},
    body: JSON.stringify({mode, seat_count: members[0].seat_count, seats}),
  });
  const matchId = match[0].id;
  // Only tickets still searching are assigned — a ticket cancelled while
  // the matcher was running keeps its cancelled status (FR-018).
  for (const m of members) {
    await service.request(
      `/rest/v1/matchmaking_tickets?id=eq.${m.id}&status=eq.searching`,
      {method:'PATCH', body: JSON.stringify({status:'matched', match_id: matchId})});
  }
}

function present(t: Ticket, match: Match | null) {
  return {ticket: {id: t.id, user_id: t.user_id, mode: t.mode,
    seat_count: t.seat_count, human_seats: t.human_seats, ai_seats: t.ai_seats,
    friend_id: t.friend_id, friend_name: t.friend_name, status: t.status,
    match_id: t.match_id, timeout_seconds: t.timeout_seconds,
    created_at: t.created_at, expires_at: t.expires_at},
    ...(match ? {match: {id: match.id, mode: match.mode,
      seat_count: match.seat_count, seats: match.seats}} : {})};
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
      const existing: Ticket[] = await service.request(
        `/rest/v1/matchmaking_tickets?user_id=eq.${user}&status=eq.searching&select=id`);
      if (existing[0]) throw new ApiError(409,'ALREADY_SEARCHING');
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
      }
      return reply(present(ticket, match));
    }
    throw new ApiError(400,'INVALID_OPERATION');
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
