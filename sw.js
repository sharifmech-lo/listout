// ListOut service worker: newest version when online, saved copy when offline
const C='listout-v229';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./lib/kl-places.js','./lib/lo-voice.js','./lib/voice-cat.js','./lib/install.js','./lib/shop-brands.js','./lib/item-words.js','./lib/where-to-buy.js','./lib/refer.js','./lib/qrcode.js','./lib/sample-drawings.js','./samples/house2-ground.jpg','./samples/house2-first.jpg','./samples/house2-site.jpg','./samples/house1-ground.jpg','./lib/trade-items.js','./lib/trade-calc.js','./lib/all-trades.js','./icons/icon-192.png','./icons/icon-512.png'])));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('listout-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||/\.mp4$/.test(new URL(r.url).pathname))return;
 const fresh=r.mode==='navigate'||/\.html?$|\/$/.test(new URL(r.url).pathname);
 e.respondWith(fetch(fresh?new Request(r,{cache:'no-store'}):r).then(res=>{if(res.ok&&res.status===200){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));});
