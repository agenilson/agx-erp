// AGX ERP: guarda o aplicativo no aparelho para funcionar sem internet.
const CACHE='agx-erp-v123';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','composicoes.json','bases/seinfra.json','bases/orse.json','bases/agx.json','lib/jspdf.umd.min.js','lib/jspdf.plugin.autotable.min.js','lib/xlsx.full.min.js','lib/exceljs.min.js','lib/pdf-lib.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.hostname==='api.github.com')return; // dados: sempre pela rede
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  // rede primeiro (pega atualizações); sem internet, usa a cópia guardada
  const net=u.origin===location.origin?fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}):fetch(e.request);
  e.respondWith(net.then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
