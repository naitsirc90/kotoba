'use strict';
// Browser smoke test without weakening the application CSP. Uses synthetic progress only.
const {chromium}=require('playwright');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const assets=JSON.parse(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const ASSETS=\s*(\[[\s\S]*?\]);/)[1]);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.png':'image/png','.xml':'application/xml','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+decodeURIComponent(u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname));
  if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
  try{if(!fs.statSync(p).isFile())throw Error('not file');res.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store','Service-Worker-Allowed':'/'});fs.createReadStream(p).pipe(res);}
  catch(e){res.writeHead(404);res.end('not found');}
});
async function main(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;const url='http://127.0.0.1:'+server.address().port+'/';
  try{
    browser=await chromium.launch({headless:true,args:['--no-sandbox']});
    const context=await browser.newContext({serviceWorkers:'allow',viewport:{width:412,height:860}}),page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const cdp=await context.newCDPSession(page);
    async function evaluate(expression){const r=await cdp.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,allowUnsafeEvalBlockedByCSP:false});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
    async function wait(expression,ms=120000){const until=Date.now()+ms;while(Date.now()<until){if(await evaluate(expression))return;await new Promise(r=>setTimeout(r,250));}throw Error('Readiness timeout: '+expression);}
    const ready="window.__KOTOBA_VOCABULARY__?.entries?.length===24538 && window.__KOTOBA_VOCABULARY__?.meta?.releaseCandidateVersion==='3.1.20' && !!document.querySelector('#app') && !document.querySelector('#app .fatal')";
    assert.equal((await page.goto(url,{waitUntil:'load',timeout:120000})).status(),200);
    await wait(ready);
    await wait("!!navigator.serviceWorker.controller");
    const count=await evaluate("(async()=>{const c=await caches.open('kotoba-shell-3.1.20-lc002-lc009-20261201');const a="+JSON.stringify(assets)+";let n=0;for(const p of a){const r=await c.match(p);if(!r||!r.ok)throw Error('missing cache '+p);n++;}return n;})()");
    assert.equal(count,51);
    await evaluate("(async()=>{const db=await new Promise((ok,fail)=>{const r=indexedDB.open('kotoba-pwa-progress-v1',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});await new Promise((ok,fail)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put({sample:42},'offline-test-marker');tx.oncomplete=ok;tx.onerror=()=>fail(tx.error)});db.close();return true;})()");
    await context.setOffline(true);
    await page.reload({waitUntil:'load',timeout:120000});await wait(ready);
    const after=await evaluate("(async()=>{const db=await new Promise((ok,fail)=>{const r=indexedDB.open('kotoba-pwa-progress-v1',1);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});const m=await new Promise((ok,fail)=>{const r=db.transaction('kv','readonly').objectStore('kv').get('offline-test-marker');r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});db.close();const n=await (await fetch('./README-LICENSES.txt')).text();const c=await(await fetch('./licenses/KOTOBA_3_1_20_LC_CREDITS.json')).json();return {marker:m?.sample,entries:window.__KOTOBA_VOCABULARY__.entries.length,notice:n.includes('2026-12-01'),credits:Object.keys(c.entries).length,holds:c.withheld_content_ids.length};})()");
    assert.deepEqual(after,{marker:42,entries:24538,notice:true,credits:6688,holds:8});
    assert.deepEqual(errors,[]);
    console.log('PASS Chromium 3.1.20: 51 cached assets, offline reload, notices, credits, preserved IndexedDB marker; CSP not bypassed.');
    await context.close();
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(e=>{console.error(e);process.exitCode=1;server.close();});
