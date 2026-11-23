import '../_shared/engine.js';
import {ApiError, Service, failure, reply} from '../_shared/service.ts';

declare global { var ludoCommand: (json: string) => string; }

// Invoked only by a separately configured development scheduler. Never a player action.
export async function handle(request: Request) {
  if (request.method!=='POST') return reply({code:'METHOD_NOT_ALLOWED'},405);
  try {
    const token = Deno.env.get('INTERNAL_JOB_TOKEN');
    if (!token || token.length<32) throw new ApiError(503,'SCHEDULER_UNCONFIGURED');
    if (request.headers.get('authorization')!==`Bearer ${token}`) throw new ApiError(401,'NOT_AUTHORIZED');
    const service = Service.environment();
    const now = new Date().toISOString();
    const games = await service.request(`/rest/v1/matches?action_deadline=lte.${encodeURIComponent(now)}&select=id,state,version&limit=100`);
    let accepted = 0;
    for (const game of games) {
      if (game.state.phase==='finished') continue;
      const transition = JSON.parse(globalThis.ludoCommand(JSON.stringify({action:'timeout',state:game.state,
        actor:game.state.players[game.state.activeSeat].color,expectedVersion:game.version})));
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
    return reply({expiredActions:accepted});
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
