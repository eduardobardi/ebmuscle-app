// EB Muscle · service worker só para lembretes (não guarda nada em cache)
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("push",e=>{
  let d={}; try{ d=e.data?e.data.json():{}; }catch(_){ d={corpo:e.data&&e.data.text()}; }
  e.waitUntil(self.registration.showNotification(d.titulo||"EB Muscle",{
    body:d.corpo||"", icon:"icon-192.png", badge:"icon-192.png", tag:d.tag||"eb", data:{url:d.url||"./"}
  }));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    for(const c of cs){ if(c.url.startsWith(self.registration.scope)&&"focus" in c){ c.navigate(url).catch(()=>{}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
