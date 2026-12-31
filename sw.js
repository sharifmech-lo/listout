// ListOut service worker: newest version when online, saved copy when offline
const C='listout-v306';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./lib/kl-places.js','./lib/lo-voice.js','./lib/voice-cat.js','./lib/install.js','./lib/shop-brands.js','./lib/item-words.js','./lib/where-to-buy.js','./lib/refer.js','./lib/jobs.js','./lib/scan-open.js','./lib/room-jobs.js','./lib/qr-read.js','./lib/jsQR.js','./lib/brand-swap.js','./lib/point-plan.js','./scan/','./lib/shopref.js','./lib/qrcode.js','./lib/shop-board.js','./lib/sample-drawings.js','./samples/house2-ground.jpg','./samples/house2-first.jpg','./samples/house2-site.jpg','./samples/house1-ground.jpg','./lib/trade-items.js','./lib/units.js','./lib/colour-qty.js','./lib/site-place.js','./lib/contact-pick.js','./lib/trade-calc.js','./lib/plan-core.js','./lib/plan-read.js','./lib/plan-civil.js','./lib/all-trades.js','./lib/push.js','./icons/icon-192.png','./icons/icon-512.png'])));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('listout-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||/\.mp4$/.test(new URL(r.url).pathname))return;
 const fresh=r.mode==='navigate'||/\.html?$|\/$/.test(new URL(r.url).pathname);
 e.respondWith(fetch(fresh?new Request(r,{cache:'no-store'}):r).then(res=>{if(res.ok&&res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));});
const ICON='./icons/icon-192.png';
// push (27 Dec 2026): the Worker sends a short fixed text; tapping opens the right app
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'ListOut',b:e.data?e.data.text():''};}
 e.waitUntil(self.registration.showNotification(d.t||'ListOut',{body:d.b||'',tag:d.tag||'lo',renotify:true,icon:ICON,badge:ICON,data:{url:d.url||'./'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.origin).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const w=L.find(c=>c.url.startsWith(u))||L.find(c=>c.url.startsWith(self.registration.scope));if(w){w.focus();return w.navigate?w.navigate(u).catch(()=>{}):null;}return clients.openWindow(u);}));});
