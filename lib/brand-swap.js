/* Change brand + Save as (owner, 27 Dec 2026).
   - A brand can be changed only to a brand that competes with it for the same kind of item (Supreme CPVC -> Astral / Ashirvad / Prince).
   - Switches change brand and model together (Legrand Allzy -> Anchor Roma Plus); wires change brand and type.
   - "Save as": the list is kept as it is and a copy with a new name is opened, so one job can have two options. */
(function () {
  if (typeof cart === 'undefined' || typeof updateCartUI !== 'function') return;
  const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const PLAIN = /^(|-|any|no brand|non brand|standard|custom|ss|ss 304|gi|gi heavy|gi powder coated|ms|pvc|cpvc|brass|plastic|pp \(plastic\)|nylon|black|white|drywall \(black\)|csk head \(flat\)|truss head|hex head|concrete nail|ms nail|gi nail)$/i;
  const real = b => !PLAIN.test(String(b || '').trim());
  const okShop = b => { try { return !window.lxSB || lxSB.ok(b); } catch (e) { return true; } };
  const T0 = (en, ml) => { try { return (localStorage.getItem('lo_lang') || 'en') === 'ml' ? ml : en; } catch (e) { return en; } };
  const LABEL = { switches: 'Switches', switchgear: 'MCB / DB', wires: 'Wires', tape: 'Insulation tape', conduit: 'Conduit', flex: 'Flexible conduit', jb: 'Junction box', pvc: 'PVC', cpvc: 'CPVC', ppr: 'PPR', astm: 'ASTM', manhole: 'Manhole', lights: 'Lights', fans: 'Fans', sanitary: 'Taps & showers', fuses: 'Fuses' };
  const PIPES = ['pvc', 'cpvc', 'ppr', 'astm'];
  const base = n => String(n || '').replace(/\s*[\[(–].*$/, '').trim();

  // "Legrand Allzy (White)" -> { b, m, c }; a brand alone ("Legrand") has no model
  function swParse(t) {
    const m0 = /^(.*?)(?:\s*\(([^)]*)\))?$/.exec(String(t || '').trim()), s = m0[1].trim(), l = s.toLowerCase();
    const b = Object.keys(SWITCH_SERIES).filter(x => l === x.toLowerCase() || l.startsWith(x.toLowerCase() + ' ')).sort((a, z) => z.length - a.length)[0];
    return b ? { b, m: s.slice(b.length).trim(), c: m0[2] || '' } : null;
  }
  let IX = null, IXat = 0;
  function index() { if (IX && Date.now() - IXat < 30000) return IX; try { if (!_v47Idx) v47BuildIndex(); } catch (e) { } IX = new Map(); try { _v47Idx.forEach(e => { if ((e.brands || []).some(real)) IX.set(e.name.toLowerCase(), e.brands); }); } catch (e) { } IXat = Date.now(); return IX; }
  function own(c) { const I = index(), n = String(c.name || '').toLowerCase(); return I.get(n) || I.get(base(n)) || null; }

  function kind(c) {
    const n = String(c.name || ''), t = n.toLowerCase(), listed = own(c);
    if (/changeover|contactor|\bspd\b|\brcbo\b/.test(t)) return 'switchgear';
    if (/\b(cpvc|ppr|astm|upvc|swr|pvc)\b/.test(t) && !/conduit|tape|clamp|solvent|insul|valve|\btap\b|\bjb\b|junction|manhole|tray|ring|wire|cable|connection/.test(t)) {
      if ((listed && !listed.includes('Supreme')) || (real(c.brand) && EL_CONDUIT_BRANDS.includes(c.brand) && !['Astral', 'Finolex'].includes(c.brand))) return 'conduit';   // GM "PVC Bend" is the electrical one
      return /cpvc/.test(t) ? 'cpvc' : /ppr/.test(t) ? 'ppr' : /astm|upvc/.test(t) ? 'astm' : 'pvc';
    }
    let g = ''; try { g = window.lxSB ? lxSB.grp(n) : ''; } catch (e) { }
    // "Bell Push (Modular)" from accessories, "PVC Tap": the item's own brand list says it is something else
    if (g === 'switches' && !swParse(c.brand) && listed && !listed.includes('Schneider')) g = '';
    if (g === 'pvc') g = '';
    return g || 'n:' + base(n);
  }
  const lab = g => LABEL[g] || g.slice(2);
  // every brand that is sold for this kind of item
  function pool(g, items) {
    const S = new Set();
    if (g === 'switches') EL_SW_BRANDS.forEach(b => S.add(b));
    else if (g === 'wires') EL_WIRE_BRANDS.forEach(b => S.add(b));
    else if (g === 'switchgear') { try { [...EL_DB_BRANDS, ...V47_GEAR_BRANDS].forEach(b => S.add(b)); } catch (e) { } }
    if (g !== 'switches' && g !== 'conduit') items.forEach(c => (own(c) || []).forEach(b => S.add(b)));
    if (g === 'conduit') { EL_CONDUIT_BRANDS.forEach(b => S.add(b)); }
    if (g === 'jb') EL_JB_BRANDS.forEach(b => S.add(b));
    if (!S.size) index().forEach((l, n) => { if (kind({ name: n, brand: '' }) === g) l.forEach(b => S.add(b)); });
    if (!S.size && g.startsWith('n:')) { try { lxBrandsFor(items[0].name).forEach(b => S.add(b)); } catch (e) { } }
    try { if (typeof lxMbFor === 'function') items.forEach(c => lxMbFor(base(c.name)).forEach(b => S.add(b))); } catch (e) { }
    return [...S].filter(b => real(b) && okShop(b));
  }
  const brandOf = (c, g) => { const s = g === 'switches' && swParse(c.brand); return s ? (s.b + ' ' + s.m).trim() : String(c.brand || '').trim(); };

  // one row for each brand + kind in the list; a brand in several pipe kinds also gets "all pipes"
  function groups() {
    const M = new Map();
    cart.forEach(c => { if (!real(c.brand)) return; const g = kind(c), b = brandOf(c, g), k = b + '|' + g; if (!M.has(k)) M.set(k, { k, b, gs: [g], items: [] }); M.get(k).items.push(c); });
    const L = [...M.values()], all = [];
    [...new Set(L.map(x => x.b))].forEach(b => { const p = L.filter(x => x.b === b && PIPES.includes(x.gs[0])); if (p.length > 1) all.push({ k: b + '|*', b, gs: p.map(x => x.gs[0]), items: [].concat(...p.map(x => x.items)) }); });
    return all.concat(L).sort((a, z) => z.items.length - a.items.length || a.b.localeCompare(z.b));
  }
  const text = G => `${G.b} – ${G.gs.map(lab).join(' + ')} (${G.items.length})`;
  function targets(G) {
    let T = null; G.gs.forEach(g => { const p = pool(g, G.items.filter(c => kind(c) === g)); T = T ? T.filter(b => p.includes(b)) : p; });
    return (T || []).filter(b => b !== G.b);
  }

  // ---- wires: the type is written in the name ("– Superex FR (Class 5)")
  const wt = v => `${v.v} ${v.ins}`.trim();
  const wNow = c => (WIRE_VARIETIES[c.brand] || []).find(v => String(c.name).includes(wt(v)));
  const wSame = (old, l) => old && (l.find(v => v.ins === old.ins) || l.find(v => /LSH/.test(old.ins) === /LSH/.test(v.ins) && /HFFR/.test(old.ins) === /HFFR/.test(v.ins) && /HR/.test(old.ins) === /HR/.test(v.ins)));
  function wireTo(c, b, pick) {
    const l = WIRE_VARIETIES[b] || [], old = wNow(c), v = pick === '' || pick == null ? wSame(old, l) : l[+pick];
    if (old) c.name = String(c.name).replace(new RegExp(wt(old).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s*\\(Class [^)]*\\))?'), v ? `${wt(v)} (Class ${v.cls || '5'})` : '').replace(/\s*–\s*(?=\[|$)/, ' ').trim();
    c.brand = b; return !old || !!v;
  }
  function switchTo(c, b, m, col) {
    const s = swParse(c.brand) || {}, was = s.c || (/\[([^\]]+)\]\s*$/.exec(c.name) || [])[1] || '';
    c.brand = `${b} ${m}`.trim() + (s.c ? ` (${col || s.c})` : '');
    if (col && SWITCH_COLOURS.includes(was)) c.name = String(c.name).replace(`[${was}]`, `[${col}]`);
  }
  function change(items, v) {
    let left = 0;
    items.forEach(c => { const g = kind(c); if (g === 'switches') switchTo(c, v.b, v.m, v.c); else if (g === 'wires') { if (!wireTo(c, v.b, v.w)) left++; } else c.brand = v.b; });
    // two lines that are now the same item become one
    const sig = c => JSON.stringify([c.name, c.size, c.brand, c.unit, c.note || '']);
    items.forEach(c => { const i = cart.indexOf(c); if (i < 0) return; const j = cart.findIndex((x, k) => k !== i && sig(x) === sig(c)); if (j >= 0) { const keep = Math.min(i, j), drop = Math.max(i, j); cart[keep].qty = Number((Number(cart[keep].qty) + Number(cart[drop].qty)).toFixed(3)); cart.splice(drop, 1); } });
    return left;
  }
  const done = () => { try { autoSaveListSnapshot(); } catch (e) { } updateCartUI(); try { renderFullListTable(); renderPreview(); } catch (e) { } };

  // ---- the "to" part, the same in the list and for one item
  function toHTML(p, g, T, st, cur) {
    const opt = (l, v) => l.map(x => { const [k, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
    let h = `<label>New brand<select class="lx-notr" data-f="b" id="${p}-b"><option value="">Choose…</option>${opt(T, st.b)}</select></label>`;
    if (g === 'switches' && st.b) h += `<label>Model<select class="lx-notr" data-f="m" id="${p}-m">${opt((SWITCH_SERIES[st.b] || ['']).filter(m => `${st.b} ${m}`.trim() !== cur), st.m)}</select></label><label>Colour<select data-f="c" id="${p}-c"><option value="">Same colour</option>${opt(SWITCH_COLOURS, st.c)}</select></label>`;
    if (g === 'wires' && st.b) h += `<label>Type<select class="lx-notr" data-f="w" id="${p}-w"><option value="">Same type</option>${opt((WIRE_VARIETIES[st.b] || []).map((v, i) => [i, wt(v)]), st.w)}</select></label>`;
    return h;
  }
  function setF(st, f, v, cur) { st[f] = v; if (f === 'b') { st.m = (SWITCH_SERIES[v] || ['']).filter(m => `${v} ${m}`.trim() !== cur)[0] || ''; st.w = ''; } }

  // ---- card on the list page
  const ST = { k: '', b: '', m: '', c: '', w: '' };
  window.lxSwapRender = function () {
    const box = $('lx-brand-swap'); if (!box) return;
    const L = groups(); if (!L.length) { box.style.display = 'none'; return; }
    const G = L.find(x => x.k === ST.k);
    const from = `<div class="t">🔄 Change brand</div><div class="g"><label class="w">In this list<select class="lx-notr" id="lx-sw-from"><option value="">${T0('Which brand?', 'ഏത് ബ്രാൻഡ് മാറ്റണം?')}</option>${L.map(x => `<option value="${esc(x.k)}"${x === G ? ' selected' : ''}>${esc(text(x))}</option>`).join('')}</select></label>`;
    const pick = () => { $('lx-sw-from').onchange = e => { Object.assign(ST, { k: e.target.value, b: '', m: '', c: '', w: '' }); lxSwapRender(); }; };
    if (!G) { box.style.display = ''; box.innerHTML = from + '</div>'; pick(); return; }
    const sw = G.gs[0] === 'switches', T = sw ? pool('switches', []) .filter(b => (SWITCH_SERIES[b] || ['']).some(m => `${b} ${m}`.trim() !== G.b)) : targets(G);
    if (ST.b && !T.includes(ST.b)) ST.b = '';
    box.style.display = '';
    box.innerHTML = from + `
      ${T.length ? toHTML('lx-sw', G.gs[0], T, ST, G.b) : ''}</div>
      ${T.length ? '<div class="a"><button type="button" class="btn btn-primary" id="lx-sw-go">Change this list</button><button type="button" class="btn btn-outline" id="lx-sw-as">📄 Save as new list &amp; change</button></div><div class="n">Save as keeps this list and makes a second option with the new brand.</div>' : '<div class="n">No other brand for this item.</div>'}`;
    pick();
    box.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { setF(ST, s.dataset.f, s.value, G.b); lxSwapRender(); });
    if (T.length) { $('lx-sw-go').onclick = () => lxSwapGo(false); $('lx-sw-as').onclick = () => lxSwapGo(true); }
  };
  window.lxSwapGo = async function (as) {
    const v = Object.assign({}, ST); if (!v.b) { toast('Choose the new brand'); return; }
    const to = `${v.b} ${v.m || ''}`.trim();
    if (as && !(await lxSaveAs(to))) return;
    const G = groups().find(x => x.k === v.k); if (!G) return;
    const n = G.items.length, left = change(G.items, v);
    Object.assign(ST, { k: '', b: '', m: '', c: '', w: '' }); done();
    toast(`${n} item${n > 1 ? 's' : ''} changed from ${G.b} to ${to}` + (left ? `. Wire type to check: ${left}` : ''));
  };

  // ---- one item (the brand button on its line)
  window.lxItemBrand = async function (i) {
    const c = cart[i]; if (!c) return;
    const g = kind(c), cur = brandOf(c, g), sw = g === 'switches', st = { b: '', m: '', c: '', w: '' };
    const T = pool(g, [c]).filter(b => sw || b !== cur);
    const w = document.createElement('div'); w.className = 'v50-kind'; document.body.appendChild(w);
    const draw = () => {
      w.innerHTML = `<div class="bx lx-swap" style="margin:0;background:#fff"><div class="t" style="font-size:15px">Brand for <span class="lx-notr">${esc(c.name)}</span></div>${cur ? `<div class="n" style="margin-bottom:8px">Now: <b class="lx-notr">${esc(cur)}</b></div>` : ''}
        <div class="g">${toHTML('lx-ib', g, T, st, cur)}</div><div class="a"><button type="button" class="btn btn-primary" data-a="ok">Change this item</button><button type="button" class="btn btn-outline" data-a="ty">Other… (type)</button><button type="button" class="btn btn-outline" data-a="no">Cancel</button></div></div>`;
      w.querySelectorAll('[data-f]').forEach(s => s.onchange = () => { setF(st, s.dataset.f, s.value, cur); draw(); });
    };
    draw();
    w.addEventListener('click', async e => {
      const a = e.target === w ? 'no' : (e.target.closest('[data-a]') || { dataset: {} }).dataset.a; if (!a) return;
      if (a === 'ok') { if (!st.b) { toast('Choose the new brand'); return; } w.remove(); if (sw && !swParse(c.brand)) c.brand = `${st.b} ${st.m}`.trim() + (st.c ? ` (${st.c})` : ''); else change([c], st); if (!sw) setBrandPref('rev:' + c.name, st.b); done(); return; }
      w.remove(); if (a !== 'ty') return;
      const v = await lxPrompt('Type the brand:', c.brand || ''); if (v == null) return; c.brand = v.trim(); if (c.brand) setBrandPref('rev:' + c.name, c.brand); done();
    });
  };

  // ---- Save as: the open list stays as it is in My Lists; the copy is opened
  const saved = () => { try { return JSON.parse(localStorage.getItem('lo_saved_lists') || '[]'); } catch (e) { return []; } };
  const free = t => { const S = new Set(saved().map(s => String(s.title).toLowerCase())); let x = t, k = 2; while (S.has(x.toLowerCase())) x = `${t} (${k++})`; return x; };
  const optName = (t, tag) => { const b = String(t).replace(/ – Option \d+( .*)?$/, ''), S = saved().map(s => String(s.title)); let k = 2; while (S.some(x => x.startsWith(`${b} – Option ${k}`))) k++; return `${b} – Option ${k}` + (tag ? ` ${tag}` : ''); };
  window.lxSaveAs = async function (tag) {
    if (!cart.length) { toast('List is empty'); return false; }
    autoSaveListSnapshot();
    const from = window._activeSavedListTitle, v = await lxPrompt('Save as – name of the new list:', optName(from, tag)); if (!v || !v.trim()) return false;
    const t = free(v.trim());
    window._activeSavedListTitle = t; window._currentDocNo = '';   // its own number when it is sent
    autoSaveListSnapshot(); if (!saved().some(s => s.title === t)) { window._activeSavedListTitle = from; toast('Not saved. The phone storage may be full.'); return false; }
    try { renderSavedLists(); } catch (e) { } updateCartUI(); toast('New list opened: ' + t); return true;
  };
  const _save = saveCurrentList; saveCurrentList = function (asNew) { return asNew ? lxSaveAs() : _save.apply(this, arguments); };
  window.saveAsNewFromSaved = async function (i) {
    const s = saved()[i]; if (!s) return;
    const v = await lxPrompt('Save as – name of the new list:', optName(s.title)); if (!v || !v.trim()) return;
    const n = JSON.parse(JSON.stringify(s)); ['kind', 'docNo', 'sentAt', 'sentTo', 'sharedTo'].forEach(k => delete n[k]);
    Object.assign(n, { title: free(v.trim()), sent: false, ts: Date.now(), date: new Date().toLocaleDateString('en-IN') });
    const L = saved(); L.unshift(n); try { localStorage.setItem('lo_saved_lists', JSON.stringify(L)); } catch (e) { toast('Not saved. The phone storage may be full.'); return; }
    renderSavedLists(); if ($('mylists-modal') && $('mylists-modal').classList.contains('open')) renderMyLists(); toast('Saved: ' + n.title);
  };
  const _row = mlRow; mlRow = function (s, i) { return _row.apply(this, arguments).replace(/(<button[^>]*onclick="mlCopy\(\d+\)">)Copy(<\/button>)/, `<button type="button" class="btn btn-sm btn-outline" onclick="saveAsNewFromSaved(${i})">📄 Save as</button>$1Copy for new customer$2`); };
  { const b = $('sent-continue'); if (b) { const n = document.createElement('button'); n.type = 'button'; n.id = 'sent-saveas'; n.className = 'btn btn-outline btn-block'; n.style.marginTop = '8px'; n.textContent = '📄 Save as (make a second option)'; n.onclick = async () => { closeSent(); await lxSaveAs(); }; b.before(n); } }

  try { Object.assign(LX_ML_UI, {
    'In this list': 'ഈ ലിസ്റ്റിൽ', 'New brand': 'പുതിയ ബ്രാൻഡ്', 'Choose…': 'തിരഞ്ഞെടുക്കുക…', 'Model': 'മോഡൽ', 'Same colour': 'അതേ കളർ', 'Same type': 'അതേ ടൈപ്പ്', 'Change this list': 'ഈ ലിസ്റ്റിൽ മാറ്റുക',
    '📄 Save as new list & change': '📄 Save as ചെയ്ത് മാറ്റുക', 'Save as keeps this list and makes a second option with the new brand.': 'Save as: ഈ ലിസ്റ്റ് അങ്ങനെ തന്നെ ഇരിക്കും; പുതിയ ബ്രാൻഡിൽ രണ്ടാമത്തെ ഓപ്ഷൻ കിട്ടും.',
    'No other brand for this item.': 'ഈ സാധനത്തിന് വേറെ ബ്രാൻഡ് ഇല്ല.', 'Change this item': 'ഈ ഐറ്റം മാറ്റുക', 'Choose the new brand': 'പുതിയ ബ്രാൻഡ് തിരഞ്ഞെടുക്കുക', '📄 Save as': '📄 Save as', '📄 Save as (make a second option)': '📄 Save as (രണ്ടാമത്തെ ഓപ്ഷൻ)', 'Copy for new customer': 'പുതിയ കസ്റ്റമർക്ക് കോപ്പി', 'Save as – name of the new list:': 'Save as – പുതിയ ലിസ്റ്റിന്റെ പേര്:'
  }); } catch (e) { }
  const st = document.createElement('style');
  st.textContent = `.lx-swap .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lx-swap .g label{font-size:12px;font-weight:800;color:#475569;min-width:0;margin:0}.lx-swap .g .w{grid-column:1/-1}.lx-swap .g select{width:100%;margin-top:3px}
   .lx-swap .a{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.lx-swap .a .btn{flex:1 1 140px;height:auto;min-height:44px}`;
  document.head.appendChild(st);
  try { lxSwapRender(); } catch (e) { }
})();
