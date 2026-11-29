import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const files={'/':'index.html','/app.js':'app.js','/styles.css':'styles.css'};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'};
// Web-hostable admin proxy (ADM-FR-001..030 UI side). Defaults stay
// localhost-only for development. For web hosting set:
//   ADMIN_PUBLIC_ORIGIN=https://admin.example.com  (exact origin)
//   ADMIN_TRUST_PROXY=1   (only behind your own HTTPS reverse proxy)
//   ADMIN_BIND_HOST=0.0.0.0 (container/proxy setups; default loopback)
// Tokens never reach the browser: the HttpOnly cookie maps to a
// server-side session and every /api call re-checks the staff role
// in the Supabase `admin` edge function.
export function createAdminServer({url='',publishableKey='',transport=fetch,
  publicOrigin='',trustProxy=false,sessionTtlMs=8*60*60*1000}={}) {
  const publicURL=URL.canParse(publicOrigin)?new URL(publicOrigin):null;
  const publicOriginValue=publicURL?publicURL.origin:'';
  const sessions=new Map(),attempts=new Map();
  let publicKey=publishableKey.startsWith('sb_publishable_');
  if(publishableKey.split('.').length===3){
    try{publicKey=JSON.parse(Buffer.from(publishableKey.split('.')[1],'base64url')).role==='anon';}catch(_){publicKey=false;}
  }
  const parsedURL=URL.canParse(url)?new URL(url):null;
  const configured=publicKey&&parsedURL&&(parsedURL.protocol==='https:'||
    (parsedURL.protocol==='http:'&&['localhost','127.0.0.1'].includes(parsedURL.hostname)));
  const serviceURL=url.replace(/\/$/,'');
  const remote=async(endpoint,token,payload)=>{
    const result=await transport(`${serviceURL}${endpoint}`,{method:'POST',headers:{
      apikey:publishableKey,'content-type':'application/json',...(token?{authorization:`Bearer ${token}`}:{})},
      body:JSON.stringify(payload)});
    const data=await result.json().catch(()=>({}));
    // Pass the real status + code through (ADM-FR-015/021): a 409
    // conflict (STALE_REPORT, STALE_ROLE, LAST_OWNER, ...) must reach
    // the console as itself, never masked as a 503. Only an unknown
    // upstream failure with no code becomes SERVICE_UNAVAILABLE.
    if(!result.ok)throw Object.assign(Error(data.code??'SERVICE_UNAVAILABLE'),
      {status:result.status,code:data.code??'SERVICE_UNAVAILABLE'});
    return data;
  };
  const tokenFor=async(session)=>{
    if(session.expiresAt<Date.now()+30000){
      const tokens=await remote('/auth/v1/token?grant_type=refresh_token',null,{refresh_token:session.refreshToken});
      session.accessToken=tokens.access_token;session.refreshToken=tokens.refresh_token;
      session.expiresAt=Date.now()+tokens.expires_in*1000;
    }
    return session.accessToken;
  };
  return http.createServer(async(req,res)=>{
    const headers={
      'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer',
      'content-security-policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data: https: http://localhost:* http://127.0.0.1:*; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    };
    const reply=(data,status=200,extra={})=>{
      res.writeHead(status,{...headers,'content-type':'application/json',...extra});res.end(JSON.stringify(data));
    };
    const host=req.headers.host??'';
    const localHost=/^(127\.0\.0\.1|localhost):\d+$/.test(host);
    if(!localHost&&(!publicURL||host!==publicURL.host))return reply({code:'ACCESS_DENIED'},403);
    const secureCookie=publicOriginValue.startsWith('https://')||
      (trustProxy&&req.headers['x-forwarded-proto']==='https');
    const cookieFlags=`HttpOnly; SameSite=Strict; Path=/${secureCookie?'; Secure':''}`;
    const requestURL=new URL(req.url,`http://${host}`);
    const endpoint=requestURL.pathname;
    try {
      if(req.method==='GET'&&files[endpoint]){
        const file=files[endpoint];
        res.writeHead(200,{...headers,'content-type':types[path.extname(file)]});
        res.end(await readFile(new URL(`./web/${file}`,import.meta.url)));return;
      }
      if(!endpoint.startsWith('/api/'))return reply({code:'NOT_FOUND'},404);
      if(req.method!=='POST')return reply({code:'METHOD_NOT_ALLOWED'},405);
      // HttpOnly cookie + exact same-origin JSON requests; reject cross-site submissions.
      const originOk=req.headers.origin===`http://${host}`||
        (publicOriginValue&&req.headers.origin===publicOriginValue);
      if(!originOk || !String(req.headers['content-type']).startsWith('application/json'))return reply({code:'ACCESS_DENIED'},403);
      let size=0;const chunks=[];
      for await(const chunk of req){size+=chunk.length;if(size>8192)return reply({code:'REQUEST_TOO_LARGE'},413);chunks.push(chunk);}
      let input;
      try{input=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch(_){return reply({code:'INVALID_REQUEST'},400);}
      if(!input||Array.isArray(input)||typeof input!=='object')return reply({code:'INVALID_REQUEST'},400);
      const sid=String(req.headers.cookie??'').split(';').map(p=>p.trim()).find(p=>p.startsWith('ludo_admin='))?.slice(11);
      const session=sessions.get(sid);
      if(session&&session.localExpiry<Date.now()){sessions.delete(sid);return reply({code:'ACCESS_DENIED'},401);}
      const clear={'set-cookie':`ludo_admin=; ${cookieFlags}; Max-Age=0`};
      if(endpoint==='/api/logout'){
        sessions.delete(sid);
        if(session&&configured)await remote('/auth/v1/logout',session.accessToken,{}).catch(()=>{});
        return reply({signedOut:true},200,clear);
      }
      if(!configured)return reply({code:'DEVELOPMENT_SERVICE_UNCONFIGURED'},503);
      if(endpoint==='/api/login'){
        const now=Date.now(),address=req.socket.remoteAddress;
        let attempt=attempts.get(address);
        if(!attempt||now-attempt.start>15*60*1000){attempt={start:now,count:0};attempts.set(address,attempt);}
        if(++attempt.count>10)return reply({code:'ACCESS_DENIED'},429);
        if(typeof input.email!=='string'||typeof input.password!=='string'||input.email.length>254||input.password.length>1024)return reply({code:'ACCESS_DENIED'},401);
        const tokens=await remote('/auth/v1/token?grant_type=password',null,{email:input.email.trim(),password:input.password});
        const staff=await remote('/functions/v1/admin',tokens.access_token,{operation:'session'});
        if(!['owner_admin','moderator'].includes(staff.role))return reply({code:'ACCESS_DENIED'},403);
        for(const [key,value]of sessions)if(value.localExpiry<Date.now())sessions.delete(key);
        if(sessions.size>=100)return reply({code:'SERVICE_UNAVAILABLE'},503);
        const key=randomBytes(32).toString('hex');
        sessions.set(key,{accessToken:tokens.access_token,refreshToken:tokens.refresh_token,
          expiresAt:Date.now()+tokens.expires_in*1000,localExpiry:Date.now()+sessionTtlMs});
        attempts.delete(address);
        return reply({role:staff.role},200,{'set-cookie':`ludo_admin=${key}; ${cookieFlags}; Max-Age=${Math.floor(sessionTtlMs/1000)}`});
      }
      if(!session)return reply({code:'ACCESS_DENIED'},401,clear);
      try {
        const token=await tokenFor(session);
        // Every proxy call reaches the Edge role check; no cached role authorizes a write.
        if(endpoint==='/api/session')return reply(await remote('/functions/v1/admin',token,{operation:'session'}));
        if(endpoint==='/api/admin')return reply(await remote('/functions/v1/admin',token,input));
        return reply({code:'NOT_FOUND'},404);
      }catch(error){
        // A failed password re-entry for a role change (401
        // REAUTH_FAILED/REAUTH_REQUIRED) is not a dead session — pass
        // it through so the console can ask again (ADM-FR-003/021).
        if(error.code==='REAUTH_FAILED'||error.code==='REAUTH_REQUIRED')return reply({code:error.code},401);
        if([401,403].includes(error.status)){sessions.delete(sid);return reply({code:'ACCESS_DENIED'},error.status,clear);}
        throw error;
      }
    }catch(error){
      // 401/403 keep the safe ACCESS_DENIED shape (and the session is
      // cleared above); other client errors (400/404/409/...) pass
      // their real code through so the console can show the actual
      // conflict instead of a generic failure (ADM-FR-015).
      if(error.status===401||error.status===403)reply({code:'ACCESS_DENIED'},error.status);
      else if(error.status>=400&&error.status<500&&error.code)reply({code:error.code},error.status);
      else reply({code:'SERVICE_UNAVAILABLE'},error.status??503);
    }
  });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.ADMIN_PORT??4040);
  if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid admin port');
  const bindHost=process.env.ADMIN_BIND_HOST??'127.0.0.1';
  const server=createAdminServer({url:process.env.SUPABASE_URL,
    publishableKey:process.env.SUPABASE_PUBLISHABLE_KEY,
    publicOrigin:process.env.ADMIN_PUBLIC_ORIGIN??'',
    trustProxy:process.env.ADMIN_TRUST_PROXY==='1'});
  server.listen(port,bindHost,()=>console.log(
    `RollDice Admin: http://${bindHost}:${port}`+
    (process.env.ADMIN_PUBLIC_ORIGIN?` (public origin ${process.env.ADMIN_PUBLIC_ORIGIN})`:'')));
}
