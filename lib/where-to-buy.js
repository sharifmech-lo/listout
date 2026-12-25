/* 📍 Where can I buy? (owner, 25 Dec 2026): type an item or a brand – "Supreme PVC elbow", "Gold Medal ARS" – and the shops that keep it
   come nearest first, with distance, Call, WhatsApp, Map and "Add to my shops".
   - Shops: LO Connect shops that said yes to being shown (sdir/CODE: name, place, number, location, item names and sizes – never a rate or stock).
   - Shops already saved here that are not in that list yet: by their brands only (sbrands/CODE).
   - Where I am: the phone's location when allowed, else the panchayat of the profile. It stays on the phone. */
(function () {
  if (window.LX_INSHOP || window.claude || !window.LOIW) return;
  const I = window.LOIW, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ml = () => { try { return (localStorage.getItem('lo_lang') || 'ml') === 'ml'; } catch (e) { return false; } }, T = (en, m) => ml() ? m : en;
  let ME = null, DIR = null, box = null, run = 0, busy = '';
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);

  async function home() {   // the panchayat of the profile
    try { const n = localStorage.getItem('lo_user_panchayat'), d = localStorage.getItem('lo_user_district'); if (!n) return null; const K = await lxaKL(); const r = K.l.find(x => x[0] === n && (!d || K.d[x[1]] === d)) || K.l.find(x => x[0] === n); return r ? { lat: r[5], lng: r[6], name: r[0] } : null; } catch (e) { return null; }
  }
  async function where(ask) {
    if (ME && !ask) return ME;
    let gps = ask; if (!gps) try { gps = (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted'; } catch (e) { }
    if (gps) try { const p = I.ll(await lxGeo()); if (p) { ME = Object.assign(p, { gps: 1 }); return ME; } } catch (e) { if (ask) toast(T('Location is off. Allow it for ListOut in the phone settings.', 'ലൊക്കേഷൻ ഓഫാണ്. ഫോൺ സെറ്റിങ്സിൽ ListOut-ന് അനുവദിക്കുക.')); }
    ME = ME || await home(); return ME;
  }
  async function dir(me) {   // the shops around, kept 30 minutes in this session
    const key = I.cell(me.lat, me.lng); if (DIR && DIR.key === key && Date.now() - DIR.at < 18e5) return DIR;
    const fb = await within(lxFb(), 9000), F = fb.F, S = new Map(); let no = '';
    const get = async c => { const q = await within(F.getDocs(F.query(F.collection(fb.db, 'sdir'), F.where('gc', 'in', c), F.limit(60))), 12000); q.docs.forEach(d => { const v = d.data(); if (!S.has(d.id)) S.set(d.id, Object.assign({ code: d.id }, v, { L: I.unpack(v.items), p: I.ll(v.loc) })); }); };
    try { await get(I.cells(me, 1)); if (S.size < 3) await get(I.cells(me, 2)); } catch (e) { no = /permission/i.test(String(e && (e.code || e.message))) ? 'rules' : 'net'; }
    // my own shops that are not in the list yet: brands only
    await Promise.all(getShops().filter(s => s.lc && !S.has(s.lc)).slice(0, 12).map(async s => { try {
      const [b, c] = await within(Promise.all([F.getDoc(F.doc(fb.db, 'sbrands', s.lc)), F.getDoc(F.doc(fb.db, 'shops', s.lc))]), 9000); if (!b.exists()) return; const v = c.exists() ? c.data() : {};
      S.set(s.lc, { code: s.lc, name: v.name || s.name, place: v.place || s.place, phone: v.phone || s.phone, hours: v.hours, off: v.off, loc: v.loc || s.loc, p: I.ll(v.loc || (s.locAuto ? '' : s.loc)), br: 1, L: (b.data().b || []).filter(x => String(x)[0] !== '⭐').map(x => { const w = I.split(x).w; return { b: w.join(' '), k: '', w, z: [] }; }) }); } catch (e) { } }));
    const o = { key, at: Date.now(), S: [...S.values()], no }; if (!no) DIR = o; return o;
  }
  function look(q, S, me) {
    return S.map(s => { let r = I.find(q, s.L); if (s.br && r.lv > 1) r = { lv: 1, hits: [], br: r.hits[0].l.b, only: 1 }; return { s, r, d: s.p && me ? I.km(me, s.p) : null }; }).filter(x => x.r.lv)
      .sort((a, b) => (b.r.lv > 1) - (a.r.lv > 1) || (a.d == null) - (b.d == null) || a.d - b.d || b.r.lv - a.r.lv);
  }
  /* a question about shops (owner, 26 Dec 2026), typed or said, English or Malayalam:
     "nearest electrical shop", "plumbing shop near me", "ഇവിടെ അടുത്തുള്ള ഇലക്ട്രിക്കൽ ഷോപ്പ് ഏതാണ്", "Supreme elbow kittunna shop" → { kind, q } */
  const KIND = [['electrical', /electric|ഇലക്ട്രി/i, ['wire', 'switch', 'mcb', 'socket']], ['plumbing', /plumb|പ്ലംബ|പ്ലമ്പ/i, ['pipe', 'tap', 'valve', 'elbow']],
    ['hardware', /hardware|ഹാർഡ്|ഹാഡ്/i, ['screw', 'hinge', 'handle', 'nail']], ['sanitary', /sanitary|സാനിറ്ററി|സാനിട്ടറി/i, ['closet', 'basin', 'tap']], ['paint', /\bpaints?\b|പെയിന്റ്/i, ['emulsion', 'primer', 'putty']]];
  const SHOP = /\b(shops?|stores?|kada|kadakal|dealers?|showrooms?)\b|ഷോപ്പ്|ഷോപ്പുകൾ|കട|സ്റ്റോർ/i;
  const ASKW = /\b(near|nearest|nearby|close|around|which|where|available|kittunna|kittum|evide)\b|where can i|അടുത്ത|സമീപ|ഇവിടെ|ചുറ്റും|ഏത്|ഏതാണ്|എവിടെ|കിട്ടുന്ന|കിട്ടും|ലഭിക്കുന്ന|ലഭിക്കും|ഉള്ള/i;
  const DROP = /\b(shops?|stores?|kada|kadakal|dealers?|showrooms?|near|nearest|nearby|close|around|me|here|which|where|is|are|the|a|an|can|i|get|buy|available|has|have|keeps?|with|in|at|of|for|any|kittunna|kittum|evide|electricals?|plumbing|plumber|hardwares?|sanitary|paints?)\b|ഷോപ്പുകൾ|ഷോപ്പ്|കടകൾ|കട|സ്റ്റോർ|അടുത്തുള്ള|അടുത്ത്|അടുത്ത|സമീപത്തുള്ള|സമീപം|ഇവിടെ|ചുറ്റും|ഏതാണ്|ഏത്|എവിടെ|കിട്ടുന്ന|കിട്ടും|ലഭിക്കുന്ന|ലഭിക്കും|ഉള്ള|ആണ്|ഇലക്ട്രിക്കൽ|ഇലക്ട്രിക്|പ്ലംബിംഗ്|പ്ലംബിങ്|ഹാർഡ്‌വെയർ|ഹാർഡ്വെയർ|സാനിറ്ററി|പെയിന്റ്|\?/gi;
  function ask(text) {
    const t = String(text || '').trim(); if (!t || !SHOP.test(t) || !ASKW.test(t)) return null;
    const k = KIND.find(x => x[1].test(t)); let q = t.replace(DROP, ' ').replace(/\s+/g, ' ').trim();
    if (/[\u0D00-\u0D7F]/.test(q) && typeof v119MlToEn === 'function') q = v119MlToEn(q);
    const sq = I.split(q); return { kind: k || null, q: sq.w.length || sq.c.length ? q : '' };
  }
  const kindOk = (s, k) => !k || s.br || k[2].some(w => I.find(I.split(w), s.L || []).lv > 1);
  const dist = d => d == null ? T('distance not known', 'ദൂരം അറിയില്ല') : (d < 1 ? Math.max(50, Math.round(d * 20) * 50) + ' m' : (d < 10 ? d.toFixed(1) : Math.round(d)) + ' km');
  const up = s => String(s || '').replace(/\b(pvc|cpvc|ppr|upvc|swr|jb|mcb|db|gm|rr|led|gi|ss|ms)\b/g, x => x.toUpperCase()).replace(/(^|\s)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  function card(x, q) {
    const { s, r, d } = x, ph = lxPh(s.phone), mine = getShops().some(m => m.lc === s.code || (ph && lxPh(m.phone) === ph)), off = String(s.off || '').split(',').includes(new Date().toLocaleDateString('en-US', { weekday: 'short' }));
    const seen = new Set(), H = r.hits.filter(h => { const k = h.l.b + h.l.k; return !seen.has(k) && seen.add(k); });
    const what = r.lv > 1 ? (r.code ? `<div class="g">${T('Product code', 'പ്രൊഡക്റ്റ് കോഡ്')} ${esc(String(r.code).toUpperCase())}</div>` : '') + H.slice(0, 3).map(h => `<div>✓ <b>${esc(up([h.l.b, h.l.k].filter(Boolean).join(' ')))}</b>${h.l.z.length ? ` <span class="g">${esc(h.l.z.slice(0, 8).join(' · '))}${h.l.z.length > 8 ? ' …' : ''}</span>` : ''}</div>`).join('') + (H.length > 3 ? `<div class="g">+ ${H.length - 3} ${T('more', 'കൂടി')}</div>` : '') + (r.lv === 2 ? `<div class="w">${T('This size is not in its list – ask the shop', 'ഈ സൈസ് അവരുടെ ലിസ്റ്റിൽ ഇല്ല – ഷോപ്പിൽ ചോദിക്കുക')}</div>` : '')
      : `<div class="w">${T('Keeps', 'ഈ ബ്രാൻഡ് ഉണ്ട്:')} <b>${esc(up(r.br))}</b>. ${T('Ask about this item', 'ഈ ഐറ്റം ഉണ്ടോ എന്ന് ചോദിക്കുക')}</div>`;
    const msg = T(`Hello, do you have this now?\n${q}\n\nSent from ListOut`, `നമസ്കാരം, ഇത് ഇപ്പോൾ ഉണ്ടോ?\n${q}\n\nListOut-ൽ നിന്ന്`);
    return `<div class="wb-c"><div class="wb-t"><b>🏪 ${esc(s.name || s.code)}</b><span class="d">${esc(dist(d))}</span></div>
      <div class="g">${esc([s.place, s.hours].filter(Boolean).join(' · '))}${off ? ` · <b style="color:#b91c1c">${T('Closed today', 'ഇന്ന് അവധി')}</b>` : ''}</div><div class="m">${what}</div>
      <div class="wb-b">${ph.length === 10 ? `<a href="tel:+91${ph}">📞 ${T('Call', 'വിളിക്കുക')}</a><a target="_blank" rel="noopener" href="https://wa.me/91${ph}?text=${encodeURIComponent(msg)}">💬 WhatsApp</a>` : ''}${s.loc && /^(https?:\/\/|-?\d)/i.test(s.loc) ? `<a target="_blank" rel="noopener" href="${esc(lxMapUrl(s.loc))}">🗺 ${T('Map', 'മാപ്പ്')}</a>` : ''}${mine ? `<span class="ok">✓ ${T('My shop', 'എന്റെ ഷോപ്പ്')}</span>` : `<button type="button" data-wadd="${esc(s.code)}">＋ ${T('My shops', 'എന്റെ ഷോപ്പിലേക്ക്')}</button>`}</div></div>`;
  }
  const el = k => box && box.querySelector(k);
  function placeLine() { const p = el('.wb-p'); if (!p) return; p.innerHTML = `${ME ? (ME.gps ? '📍 ' + T('Distance from where you are now', 'നിങ്ങൾ നിൽക്കുന്ന സ്ഥലത്തുനിന്നുള്ള ദൂരം') : '🏠 ' + T('Distance from ', 'ദൂരം കണക്കാക്കുന്നത്: ') + esc(ME.name || '')) : '⚠ ' + T('Your place is not known', 'നിങ്ങളുടെ സ്ഥലം അറിയില്ല')}${ME && ME.gps ? '' : ` <button type="button" data-wloc="1">📍 ${T('Use my location', 'എന്റെ ലൊക്കേഷൻ')}</button>`}`; }
  async function go() {
    const raw = el('input').value.trim(), R = el('.wb-r'), n = ++run; if (!raw) { R.innerHTML = ''; return; }
    const A = ask(raw); let t = A ? A.q : raw; if (/[\u0D00-\u0D7F]/.test(t) && typeof v119MlToEn === 'function') t = v119MlToEn(t);
    const q = I.split(t); if (A && !q.w.length && !q.c.length) return near(A.kind, n); if (!q.w.length && !q.c.length) { R.innerHTML = `<div class="g">${T('Type the item, brand or product code too', 'ഐറ്റത്തിന്റെയോ ബ്രാൻഡിന്റെയോ പേരോ പ്രൊഡക്റ്റ് കോഡോ കൂടി എഴുതുക')}</div>`; return; }
    if (!DIR) R.innerHTML = `<div class="g">⏳ ${T('Looking in shops near you…', 'അടുത്തുള്ള ഷോപ്പുകളിൽ നോക്കുന്നു…')}</div>`;
    const me = await where(); if (n !== run || !box) return; placeLine();
    if (!me) { R.innerHTML = `<div class="g">${T('Tap “Use my location” to find the nearest shops.', 'അടുത്തുള്ള ഷോപ്പ് കാണാൻ "എന്റെ ലൊക്കേഷൻ" അമർത്തുക.')}</div>`; return; }
    let D; try { D = await dir(me); } catch (e) { D = { S: [], no: 'net' }; } if (n !== run || !box) return;
    const X = look(q, D.S, me), a = X.filter(x => x.r.lv > 1), b = X.filter(x => x.r.lv === 1);
    R.innerHTML = (a.length ? `<div class="h">${T('Shops that keep it – nearest first', 'ഇത് ഉള്ള ഷോപ്പുകൾ – ഏറ്റവും അടുത്തത് ആദ്യം')} (${a.length})</div>` + a.slice(0, 20).map(x => card(x, raw)).join('') : '')
      + (b.length ? `<div class="h">${T('Keep the brand – ask about the item', 'ബ്രാൻഡ് ഉള്ള ഷോപ്പുകൾ – ഐറ്റം ചോദിച്ച് ഉറപ്പാക്കുക')} (${b.length})</div>` + b.slice(0, 10).map(x => card(x, raw)).join('') : '')
      + (!X.length ? `<div class="g">${D.no === 'net' ? T('Could not reach the shop list. Check the internet and try again.', 'ഷോപ്പ് ലിസ്റ്റ് കിട്ടിയില്ല. ഇന്റർനെറ്റ് നോക്കി വീണ്ടും ശ്രമിക്കുക.') : T('No ListOut shop near you shows this yet. Try fewer words, e.g. only the brand.', 'അടുത്തുള്ള ListOut ഷോപ്പുകളിൽ ഇത് കാണുന്നില്ല. കുറച്ച് വാക്കുകൾ മാത്രം നോക്കുക, ഉദാ: ബ്രാൻഡ് മാത്രം.')}</div>`
        : `<div class="g">${T('From the shops’ own price lists. Stock changes – call before you go. Distance is a straight line.', 'ഷോപ്പുകളുടെ വിലപ്പട്ടികയിൽ നിന്ന്. സ്റ്റോക്ക് മാറാം – പോകുന്നതിന് മുമ്പ് വിളിക്കുക. ദൂരം നേർരേഖയിലാണ്.')}</div>`);
  }
  async function near(k, n) {   // "nearest electrical shop": the shops of that kind around, nearest first
    const R = el('.wb-r'); if (!DIR) R.innerHTML = `<div class="g">⏳ ${T('Looking for shops near you…', 'അടുത്തുള്ള ഷോപ്പുകൾ നോക്കുന്നു…')}</div>`;
    const me = await where(); if (n !== run || !box) return; placeLine();
    if (!me) { R.innerHTML = `<div class="g">${T('Tap “Use my location” to find the nearest shops.', 'അടുത്തുള്ള ഷോപ്പ് കാണാൻ "എന്റെ ലൊക്കേഷൻ" അമർത്തുക.')}</div>`; return; }
    let D; try { D = await dir(me); } catch (e) { D = { S: [], no: 'net' }; } if (n !== run || !box) return;
    const X = D.S.filter(s => kindOk(s, k)).map(s => ({ s, r: { lv: 2, hits: [] }, d: s.p ? I.km(me, s.p) : null })).sort((a, b) => (a.d == null) - (b.d == null) || a.d - b.d);
    const name = k ? { electrical: T('Electrical shops', 'ഇലക്ട്രിക്കൽ ഷോപ്പുകൾ'), plumbing: T('Plumbing shops', 'പ്ലംബിംഗ് ഷോപ്പുകൾ'), hardware: T('Hardware shops', 'ഹാർഡ്‌വെയർ ഷോപ്പുകൾ'), sanitary: T('Sanitary shops', 'സാനിറ്ററി ഷോപ്പുകൾ'), paint: T('Paint shops', 'പെയിന്റ് ഷോപ്പുകൾ') }[k[0]] : T('Shops', 'ഷോപ്പുകൾ');
    R.innerHTML = X.length ? `<div class="h">${name} ${T('near you – nearest first', 'അടുത്ത് – ഏറ്റവും അടുത്തത് ആദ്യം')} (${X.length})</div>` + X.slice(0, 25).map(x => card(x, '')).join('')
      + `<div class="g">${T('Shops on LO Connect that chose to be shown. Distance is a straight line. Add an item to see who keeps it.', 'കാണിക്കാൻ സമ്മതിച്ച LO Connect ഷോപ്പുകൾ. ദൂരം നേർരേഖയിൽ. ഐറ്റം കൂടി പറഞ്ഞാൽ അത് ഉള്ള ഷോപ്പുകൾ കാണാം.')}</div>`
      : `<div class="g">${D.no === 'net' ? T('Could not reach the shop list. Check the internet and try again.', 'ഷോപ്പ് ലിസ്റ്റ് കിട്ടിയില്ല. ഇന്റർനെറ്റ് നോക്കി വീണ്ടും ശ്രമിക്കുക.') : T('No shop near you is on ListOut yet.', 'നിങ്ങളുടെ അടുത്തുള്ള ഒരു ഷോപ്പും ഇതുവരെ ListOut-ൽ ഇല്ല.')}</div>`;
  }
  function close() { if (box) box.remove(); box = null; run++; }
  let tm = null;
  function open(q) {
    close(); box = document.createElement('div'); box.id = 'wb'; box.className = 'lx-notr notranslate';
    box.innerHTML = `<div class="wb-s"><div class="wb-t"><b style="font-size:18px">📍 ${T('Where can I buy?', 'എവിടെ കിട്ടും?')}</b><button type="button" class="x" data-wx="1" aria-label="Close">✕</button></div>
      <input type="search" data-no-mic="1" autocomplete="off" enterkeyhint="search" placeholder="${T('Item, brand or product code', 'ഐറ്റം, ബ്രാൻഡ് അല്ലെങ്കിൽ പ്രൊഡക്റ്റ് കോഡ്')}" aria-label="${T('Item or brand', 'ഐറ്റം അല്ലെങ്കിൽ ബ്രാൻഡ്')}"><div class="wb-p g"></div><div class="wb-r"></div></div>`;
    document.body.appendChild(box); const i = el('input'); i.value = q || '';
    i.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(go, 350); }); i.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(tm); i.blur(); go(); } });
    where().then(placeLine); if (q) go(); else i.focus();
    box.addEventListener('click', async e => {
      if (e.target === box) return close(); const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.wx) return close();
      if (b.dataset.wloc) { b.disabled = true; b.textContent = '…'; await where(true); if (box) { placeLine(); go(); } return; }
      if (b.dataset.wadd) { const s = DIR && DIR.S.find(x => x.code === b.dataset.wadd); if (!s) return; const all = getShops(); all.push({ id: 'sh_' + Date.now(), type: 'Electrical', name: s.name || s.code, phone: lxPh(s.phone), place: s.place || '', loc: s.loc || '', lc: s.code, lcAt: Date.now() }); lsSet('lo_shops', all); try { renderWork(); } catch (er) { } try { lxRenderTo(); } catch (er) { } toast(T('Shop saved', 'ഷോപ്പ് സേവ് ചെയ്തു')); b.outerHTML = `<span class="ok">✓ ${T('My shop', 'എന്റെ ഷോപ്പ്')}</span>`; }
    });
  }
  window.lxWhereToBuy = open;
  window.lxShopAsk = t => { if (!ask(t)) return false; open(String(t).trim()); return true; };   // a spoken / typed shop question opens the answer

  const st = document.createElement('style');
  st.textContent = `#wb{position:fixed;inset:0;z-index:9300;background:rgba(15,23,42,.55);display:flex;justify-content:center}#wb .wb-s{background:#f8fafc;color:#0f172a;width:100%;max-width:560px;height:100%;overflow:auto;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 14px) 14px 40px;font:15px/1.45 system-ui,-apple-system,sans-serif}
#wb .wb-t{display:flex;gap:8px;align-items:center;justify-content:space-between}#wb .x{border:0;background:none;font-size:20px;padding:8px 10px;color:#334155}#wb input{width:100%;box-sizing:border-box;margin:8px 0;padding:13px 14px;border:2px solid #f97316;border-radius:14px;font-size:16px;background:#fff;color:#0f172a}
#wb .g{color:#475569;font-size:13px}#wb .w{color:#9a3412;font-size:13.5px}#wb .h{font-weight:900;margin:14px 0 6px}#wb .wb-p button{border:1.5px solid #f97316;background:#fff;color:#9a3412;border-radius:99px;padding:6px 11px;font:800 13px system-ui;margin-left:4px}
#wb .wb-c{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:11px 12px;margin-bottom:9px}#wb .d{flex:none;background:#16213d;color:#fff;border-radius:99px;padding:3px 10px;font-weight:800;font-size:13px}#wb .m{margin:6px 0 9px;font-size:14px;overflow-wrap:anywhere}
#wb .wb-b{display:flex;flex-wrap:wrap;gap:7px;align-items:center}#wb .wb-b a,#wb .wb-b button{border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:11px;padding:9px 11px;font:800 13px system-ui;text-decoration:none}#wb .ok{color:#166534;font-weight:800;font-size:13px}
#wb-btn{display:block;width:100%;margin-top:8px;border:2px solid #16213d;border-radius:14px;background:#fff;color:#16213d;padding:12px;font:800 15.5px system-ui;cursor:pointer}`;
  document.head.appendChild(st);
  // the button on the home page under New List, and "nearest shop" as the first line of the search results
  function btn() { const s = document.getElementById('home-newlist-banner') || document.getElementById('v47-search'); if (!s || document.getElementById('wb-btn')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'wb-btn'; b.className = 'no-print lx-notr notranslate'; b.textContent = '📍 ' + T('Where can I buy? Nearest shop', 'എവിടെ കിട്ടും? അടുത്തുള്ള ഷോപ്പ്'); b.onclick = () => open((document.getElementById('v47-sq') || {}).value || ''); s.appendChild(b); }
  if (typeof v47SearchRun === 'function') { const _r = v47SearchRun; v47SearchRun = function () { const r = _r.apply(this, arguments); try { const q = document.getElementById('v47-sq').value.trim(), o = document.getElementById('v47-sres'); if (q.length > 1 && o.style.display !== 'none') { const b = document.createElement('button'); b.type = 'button'; b.className = 'lx-notr notranslate'; const A = ask(q); b.style.cssText = A ? 'background:#ffedd5;border:2px solid #f97316' : 'background:#eff6ff'; b.innerHTML = A ? `<b>📍 ${A.q ? T('Shops near you with', 'അടുത്ത് ഇത് ഉള്ള ഷോപ്പുകൾ:') + ' “' + esc(A.q) + '”' : esc(A.kind ? { electrical: T('Nearest electrical shops', 'അടുത്തുള്ള ഇലക്ട്രിക്കൽ ഷോപ്പുകൾ'), plumbing: T('Nearest plumbing shops', 'അടുത്തുള്ള പ്ലംബിംഗ് ഷോപ്പുകൾ'), hardware: T('Nearest hardware shops', 'അടുത്തുള്ള ഹാർഡ്‌വെയർ ഷോപ്പുകൾ'), sanitary: T('Nearest sanitary shops', 'അടുത്തുള്ള സാനിറ്ററി ഷോപ്പുകൾ'), paint: T('Nearest paint shops', 'അടുത്തുള്ള പെയിന്റ് ഷോപ്പുകൾ') }[A.kind[0]] : T('Nearest shops', 'അടുത്തുള്ള ഷോപ്പുകൾ'))} →</b>` : `<b>📍 ${T('Nearest shop with', 'അടുത്ത ഷോപ്പ്:')} “${esc(q)}”</b>`; b.onclick = () => { o.style.display = 'none'; open(q); }; o.prepend(b); } } catch (e) { } return r; }; }
  // no button on the home page any more (owner, 26 Dec 2026): one search box does it – type or say the question there
  void btn;
})();
