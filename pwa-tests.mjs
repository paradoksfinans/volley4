import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const dir = new URL('./dist/', import.meta.url);
const manifest = JSON.parse(fs.readFileSync(new URL('manifest.webmanifest',dir)));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.scope,'./');
assert.equal(manifest.start_url,'./');
for (const icon of manifest.icons) assert(fs.existsSync(new URL(icon.src,dir)));
const html=fs.readFileSync(new URL('index.html',dir),'utf8');
assert(html.includes('apple-touch-icon'));
const registered={};
let added;
const cache={addAll:async (paths)=>{added=paths;},match:async (req)=>req==='./index.html'? 'offline-index':null};
const context={self:{addEventListener:(name,fn)=>registered[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}},registration:{scope:'https://example.test/volley4/'}},caches:{open:async()=>cache,keys:async()=>['volley4-pwa-old'],delete:async()=>{}},fetch:async()=>{throw new Error('offline')},Response};
vm.runInNewContext(fs.readFileSync(new URL('sw.js',dir),'utf8'),context);
let promise;
registered.install({waitUntil:p=>promise=p});
await promise;
for (const path of added) assert(fs.existsSync(new URL(path,dir)),path);
for(const name of fs.readdirSync(dir,{recursive:true})) {
  if(fs.statSync(new URL(name,dir)).isFile()&&!['sw.js','.nojekyll'].includes(name)) assert(added.includes('./'+name),name);
}
registered.activate({waitUntil:p=>promise=p});
await promise;
registered.fetch({request:{method:'GET',url:'https://example.test/volley4/',mode:'navigate'},respondWith:p=>promise=p});
assert.equal(await promise,'offline-index');
assert(fs.readFileSync(new URL('app.js',dir),'utf8').includes("localStorage.setItem('volley-1'"));
console.log('PWA manifest, all offline assets, simulated offline navigation and localStorage code passed.');
