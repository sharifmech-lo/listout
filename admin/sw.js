// ListOut Admin: lets the page be installed and show alerts. Always fetches from the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
// voice use and trouble (28 Dec 2026): sent by the voice Worker to the admin only
self.addEventListener('push', e => { let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { } e.waitUntil(self.registration.showNotification(d.t || 'LO Admin', { body: d.b || '', tag: d.tag || 'lo-adm', renotify: true, icon: '../icons/icon-192.png', badge: '../icons/icon-192.png', data: { url: d.url || './' } })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
