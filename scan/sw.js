// ListOut Scan service worker: newest page when online, saved copy when offline. The PDF files (lib/) never change, so the saved copy is used first.
const C='lo-scan-v2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./manifest.webmanifest','../lib/qr-read.js','../lib/jsQR.js','./lib/pdf-lib.min.js','./lib/pdf.min.js','./lib/pdf.worker.min.js','./icons/icon-192.png'])));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('lo-scan-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/scan/lib/')){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;}
 e.respondWith(fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-store'}):r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))));});
