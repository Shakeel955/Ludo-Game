import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {createAdminServer} from '../../admin/server.mjs';

function rawPost(port,endpoint,{host,origin,cookie,body={}}={}){
  return new Promise((resolve,reject)=>{
    const req=http.request({host:'127.0.0.1',port,path:`/api/${endpoint}`,method:'POST',headers:{
      host,'content-type':'application/json',...(origin?{origin}:{}),...(cookie?{cookie}:{})}},
      (res)=>{let data='';res.on('data',(c)=>data+=c);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:data}));});
    req.on('error',reject);req.end(JSON.stringify(body));
  });
}
const staffTransport=async(url)=>{
  if(url.includes('/auth/v1/token'))return new Response(JSON.stringify({access_token:'fixture-access-token',refresh_token:'fixture-refresh-token',expires_in:3600}));
  return new Response(JSON.stringify({role:'owner_admin'}));
};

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
test('Web hosting: public HTTPS origin allowed with Secure cookie; other hosts/origins denied',async()=>{
  const app=await serve({url:'http://localhost:54321',publishableKey:'sb_publishable_fixture_only',
    publicOrigin:'https://admin.fixture.test',transport:staffTransport});
  try{
    const port=app.server.address().port;
    const login=await rawPost(port,'login',{host:'admin.fixture.test',origin:'https://admin.fixture.test',
      body:{email:'owner@example.test',password:'test-only-password'}});
    assert.equal(login.status,200);
    assert.match(login.headers['set-cookie'][0],/Secure/);
    assert.match(login.headers['set-cookie'][0],/HttpOnly/);
    assert.equal(login.body.includes('fixture-access-token'),false);
    const wrongOrigin=await rawPost(port,'login',{host:'admin.fixture.test',origin:'https://attacker.test',
      body:{email:'owner@example.test',password:'test-only-password'}});
    assert.equal(wrongOrigin.status,403);
    const wrongHost=await rawPost(port,'login',{host:'evil.fixture.test',origin:'https://admin.fixture.test',
      body:{email:'owner@example.test',password:'test-only-password'}});
    assert.equal(wrongHost.status,403);
  }finally{await app.close();}
});
test('AT-ADM-12 expired local session rejects protected requests until re-login',async()=>{
  const app=await serve({url:'http://localhost:54321',publishableKey:'sb_publishable_fixture_only',
    sessionTtlMs:600,transport:staffTransport});
  try{
    const login=await app.post('login',{email:'owner@example.test',password:'test-only-password'});
    assert.equal(login.status,200);
    const cookie=login.headers.get('set-cookie').split(';')[0];
    assert.equal((await app.post('session',{},cookie)).status,200);
    await new Promise((r)=>setTimeout(r,750));
    assert.equal((await app.post('session',{},cookie)).status,401);
    assert.equal((await app.post('admin',{operation:'dashboard'},cookie)).status,401);
  }finally{await app.close();}
});
test('AT-ADM-13 after logout a direct deep link gets only the empty shell, no data',async()=>{
  const app=await serve({url:'http://localhost:54321',publishableKey:'sb_publishable_fixture_only',
    transport:staffTransport});
  try{
    const login=await app.post('login',{email:'owner@example.test',password:'test-only-password'});
    const cookie=login.headers.get('set-cookie').split(';')[0];
    assert.equal((await app.post('logout',{},cookie)).status,200);
    assert.equal((await app.post('session',{},cookie)).status,401);
    const shell=await (await fetch(app.url)).text();
    assert.match(shell,/Checking staff access/);
    assert.equal(shell.includes('fixture-access-token'),false);
    assert.equal(shell.includes('owner_admin'),false);
  }finally{await app.close();}
});
test('AT-ADM-03/17 web UI carries dashboard definitions, range labels and responsive rules',async()=>{
  const js=await readFile(new URL('../../admin/web/app.js',import.meta.url),'utf8');
  const css=await readFile(new URL('../../admin/web/styles.css',import.meta.url),'utf8');
  assert.match(js,/definitions/);
  assert.match(js,/rangeLabel/);
  assert.match(js,/Refreshed:/);
  assert.match(js,/api\('session'/); // session revalidated on load + hash change (ADM-FR-025)
  assert.match(css,/@media\(max-width:700px\)/);
  assert.match(css,/@media\(max-width:480px\)/);
  assert.match(css,/\.table-scroll\{overflow:auto/);
  assert.match(css,/min-height:44px/);
});
test('Secret keys and non-local plaintext URLs cannot configure the web console',async()=>{
  for(const config of [{url:'https://fixture.test',publishableKey:'sb_secret_fixture'},
    {url:'http://external-fixture.test',publishableKey:'sb_publishable_fixture'}]){
    const app=await serve(config);
    try{assert.equal((await app.post('session')).status,503);}finally{await app.close();}
  }
});
