// Xarxa primer (dades sempre al dia); si no hi ha connexió, l'última còpia desada.
const C='mps-v3';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','logo-solitium.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url); if(e.request.method!=='GET') return;
  if(u.origin!==location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  if(u.pathname.endsWith('admin.html')) return;
  e.respondWith(fetch(e.request).then(r=>{ if(r.ok||r.type==='opaque'){const cp=r.clone(); caches.open(C).then(c=>c.put(e.request.url.split('?')[0],cp));} return r; })
    .catch(()=>caches.match(e.request.url.split('?')[0]).then(r=>r||caches.match('index.html'))));
});
