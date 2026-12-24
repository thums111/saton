const C='saton-v14.7';
const A=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
// nová verze se nasadí, až když je stažená celá; když se stahování nepovede, zůstane ta stará a offline jede dál
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if (e.request.url.includes('?kontrola=')) return;   // dotaz na novou verzi jde vždy přímo na web
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  const isDoc=e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  const uloz=res=>{if(res.ok&&!res.redirected){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res};
  if(isDoc){
    const zPameti=()=>caches.match(e.request).then(r=>r||(u.pathname.includes('/rovina/')?undefined:caches.match('index.html')));
    const sit=fetch(e.request).then(uloz);
    // slabá síť: po 4 s se otevře uložená verze
    const cas=new Promise(ok=>setTimeout(ok,4000)).then(zPameti).then(r=>r||sit);
    e.respondWith(Promise.race([sit,cas]).then(r=>r&&r.ok?r:zPameti().then(q=>q||r)).catch(()=>zPameti().then(r=>r||Response.error())));return}
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(uloz)));
});
