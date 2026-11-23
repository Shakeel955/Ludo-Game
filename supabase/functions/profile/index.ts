import '../_shared/photos.js';
import {ApiError, Service, body, cors, failure, reply} from '../_shared/service.ts';

declare global { var ludoPhoto: (base64: string) => string; }
function bytes(base64: string) {
  return Uint8Array.from(atob(base64), character => character.charCodeAt(0));
}
async function remove(service: Service, bucket: string, key: string) {
  await service.request(`/storage/v1/object/${bucket}`, {
    method: 'DELETE', body: JSON.stringify({prefixes: [key]}),
  });
}
export async function handle(request: Request) {
  if (request.method === 'OPTIONS') return new Response(null, {headers: cors});
  if (request.method !== 'POST') return reply({code: 'METHOD_NOT_ALLOWED'}, 405);
  try {
    const service = Service.environment();
    const userId = await service.user(request);
    const input = await body(request, 2801024);
    if (!['get','update'].includes(String(input.operation))) throw new ApiError(400, 'INVALID_REQUEST');
    const filter = `user_id=eq.${encodeURIComponent(userId)}`;
    if (input.operation === 'update') {
      const name = typeof input.username === 'string' ? input.username.trim() : '';
      if (Array.from(name).length < 3 || Array.from(name).length > 24 || /[\x00-\x1f\x7f]/.test(name) ||
        (input.photo != null && (typeof input.photo !== 'string' || input.removePhoto === true))) {
        throw new ApiError(400, 'INVALID_PROFILE');
      }
      const existing = await service.request(`/rest/v1/profile_photos?${filter}&select=version`);
      let photo: {original: string, thumbnail: string} | null = null;
      const uploaded: [string,string][] = [];
      try {
        if (typeof input.photo === 'string') {
          // A second server-side pass is mandatory: client previews are untrusted.
          const result = JSON.parse(globalThis.ludoPhoto(input.photo));
          if (!result.ok) throw new ApiError(400, 'INVALID_PHOTO');
          const key = `${userId}/${crypto.randomUUID()}.jpg`;
          photo = {original: key, thumbnail: key};
          for (const [bucket, data] of [['avatar-originals',result.original],['avatar-thumbnails',result.thumbnail]]) {
            await service.request(`/storage/v1/object/${bucket}/${key}`, {
              method: 'POST', headers: {'content-type': 'image/jpeg'}, body: bytes(data),
            });
            uploaded.push([bucket,key]);
          }
        }
        const previous = await service.request('/rest/v1/rpc/save_player_profile', {
          method: 'POST', body: JSON.stringify({p_user_id: userId,p_name: name,p_photo: photo,
            p_remove: input.removePhoto === true,p_expected: existing[0]?.version ?? 0}),
        });
        // These objects have no client read/write permissions. Invalidate old signed references.
        if (previous?.original_key) {
          await Promise.allSettled([
            remove(service,'avatar-originals',previous.original_key),
            remove(service,'avatar-thumbnails',previous.thumbnail_key),
          ]);
        }
      } catch (error) {
        await Promise.allSettled(uploaded.map(([bucket,key]) => remove(service,bucket,key)));
        throw error;
      }
    }
    const [profiles, photos] = await Promise.all([
      service.request(`/rest/v1/profiles?${filter}&select=display_name`),
      service.request(`/rest/v1/profile_photos?${filter}&select=thumbnail_key,status`),
    ]);
    if (!profiles[0]) throw new ApiError(404, 'PROFILE_NOT_FOUND');
    const photo = photos[0];
    let avatarUrl: string | null = null;
    if (photo?.status === 'approved') {
      const result = await service.request(`/storage/v1/object/sign/avatar-thumbnails/${photo.thumbnail_key}`, {
        method: 'POST',body: JSON.stringify({expiresIn: 60}),
      });
      avatarUrl = `${service.url}/storage/v1${result.signedURL}`;
    }
    return reply({username: profiles[0].display_name,avatarUrl,photoPending: photo?.status === 'pending'});
  } catch (error) { return failure(error); }
}
if (import.meta.main) Deno.serve(handle);
