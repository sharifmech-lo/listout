/* ListOut – push notifications for all apps (owner, 27 Dec 2026, 3:22 am: "set it up, the cheap way").
   Web Push straight from our Cloudflare Worker: no Firebase Blaze, no FCM server. Free within the Worker's free limits.
   LOPush.init({ app, token, code }) once the app knows who is signed in. token() returns a Firebase ID token.
   LOPush.enable() from a button (a tap is needed for the permission). LOPush.send(to, type) tells another person:
     to = 'p:<10-digit phone>' (ListOut user), 'c:<shop code>' (LO Connect), 'v:<code>' (Vendors), 'u:<uid>'
     type = list | quote | bill | pay | reply | stage | invite | order | rfq  (the Worker has the fixed text; nothing private is sent)
   Android Chrome: works with the app closed. iPhone: only when the app is added to the Home Screen (iOS 16.4+). */
(function (root) {
 const URL_ = 'https://listout-voice.sharifmech.workers.dev';   // the Worker makes and keeps its own key pair; we ask it for the public half
 let C = { app: 'listout', token: null, code: '' };
 const ok = () => 'serviceWorker' in navigator && 'PushManager' in root && 'Notification' in root;
 const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
 const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
 async function post(path, body) { const t = C.token && await C.token(); if (!t) return null;
  const r = await fetch(URL_ + path, { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return r.json().catch(() => null); }
 async function reg() { const g = await navigator.serviceWorker.ready; return g; }
 // save the subscription with the Worker when it is new or 30 days old (KV writes are kept low)
 async function save(force) {
  if (!ok() || Notification.permission !== 'granted') return false;
  let KEY = LS('lo_push_key'); if (!KEY) { const k = await post('/push/key', {}); if (!k || !k.key) return false; KEY = k.key; LS('lo_push_key', KEY); }
  const g = await reg(); let s = await g.pushManager.getSubscription();
  const same = s && s.options && s.options.applicationServerKey && btoa(String.fromCharCode(...new Uint8Array(s.options.applicationServerKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') === KEY;
  if (s && !same) { await s.unsubscribe().catch(() => { }); s = null; }
  if (!s) s = await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(KEY) });
  const j = s.toJSON(), id = C.app + '|' + (C.code || '') + '|' + j.endpoint, last = LS('lo_push_' + C.app) || '';
  if (!force && last.startsWith(id + '|') && Date.now() - (+last.split('|').pop() || 0) < 30 * 864e5) return true;
  const r = await post('/push/sub', { sub: j, app: C.app, code: C.code || '' }); if (r && r.ok) { LS('lo_push_' + C.app, id + '|' + Date.now()); return true; } return false;
 }
 root.LOPush = {
  supported: ok,
  state: () => !ok() ? 'no' : Notification.permission,   // 'granted' | 'denied' | 'default' | 'no'
  init(o) { C = Object.assign(C, o || {}); if (ok() && Notification.permission === 'granted') save().catch(() => { }); },
  async enable() { if (!ok()) return 'no'; let p = Notification.permission; if (p === 'default') p = await Notification.requestPermission(); if (p !== 'granted') return p; try { return (await save(true)) ? 'granted' : 'fail'; } catch (e) { return 'fail'; } },
  async off() { try { const g = await reg(), s = await g.pushManager.getSubscription(); if (s) { await post('/push/sub', { sub: s.toJSON(), app: C.app, code: C.code || '', off: 1 }).catch(() => { }); await s.unsubscribe(); } LS('lo_push_' + C.app, null); } catch (e) { } },
  send(to, type) { if (!to || !type) return; post('/push/send', { to, type }).catch(() => { }); },
  phone: v => { const d = String(v || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? 'p:' + d : ''; }
 };
})(window);
