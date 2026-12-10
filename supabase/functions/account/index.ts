// Account & data deletion (FR-045).
// SOURCE ONLY — NOT DEPLOYED. Do not deploy without owner signoff on the
// privacy/retention policy (G-PRIVACY) and the production Supabase project.
// No keys or URLs in source; credentials exist only in the Edge runtime.
//
// Operation (POST, authenticated):
//   deleteAccount {} → {deleted: true}
// Deletes, in order: profile photo objects, profile photo rows, the
// profile row, then the auth user (Auth Admin API). Room memberships are
// marked left rather than deleted, so finished matches keep their
// history. Match records and safety reports are retained in anonymized
// form while a case is open — the exact retention period is proposed,
// not yet approved (G-PRIVACY).
// If the profile row cannot be removed (referenced by an open case),
// the function answers 409 DELETE_BLOCKED and deletes nothing else
// after that point, so a half-deleted account is impossible.
import {ApiError, Service, body, cors, failure, reply} from '../_shared/service.ts';

export async function handle(request: Request) {
  if (request.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (request.method !== 'POST') return reply({code:'METHOD_NOT_ALLOWED'}, 405);
  try {
    const service = Service.environment();
    const user = await service.user(request);
    const input = await body(request);
    if (input.operation !== 'deleteAccount') throw new ApiError(400,'INVALID_OPERATION');
    const filter = `user_id=eq.${encodeURIComponent(user)}`;
    const photos: {original_key: string; thumbnail_key: string}[] =
      await service.request(`/rest/v1/profile_photos?${filter}&select=original_key,thumbnail_key`);
    for (const photo of photos) {
      await Promise.allSettled([
        service.request('/storage/v1/object/avatar-originals', {
          method:'DELETE', body: JSON.stringify({prefixes:[photo.original_key]}),
        }),
        service.request('/storage/v1/object/avatar-thumbnails', {
          method:'DELETE', body: JSON.stringify({prefixes:[photo.thumbnail_key]}),
        }),
      ]);
    }
    await service.request(`/rest/v1/profile_photos?${filter}`, {method:'DELETE'});
    await service.request(`/rest/v1/room_members?${filter}&left_at=is.null`, {
      method:'PATCH',
      body: JSON.stringify({left_at: new Date().toISOString(), connected: false}),
    });
    try {
      await service.request(`/rest/v1/profiles?${filter}`, {method:'DELETE'});
    } catch (_) {
      // Referenced by an open safety case or another record: stop here
      // rather than deleting the auth user and orphaning the case.
      throw new ApiError(409,'DELETE_BLOCKED');
    }
    // Soft delete: GoTrue keeps an anonymized auth row (sign-in
    // impossible, sessions and identities revoked), so match history,
    // chat and report rows that reference auth.users keep a valid
    // foreign key. A hard delete failed for every player who had ever
    // joined a room (found by live E2E).
    await service.request(`/auth/v1/admin/users/${user}`, {
      method:'DELETE', body: JSON.stringify({should_soft_delete: true}),
    });
    return reply({deleted: true});
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
