// Xarxa primer per a l'app; sense connexió, l'última còpia desada. Les dades del parc NO passen per aquí:
// les demana l'app a Supabase amb la sessió del tècnic i les desa al mateix mòbil.
const C='parc-tec-v28',T='parc-tiles';
const SHELL=['./','index.html','leaflet.js','leaflet.css','cps.json','manifest.webmanifest','icon-192.png','logo-solitium.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('parc-tec')&&k!==C)||k==='mapa-tec-tiles').map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(/cartocdn\.com$|arcgisonline\.com$/.test(u.hostname)){
    // teselles del mapa: només es desen les que arriben amb CORS (mida real, ~20 kB); màxim 400
    e.respondWith(caches.open(T).then(c=>c.match(e.request.url).then(h=>h||fetch(e.request.url,{mode:'cors',credentials:'omit'}).then(r=>{if(r.ok&&r.type!=='opaque'){c.put(e.request.url,r.clone());c.keys().then(k=>{for(let i=0;i<k.length-400;i++)c.delete(k[i])})}return r}).catch(()=>fetch(e.request)))));return}
  if(u.origin!==location.origin)return;
  const key=u.pathname.endsWith('/')?u.pathname+'index.html':u.pathname;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(key,cp))}return r}).catch(()=>caches.match(key).then(r=>r||caches.match('index.html'))));
});
