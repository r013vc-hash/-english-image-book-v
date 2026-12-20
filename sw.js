const PREFIX='eib:'+self.registration.scope+':',NAME=PREFIX+'inline-v5',files=['index.html','pictures.js','icon.png','small.png','manifest.json'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(NAME);
 for(let i=0;i<files.length;i+=6)await c.addAll(files.slice(i,i+6).map(s=>new Request(s,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==NAME).map(k=>caches.delete(k)));await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 const path=u.href.slice(self.registration.scope.length).split('?')[0]||'index.html';
 if(!files.includes(path))return;
 e.respondWith((async()=>{const c=await caches.open(NAME);return await c.match(path)||fetch(e.request)})());
});
