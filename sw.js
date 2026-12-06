/* Rete prima, copia locale se manca la connessione. */
const C="turno-v2", FILES=["./","index.html","assets/style.css","assets/app.js","data/fonti.js","data/farmaci.js","data/calcoli.js","data/sintomi/tosse.js","data/sintomi/dispnea.js","data/sintomi/mal-di-gola.js","data/sintomi/urinari.js","manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("turno-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
