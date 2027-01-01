/* 🔍 Search a shop on the Send page (owner, 1 Jan 2027, 8:13 am): the electrician's own shops, every shop on LO Connect, and – marked
   "Not connected" – the other shops in ListOut's shop list. A tap saves the shop and ticks it.
   - LO Connect shops are looked up in shops/ by the beginning of the name or place, the number or the code (at most 5 an answer: the rules).
   - The shop list (shopdir/0, 1 …) is made in LO Admin: [[name, phone, place, code or '']]. Read once in 12 hours, searched on the phone.
   A shop that is not connected gets the list on WhatsApp. */
(function () {
  if (window.LX_INSHOP || window.claude || typeof lxRenderTo0 !== 'function') return;
  const esc = lxEsc, ml = () => localStorage.getItem('lo_lang') === 'ml', T = (e, m) => ml() ? m : e;
  // the same name written in other ways: capitals, double letters, ee / i, oo / u, ph / f, zh / l
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\u0D00-\u0D7F ]+/g, ' ').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ph/g, 'f').replace(/zh/g, 'l').replace(/x/g, 'ksh').replace(/([a-z])\1+/g, '$1').replace(/\s+/g, ' ').trim();
  const slow = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
  const num = s => { const d = String(s).replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : d; };
  const hit = (x, q) => { const d = num(q); if (d.length >= 4 && !/[a-z\u0D00-\u0D7F]/i.test(q)) return String(x.phone || '').includes(d); const t = norm(x.name + ' ' + x.place + ' ' + (x.lc || '')); return norm(q).split(' ').every(w => t.includes(w)); };
  let DIR = null, CAT = 0, tm = null, seq = 0, R = [], Q = '', busy = false, net = false;
  async function dir(fb) {
    if (DIR && Date.now() - CAT < 432e5) return DIR;
    try { const q = await slow(fb.F.getDocs(fb.F.collection(fb.db, 'shopdir')), 12000); DIR = []; CAT = Date.now(); q.docs.forEach(d => { try { JSON.parse(d.data().l).forEach(x => DIR.push({ name: x[0] || '', phone: x[1] || '', place: x[2] || '', lc: x[3] || '' })); } catch (e) { } }); } catch (e) { }
    return DIR || [];
  }
  const ms = d => { const t = d.at; return !t ? 0 : typeof t === 'number' ? t : t.toMillis ? t.toMillis() : (t.seconds || 0) * 1000; };
  async function online(fb, q) {
    const F = fb.F, C = F.collection(fb.db, 'shops'), M = new Map(), add = d => { const v = d.data(); if (v && v.kind !== 'vendor') M.set(d.id, { name: v.name || d.id, phone: lxPh(v.phone), place: v.place || '', loc: v.loc || '', lc: d.id, at: ms(v) }); };
    const run = (...w) => slow(F.getDocs(F.query(C, ...w, F.limit(5))), 9000).then(r => r.docs.forEach(add)), d = num(q), J = [];
    if (d.length === 10 && !/[a-z]/i.test(q)) J.push(run(F.where('phone', '==', d)));
    else {
      const t = q.trim().replace(/\s+/g, ' '), code = t.toUpperCase();
      if (/^[A-Z0-9]{6}$/.test(code)) J.push(slow(F.getDoc(F.doc(fb.db, 'shops', code)), 9000).then(g => { if (g.exists()) add(g); }));
      const cap = s => s.toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()), V = new Set(); [t, t.split(' ')[0]].forEach(s => { if (s.length >= 2) [s, cap(s), s.toUpperCase(), s.toLowerCase()].forEach(x => V.add(x)); });
      for (const s of V) for (const f of ['name', 'place']) J.push(run(F.where(f, '>=', s), F.where(f, '<=', s + '\uf8ff')));
    }
    const r = await Promise.allSettled(J); if (J.length && r.every(x => x.status === 'rejected')) throw r[0].reason;
    return [...M.values()];
  }
  function merge(A, L, q) {   // one row a shop: the same code or the same number is the same shop; the newest account of a number counts
    const out = [], by = new Map();
    A.filter(x => hit(x, q)).sort((a, b) => b.at - a.at).concat(L.filter(x => hit(x, q))).forEach(x => { const k = x.phone || x.lc || norm(x.name + x.place); if (by.has(k) || (x.lc && by.has(x.lc))) return; by.set(k, x); if (x.lc) by.set(x.lc, x); out.push(x); });
    const n = norm(q), first = x => norm(x.name).startsWith(n) ? 0 : 1;
    return out.sort((a, b) => !!b.lc - !!a.lc || first(a) - first(b) || a.name.localeCompare(b.name));
  }
  const saved = x => getShops().find(s => (x.lc && s.lc === x.lc) || (x.phone && lxPh(s.phone) === x.phone));
  const badge = on => on ? `<span class="lx-b" style="background:#dcfce7;color:#166534;border:1px solid #86efac">● ${T('Connected', 'കണക്റ്റഡ്')}</span>` : `<span class="lx-b" style="background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;text-align:center">○ ${T('Not connected', 'കണക്റ്റഡ് അല്ല')}<br><small style="font-weight:700">${T('goes on WhatsApp', 'WhatsApp-ൽ പോകും')}</small></span>`;
  const row = (x, k) => { const s = saved(x), on = s && _lxTo && _lxTo.shops.has(lxKey(s)); return `<button type="button" class="lx-to" data-sf="${k}" style="width:100%;text-align:left;font:inherit${on ? ';border-color:#16a34a;background:#f0fdf4' : ''}"><span class="t"><b>${on ? '✓ ' : '🏪 '}${esc(x.name)}</b><small>${esc([x.place, s ? T('in my shops', 'എന്റെ ഷോപ്പുകളിൽ') : ''].filter(Boolean).join(' · '))}</small></span>${badge(x.lc || (s && s.lc))}</button>`; };
  function draw() {
    const o = document.getElementById('sf-res'); if (!o) return; if (Q.length < 2) { o.innerHTML = ''; return; }
    o.innerHTML = R.slice(0, 20).map(row).join('') + (R.length > 20 ? `<div class="sf-m">+ ${R.length - 20} ${T('more – type the place too', 'കൂടി – സ്ഥലം കൂടി ടൈപ്പ് ചെയ്യുക')}</div>` : '')
      + (busy ? `<div class="sf-m">⏳ ${T('Looking…', 'നോക്കുന്നു…')}</div>` : net ? `<div class="sf-m" style="color:#b91c1c">${T('No internet: only your own shops are shown.', 'ഇന്റർനെറ്റ് ഇല്ല: നിങ്ങളുടെ ഷോപ്പുകൾ മാത്രം കാണിക്കുന്നു.')}</div>` : !R.length ? `<div class="sf-m">${T('No shop found with this name.', 'ഈ പേരിൽ ഷോപ്പ് കിട്ടിയില്ല.')} <button type="button" data-sf="new">＋ ${T('Add it with its number', 'നമ്പർ കൊടുത്ത് ചേർക്കുക')}</button></div>` : '');
  }
  const mine = q => getShops().map(s => ({ name: s.name || '', phone: lxPh(s.phone), place: s.place || '', lc: s.lc || '', at: 9e15 })).filter(x => hit(x, q));
  async function go() {
    const n = ++seq; Q = document.getElementById('sf-q').value.trim(); net = false; R = []; if (Q.length < 2) { busy = false; return draw(); }
    const q = /[\u0D00-\u0D7F]/.test(Q) && typeof v119MlToEn === 'function' ? v119MlToEn(Q) : Q, M = mine(Q).concat(q === Q ? [] : mine(q)); R = merge(M, [], q); busy = true; draw();
    try { const fb = await slow(lxFb(), 12000), [A, L] = await Promise.all([online(fb, q), dir(fb)]); if (n !== seq) return; R = merge(M.concat(A), L, q); } catch (e) { if (n !== seq) return; net = true; }
    busy = false; draw();
  }
  function take(x) {
    const all = getShops(); let s = saved(x); s = s && all.find(y => lxKey(y) === lxKey(s));
    if (!s) { s = { id: 'sh_' + Date.now(), type: 'Electrical', name: x.name, phone: x.phone, place: x.place }; if (x.loc) s.loc = String(x.loc).replace(/\s+/g, ''); all.push(s); }
    if (x.lc && !s.staff) { s.lc = x.lc; s.lcAt = Date.now(); } lsSet('lo_shops', all);
    if (!_lxTo) lxRenderTo0(); const k = lxKey(s), off = _lxTo.shops.has(k); if (off) _lxTo.shops.delete(k); else _lxTo.shops.add(k);
    lxRenderTo(); draw(); toast(off ? s.name + ' – ' + T('not ticked now', 'ടിക്ക് മാറ്റി') : '✓ ' + s.name + ' – ' + (s.lc ? T('ticked', 'ടിക്ക് ചെയ്തു') : T('ticked, goes on WhatsApp', 'ടിക്ക് ചെയ്തു, WhatsApp-ൽ പോകും')));
  }
  function mount() {
    const to = document.getElementById('co-to'); if (!to || document.getElementById('sf')) return;
    const b = document.createElement('div'); b.id = 'sf'; b.className = 'lx-notr notranslate';
    b.innerHTML = `<input type="search" id="sf-q" autocomplete="off" enterkeyhint="search"><div id="sf-res"></div>`; to.before(b); words();
    const i = b.querySelector('input'); i.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(go, 400); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); i.blur(); go(); } });
    b.addEventListener('click', e => { const x = e.target.closest('[data-sf]'); if (!x) return; if (x.dataset.sf === 'new') return lxAddShop(Q); take(R[+x.dataset.sf]); });
  }
  const words = () => { const i = document.getElementById('sf-q'); if (i) i.placeholder = '🔍 ' + T('Search a shop: name, place or number', 'ഷോപ്പ് തിരയുക: പേര്, സ്ഥലം, നമ്പർ'); };
  const st = document.createElement('style'); st.textContent = '#sf{margin-bottom:8px}#sf-q{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:2px solid #f97316;border-radius:12px;margin-bottom:6px}#sf-res:not(:empty){border:1px solid #fed7aa;border-radius:14px;padding:6px;background:#fffaf5;max-height:50vh;overflow:auto}#sf .sf-m{font-size:13px;color:#475569;padding:8px}#sf .sf-m button{border:1.5px solid #f97316;background:#fff;color:#9a3412;border-radius:99px;padding:8px 12px;font:800 13px system-ui;margin-top:6px}';
  document.head.appendChild(st); mount();
  const _r = lxRenderTo0; lxRenderTo0 = function () { mount(); words(); return _r.apply(this, arguments); };
})();
