const PREFIX='eib:'+self.registration.scope+':',NAME=PREFIX+'60c871446f231694',files=["app.js", "art/0.webp", "art/1.webp", "art/10.webp", "art/11.webp", "art/12.webp", "art/13.webp", "art/14.webp", "art/15.webp", "art/16.webp", "art/17.webp", "art/18.webp", "art/19.webp", "art/2.webp", "art/20.webp", "art/21.webp", "art/22.webp", "art/23.webp", "art/24.webp", "art/25.webp", "art/26.webp", "art/27.webp", "art/28.webp", "art/29.webp", "art/3.webp", "art/30.webp", "art/31.webp", "art/32.webp", "art/33.webp", "art/34.webp", "art/35.webp", "art/36.webp", "art/37.webp", "art/38.webp", "art/39.webp", "art/4.webp", "art/40.webp", "art/41.webp", "art/42.webp", "art/43.webp", "art/44.webp", "art/45.webp", "art/46.webp", "art/47.webp", "art/48.webp", "art/49.webp", "art/5.webp", "art/50.webp", "art/51.webp", "art/52.webp", "art/53.webp", "art/54.webp", "art/6.webp", "art/7.webp", "art/8.webp", "art/9.webp", "coords.js", "data.js", "icon.png", "index.html", "manifest.json", "small.png"];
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
