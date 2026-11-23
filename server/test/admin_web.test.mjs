import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {createAdminServer} from '../../admin/server.mjs';

async function serve(config){const server=createAdminServer(config);server.listen(0,'127.0.0.1');await once(server,'listening');
  const url=`http://127.0.0.1:${server.address().port}`;
  return {server,url,close:()=>new Promise(resolve=>server.close(resolve)),post:async(endpoint,data={},cookie,origin=url)=>fetch(`${url}/api/${endpoint}`,{
    method:'POST',headers:{origin,'content-type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(data)})};}
test('Local console has honest unconfigured state, CSP and no privileged page data',async()=>{
  const app=await serve({});
  try{
    const page=await fetch(app.url);
    assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    assert.match(await page.text(),/Checking staff access/);
    const session=await app.post('session');assert.equal(session.status,503);
    assert.equal((await session.json()).code,'DEVELOPMENT_SERVICE_UNCONFIGURED');
    assert.equal((await app.post('login',{email:'fixture@example.test',password:'fixture'},null,'https://attacker.test')).status,403);
    assert.equal((await fetch(`${app.url}/api/session`)).status,405);
  }finally{await app.close();}
});
test('Staff cookie is HttpOnly; tokens never reach browser; revoked role is checked again',async()=>{
  let revoked=false,calls=0;
  const app=await serve({url:'http://localhost:54321',publishableKey:'sb_publishable_fixture_only',transport:async(url,options)=>{
    calls++;
    if(url.includes('/auth/v1/token'))return new Response(JSON.stringify({access_token:'fixture-access-token',refresh_token:'fixture-refresh-token',expires_in:3600}));
    assert.equal(options.headers.authorization,'Bearer fixture-access-token');
    return new Response(JSON.stringify(revoked?{code:'ACCESS_DENIED'}:{role:'owner_admin'}),{status:revoked?403:200});
  }});
  try{
    const login=await app.post('login',{email:'owner@example.test',password:'test-only-password'});
    assert.equal(login.status,200);
    const body=await login.text();assert.equal(body.includes('fixture-access-token'),false);
    assert.equal(body.includes('fixture-refresh-token'),false);
    const cookie=login.headers.get('set-cookie');assert.match(cookie,/HttpOnly/);assert.match(cookie,/SameSite=Strict/);
    const sessionCookie=cookie.split(';')[0];
    assert.equal((await app.post('session',{},sessionCookie)).status,200);
    revoked=true;
    assert.equal((await app.post('admin',{operation:'dashboard',role:'owner_admin'},sessionCookie)).status,403);
    assert.equal((await app.post('session',{},sessionCookie)).status,401);
    assert.equal(calls,4);
  }finally{await app.close();}
});
test('Secret keys and non-local plaintext URLs cannot configure the web console',async()=>{
  for(const config of [{url:'https://fixture.test',publishableKey:'sb_secret_fixture'},
    {url:'http://external-fixture.test',publishableKey:'sb_publishable_fixture'}]){
    const app=await serve(config);
    try{assert.equal((await app.post('session')).status,503);}finally{await app.close();}
  }
});
