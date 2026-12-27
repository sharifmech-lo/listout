// ListOut Vendors offline worker: the app opens with no internet; a new version loads on the next open.
const V = 'lo-vendors-v76';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k.startsWith('lo-vendors-')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/\.mp4$/.test(u.pathname) || r.headers.has('range')) return; // the demo video streams from the network
  if (/\.mp4$/.test(u.pathname) || r.headers.has('range')) return; // the demo video streams from the network
  if (r.mode === 'navigate') { // the page: network first, saved copy when offline
    e.respondWith(fetch(r.url, { cache: 'no-store', credentials: 'same-origin' }).then(res => { const c = res.clone(); if (res.ok) caches.open(V).then(x => x.put('index.html', c)); return res; }).catch(() => caches.match('index.html')));
    return;
  }
  const lib = /fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(u.hostname);
  if (u.origin === location.origin || lib) { // icons, fonts, PDF library: saved copy first
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
  }
});
const ICON='icons/icon-192.png';
// push (27 Dec 2026): the Worker sends a short fixed text; tapping opens the right app
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{};}catch(x){d={t:'ListOut',b:e.data?e.data.text():''};}
 e.waitUntil(self.registration.showNotification(d.t||'ListOut',{body:d.b||'',tag:d.tag||'lo',renotify:true,icon:ICON,badge:ICON,data:{url:d.url||'./'}}));});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.origin).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const w=L.find(c=>c.url.startsWith(u))||L.find(c=>c.url.startsWith(self.registration.scope));if(w){w.focus();return w.navigate?w.navigate(u).catch(()=>{}):null;}return clients.openWindow(u);}));});
