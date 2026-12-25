const C="maouna-v2",META="maouna-meta";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.json","icon-192.png","icon-512.png"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==META).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("index.html"))))});

/* ===== الإشعارات والتطبيق مغلق ===== */
self.addEventListener("push",e=>{
  e.waitUntil((async()=>{
    let d={};try{const j=e.data.json();d=j.data||j}catch(x){}
    let body=d.body||"";
    try{const r=await(await caches.open(META)).match("/__name");if(r){const n=await r.text();if(n)body="يا "+n+"، "+body}}catch(x){}
    await self.registration.showNotification(d.title||"ماونة",{body,tag:d.tag||"maouna",renotify:true,dir:"rtl",lang:"ar",icon:"icon-192.png",badge:"icon-192.png",vibrate:[300,150,300],requireInteraction:true,data:{hash:d.hash||""}});
  })());
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=new URL("./"+((e.notification.data&&e.notification.data.hash)||""),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(list=>{
    const c=list.find(x=>x.url.startsWith(self.registration.scope));
    return c?c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus()):self.clients.openWindow(url);
  }));
});
