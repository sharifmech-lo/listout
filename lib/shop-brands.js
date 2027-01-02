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
  const listOf = s => { const x = ST.b[s.lc]; const l = x && x.b ? x.b.filter(b => b[0] !== '⭐') : []; return l.length ? l : null; };

  // ---- the shop's default brand for each kind of item (owner, 23 Dec 2026, 9:32 am): every template, panel, calculator and menu starts with it.
  // It comes with the shop's brands as "⭐cpvc=Supreme" (LO Connect → ⭐ Preferred brands, the first of each group). Until then the ones below.
  const BASE = { V4Q3U4: { switches: 'Legrand Allzy', switchgear: 'Schneider', db: 'L&T', wires: 'Apar', tape: 'Steelgrip', conduit: 'GM', flex: 'GM', jb: 'Polycab', pvc: 'Supreme', cpvc: 'Supreme', ppr: 'Supreme', astm: 'Supreme', manhole: 'Prince', lights: 'Luker', fans: 'Atomberg', sanitary: 'Cera' } };
  let DEF = {}; const MAN = {};
  // 26 Dec 2026 (owner): the brands the person set himself (⭐ My preferred brands, lo_my_pref) are the default everywhere – menus, templates, calculators, voice.
  // They come before the shop's default. When the list is for a shop that does not keep his brand, that shop's default is used. FIT: fittings with another brand than the pipe.
  let MY = {}, FIT = {};
  function mine() {
    let P = {}; try { P = JSON.parse(localStorage.getItem('lo_my_pref') || '{}') || {}; } catch (e) { } MY = {}; FIT = {};
    const e = P.el || {}, put = (o, g, b, v) => { if (b && ok(b)) o[g] = v || b; };
    Object.entries(P.pipe || {}).forEach(([m, p]) => { const g = m.toLowerCase(); put(MY, g, p.b); put(FIT, g, p.fb); });
    put(MY, 'wires', e.wire); put(MY, 'conduit', e.conduit); put(FIT, 'conduit', e.cfit); put(MY, 'jb', e.jb || e.cfit || e.conduit); put(MY, 'switchgear', e.db);
    if (e.sw && e.sw.brand) put(MY, 'switches', e.sw.brand, (e.sw.brand + ' ' + (e.sw.model || '')).trim());
    Object.entries(P.g || {}).forEach(([g, b]) => put(MY, g, b));
    Object.assign(DEF, MY);
  }   // MAN: a brand the person picked himself after that stays for that item
  function defaults() { const D = {}; chosen().forEach(s => { const x = ST.b[s.lc], own = {}; (x && x.b || []).forEach(b => { const m = /^⭐([a-z]+)=(.+)$/.exec(b); if (m) own[m[1]] = m[2]; }); const all = Object.assign({}, BASE[s.lc], own); Object.keys(all).forEach(g => { if (!D[g]) D[g] = all[g]; }); }); return D; }
  // which kind of item a name, key or catalogue id is
  function grp(t) {
    t = String(t || ''); const m = /^(?:cat|fit):(.+)$/.exec(t); if (m) { try { const it = CATALOG.find(x => x.id === m[1]); t = m[1] + ' ' + (it ? it.name : ''); } catch (e) { } } t = t.toLowerCase();
    if (/insul/.test(t)) return /tape/.test(t) ? 'tape' : ''; if (/solvent|teflon|thread seal|clamp|tie\b|lug|gland|driver|holder|rose|batten holder|angle batten|metal box|surface box|co-?box|nylon|hose|waste|trap|valve|main switch|combined|meter|strainer|filter|sealant|water tank/.test(t)) return '';
    if (/manhole|\bmh-/.test(t)) return 'manhole'; if (/fuse/.test(t)) return 'fuses'; if (/flex/.test(t)) return 'flex'; if (/\bjb\b|junction/.test(t)) return 'jb';
    if (/switchgear|\bdb\b|distribution board|\bmcb\b|elcb|rccb|isolator|latching/.test(t)) return 'switchgear';
    if (/\b(point|plain) socket/.test(t)) { const p = /cpvc|ppr|astm|pvc/.exec(t); if (p) return p[0]; }   // a pipe fitting, not a switch socket
    if (/switch|socket|dimmer|regulator|bell push|indicator|foot lamp|blank plate/.test(t)) return 'switches';
    if (/conduit|el-pipe|el-bend/.test(t)) return 'conduit'; if (/\bfan\b/.test(t) && !/box/.test(t)) return 'fans'; if (/\b(wire|cable)s?\b/.test(t) && !/tray|binding/.test(t)) return 'wires';
    if (/cpvc/.test(t)) return 'cpvc'; if (/\bppr/.test(t)) return 'ppr'; if (/astm/.test(t)) return 'astm'; if (/pvc|\bswr\b/.test(t)) return 'pvc';
    if (/\bled\b|light|bulb/.test(t)) return 'lights'; if (/cock|faucet|shower|spout|diverter|mixer|steel tap/.test(t)) return 'sanitary'; return '';
  }
  // the DB box itself has its own default, apart from the MCBs in it (owner, 1 Jan 2027: DB L&T at Chakkingal)
  const isDb = t => /\bdb\b|distribution board/i.test(String(t)) && !/mcb|rccb|elcb|rcbo|isolator|changeover/i.test(String(t));
  // the pipe's brand leads: once a pipe has a brand (picked, or already in this list), its fittings start with the same one (owner, 23 Dec 2026, 9:34 am)
  const PIPEB = {}, PG = ['cpvc', 'ppr', 'astm', 'pvc', 'conduit'];
  const isPipe = t => { t = String(t || ''); return PG.includes(grp(t)) && (/pipe/i.test(t) && !/fit|clamp/i.test(t)); };
  function pipeB(g) { if (!PG.includes(g)) return ''; if (PIPEB[g]) return PIPEB[g]; try { for (let i = cart.length - 1; i >= 0; i--) { const c = cart[i]; if (c.brand && isPipe(c.name) && grp(c.name) === g) return c.brand; } } catch (e) { } return ''; }
  const want = g => { const p = pipeB(g); return p && ok(p) ? p : DEF[g] || ''; };
  const fitB = (t, g) => { if (!FIT[g] || String(t).toLowerCase() === g || isPipe(t)) return ''; const p = pipeB(g); return p && MY[g] && p !== MY[g] ? '' : FIT[g]; };   // another pipe picked for this list: its own fittings
  const defIn = (t, l) => { const g0 = grp(t), d = fitB(t, g0) || (g0 === 'switchgear' && isDb(t) && !MY.switchgear && DEF.db) || want(g0); if (!d || !l) return null; const k = sq(d); return l.find(x => sq(x) === k) || l.find(x => { const y = sq(x); return y.length > 1 && !PLAIN.test(String(x).trim()) && (k.startsWith(y) || (k.length > 1 && y.startsWith(k))); }) || null; };
  const myIn = (t, l) => { const g = grp(t); return MY[g] || FIT[g] ? defIn(t, l) : ''; };   // only when he set a brand for this kind of item
  const myFor = (t, def) => { const g = grp(t); return MY[g] || FIT[g] ? fitB(t, g) || want(g) : def || ''; };   // calculators that write a brand themselves
  const lead = (t, l) => { const d = defIn(t, l), i = d ? l.indexOf(d) : 0; return i > 0 ? [d, ...l.slice(0, i), ...l.slice(i + 1)] : l; };
  const series = b => { const l = (G('SWITCH_SERIES') || {})[b] || [''], d = sq(DEF.switches); return l.find(m => m && sq(b) && d.startsWith(sq(b)) && sq(m) && d.slice(sq(b).length) === sq(m)) || l.find(m => m && sq(m).length > 2 && d.startsWith(sq(b)) && d.includes(sq(m))) || l[0]; };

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
  window.lxSB = { on: () => !!HAVE, ok, cut, chosen, def: () => Object.assign({}, DEF), grp, defIn, myIn, myFor, want, key: () => chosen().map(s => s.lc || s.name).join(','), pipe: setPipe };

  // ---- the brand lists themselves
  const G = n => { try { return (0, eval)(n); } catch (e) { return null; } };
  const LISTS = ['EL_CONDUIT_BRANDS', 'EL_JB_BRANDS', 'EL_BEND_BRANDS', 'EL_DB_BRANDS', 'EL_SW_BRANDS', 'EL_LIGHT_BRANDS', 'EL_WIRE_BRANDS', 'INS_TAPE_BRANDS', 'METAL_BOX_BRANDS', 'COBOX_BRANDS', 'PVC_PIPE_BRANDS', 'BELL_BRANDS', 'FUSE_HOLDER_BRANDS', 'LUG_BRANDS', 'CABLE_BRANDS', 'MAINSW_BRANDS', 'HRC_BRANDS', 'FUSE_BRANDS', 'PC_BODY_BRANDS', 'PC_TANK_BRANDS', 'V47_GEAR_BRANDS', 'V47_HOLDER_BRANDS', 'V47_SAN_BRANDS', 'V47_PVC_TAP_BR'];
  const FULL = new Map();   // list -> what it held before
  const strs = a => Array.isArray(a) && a.length && a.every(x => typeof x === 'string');
  function lists() {
    const S = new Map(), add = (a, t) => { if (strs(a) && (!S.has(a) || (!grp(S.get(a)) && grp(t)))) S.set(a, t || ''); };
    const NAME = { EL_CONDUIT_BRANDS: 'conduit', EL_JB_BRANDS: 'JB', EL_BEND_BRANDS: 'conduit', EL_DB_BRANDS: 'switchgear', EL_SW_BRANDS: 'Switch Brand', EL_LIGHT_BRANDS: 'light', EL_WIRE_BRANDS: 'Wire', INS_TAPE_BRANDS: 'insulation tape', PVC_PIPE_BRANDS: 'pvc', CABLE_BRANDS: 'cable', V47_GEAR_BRANDS: 'switchgear' };
    LISTS.forEach(n => add(G(n), NAME[n]));
    ['V47_VALVE_BR', 'V48_MAT_BR'].forEach(n => { const o = G(n); if (o) Object.entries(o).forEach(([k, a]) => add(a, n === 'V48_MAT_BR' ? k : '')); });
    const item = o => { if (!o || o.brandLabel) return; add(o.brands, (o.prefKey || '') + ' ' + (o.id || '') + ' ' + (o.name || '')); ['bladeBrandsByType', 'valveBrandsByType'].forEach(k => { if (o[k]) Object.values(o[k]).forEach(a => add(a, '')); }); };
    try { CATALOG.forEach(item); } catch (e) { }
    try { ELEC_READY_TEMPLATES.forEach(t => (t.lines || []).forEach(item)); } catch (e) { }
    try { Object.values(V47P).forEach(P => { (P.shared || []).forEach(f => { if (/^brand/i.test(f.label || '')) add(f.opts, f.pref); }); (P.secs || []).forEach(s => (s.rows || []).forEach(item)); }); } catch (e) { }
    return S;
  }
  function putBack() { FULL.forEach((o, a) => { const mine = a.filter(b => b !== NONE && !o.includes(b)); a.splice(0, a.length, ...o, ...mine); }); FULL.clear(); }
  function shorten() { lists().forEach((t, a) => { if (FULL.has(a)) return; const n = lead(t, cut(a)); if (n.length === a.length && n.every((x, i) => x === a[i])) return; FULL.set(a, a.slice()); a.splice(0, a.length, ...n); }); }

  // ---- what is already chosen on the screens follows the shorter lists
  let SW0 = null;
  function follow(force) {
    const pick = (b, l, t) => { const d = force && t && defIn(t, l); return d || (l && l.length && b && !l.includes(b) && !ok(b) ? l[0] : b); };
    const sw = o => { if (!o) return; const n = pick(o.brand, EL_SW_BRANDS, 'Switch Brand'), m = force && DEF.switches && defIn('Switch Brand', EL_SW_BRANDS) === n; if (n !== o.brand || m) { o.brand = n; o.model = series(n); } };
    try {
      if (LIM()) { if (!SW0) SW0 = { brand: _tpSw.brand, model: _tpSw.model }; sw(_tpSw); SW0.now = _tpSw.brand; }
      else if (SW0) { if (_tpSw.brand === SW0.now) Object.assign(_tpSw, { brand: SW0.brand, model: SW0.model }); SW0 = null; }
    } catch (e) { }
    try { Object.keys(_v42f).forEach(id => { const it = CATALOG.find(x => x.id === id); if (it && force && defIn('fit:' + id, it.brands)) _v42f[id].brand = defIn('fit:' + id, it.brands); else if (it && (!it.brands.includes(_v42f[id].brand))) _v42f[id].brand = it.brands[0]; else if (it && !LIM()) _v42f[id].brand = getBrandPref('fit:' + id, it.brands) || it.brands[0]; }); } catch (e) { }
    try { [_v42mh, _v42db].forEach(o => { if (o.brand && (force || !HAVE || !ok(o.brand))) o.brand = null; }); } catch (e) { }
    try { const n = pick(_cw.brand, EL_WIRE_BRANDS, 'Wire'); if (n !== _cw.brand || (!HAVE && n === NONE)) { _cw.brand = n === NONE && !HAVE ? EL_WIRE_BRANDS[0] : n; _cw.variety = 0; } } catch (e) { }
    try { Object.keys(_vps).forEach(k => { const P = V47P[k], s = _vps[k]; if (!P) return;
      (P.shared || []).forEach(f => { if (!/^brand/i.test(f.label || '')) return; const o = vpOpts(f, { s }), v = s.shared[f.k]; const n = !LIM() ? (getBrandPref(f.pref, o) || (o.includes(f.def) ? f.def : o[0])) : (force && defIn(f.pref, o)) || (o.includes(v) ? v : o[0]); if (n !== v) { s.shared[f.k] = n; if (f.onChange) f.onChange(s, n); } });
      vpRows(P).forEach(({ r }) => { const rs = s.rows[r.k]; if (!rs || r.noBrand) return; const l = vpBrands(k, r, rs), d = force && defIn(r.pref || r.name, l); if (d) rs.brand = d; else if (rs.brand ? !l.includes(rs.brand) : !LIM()) rs.brand = l[0] || ''; }); }); } catch (e) { }
    try { Object.values(_pst).forEach(s => fixPanel(s, force)); } catch (e) { }
  }
  function fixPanel(st, force) {
    const dbl = EL_DB_BRANDS, dd = force && st.brand && defIn('DB', dbl); if (dd) st.brand = dd; else if (st.brand && !ok(st.brand) || (!HAVE && st.brand === NONE)) st.brand = dbl[0];
    if (st.sw) { const ds = force && defIn('Switch Brand', EL_SW_BRANDS); if (ds) { st.sw.brand = ds; st.sw.model = series(ds); } else if (!ok(st.sw.brand) || (!HAVE && st.sw.brand === NONE)) { st.sw.brand = EL_SW_BRANDS[0]; st.sw.model = (SWITCH_SERIES[st.sw.brand] || [''])[0]; } }
    (st.lines || []).forEach(ln => { const d = ln.def; if (!d || !d.brands) return; const l = cut(d.brands), x = force && ln.brand && defIn((d.prefKey || '') + ' ' + (d.name || ''), l); if (x) ln.brand = x; else if (ln.brand && !l.includes(ln.brand)) ln.brand = l[0]; });
  }
  function redraw() {
    try { renderCatalog(); } catch (e) { }
    try { if (typeof enhanceCatalogGrids === 'function') enhanceCatalogGrids(); } catch (e) { }
    try { document.querySelectorAll('.item-card[data-v47p]').forEach(c => vpRender(c, c.dataset.v47p)); } catch (e) { }
    try { document.querySelectorAll('.item-card[data-panel]').forEach(c => pRerender(c.dataset.panel)); } catch (e) { }
  }
  function setPipe(g, v, key) {
    if (!PG.includes(g) || !v) return; PIPEB[g] = v; Object.keys(MAN).forEach(k => { if (k !== key && grp(k) === g) delete MAN[k]; });
    try { Object.keys(_v42f).forEach(id => { const it = CATALOG.find(x => x.id === id); if (it && grp('fit:' + id) === g) { const d = defIn('fit:' + id, it.brands); if (d && _v42f[id].brand !== d) { _v42f[id].brand = d; v42FitRerender(id); } } }); } catch (e) { }
  }
  const LIM = () => !!HAVE || Object.keys(DEF).length > 0;
  function apply(draw, force) {
    try { if (!_v47Idx) v47BuildIndex(); } catch (e) { }   // search keeps knowing every brand
    putBack(); memo = new Map();
    const got = chosen().map(listOf).filter(Boolean); HAVE = got.length ? [].concat(...got) : null; DEF = defaults(); mine(); if (force) [PIPEB, MAN].forEach(x => Object.keys(x).forEach(k => delete x[k]));
    if (LIM()) shorten();
    follow(force); plainMenus(force); if (draw) redraw(); bar();
  }

  // ---- screens that build their brand list themselves
  const wrap = (name, f) => { const o = G(name); if (typeof o === 'function') { window[name] = f(o); } };
  wrap('vpBrands', o => function (key, r, rs) { const b = o.apply(this, arguments); if (!LIM() || !b.length || (r && r.brandLabel)) return b; const l = lead(r && (r.pref || r.name), cut(b)); if (rs && rs.brand && !l.includes(rs.brand)) rs.brand = l[0] || ''; return l; });
  wrap('vpOpts', o => function (f) { const b = o.apply(this, arguments); return LIM() && f && /^brand/i.test(f.label || '') && strs(b) ? lead(f.pref, cut(b)) : b; });
  wrap('vpRowState', o => function (key, r) { const nw = !((vpState(key).rows || {})[r.k]), rs = o.apply(this, arguments); if (nw && rs && LIM() && !r.noBrand) try { const l = vpBrands(key, r, rs), k = 'v47:' + (r.pref || r.name), d = l.includes(MAN[k]) ? MAN[k] : defIn(r.pref || r.name, l); if (d) rs.brand = d; } catch (e) { } return rs; });
  wrap('vpRenderRow', o => function (key, r) { if (HAVE) try { if (!r.noBrand) vpBrands(key, r, vpRowState(key, r)); } catch (e) { } return o.apply(this, arguments); });
  wrap('tpSel', o => function (label, ch, opts, cur, valFn) { if (HAVE && !valFn && /brand/i.test(String(label || '')) && strs(opts)) { const a = [...arguments]; a[2] = cut(opts); return o.apply(this, a); } return o.apply(this, arguments); });
  wrap('getBrandPref', o => function (key, list) { const m = MAN[key]; if (m && (!list || list.includes(m))) return m; const d = list && defIn(String(key).replace(/^(v47|rev):/, ''), list); if (d) return d; const p = o.apply(this, arguments); return p && !ok(p) ? null : p; });
  wrap('setBrandPref', o => function (key, v) { if (key && v && window.event && /^(change|input|click)$/.test(window.event.type)) { MAN[key] = v; if (isPipe(key) || /^cat:/.test(key) && isPipe(((CATALOG.find(x => 'cat:' + x.id === key)) || {}).name)) setPipe(grp(key), v, key); } return o.apply(this, arguments); });
  wrap('lxNewList', o => function () { [PIPEB, MAN].forEach(x => Object.keys(x).forEach(k => delete x[k])); return o.apply(this, arguments); });
  wrap('lxBrandsFor', o => function () { const b = o.apply(this, arguments); return HAVE ? b.filter(ok) : b; });
  wrap('pState', o => function (pid) { const nw = !_pst[pid], st = o.apply(this, arguments); if (nw && LIM()) fixPanel(st, true); return st; });
  { const o = window.lxMyPipeBrand; if (o) window.lxMyPipeBrand = function (M, def) {
      const g = String(M || '').toLowerCase(); if (want(g)) return want(g); const b = o.apply(this, arguments); if (!HAVE || (b && ok(b))) return b;
      try { const m = String(M || '').toLowerCase(), it = CATALOG.find(x => x.id === m + '-fit') || CATALOG.find(x => x.id === m + '-pipe'); return (it && it.brands.find(x => !PLAIN.test(x))) || NONE; } catch (e) { return b; } }; }
  wrap('v47QuickAdd', o => function (e, size) { return HAVE && e && e.brands && e.brands.length ? o.call(this, Object.assign({}, e, { brands: cut(e.brands).filter(b => b !== NONE || e.brands.includes(NONE)) }), size) : o.apply(this, arguments); });
  // a switch without a brand: only its colour goes to the shop
  wrap('updateCartUI', o => function () { try { cart.forEach(c => { if (c && /^Non Brand\s+\(/.test(c.brand || '')) c.brand = c.brand.replace(/^Non Brand\s+/, ''); }); } catch (e) { } return o.apply(this, arguments); });

  // ---- plain menus in the page and the voice cart: other brands are taken out, and put back when it is switched off
  const PLAINSEL = '#fs-brand,#e-brand,#wt-pvc-brand,#wt-sc-brand,#cnt-brand-sel,#wt-stand-brand,#lx-vl select[data-f="brand"],#v47qa-brand';
  const MENU = { 'wt-pvc-brand': 'pvc', 'e-brand': 'conduit', 'fs-brand': 'pillar cock' };
  function plainMenus(force) {
    document.querySelectorAll(PLAINSEL).forEach(s => {
      if (s.tagName !== 'SELECT') return;
      if (s._sb) { const v = s.value; [...s.options].forEach(op => { if (op._none) op.remove(); }); s._sb.forEach(op => s.appendChild(op)); s._sb = null; s.value = v; if (s.selectedIndex < 0) s.selectedIndex = 0; }
      if (force && MENU[s.id]) { const d = defIn(MENU[s.id], [...s.options].map(o => o.value)); if (d && s.value !== d) { s.value = d; s.dispatchEvent(new Event('change', { bubbles: true })); } }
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
  const picked = () => { try { return getShops().filter(s => s && ST.k.includes(lxKey(s))); } catch (e) { return []; } };   // with the shops that are only on WhatsApp
  const tick = () => { const c = picked(); if (c.length) { try { _lxTo = { cust: !!(_lxTo && _lxTo.cust), shops: new Set(c.map(lxKey)) }; } catch (e) { } } };
  wrap('lxRenderTo0', o => function () { try { if (!_lxTo) tick(); } catch (e) { } return o.apply(this, arguments); });
  wrap('confirmNewList', o => function () { const r = o.apply(this, arguments); try { if (!isEditingCustomerOnly) tick(); } catch (e) { } return r; });

  // ---- the bar on the home screen and the sheet
  const css = document.createElement('style');
  // one small line above the home picture, the shop's name only (owner, 23 Dec 2026, 9:32 am)
  css.textContent = `#lsb-bar{display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;text-align:left;margin:0 0 6px;padding:0 4px;min-height:36px;border:0;background:none;font:inherit;font-size:13.5px;color:#334155;cursor:pointer}
  #lsb-bar b{min-width:0;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#lsb-bar.on b{color:#15803d}#lsb-bar small{flex:none;font-size:12px;color:#64748b;font-weight:600}#lsb-bar .g{flex:none;font-size:12px;color:#64748b}
  #lsb .s{text-transform:none;letter-spacing:0;color:#0f172a;display:flex;align-items:center;gap:12px;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;margin-top:8px;cursor:pointer}#lsb .s input{width:22px;height:22px;flex:none;accent-color:#16a34a;margin:0}#lsb .s .t{flex:1;min-width:0}#lsb .s b{display:block;font-size:15px}#lsb .s small{color:#475569;font-size:12.5px}`;
  document.head.appendChild(css);
  function bar() {
    const at = document.getElementById('home-hero-banner') || document.getElementById('home-newlist-banner'); if (!at) return;
    let b = document.getElementById('lsb-bar');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'lsb-bar'; b.onclick = open; at.parentNode.insertBefore(b, at); }
    const c = picked(), no = chosen().filter(s => !listOf(s));
    b.className = 'no-print' + (c.length ? ' on' : '');
    b.innerHTML = `<span>🏪</span><b>${c.length ? esc(c.map(s => s.name).join(', ')) : 'Which shop is this list for?'}</b><span class="g">▾</span>`;
    b.setAttribute('aria-label', c.length ? 'Shop for this list: ' + c.map(s => s.name).join(', ') + '. Change' : 'Which shop is this list for?');
    b.title = no.length && HAVE ? no.map(s => s.name).join(', ') : '';
  }
  // 2 Jan 2027, 4:02 pm (owner): it asks for the shop, not for brands. The same search as on the Send page (lib/shop-find.js); every shop can be chosen,
  // on LO Connect or only on WhatsApp. Nothing ticked = no shop yet, every brand is shown.
  function open() {
    const SEL = new Set(ST.k), FI = window.lxShopFind, old = document.getElementById('lsb'); if (old) { if (FI) FI.home(); old.remove(); }
    const w = document.createElement('div'); w.id = 'lsb'; w.className = 'v50-kind'; w.style.zIndex = '9000';
    w.innerHTML = `<div class="bx" style="max-height:88vh;overflow:auto"><div style="display:flex;align-items:center;gap:8px"><div style="flex:1;font-size:18px;font-weight:900">🏪 <span>Which shop is this list for?</span></div><button type="button" data-x="no" aria-label="Close" style="border:0;background:none;font-size:20px;font-weight:900;color:#64748b;min-width:44px;min-height:44px">✕</button></div>
      <div id="lsb-my"></div><div id="lsb-f" style="margin-top:12px"></div>
      <div style="position:sticky;bottom:0;background:#fff;padding:10px 0 2px"><button type="button" class="btn btn-primary" style="width:100%" data-x="ok">Done</button></div></div>`;
    const my = w.querySelector('#lsb-my'), draw = () => { let L = []; try { L = getShops().filter(s => s && s.name); } catch (e) { } L.sort((a, b) => SEL.has(lxKey(b)) - SEL.has(lxKey(a)) || !!b.lc - !!a.lc); const many = L.length > 6 && !my._all;
      my.innerHTML = (many ? L.slice(0, Math.max(5, L.filter(s => SEL.has(lxKey(s))).length)) : L).map(s => `<label class="s"><input type="checkbox" value="${esc(lxKey(s))}" ${SEL.has(lxKey(s)) ? 'checked' : ''}><span class="t"><b class="notranslate">${esc(s.name)}</b><small>${esc([s.place, s.phone].filter(Boolean).join(' · '))}</small></span>${FI ? FI.badge(s.lc) : ''}</label>`).join('') + (many ? '<button type="button" class="btn btn-outline" style="width:100%;margin-top:8px" data-x="all">Show all my shops</button>' : ''); };
    draw(); const shut = () => { if (FI) FI.home(); w.remove(); };   // the search goes back to the Send page first
    my.addEventListener('change', e => { const k = e.target.value; e.target.checked ? SEL.add(k) : SEL.delete(k); });
    w.addEventListener('click', async e => {
      if (e.target === w) return shut();
      const b = e.target.closest && e.target.closest('button[data-x]'); if (!b) return; const x = b.dataset.x;
      if (x === 'no') return shut(); if (x === 'all') { my._all = 1; return draw(); }
      const S = getShops().filter(s => SEL.has(lxKey(s))); ST.k = S.map(lxKey); save();
      if (chosen().length) { b.disabled = true; b.textContent = 'Please wait…'; await fetchBrands(); }
      shut(); apply(true, true); if (S.length) tick(); else try { _lxTo = null; } catch (er) { }
      try { toast(S.length ? '🏪 ' + S.map(s => s.name).join(', ') : 'No shop chosen yet'); } catch (er) { }
    });
    document.body.appendChild(w);
    if (FI) FI.into(w.querySelector('#lsb-f'), { on: s => SEL.has(lxKey(s)), pick: s => { const k = lxKey(s); SEL.has(k) ? SEL.delete(k) : SEL.add(k); draw(); }, redraw: draw });
  }
  window.lxListFor = open;

  try { Object.assign(LX_ML_UI, { 'Which shop is this list for?': 'ഈ ലിസ്റ്റ് ഏത് ഷോപ്പിനാണ്?', 'Choose it to see only its brands': 'തിരഞ്ഞെടുത്താൽ ആ ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണാം',
    'Only the brands of this shop are shown': 'ഈ ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കുന്നു', 'Only the brands of these shops are shown': 'ഈ ഷോപ്പുകളിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കുന്നു',
    'This shop has not shared its brands yet – all brands are shown': 'ഈ ഷോപ്പ് ബ്രാൻഡുകൾ ഇതുവരെ ചേർത്തിട്ടില്ല – എല്ലാ ബ്രാൻഡും കാണിക്കുന്നു', 'Choose': 'തിരഞ്ഞെടുക്കുക', 'Change': 'മാറ്റുക',
    'Only the brands these shops keep are shown in the menus. They are ticked when you send the list.': 'ഈ ഷോപ്പുകളിലുള്ള ബ്രാൻഡുകൾ മാത്രം മെനുവിൽ കാണിക്കും. ലിസ്റ്റ് അയക്കുമ്പോൾ ഇവ ടിക്ക് ചെയ്തിരിക്കും.',
    'Show all my shops': 'എന്റെ എല്ലാ ഷോപ്പും കാണിക്കുക', 'No shop chosen yet': 'ഷോപ്പ് തിരഞ്ഞെടുത്തിട്ടില്ല', 'All brands': 'എല്ലാ ബ്രാൻഡും', 'Done': 'ശരി', '＋ Add a shop': '＋ ഷോപ്പ് ചേർക്കുക', 'Please wait…': 'കാത്തിരിക്കൂ…', 'All brands are shown': 'എല്ലാ ബ്രാൻഡും കാണിക്കുന്നു', 'Only the shop’s brands are shown now': 'ഇനി ഷോപ്പിലെ ബ്രാൻഡുകൾ മാത്രം കാണിക്കും' }); } catch (e) { }

  const boot = () => { apply(!!ST.k.length || !!localStorage.getItem('lo_my_pref'), true); if (ST.k.length) fetchBrands().then(ch => { if (ch) apply(true, true); }).catch(() => { }); };
  setTimeout(boot, 0); setTimeout(() => { if (LIM()) { shorten(); follow(); } bar(); }, 2500);
  { const s = G('lsSet'); if (typeof s === 'function') window.lsSet = function (k) { const r = s.apply(this, arguments); if (k === 'lo_shops') setTimeout(bar, 0); return r; }; }
})();
