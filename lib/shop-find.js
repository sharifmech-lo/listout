/* 🔍 Search a shop on the Send page (owner, 1 Jan 2027, 8:13 am): the electrician's own shops, every shop on LO Connect, and – marked
   "Not connected" – the other shops in ListOut's shop list. A tap saves the shop and ticks it.
   - LO Connect shops are looked up in shops/ by the beginning of the name or place, the number or the code (at most 5 an answer: the rules).
   - The shop list (shopdir/0, 1 …) is made in LO Admin: [[name, phone, place, code or '']]. Read once in 12 hours, searched on the phone.
   A shop that is not connected gets the list on WhatsApp.
   - lib/shop-dir.js (2 Jan 2027): shops of 4 districts from companies' public dealer lists; also chosen by district and place. A shop
     without a mobile number asks for its WhatsApp number when it is tapped.
   - 2 Jan 2027, 4:02 pm (owner): the same search stands in "Which shop is this list for?" (lxShopFind.into) and on the Send page; the phone's contacts
     are in it too; a shop on LO Connect has the LO Connect sign, every other one the WhatsApp sign. */
(function () {
  if (window.LX_INSHOP || window.claude || typeof lxRenderTo0 !== 'function') return;
  const esc = lxEsc, ml = () => localStorage.getItem('lo_lang') === 'ml', T = (e, m) => ml() ? m : e;
  // the same name written in other ways: capitals, double letters, ee / i, oo / u, ph / f, zh / l
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9\u0D00-\u0D7F ]+/g, ' ').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ph/g, 'f').replace(/zh/g, 'l').replace(/x/g, 'ksh').replace(/([a-z])\1+/g, '$1').replace(/\s+/g, ' ').trim();
  const slow = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
  const num = s => { const d = String(s).replace(/\D/g, ''); return d.length >= 10 ? d.slice(-10) : d; };
  const hit = (x, q) => { const d = num(q); if (d.length >= 4 && !/[a-z\u0D00-\u0D7F]/i.test(q)) return String(x.phone || '').includes(d); const t = norm(x.name + ' ' + x.place + ' ' + (x.lc || '')); return norm(q).split(' ').every(w => t.includes(w)); };
  let STAT = null, DIST = '', WHERE = '';
  function stat() { return STAT ? Promise.resolve(STAT) : new Promise(ok => { const go = () => { const X = window.LXSHOPS || { d: [], s: [] }; STAT = X.s.map(x => { const m = /^[6-9]\d{9}$/.test(x[1]); return { name: x[0], phone: m ? x[1] : '', tel: m ? '' : x[1], place: x[2], lc: '', pub: 1, dt: X.d[x[3]] }; }); ok(STAT); }; if (window.LXSHOPS) return go(); const e = document.createElement('script'); e.src = 'lib/shop-dir.js'; e.onload = go; e.onerror = () => ok([]); document.head.appendChild(e); }); }
  const town = x => x.place.split(',').pop().trim();
  let HOST = null;   // the sheet "Which shop is this list for?" while it is open: { on(shop), pick(shop) → ticked or not }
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
    A.filter(x => hit(x, q)).sort((a, b) => b.at - a.at).concat(L.filter(x => hit(x, q))).forEach(x => { const k = x.phone || x.lc || norm(x.name + x.place), nt = norm(x.name + ' ' + String(x.place || '').split(',').pop()); if (by.has(k) || (x.lc && by.has(x.lc)) || (x.pub && by.has(nt))) return; by.set(k, x); by.set(nt, x); if (x.lc) by.set(x.lc, x); out.push(x); });
    const n = norm(q), first = x => norm(x.name).startsWith(n) ? 0 : 1;
    return out.sort((a, b) => !!b.lc - !!a.lc || first(a) - first(b) || a.name.localeCompare(b.name));
  }
  const saved = x => getShops().find(s => (x.lc && s.lc === x.lc) || (x.phone && lxPh(s.phone) === x.phone));
  const SG = 'display:inline-flex;align-items:center;gap:5px;white-space:nowrap;', badge = on => on ? `<span class="lx-b" style="${SG}background:#dcfce7;color:#166534;border:1px solid #86efac"><img src="connect/icons/favicon-32.png" alt="LO Connect" width="18" height="18" style="border-radius:5px"> ${T('Connected', 'കണക്റ്റഡ്')}</span>` : `<span class="lx-b wa" style="${SG}">💬 WhatsApp</span>`;
  const row = (x, k) => { const s = saved(x), on = s && (HOST ? HOST.on(s) : _lxTo && _lxTo.shops.has(lxKey(s))); return `<button type="button" class="lx-to" data-sf="${k}" style="width:100%;text-align:left;font:inherit${on ? ';border-color:#16a34a;background:#f0fdf4' : ''}"><span class="t"><b>${on ? '✓ ' : '🏪 '}${esc(x.name)}</b><small>${esc([x.place, x.phone, s ? T('in my shops', 'എന്റെ ഷോപ്പുകളിൽ') : x.ct ? T('from contacts', 'കോൺടാക്റ്റിൽ നിന്ന്') : ''].filter(Boolean).join(' · '))}</small></span>${!s && x.pub && !x.phone ? `<span class="lx-b" style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;text-align:center">${T('No WhatsApp number', 'WhatsApp നമ്പർ ഇല്ല')}<br><small style="font-weight:700">${T('tap to add', 'തൊട്ട് ചേർക്കുക')}</small></span>` : badge(x.lc || (s && s.lc))}</button>`; };
  function draw() {
    const o = document.getElementById('sf-res'); if (!o) return; if (Q.length < 2 && !(DIST && R.length) && !(ALL && (R.length || busy || net))) { o.innerHTML = ''; return; } const MX = ALL ? (FULL || R.length <= 8 ? 500 : 6) : DIST ? 80 : 20;
    o.innerHTML = (ALL ? `<div class="sf-m"><b>${T('All shops on LO Connect', 'LO Connect-ലെ എല്ലാ ഷോപ്പുകളും')}${busy || !R.length ? '' : ` (${R.length})`}</b></div>` : '') + (R.some(x => x.pub) ? `<div class="sf-m">${T('Shops and numbers from public dealer lists. Not checked: call before you send.', 'കമ്പനികളുടെ പബ്ലിക് ഡീലർ ലിസ്റ്റിലെ ഷോപ്പുകളും നമ്പറുകളും. പരിശോധിച്ചിട്ടില്ല: അയക്കും മുമ്പ് വിളിച്ച് ഉറപ്പാക്കുക.')}</div>` : '') + R.slice(0, MX).map(row).join('') + (R.length > MX && ALL ? `<button type="button" data-sf="full" id="sf-full">🏪 ${T('Show all shops', 'എല്ലാ ഷോപ്പുകളും കാണിക്കുക')}${busy ? '' : ` (${R.length})`}</button>` : R.length > MX ? `<div class="sf-m">+ ${R.length - MX} ${T('more – type the place too', 'കൂടി – സ്ഥലം കൂടി ടൈപ്പ് ചെയ്യുക')}</div>` : '')
      + (busy ? `<div class="sf-m">⏳ ${T('Looking…', 'നോക്കുന്നു…')}</div>` : net ? `<div class="sf-m" style="color:#b91c1c">${T('No internet: only your own shops are shown.', 'ഇന്റർനെറ്റ് ഇല്ല: നിങ്ങളുടെ ഷോപ്പുകൾ മാത്രം കാണിക്കുന്നു.')}</div>` : !R.length && !ALL ? `<div class="sf-m">${T('No shop found with this name.', 'ഈ പേരിൽ ഷോപ്പ് കിട്ടിയില്ല.')} <button type="button" data-sf="new">＋ ${T('Add it with its number', 'നമ്പർ കൊടുത്ത് ചേർക്കുക')}</button></div>` : '');
  }
  const mine = q => getShops().map(s => ({ name: s.name || '', phone: lxPh(s.phone), place: s.place || '', lc: s.lc || '', at: 9e15 })).filter(x => hit(x, q));
  const book = q => { try { return (loContact.book() || []).filter(c => hit({ name: c.n, place: '', phone: (c.t || []).join(' ') }, q)).slice(0, 15).map(c => ({ name: c.n, phone: lxPh(c.t[0]), place: '', lc: '', ct: 1 })).filter(x => x.phone.length === 10); } catch (e) { return []; } };
  // nothing typed: EVERY shop on LO Connect (owner, 2 Jan 2027, 10:29 pm), the person's own too. The rules give 5 shops an answer, so they are
  // read page by page and kept on the phone for 12 hours; what is kept shows at once, also without internet.
  let ALL = false, FULL = false, LC = null, LCT = 0, LCP = null;
  try { const o = JSON.parse(localStorage.getItem('lo_lcshops') || 'null'); if (o && Array.isArray(o.l)) { LC = o.l; LCT = +o.t || 0; } } catch (e) { }
  function lcAll(fb, step) {
    return LCP || (LCP = (async () => {
      const F = fb.F, M = new Map(); let last = null;
      for (let i = 0; i < 100; i++) {
        const r = await slow(F.getDocs(F.query(F.collection(fb.db, 'shops'), F.orderBy('name'), ...(last ? [F.startAfter(last)] : []), F.limit(5))), 9000);
        r.docs.forEach(d => { const v = d.data(); if (v && v.kind !== 'vendor' && String(v.name || '').trim()) M.set(d.id, { name: v.name, phone: lxPh(v.phone), place: v.place || '', loc: v.loc || '', lc: d.id, at: ms(v) }); });
        if (r.docs.length < 5) break; last = r.docs[r.docs.length - 1]; if (step) step([...M.values()]);
      }
      LC = one([...M.values()]); LCT = Date.now(); try { localStorage.setItem('lo_lcshops', JSON.stringify({ t: LCT, l: LC })); } catch (e) { } return LC;
    })().finally(() => { LCP = null; }));
  }
  const one = L => { const by = new Map(); L.slice().sort((a, b) => (b.at || 0) - (a.at || 0)).forEach(x => { const k = x.phone || x.lc; if (!by.has(k)) by.set(k, x); }); return [...by.values()].sort((a, b) => a.name.localeCompare(b.name)); };   // the newest account of a number
  async function all() {
    const n = ++seq, put = L => { if (n !== seq || Q || DIST) return; R = one(L); ALL = true; draw(); }; net = false; busy = !LC; if (LC) put(LC); else { ALL = true; R = []; draw(); }
    if (LC && Date.now() - LCT < 432e5) return;
    try { const fb = await slow(lxFb(), 12000), L = await lcAll(fb, LC ? null : put); if (n !== seq) return; busy = false; put(L); } catch (e) { if (n !== seq) return; busy = false; net = !LC; draw(); } }
  async function go() {
    const n = ++seq; Q = document.getElementById('sf-q').value.trim(); net = false; R = []; ALL = false; if (Q.length < 2) { busy = false; if (DIST) return pick(); draw(); if (HOST || document.activeElement === document.getElementById('sf-q')) { Q = ''; all(); } return; }
    const q = /[\u0D00-\u0D7F]/.test(Q) && typeof v119MlToEn === 'function' ? v119MlToEn(Q) : Q, M = mine(Q).concat(q === Q ? [] : mine(q)), BK = book(Q); const ST = (await stat()).filter(x => !DIST || x.dt === DIST); if (n !== seq) return; R = merge(M, BK.concat(ST), q); busy = true; draw();
    try { const fb = await slow(lxFb(), 12000), [A, L] = await Promise.all([online(fb, q), dir(fb)]); if (n !== seq) return; R = merge(M.concat(A), L.concat(BK, ST), q); } catch (e) { if (n !== seq) return; net = true; }
    busy = false; draw();
  }
  // district and place from the drop-downs
  async function pick() {
    const n = ++seq, A = (await stat()).filter(x => x.dt === DIST && (!WHERE || town(x) === WHERE)); if (n !== seq) return; Q = ''; net = false; busy = false; ALL = false;
    R = DIST ? A.slice().sort((a, b) => !!b.phone - !!a.phone || a.name.localeCompare(b.name)) : []; draw();
    if (!DIST || !WHERE) return; busy = true; draw();
    try { const fb = await slow(lxFb(), 12000), [C, L] = await Promise.all([online(fb, WHERE), dir(fb)]); if (n !== seq) return; R = merge(mine(WHERE).concat(C), L.concat(A), WHERE); } catch (e) { if (n !== seq) return; }
    busy = false; draw();
  }
  async function sels() {
    const A = await stat(), d = document.getElementById('sf-d'), p = document.getElementById('sf-p'); if (!d || !p) return; const ds = [...new Set(A.map(x => x.dt))];
    d.innerHTML = `<option value="">${T('District', 'ജില്ല')}</option>` + ds.map(x => `<option${x === DIST ? ' selected' : ''}>${esc(x)}</option>`).join('');
    const C = new Map(); A.filter(x => x.dt === DIST).forEach(x => C.set(town(x), (C.get(town(x)) || 0) + 1)); p.disabled = !DIST;
    p.innerHTML = `<option value="">${DIST ? T('All places', 'എല്ലാ സ്ഥലവും') : T('Place', 'സ്ഥലം')}</option>` + [...C.keys()].sort().map(x => `<option value="${esc(x)}"${x === WHERE ? ' selected' : ''}>${esc(x)} (${C.get(x)})</option>`).join('');
  }
  async function take(x) {
    if (!saved(x) && !x.lc && !x.phone) {   // no mobile number in the public list
      const v = await lxPrompt((x.tel ? T('Only a landline is known: ', 'ലാൻഡ്‌ലൈൻ മാത്രമേ അറിയൂ: ') + x.tel + '. ' : '') + T('WhatsApp number of ', 'WhatsApp നമ്പർ: ') + x.name, ''); if (v === null) return;
      const p = lxPh(v); if (!/^[6-9]\d{9}$/.test(p)) { toast(T('Type a 10-digit mobile number', '10 അക്ക മൊബൈൽ നമ്പർ ടൈപ്പ് ചെയ്യുക')); return; } x.phone = p;
    }
    const all = getShops(); let s = saved(x); s = s && all.find(y => lxKey(y) === lxKey(s));
    if (!s) { s = { id: 'sh_' + Date.now(), type: 'Electrical', name: x.name, phone: x.phone, place: x.place }; if (x.loc) s.loc = String(x.loc).replace(/\s+/g, ''); all.push(s); }
    if (x.lc && !s.staff) { s.lc = x.lc; s.lcAt = Date.now(); } lsSet('lo_shops', all);
    if (!s.lc) lxShopCodes().then(() => { const f = getShops().find(y => lxKey(y) === lxKey(s)); if (f && f.lc) { x.lc = f.lc; draw(); if (HOST && HOST.redraw) HOST.redraw(); } }).catch(() => { });   // is this number on LO Connect?
    if (HOST) { HOST.pick(s); draw(); return; }
    if (!_lxTo) lxRenderTo0(); const k = lxKey(s), off = _lxTo.shops.has(k); if (off) _lxTo.shops.delete(k); else _lxTo.shops.add(k);
    lxRenderTo(); draw(); toast(off ? s.name + ' – ' + T('not ticked now', 'ടിക്ക് മാറ്റി') : '✓ ' + s.name + ' – ' + (s.lc ? T('ticked', 'ടിക്ക് ചെയ്തു') : T('ticked, goes on WhatsApp', 'ടിക്ക് ചെയ്തു, WhatsApp-ൽ പോകും')));
  }
  async function contact() {
    const use = (n, t) => { const p = lxPh(t); if (!/^[6-9]\d{9}$/.test(p)) return toast(T('This contact has no mobile number', 'ഈ കോൺടാക്റ്റിൽ മൊബൈൽ നമ്പർ ഇല്ല')); take({ name: String(n || p).slice(0, 60), phone: p, place: '', lc: '' }); };
    if (window.loContact) loContact.pick(use); else lxAddShop();
  }
  function mount() {
    const to = document.getElementById('co-to'); if (!to || document.getElementById('sf')) return;
    const b = document.createElement('div'); b.id = 'sf'; b.className = 'lx-notr notranslate';
    b.innerHTML = `<input type="search" id="sf-q" autocomplete="off" enterkeyhint="search"><div class="sf-s"><select id="sf-d" aria-label="District"></select><select id="sf-p" aria-label="Place" disabled></select></div><button type="button" id="sf-ct" data-sf="ct"></button><div id="sf-res"></div>`; to.before(b); words(); sels();
    b.addEventListener('change', e => { const t = e.target; if (t.id === 'sf-d') { DIST = t.value; WHERE = ''; } else if (t.id === 'sf-p') WHERE = t.value; else return; document.getElementById('sf-q').value = ''; sels(); pick(); });
    const i = b.querySelector('input'); i.addEventListener('focus', () => { if (!i.value.trim() && !DIST && !ALL) { Q = ''; all(); } }); i.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(go, 400); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(tm); i.blur(); go(); } });
    b.addEventListener('click', e => { const x = e.target.closest('[data-sf]'); if (!x) return; if (x.dataset.sf === 'ct') return contact(); if (x.dataset.sf === 'new') return addNew(); if (x.dataset.sf === 'full') { FULL = true; return draw(); } take(R[+x.dataset.sf]); });
  }
  async function addNew() {   // the name typed is kept; only the number is asked
    const nm = /^[\d\s+-]*$/.test(Q) ? await lxPrompt(T('Shop name', 'ഷോപ്പിന്റെ പേര്'), '') : Q; if (!nm || !nm.trim()) return; const v = /^[\d\s+-]{10,}$/.test(Q) ? Q : await lxPrompt(T('WhatsApp number of ', 'WhatsApp നമ്പർ: ') + nm, ''); if (v === null) return;
    const p = lxPh(v); if (!/^[6-9]\d{9}$/.test(p)) return toast(T('Type a 10-digit mobile number', '10 അക്ക മൊബൈൽ നമ്പർ ടൈപ്പ് ചെയ്യുക')); take({ name: nm.trim(), phone: p, place: '', lc: '' });
  }
  const clear = () => { clearTimeout(tm); seq++; DIST = WHERE = Q = ''; R = []; ALL = FULL = busy = net = false; const i = document.getElementById('sf-q'); if (i) i.value = ''; sels(); draw(); };
  window.lxShopFind = { badge, into(box, h) { mount(); const b = document.getElementById('sf'); if (!b) return false; HOST = h; box.appendChild(b); words(); clear(); all(); return true; },
    home() { HOST = null; const b = document.getElementById('sf'), to = document.getElementById('co-to'); if (b && to) to.before(b); clear(); } };
  const words = () => { const c = document.getElementById('sf-ct'); if (c) c.textContent = '👤 ' + T('Pick from my contacts', 'എന്റെ കോൺടാക്റ്റിൽ നിന്ന് എടുക്കുക'); const i = document.getElementById('sf-q'); if (i) i.placeholder = '🔍 ' + T('Search a shop: name, place or number', 'ഷോപ്പ് തിരയുക: പേര്, സ്ഥലം, നമ്പർ'); };
  const st = document.createElement('style'); st.textContent = '#sf-ct{width:100%;min-height:44px;margin-bottom:6px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font:700 14.5px system-ui;cursor:pointer}#sf{margin-bottom:8px}#sf .sf-s{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}#sf .sf-s select{width:100%;font-size:16px;padding:10px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a}#sf-q{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:2px solid #f97316;border-radius:12px;margin-bottom:6px}#sf-res:not(:empty){border:1px solid #fed7aa;border-radius:14px;padding:6px;background:#fffaf5;max-height:50vh;overflow:auto}#sf-full{width:100%;min-height:46px;margin-top:6px;border:1.5px solid #f97316;border-radius:12px;background:#fff;color:#9a3412;font:800 14.5px system-ui;cursor:pointer}#lsb #sf-res{max-height:none}#sf .sf-m{font-size:13px;color:#475569;padding:8px}#sf .sf-m button{border:1.5px solid #f97316;background:#fff;color:#9a3412;border-radius:99px;padding:8px 12px;font:800 13px system-ui;margin-top:6px}';
  document.head.appendChild(st); mount();
  const _r = lxRenderTo0; lxRenderTo0 = function () { mount(); words(); return _r.apply(this, arguments); };
})();
