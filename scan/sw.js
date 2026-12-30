// ListOut Scan service worker: newest page when online, saved copy when offline. The PDF files (lib/) never change, so the saved copy is used first.
const C='lo-scan-v6',INB='loscan-in';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./manifest.webmanifest','../lib/qr-read.js','../lib/jsQR.js','./lib/pdf-lib.min.js','./lib/pdf.min.js','./lib/pdf.worker.min.js','./icons/icon-192.png'])));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('lo-scan-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
// a screenshot, photo or PDF sent with the phone's own Share button to ListOut Scan: kept here until the page has taken it (28 Dec 2026)
async function shared(r){try{const d=await r.formData(),c=await caches.open(INB);let i=0;for(const f of d.getAll('f'))if(f&&f.size)await c.put('./in/'+Date.now()+'-'+(i++),new Response(f,{headers:{'Content-Type':f.type||'application/octet-stream','X-Name':encodeURIComponent(f.name||'Screenshot')}}));}catch(x){}return Response.redirect('./#shared',303);}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/scan/share')){e.respondWith(shared(r));return;}if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/scan/lib/')){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;}
 e.respondWith(fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-store'}):r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});}return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))));});
