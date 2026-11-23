import {ApiError} from './service.ts';

function base64url(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
}
export async function livekitJwt(keyId: string,secret: string,claims: Record<string,unknown>) {
  const encode=(value:unknown)=>base64url(new TextEncoder().encode(JSON.stringify(value)));
  const time=Math.floor(Date.now()/1000);
  const unsigned=`${encode({alg:'HS256',typ:'JWT'})}.${encode({iss:keyId,iat:time,nbf:time,exp:time+120,...claims})}`;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(unsigned));
  return `${unsigned}.${base64url(new Uint8Array(signature))}`;
}
export function livekitConfig() {
  const url=Deno.env.get('LIVEKIT_URL'),key=Deno.env.get('LIVEKIT_API_KEY'),secret=Deno.env.get('LIVEKIT_API_SECRET');
  const parsed=url?URL.parse(url):null;
  if(!url||!key||!secret||!parsed||!(parsed.protocol==='wss:'||
    (parsed.protocol==='ws:'&&['localhost','127.0.0.1','10.0.2.2'].includes(parsed.hostname))))throw new ApiError(503,'VOICE_UNAVAILABLE');
  return {url,key,secret};
}
export async function removeVoiceParticipant(matchId: string,userId: string) {
  const config=livekitConfig(),room=`match-${matchId}`;
  const token=await livekitJwt(config.key,config.secret,{sub:'ludo-authority',video:{room,roomAdmin:true}});
  const response=await fetch(`${config.url.replace(/^ws/,'http')}/twirp/livekit.RoomService/RemoveParticipant`,{
    method:'POST',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},
    body:JSON.stringify({room,identity:userId,revoke_token_ts:Math.floor(Date.now()/1000)}),
  });
  if(!response.ok)throw new ApiError(503,'VOICE_UNAVAILABLE');
}
