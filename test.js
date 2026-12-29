import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {makeServer} from './server.js';

test('only the intended public files and health check are served',async t=>{
  const app=makeServer().listen(0,'127.0.0.1');
  t.after(()=>app.close());
  await once(app,'listening');
  const base='http://127.0.0.1:'+app.address().port;
  for(const [route,type] of [['/','text/html'],['/styles.css','text/css'],['/palette.js','text/javascript'],['/mark.svg','image/svg+xml'],['/health','text/plain']]){
    const response=await fetch(base+route+'?v=1');
    assert.equal(response.status,200);
    assert.equal(response.headers.get('content-type').split(';')[0],type);
    assert.ok(response.headers.get('content-security-policy').includes("script-src 'self'"));
    const body=await response.text();
    assert.ok(body.length>0);
    if(route==='/')assert.match(body,/Palette Pop/);
    if(route==='/health')assert.equal(body,'ok');
  }
  assert.equal((await fetch(base+'/',{method:'HEAD'})).status,200);
  assert.equal((await fetch(base+'/',{method:'POST'})).status,405);
  for(const path of ['/server.js','/.env','/package.json','/.git/config','/..%2fserver.js','/missing']){
    assert.equal((await fetch(base+path)).status,404);
  }
});
