/* Messages from a room or building QR (owner, 28 Dec 2026): "water problem in room 101". One file, used by ProMan and by ListOut.
   The technician sees his own by the phone number of his login, in whichever of the two apps he has; the owner and the building team see all of theirs in ProMan.
   LOJobs.init({ F, db, key: '91'+mobile or '', owner: uid or '', pids: () => shared property ids, ml: () => bool }) */
(function (root) {
 const K = { want: ['Needs a room', 'റൂം വേണം'], plumb: ['Water, plumbing', 'വെള്ളം, പ്ലംബിംഗ്'], elec: ['Electricity', 'കറന്റ്, ഇലക്ട്രിക്കൽ'], ac: ['AC, fridge, washing machine', 'AC, ഫ്രിഡ്ജ്, വാഷിംഗ് മെഷീൻ'], lift: ['Lift', 'ലിഫ്റ്റ്'], net: ['Internet, TV', 'ഇന്റർനെറ്റ്, ടിവി'], repair: ['Repair', 'റിപ്പയർ'], clean: ['Cleaning', 'ക്ലീനിംഗ്'], food: ['Food, room service', 'ഭക്ഷണം, റൂം സർവീസ്'], sec: ['Security, emergency', 'സെക്യൂരിറ്റി, അടിയന്തരം'], shift: ['Wants to shift room', 'റൂം മാറണം'], rent: ['Rent, payment', 'വാടക, പണം'], book: ['Booking, reception', 'ബുക്കിംഗ്, റിസപ്ഷൻ'], other: ['Other', 'മറ്റുള്ളവ'] };
 const S = { new: ['New', 'പുതിയത്'], seen: ['Seen', 'കണ്ടു'], come: ['Coming', 'വരുന്നുണ്ട്'], done: ['Fixed', 'ശരിയാക്കി'] };
 let C = null, L = [], hid = '', timer = 0, openS = false;
 const T = (e, m) => C && C.ml && C.ml() ? m : e, two = a => a ? T(a[0], a[1]) : '';
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const live = () => L.filter(x => x.st !== 'done');
 async function load() {
  if (!C) return; const { F, db } = C, q = [], c = F.collection(db, 'rjob');
  if (C.key) q.push(F.query(c, F.where('tos', 'array-contains', C.key), F.limit(40)));
  if (C.owner) q.push(F.query(c, F.where('ownerUid', '==', C.owner), F.limit(60)));
  for (const p of (C.pids ? C.pids() : []).slice(0, 10)) q.push(F.query(c, F.where('pid', '==', p), F.limit(40)));
  const M = new Map(); await Promise.all(q.map(x => F.getDocs(x).then(s => s.docs.forEach(d => M.set(d.id, Object.assign({}, d.data(), { id: d.id })))).catch(e => console.log('rjob', e.code || e.message))));
  const had = new Set(L.map(x => x.id)), first = !C.once; C.once = 1; L = [...M.values()].sort((a, b) => b.at - a.at).slice(0, 80);
  const nw = L.filter(x => x.st === 'new' && !had.has(x.id)); if (nw.length) { hid = ''; if (!first) note(nw[0]); } draw();
 }
 function note(x) { try { if ('Notification' in root && Notification.permission === 'granted') navigator.serviceWorker.ready.then(r => r.showNotification('🔧 ' + (x.room ? T('Room ', 'റൂം ') + x.room + ' · ' : '') + x.b, { body: two(K[x.k] || K.other) + (x.text ? ' – ' + x.text : ''), tag: 'rj' + x.id })).catch(() => { }); } catch (e) { } }
 async function set(id, st) { const x = L.find(y => y.id === id); if (!x || x.st === st) return; try { await C.F.updateDoc(C.F.doc(C.db, 'rjob', id), { st, stAt: Date.now(), stBy: C.key || 'owner' }); x.st = st; } catch (e) { console.log('rjob', e.code || e.message); } draw(); }
 function draw() {
  let b = document.getElementById('rj-bar'); const n = live().length, k = live().map(x => x.id).join();
  if (!n || hid === k) { if (b) b.remove(); } else {
   if (!b) { b = document.createElement('div'); b.id = 'rj-bar'; b.className = 'notranslate lx-notr no-print'; document.body.appendChild(b); }
   const x = live()[0]; b.innerHTML = `<button type="button" data-o="1"><b>🔧 ${esc((x.room ? T('Room ', 'റൂം ') + x.room + ' · ' : '') + x.b)}</b><span>${esc(two(K[x.k] || K.other))}${n > 1 ? ' · +' + (n - 1) + T(' more', ' കൂടി') : ''}</span></button><button type="button" data-h="1" aria-label="${T('Hide', 'മറയ്ക്കുക')}">✕</button>`;
   b.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.h) { hid = k; draw(); } else open(); };
  }
  if (openS) sheet(); if (C.onChange) C.onChange(L);
 }
 function sheet() {
  let o = document.getElementById('rj-s'); if (!o) { o = document.createElement('div'); o.id = 'rj-s'; o.className = 'notranslate lx-notr no-print'; o.setAttribute('role', 'dialog'); document.body.appendChild(o); }
  const R = L.map(x => { const p = String(x.ph || '').replace(/\D/g, '').slice(-10), wa = [x.b, x.room && 'Room ' + x.room, (K[x.k] || K.other)[0]].filter(Boolean).join(' · ');
   return `<div class="c${x.st === 'done' ? ' d' : ''}"><div class="h"><b>${esc((x.room ? T('Room ', 'റൂം ') + x.room : T('Building', 'ബിൽഡിംഗ്')))}</b><i class="s-${esc(x.st)}">${esc(two(S[x.st]))}</i></div><small>${esc(x.b)}</small><p><b>${esc(two(K[x.k] || K.other))}</b>${x.text ? '<br>' + esc(x.text) : ''}</p>${C.who ? C.who(x, esc) : ''}<small>${esc(x.n)} · ${esc(p)} · ${esc(new Date(x.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }))}${x.tn ? '<br>' + T('For: ', 'ആർക്ക്: ') + esc(x.tn) : ''}</small>
    <div class="a"><a href="tel:+91${esc(p)}">📞 ${T('Call', 'വിളിക്കുക')}</a><a target="_blank" rel="noopener" href="https://wa.me/91${esc(p)}?text=${encodeURIComponent(wa)}">WhatsApp</a></div>${x.st === 'done' ? '' : `<div class="a">${x.st === 'come' ? '' : `<button type="button" data-s="come" data-i="${esc(x.id)}">${T('I am coming', 'ഞാൻ വരുന്നുണ്ട്')}</button>`}<button type="button" class="g" data-s="done" data-i="${esc(x.id)}">✓ ${T('Fixed', 'ശരിയാക്കി')}</button></div>`}</div>`; }).join('');
  const y = o.firstChild ? o.firstChild.scrollTop : 0; o.innerHTML = `<div><div class="t"><b>🔧 ${T('Messages from the rooms', 'റൂമുകളിൽ നിന്നുള്ള മെസ്സേജുകൾ')}</b><button type="button" data-x="1" aria-label="${T('Close', 'അടയ്ക്കുക')}">✕</button></div>${R || `<p>${T('No messages yet.', 'മെസ്സേജ് ഒന്നുമില്ല.')}</p>`}</div>`; o.firstChild.scrollTop = y;
  o.onclick = e => { const t = e.target.closest('button'); if (e.target === o || (t && t.dataset.x)) { openS = false; o.remove(); return; } if (t && t.dataset.rjr) { openS = false; o.remove(); C.open(t.dataset.rjr); return; } if (t && t.dataset.s) { t.disabled = true; set(t.dataset.i, t.dataset.s); } };
 }
 function open() { openS = true; sheet(); live().filter(x => x.st === 'new' && C.key && (x.tos || []).includes(C.key)).forEach(x => set(x.id, 'seen')); load(); }
 const css = document.createElement('style'); css.textContent = `#rj-bar{position:fixed;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));z-index:9400;max-width:560px;margin:0 auto;display:flex;background:#7a2e0e;color:#fff;border-radius:14px;box-shadow:0 8px 24px #0005;font:15px/1.3 system-ui,sans-serif}#rj-bar button{border:0;background:none;color:#fff;font:inherit;cursor:pointer;min-height:52px;padding:8px 14px;text-align:left}#rj-bar [data-o]{flex:1;min-width:0}#rj-bar b,#rj-bar span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rj-s{position:fixed;inset:0;z-index:99995;background:#000a;display:flex;align-items:flex-end;justify-content:center;font:16px/1.4 system-ui,sans-serif;color:#1d2420}#rj-s>div{background:#f3f6f4;width:100%;max-width:600px;max-height:90%;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(20px + env(safe-area-inset-bottom,0px));box-sizing:border-box}#rj-s .t{display:flex;justify-content:space-between;align-items:center;font-size:19px;margin-bottom:12px}#rj-s .t button{border:0;background:#dfe6e1;border-radius:12px;width:44px;height:44px;font-size:17px;cursor:pointer}
#rj-s .c{background:#fff;border:1px solid #d9e0db;border-radius:14px;padding:14px;margin-bottom:10px}#rj-s .d{opacity:.7}#rj-s .h{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:20px}#rj-s i{font-style:normal;font-size:14px;font-weight:700;border-radius:99px;padding:3px 10px;background:#e4e9e6}#rj-s .s-new{background:#ffe2d3;color:#7a2e0e}#rj-s .s-come{background:#fff1c9;color:#5e4500}#rj-s .s-done{background:#dff3e5;color:#12542a}#rj-s p{margin:8px 0}#rj-s small{color:#59635d;font-size:14px}
#rj-s .a{display:flex;gap:8px;margin-top:10px}#rj-s .a>*{flex:1;display:flex;align-items:center;justify-content:center;min-height:46px;border:1.5px solid #22924a;border-radius:12px;background:#fff;color:#12542a;font:700 15px system-ui,sans-serif;text-decoration:none;cursor:pointer;text-align:center}#rj-s .a .g{background:#22924a;color:#fff}`; document.head.appendChild(css);
 root.LOJobs = { init(o) { C = o; L = []; hid = ''; clearInterval(timer); if (!o || !(o.key || o.owner)) { C = null; const b = document.getElementById('rj-bar'); if (b) b.remove(); return; } load(); timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, (o.every || 60) * 1000); }, open, load, list: () => L };
 document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && C && C.every <= 120) load(); });
})(window);
