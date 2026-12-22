/* "This list is for…" (owner, 23 Dec 2026): choose the connected LO Connect shops before (or while) making a list.
   - Every brand menu then shows only the brands those shops keep (sbrands/CODE, written by LO Connect from the shop's price list).
     Two or more shops: the brands of all of them together. An item none of them has a brand for goes without a brand; the shop fills it.
   - The chosen shops are already ticked on the Send screen.
   - Kept on this phone (lo_list_shops) until changed; "All brands" switches it off. A shop with no price list yet limits nothing.
   How: the brand lists of the catalogue, templates and panels are shortened in place and put back when it is switched off. */
(function () {
  if (window.LX_INSHOP || window.claude) return;
  const KEY = 'lo_list_shops', NONE = 'Non Brand';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sq = v => String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const first = v => sq(String(v || '').trim().split(/[\s(\/]+/)[0]);
  // not brands: materials, colours and "no brand" that sit in the same lists
  const PLAIN = /^(|-|any|no brand|non brand|standard|custom|ss|ss 304|gi|gi heavy|gi powder coated|ms|pvc|cpvc|brass|plastic|pp \(plastic\)|nylon|black|white)$/i;
  let ST = {}; try { ST = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { }
  ST.k = ST.k || []; ST.b = ST.b || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
  const lcShops = () => { try { return getShops().filter(s => s && s.lc); } catch (e) { return []; } };
  const chosen = () => lcShops().filter(s => ST.k.includes(lxKey(s)));
  const listOf = s => { const x = ST.b[s.lc]; return x && x.b && x.b.length ? x.b : null; };

  // ---- does the shop keep this brand? "Supreme" = "SUPREME PIPES", "RR Kabel" = "RR", "L&T / LK" = "L & T"
  window.lxKeeps = function (have, b) {
    if (PLAIN.test(String(b == null ? '' : b).trim())) return true;
    const names = String(b).split(/\s+\/\s+/);
    return names.some(n => { const k = sq(n), f = first(n); return have.some(h => { const x = sq(h); if (!x) return false;
      return x === k || (k.length >= 2 && x.length >= 3 && x.startsWith(k)) || (k.length >= 4 && x.length >= 3 && k.startsWith(x)) || (x.length >= 2 && x === f && f !== k && !/^(gold|great|star|indo|jk|ao|dr|birla|asian|golden|white)$/.test(f)); }); });
  };
  let HAVE = null, memo = new Map();
  const ok = b => { if (!HAVE) return true; const s = String(b == null ? '' : b); if (!memo.has(s)) memo.set(s, lxKeeps(HAVE, s)); return memo.get(s); };
  const cut = a => { const o = a.filter(ok), real = o.some(b => !PLAIN.test(String(b).trim())), had = a.some(b => !PLAIN.test(String(b).trim())); return o.length && (real || !had) ? o : o.length ? o : [NONE]; };
  window.lxSB = { on: () => !!HAVE, ok, cut, chosen };

  // ---- the brand lists themselves
  const G = n => { try { return (0, eval)(n); } catch (e) { return null; } };
  const LISTS = ['EL_CONDUIT_BRANDS', 'EL_JB_BRANDS', 'EL_BEND_BRANDS', 'EL_DB_BRANDS', 'EL_SW_BRANDS', 'EL_LIGHT_BRANDS', 'EL_WIRE_BRANDS', 'INS_TAPE_BRANDS', 'METAL_BOX_BRANDS', 'COBOX_BRANDS', 'PVC_PIPE_BRANDS', 'BELL_BRANDS', 'FUSE_HOLDER_BRANDS', 'LUG_BRANDS', 'CABLE_BRANDS', 'MAINSW_BRANDS', 'HRC_BRANDS', 'FUSE_BRANDS', 'PC_BODY_BRANDS', 'PC_TANK_BRANDS', 'V47_GEAR_BRANDS', 'V47_HOLDER_BRANDS', 'V47_SAN_BRANDS', 'V47_PVC_TAP_BR'];
  const FULL = new Map();   // list -> what it held before
  const strs = a => Array.isArray(a) && a.length && a.every(x => typeof x === 'string');
  function lists() {
    const S = new Set(), add = a => { if (strs(a)) S.add(a); };
    LISTS.forEach(n => add(G(n)));
    ['V47_VALVE_BR', 'V48_MAT_BR'].forEach(n => { const o = G(n); if (o) Object.values(o).forEach(add); });
    const item = o => { if (!o || o.brandLabel) return; add(o.brands); ['bladeBrandsByType', 'valveBrandsByType'].forEach(k => { if (o[k]) Object.values(o[k]).forEach(add); }); };
    try { CATALOG.forEach(item); } catch (e) { }
    try { ELEC_READY_TEMPLATES.forEach(t => (t.lines || []).forEach(item)); } catch (e) { }
    try { Object.values(V47P).forEach(P => { (P.shared || []).forEach(f => { if (/^brand/i.test(f.label || '')) add(f.opts); }); (P.secs || []).forEach(s => (s.rows || []).forEach(item)); }); } catch (e) { }
    return S;
  }
  function putBack() { FULL.forEach((o, a) => { const mine = a.filter(b => b !== NONE && !o.includes(b)); a.splice(0, a.length, ...o, ...mine); }); FULL.clear(); }
  function shorten() { lists().forEach(a => { if (FULL.has(a)) return; const n = cut(a); if (n.length === a.length && n.every((x, i) => x === a[i])) return; FULL.set(a, a.slice()); a.splice(0, a.length, ...n); }); }

  // ---- what is already chosen on the screens follows the shorter lists
  let SW0 = null;
  function follow() {
    const pick = (b, l) => l && l.length && b && !l.includes(b) && !ok(b) ? l[0] : b;
    const sw = o => { if (!o) return; const n = pick(o.brand, EL_SW_BRANDS); if (n !== o.brand) { o.brand = n; o.model = (SWITCH_SERIES[n] || [''])[0]; } };
    try {
      if (HAVE) { if (!SW0) SW0 = { brand: _tpSw.brand, model: _tpSw.model }; sw(_tpSw); SW0.now = _tpSw.brand; }
      else if (SW0) { if (_tpSw.brand === SW0.now) Object.assign(_tpSw, { brand: SW0.brand, model: SW0.model }); SW0 = null; }
    } catch (e) { }
    try { Object.keys(_v42f).forEach(id => { const it = CATALOG.find(x => x.id === id); if (it && (!it.brands.includes(_v42f[id].brand))) _v42f[id].brand = it.brands[0]; else if (it && !HAVE) _v42f[id].brand = getBrandPref('fit:' + id, it.brands) || it.brands[0]; }); } catch (e) { }
    try { [_v42mh, _v42db].forEach(o => { if (o.brand && (!HAVE || !ok(o.brand))) o.brand = null; }); } catch (e) { }
    try { const n = pick(_cw.brand, EL_WIRE_BRANDS); if (n !== _cw.brand || (!HAVE && n === NONE)) { _cw.brand = n === NONE && !HAVE ? EL_WIRE_BRANDS[0] : n; _cw.variety = 0; } } catch (e) { }
    try { Object.keys(_vps).forEach(k => { const P = V47P[k], s = _vps[k]; if (!P) return;
      (P.shared || []).forEach(f => { if (!/^brand/i.test(f.label || '')) return; const o = vpOpts(f, { s }), v = s.shared[f.k]; const n = !HAVE ? (getBrandPref(f.pref, o) || (o.includes(f.def) ? f.def : o[0])) : o.includes(v) ? v : o[0]; if (n !== v) { s.shared[f.k] = n; if (f.onChange) f.onChange(s, n); } });
      vpRows(P).forEach(({ r }) => { const rs = s.rows[r.k]; if (!rs || r.noBrand) return; const l = vpBrands(k, r, rs); if (rs.brand ? !l.includes(rs.brand) : !HAVE) rs.brand = l[0] || ''; }); }); } catch (e) { }
    try { Object.values(_pst).forEach(fixPanel); } catch (e) { }
  }
  function fixPanel(st) {
    const dbl = EL_DB_BRANDS; if (st.brand && !ok(st.brand) || (!HAVE && st.brand === NONE)) st.brand = dbl[0];
    if (st.sw) { if (!ok(st.sw.brand) || (!HAVE && st.sw.brand === NONE)) { st.sw.brand = EL_SW_BRANDS[0]; st.sw.model = (SWITCH_SERIES[st.sw.brand] || [''])[0]; } }
    (st.lines || []).forEach(ln => { const d = ln.def; if (!d || !d.brands) return; const l = cut(d.brands); if (ln.brand && !l.includes(ln.brand)) ln.brand = l[0]; });
  }
  function redraw() {
    try { renderCatalog(); } catch (e) { }
    try { if (typeof enhanceCatalogGrids === 'function') enhanceCatalogGrids(); } catch (e) { }
    try { document.querySelectorAll('.item-card[data-v47p]').forEach(c => vpRender(c, c.dataset.v47p)); } catch (e) { }
    try { document.querySelectorAll('.item-card[data-panel]').forEach(c => pRerender(c.dataset.panel)); } catch (e) { }
  }
  function apply(draw) {
    try { if (!_v47Idx) v47BuildIndex(); } catch (e) { }   // search keeps knowing every brand
    putBack(); memo = new Map();
    const got = chosen().map(listOf).filter(Boolean); HAVE = got.length ? [].concat(...got) : null;
    if (HAVE) shorten();
    follow(); plainMenus(); if (draw) redraw(); bar();
  }

  // ---- screens that build their brand list themselves
  const wrap = (name, f) => { const o = G(name); if (typeof o === 'function') { window[name] = f(o); } };
  wrap('vpBrands', o => function (key, r, rs) { const b = o.apply(this, arguments); if (!HAVE || !b.length || (r && r.brandLabel)) return b; const l = cut(b); if (rs && rs.brand && !l.includes(rs.brand)) rs.brand = l[0] || ''; return l; });
  wrap('vpOpts', o => function (f) { const b = o.apply(this, arguments); return HAVE && f && /^brand/i.test(f.label || '') && strs(b) ? cut(b) : b; });
  wrap('vpRenderRow', o => function (key, r) { if (HAVE) try { if (!r.noBrand) vpBrands(key, r, vpRowState(key, r)); } catch (e) { } return o.apply(this, arguments); });
  wrap('tpSel', o => function (label, ch, opts, cur, valFn) { if (HAVE && !valFn && /brand/i.test(String(label || '')) && strs(opts)) { const a = [...arguments]; a[2] = cut(opts); return o.apply(this, a); } return o.apply(this, arguments); });
  wrap('getBrandPref', o => function () { const p = o.apply(this, arguments); return p && !ok(p) ? null : p; });
  wrap('lxBrandsFor', o => function () { const b = o.apply(this, arguments); return HAVE ? b.filter(ok) : b; });
  wrap('pState', o => function (pid) { const nw = !_pst[pid], st = o.apply(this, arguments); if (nw && HAVE) fixPanel(st); return st; });
  { const o = window.lxMyPipeBrand; if (o) window.lxMyPipeBrand = function (M, def) {
      const b = o.apply(this, arguments); if (!HAVE || (b && ok(b))) return b;
      try { const m = String(M || '').toLowerCase(), it = CATALOG.find(x => x.id === m + '-fit') || CATALOG.find(x => x.id === m + '-pipe'); return (it && it.brands.find(x => !PLAIN.test(x))) || NONE; } catch (e) { return b; } }; }
  wrap('v47QuickAdd', o => function (e, size) { return HAVE && e && e.brands && e.brands.length ? o.call(this, Object.assign({}, e, { brands: cut(e.brands).filter(b => b !== NONE || e.brands.includes(NONE)) }), size) : o.apply(this, arguments); });
  // a switch without a brand: only its colour goes to the shop
  wrap('updateCartUI', o => function () { try { cart.forEach(c => { if (c && /^Non Brand\s+\(/.test(c.brand || '')) c.brand = c.brand.replace(/^Non Brand\s+/, ''); }); } catch (e) { } return o.apply(this, arguments); });

  // ---- plain menus in the page and the voice cart: other brands are taken out, and put back when it is switched off
  const PLAINSEL = '#fs-brand,#e-brand,#wt-pvc-brand,#wt-sc-brand,#cnt-brand-sel,#wt-stand-brand,#lx-vl select[data-f="brand"],#v47qa-brand';
  function plainMenus() {
    document.querySelectorAll(PLAINSEL).forEach(s => {
      if (s.tagName !== 'SELECT') return;
      if (s._sb) { const v = s.value; [...s.options].forEach(op => { if (op._none) op.remove(); }); s._sb.forEach(op => s.appendChild(op)); s._sb = null; s.value = v; if (s.selectedIndex < 0) s.selectedIndex = 0; }
      if (!HAVE) return;
      const all = [...s.options], bad = all.filter(op => op.value && !/^__/.test(op.value) && !ok(op.value)); if (!bad.length) return;
      if (all.length === bad.length) { const op = new Option(NONE, NONE); op._none = 1; s.appendChild(op); }
      const isVoice = !!s.closest('#lx-vl'), cur = s.value; s._sb = all;
      bad.forEach(op => { if (isVoice && op.value === cur) return; op.remove(); });   // a brand the person said out loud stays
      if (s.value !== cur) s.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }
  let T = 0; new MutationObserver(m => { if (HAVE && m.some(x => [...x.addedNodes].some(n => n.nodeType === 1 && (n.matches(PLAINSEL) || n.id === 'lx-vl' || n.id === 'v47-qa' || (n.closest && n.closest('#lx-vl')))))) { clearTimeout(T); T = setTimeout(plainMenus, 0); } }).observe(document.body, { childList: true, subtree: true });

  // ---- the shop's brands from the cloud (kept on the phone for work without internet)
  async function fetchBrands(force) {
    let ch = false;
    await Promise.all(chosen().map(async s => {
      const x = ST.b[s.lc]; if (!force && x && Date.now() - x.t < 10 * 60000) return;
      try { const fb = await Promise.race([lxFb(), new Promise((_, r) => setTimeout(r, 8000))]); const d = await fb.F.getDoc(fb.F.doc(fb.db, 'sbrands', s.lc)); const b = d.exists() ? (d.data().b || []) : [];
        if (!x || JSON.stringify(x.b) !== JSON.stringify(b)) ch = true; ST.b[s.lc] = { t: Date.now(), b }; } catch (e) { if (!x) { ST.miss = 1; } }
    }));
    Object.keys(ST.b).forEach(c => { if (!lcShops().some(s => s.lc === c)) delete ST.b[c]; });
    save(); return ch;
  }

  // ---- the Send screen starts with these shops ticked
  const tick = () => { const c = chosen(); if (c.length) { try { _lxTo = { cust: !!(_lxTo && _lxTo.cust), shops: new Set(c.map(lxKey)) }; } catch (e) { } } };
  wrap('lxRenderTo0', o => function () { try { if (!_lxTo) tick(); } catch (e) { } return o.apply(this, arguments); });
  wrap('confirmNewList', o => function () { const r = o.apply(this, arguments); try { if (!isEditingCustomerOnly) tick(); } catch (e) { } return r; });

  // ---- the bar on the home screen and the sheet
  const css = document.createElement('style');
  css.textContent = `#lsb-bar{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;text-align:left;margin:0 0 10px;padding:10px 12px;border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;font:inherit;color:#0f172a;cursor:pointer}
  #lsb-bar.on{border-color:#16a34a;background:#f0fdf4}#lsb-bar .t{flex:1;min-width:0}#lsb-bar b{display:block;font-size:14px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lsb-bar small{display:block;font-size:12px;color:#475569;font-weight:600}
  #lsb-bar .g{flex:none;font-size:13px;font-weight:900;color:#c2410c}
  #lsb .s{display:flex;align-items:center;gap:12px;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;margin-top:8px;cursor:pointer}#lsb .s input{width:22px;height:22px;flex:none;accent-color:#16a34a;margin:0}#lsb .s .t{flex:1;min-width:0}#lsb .s b{display:block;font-size:15px}#lsb .s small{color:#475569;font-size:12.5px}`;
  document.head.appendChild(css);
  function bar() {
    const at = document.getElementById('home-newlist-banner'); if (!at) return;
    let b = document.getElementById('lsb-bar'); const S = lcShops();
    if (!S.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'lsb-bar'; b.onclick = open; at.parentNode.insertBefore(b, at); }
    const c = chosen(), no = c.filter(s => !listOf(s));
    b.className = 'no-print' + (c.length ? ' on' : '');
    b.innerHTML = `<span style="font-size:20px">🏪</span><span class="t"><b>${c.length ? esc(c.map(s => s.name).join(', ')) : 'Which shop is this list for?'}</b><small>${!c.length ? 'Choose it to see only its brands' : HAVE ? (c.length > 1 ? 'Only the brands of these shops are shown' : 'Only the brands of this shop are shown') : 'This shop has not shared its brands yet – all brands are shown'}</small></span><span class="g">${c.length ? 'Change' : 'Choose'}</span>`;
    b.title = no.length && HAVE ? no.map(s => s.name).join(', ') : '';
  }
  function open() {
    const old = document.getElementById('lsb'); if (old) old.remove();
    const w = document.createElement('div'); w.id = 'lsb'; w.className = 'v50-kind';
    w.innerHTML = `<div class="bx"><div style="font-size:17px;font-weight:900">🏪 <span>Which shop is this list for?</span></div>
      <div style="color:#475569;font-size:13px;margin:3px 0 4px">Only the brands these shops keep are shown in the menus. They are ticked when you send the list.</div>
      ${lcShops().map(s => `<label class="s"><input type="checkbox" value="${esc(lxKey(s))}" ${ST.k.includes(lxKey(s)) ? 'checked' : ''}><span class="t"><b>${esc(s.name)}</b><small>${esc([s.place, s.phone].filter(Boolean).join(' · '))}</small></span></label>`).join('')}
      <div style="display:flex;gap:8px;margin-top:14px"><button type="button" class="btn btn-outline" style="flex:1" data-x="all">Show all brands</button><button type="button" class="btn btn-primary" style="flex:1" data-x="ok">Done</button></div>
      <button type="button" class="btn btn-outline" style="width:100%;margin-top:8px" data-x="add">＋ Add a shop</button></div>`;
    w.addEventListener('click', async e => {
      if (e.target === w) { w.remove(); return; }
      const b = e.target.closest && e.target.closest('button[data-x]'); if (!b) return; const x = b.dataset.x;
      if (x === 'add') { w.remove(); try { v47Nav('tools'); wkTab('shops'); } catch (er) { } return; }
      ST.k = x === 'all' ? [] : [...w.querySelectorAll('input:checked')].map(i => i.value); save();
      if (ST.k.length) { b.disabled = true; b.textContent = 'Please wait…'; await fetchBrands(); }
      w.remove(); apply(true); if (ST.k.length) tick(); else try { _lxTo = null; } catch (er) { }
      try { toast(!ST.k.length ? 'All brands are shown' : HAVE ? 'Only the shop’s brands are shown now' : 'This shop has not shared its brands yet – all brands are shown'); } catch (er) { }
    });
    document.body.appendChild(w);
  }
  window.lxListFor = open;

  try { Object.assign(LX_ML_UI, { 'Which shop is this list for?': 'ഈ ലിസ്റ്റ് ഏത് ഷോപ്പിനാണ്?', 'Choose it to see only its brands': 'തിരഞ്ഞെടുത്താൽ ആ ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണാം',
    'Only the brands of this shop are shown': 'ഈ ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കുന്നു', 'Only the brands of these shops are shown': 'ഈ ഷോപ്പുകളിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കുന്നു',
    'This shop has not shared its brands yet – all brands are shown': 'ഈ ഷോപ്പ് ബ്രാൻഡുകൾ ഇതുവരെ ചേർത്തിട്ടില്ല – എല്ലാ ബ്രാൻഡും കാണിക്കുന്നു', 'Choose': 'തിരഞ്ഞെടുക്കുക', 'Change': 'മാറ്റുക',
    'Only the brands these shops keep are shown in the menus. They are ticked when you send the list.': 'ഈ ഷോപ്പുകളിലുള്ള ബ്രാൻഡുകൾ മാത്രം മെനുവിൽ കാണിക്കും. ലിസ്റ്റ് അയക്കുമ്പോൾ ഇവ ടിക്ക് ചെയ്തിരിക്കും.',
    'Show all brands': 'എല്ലാ ബ്രാൻഡും', 'Done': 'ശരി', '＋ Add a shop': '＋ ഷോപ്പ് ചേർക്കുക', 'Please wait…': 'കാത്തിരിക്കൂ…', 'All brands are shown': 'എല്ലാ ബ്രാൻഡും കാണിക്കുന്നു', 'Only the shop’s brands are shown now': 'ഇനി ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കും' }); } catch (e) { }

  const boot = () => { apply(!!ST.k.length); if (ST.k.length) fetchBrands().then(ch => { if (ch) apply(true); }).catch(() => { }); };
  setTimeout(boot, 0); setTimeout(() => { if (HAVE) { shorten(); follow(); } bar(); }, 2500);
  { const s = G('lsSet'); if (typeof s === 'function') window.lsSet = function (k) { const r = s.apply(this, arguments); if (k === 'lo_shops') setTimeout(bar, 0); return r; }; }
})();
