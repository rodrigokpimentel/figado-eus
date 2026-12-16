const C='figado-eus-v2';const F=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./img/v130.jpg','./img/v165.jpg','./img/v195.jpg','./img/v215.jpg','./img/v245.jpg','./img/v260.jpg','./img/v270.jpg','./img/v302.jpg','./img/v322.jpg','./img/v332.jpg','./img/v360.jpg','./img/v382.jpg','./img/v402.jpg','./img/v420.jpg','./img/v452.jpg','./img/v472.jpg','./img/v492.jpg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
