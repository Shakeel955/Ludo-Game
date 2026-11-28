import '../_shared/engine.js';
import {ApiError, Service, failure, reply} from '../_shared/service.ts';
import {secureIndex} from '../_shared/random.ts';

declare global { var ludoCommand: (json: string) => string; }

type GameState = {phase: string; mode: string; activeSeat: number;
  players: Array<{color: string; seatType?: string; difficulty?: string}>;
  [key: string]: unknown};
type Game = {id: string; state: GameState; version: number};

function engine(input: Record<string, unknown>) {
  return JSON.parse(globalThis.ludoCommand(JSON.stringify(input)));
}

// Deterministic UUID for one bot transition of one match version, so a
// retried or duplicated scheduler run commits at most once: the second
// commit hits commit_match_action's idempotency (same action id + hash
// returns the committed state; a racing human action wins by version).
async function botActionId(matchId: string, version: number): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256',
    new TextEncoder().encode(`${matchId}:ai:${version}`));
  const hex = Array.from(new Uint8Array(digest), (n) => n.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

// Drives one match while the active seat is a server bot (AI seat from
// matchmaking). Dice are server-drawn here; move choices come from the
// compiled engine's 'ai' action — the same Dart LudoAi tiers as
// on-device, never a second JS AI. Each transition commits through
// commit_match_action with p_bot (p_user null). Bounded per invocation;
// the next scheduler run continues if a bot turn is still in flight.
// Returns the number of transitions committed.
async function driveAi(service: Service, game: Game): Promise<number> {
  let state = game.state;
  let version = game.version;
  let steps = 0;
  while (steps < 24) {
    if (state.phase === 'finished' || state.mode !== 'individual') break;
    const active = state.players[state.activeSeat];
    if (!active || active.seatType !== 'ai') break;
    let transition;
    if (state.phase === 'rolling' || state.phase === 'bonuses') {
      transition = engine({action: 'roll', state, actor: active.color,
        expectedVersion: version, value: secureIndex(6) + 1});
    } else if (state.phase === 'movement') {
      const choice = engine({action: 'ai', state,
        difficulty: active.difficulty ?? 'easy', draw: secureIndex(1000000)});
      if (!choice.ok || !choice.move) break;
      transition = engine({action: 'move', state, actor: active.color,
        expectedVersion: version, rollId: choice.move.rollId, token: choice.move.token});
    } else break;
    if (!transition.ok) break;
    try {
      const committed = await service.request('/rest/v1/rpc/commit_match_action', {
        method: 'POST',
        body: JSON.stringify({
          p_match: game.id, p_action: await botActionId(game.id, version),
          p_user: null, p_hash: `ai:${version}`, p_expected: version,
          p_state: transition.state, p_bot: true,
        }),
      });
      state = committed as GameState;
      version += 1;
      steps += 1;
    } catch (error) {
      // A human action or another worker committed first. Never overwrite it.
      if (error instanceof ApiError && error.status === 409) break;
      throw error;
    }
  }
  return steps;
}

// Invoked only by a separately configured development scheduler. Never a player action.
export async function handle(request: Request) {
  if (request.method!=='POST') return reply({code:'METHOD_NOT_ALLOWED'},405);
  try {
    const token = Deno.env.get('INTERNAL_JOB_TOKEN');
    if (!token || token.length<32) throw new ApiError(503,'SCHEDULER_UNCONFIGURED');
    if (request.headers.get('authorization')!==`Bearer ${token}`) throw new ApiError(401,'NOT_AUTHORIZED');
    const service = Service.environment();
    const now = new Date().toISOString();
    // AI seats first: a bot must move promptly, not only after its 30s
    // deadline. Playing matches always carry a deadline; finished ones
    // have it cleared. Matches the bot advanced are skipped by the
    // timeout pass below (their deadline was just reset by the commit).
    const driven = new Set<string>();
    let aiActions = 0;
    const playing: Game[] = await service.request(
      '/rest/v1/matches?action_deadline=not.is.null&select=id,state,version&limit=100');
    for (const game of playing) {
      try {
        const steps = await driveAi(service, game);
        if (steps > 0) { driven.add(game.id); aiActions += steps; }
      } catch { /* one corrupt match must not abort the whole run */ }
    }
    const games = await service.request(`/rest/v1/matches?action_deadline=lte.${encodeURIComponent(now)}&select=id,state,version&limit=100`);
    let accepted = 0;
    for (const game of games) {
      if (game.state.phase==='finished' || driven.has(game.id)) continue;
      let transition;
      try {
        transition = JSON.parse(globalThis.ludoCommand(JSON.stringify({action:'timeout',state:game.state,
          actor:game.state.players[game.state.activeSeat].color,expectedVersion:game.version})));
      } catch { continue; /* one corrupt match must not abort the whole run */ }
      if (!transition.ok) continue;
      try {
        await service.request('/rest/v1/rpc/commit_match_action',{method:'POST',body:JSON.stringify({
          p_match:game.id,p_action:crypto.randomUUID(),p_user:null,p_hash:`timeout:${game.version}`,
          p_expected:game.version,p_state:transition.state,p_timeout:true,
        })});
        accepted++;
      } catch (error) {
        // A winning action or another worker may have committed first. Never overwrite it.
        if (!(error instanceof ApiError && error.status===409)) throw error;
      }
    }
    const rooms = await service.request('/rest/v1/rooms?status=in.(waiting,playing)&select=id&limit=1000');
    for (const room of rooms) {
      await service.request('/rest/v1/rpc/room_presence',{method:'POST',body:JSON.stringify({
        p_room:room.id,p_user:null,p_operation:'heartbeat',
      })});
    }
    return reply({expiredActions:accepted, aiActions});
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
