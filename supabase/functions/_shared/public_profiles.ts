import {Service} from './service.ts';

const signed = new Map<string,{url:string,until:number}>();
export async function publicProfiles(service: Service, ids: string[]) {
  if (ids.length===0) return [];
  const filter = `user_id=in.(${ids.join(',')})`;
  const [profiles,photos] = await Promise.all([
    service.request(`/rest/v1/profiles?${filter}&select=user_id,display_name`),
    service.request(`/rest/v1/profile_photos?${filter}&status=eq.approved&select=user_id,thumbnail_key`),
  ]);
  return Promise.all(profiles.map(async (profile: {user_id:string;display_name:string}) => {
    const photo = photos.find((p:{user_id:string})=>p.user_id===profile.user_id);
    let avatarUrl: string | null = null;
    if (photo) {
      const key = photo.thumbnail_key;
      const cached = signed.get(key);
      if (cached && cached.until>Date.now()) avatarUrl=cached.url;
      else {
        try {
          const result = await service.request(`/storage/v1/object/sign/avatar-thumbnails/${key}`,{
            method:'POST',body:JSON.stringify({expiresIn:60}),
          });
          avatarUrl=`${service.url}/storage/v1${result.signedURL}`;
          if (signed.size>1000) signed.clear();
          signed.set(key,{url:avatarUrl,until:Date.now()+45000});
        } catch (_) { /* Missing/unavailable photo always falls back to initials. */ }
      }
    }
    return {user_id:profile.user_id,username:profile.display_name,avatarUrl};
  }));
}
