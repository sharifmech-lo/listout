/* ListOut – all construction in one app, steps 1 and 2 (owner, 25 Dec 2026).
   - "I am": mason, carpenter, painter, tile worker, welder, ceiling worker; more than one can be picked.
   - Home: six groups – Civil, MEP, Wood & hardware, Finishing, Metal & glass, General items. A person sees the groups of his work;
     electricians and plumbers keep their usual home with "More trades" under it.
   - Civil: the page shows the list itself – changing a quantity changes the list. Sand and metal in cu ft (usual) or tonne;
     the two are kept as separate lines and never converted. */
(function () {
 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; };

 // ---------- the civil items ----------
 const BULK = ['cu ft', 'tonne'];
 const SECS = [
  { id: 'cement', tab: 'Cement', t: 'Cement', brands: ['UltraTech', 'Ramco', 'Malabar', 'Dalmia', 'Shankar', 'ACC', 'Chettinad', 'Coromandel'], unit: 'Bags', step: 5, rows: [
   ['Cement PPC', 'സിമന്റ്', ['50 kg bag']], ['Cement OPC 53 Grade', 'സിമന്റ്', ['50 kg bag']], ['Cement OPC 43 Grade', 'സിമന്റ്', ['50 kg bag']]] },
  { id: 'steel', tab: 'Steel', t: 'Steel (TMT)', brands: ['Tata Tiscon', 'JSW Neosteel', 'Vizag', 'SAIL', 'Kairali', 'Kalliyath', 'Minar'], unit: 'Kg', step: 50, rows: [
   ['TMT Steel Bar', 'കമ്പി', ['8 mm', '10 mm', '12 mm', '16 mm', '20 mm', '25 mm', '32 mm']]] },
  { id: 'sand', tab: 'Sand', t: 'Sand', bulk: true, rows: [
   ['M-Sand', 'എം സാൻഡ്', ['Concrete']], ['P-Sand', 'പി സാൻഡ്', ['Plastering']], ['River Sand', 'പുഴമണൽ', ['Normal']]] },
  { id: 'metal', tab: 'Metal', t: 'Metal (Aggregate)', bulk: true, rows: [
   ['Metal (Aggregate)', 'മെറ്റൽ', ['20 mm', '12 mm', '6 mm', '40 mm']]] },
  { id: 'blocks', tab: 'Blocks', t: 'Blocks & Bricks', unit: 'Nos', step: 50, rows: [
   ['Solid Concrete Block', 'സോളിഡ് കട്ട', ['4"', '6"', '8"', '30 x 20 x 10 cm', '35 x 20 x 15 cm']], ['Hollow Concrete Block', 'ഹോളോ കട്ട', ['4"', '6"', '8"', '40 x 20 x 20 cm']],
   ['Laterite Stone', 'വെട്ടുകല്ല്', ['Normal', '35 x 20 x 20 cm']], ['Brick', 'ഇഷ്ടിക', ['Normal']], ['AAC Block', 'എ എ സി കട്ട', ['4"', '6"', '8"']]] },
  // 26 Dec 2026: from a real apartment bill the owner sent, with the names people use in a shop. more = searched only by people who see Civil,
  // so "clamp" or "mesh" from an electrician stays with his own items
  { id: 'rub', tab: 'Rubble & soil', t: 'Rubble & Soil', more: true, unit: 'Load', step: 1, rows: [
   ['Rubble (Granite Stone)', 'കരിങ്കല്ല്', ['Normal']], ['Filling Soil', 'ഫില്ലിംഗ് മണ്ണ്', ['Normal']]] },
  { id: 'shut', tab: 'Shuttering', t: 'Shuttering & Cover Blocks', more: true, unit: 'Nos', step: 1, rows: [
   ['Cover Block (PVC)', 'കവർ ബ്ലോക്ക്', ['20 mm', '25 mm', '40 mm', '50 mm'], 'Nos', 50], ['Cover Block (Cement)', 'സിമന്റ് കവർ ബ്ലോക്ക്', ['20 mm', '25 mm', '40 mm', '50 mm'], 'Nos', 50],
   ['Shuttering Plywood (8 x 4 ft)', 'ഷട്ടറിംഗ് പ്ലൈവുഡ്', ['12 mm', '18 mm'], 'Sheets'], ['Shuttering Oil', 'ഷട്ടറിംഗ് ഓയിൽ', ['Normal'], 'Litre', 5]] },
  { id: 'plas', tab: 'Plaster items', t: 'Plaster Items', more: true, unit: 'Nos', step: 1, rows: [
   ['Corner Bead (GI)', 'കോർണർ ബീഡ്', ['Normal'], 'Lengths', 5], ['Plaster Mesh (Fibre)', 'പ്ലാസ്റ്റർ മെഷ്', ['150 mm'], 'Rolls'], ['Chicken Mesh', 'ചിക്കൻ മെഷ്', ['Normal'], 'Rolls'],
   ['Door Clamp (Hold Fast)', 'ഡോർ ക്ലാമ്പ് / ഹോൾഡ് ഫാസ്റ്റ്', ['Normal'], 'Nos', 6]] },
  { id: 'wprf', tab: 'Waterproofing', t: 'Waterproofing', more: true, brands: ['Dr. Fixit', 'Fosroc', 'Sika', 'Roff', 'CICO'], unit: 'Nos', step: 1, rows: [
   ['Waterproof Compound (for Cement)', 'വാട്ടർപ്രൂഫ് കോമ്പൗണ്ട്', ['1 L', '5 L', '20 L']], ['Waterproof Coating', 'വാട്ടർപ്രൂഫ് കോട്ടിംഗ്', ['1 L', '5 L', '20 L']]] }
 ];
 const BULK_NAMES = new Set(SECS.filter(s => s.bulk).flatMap(s => s.rows.map(r => r[0])));
 const MORE = new Set(SECS.filter(s => s.more).flatMap(s => s.rows.map(r => r[0])));
 const CIVIL_NAMES = new Set(SECS.flatMap(s => s.rows.map(r => r[0])));

 // every group's sections: civil here, the others in lib/trade-items.js
 const PAGES = Object.assign({ Civil: SECS }, window.LO_TRADE_ITEMS || {}), SEC = {}, GROUP_OF = {};
 Object.entries(PAGES).forEach(([g, L]) => L.forEach(s => { SEC[s.id] = s; s.rows.forEach(r => { GROUP_OF[r[0]] = g; }); }));
 const base = n => String(n || '').replace(/\s*\[.*$/, '');
 // in the catalogue too: found by search, voice and the review page. Civil for everyone; the other groups only for people who see that
 // group on Home, so that an electrician's search and voice stay as they were
 const inCat = new Set(), HW_ML = [['തൂമ്പ', 'spade'], ['പിക്കാസ്', 'pickaxe'], ['കമ്പിപ്പാര', 'crowbar'], ['വെട്ടുകത്തി', 'chopping knife'], ['അരിവാൾ', 'sickle'], ['കോടാലി', 'axe'], ['ചങ്ങല', 'chain'], ['മുള്ളുകമ്പി', 'barbed wire'], ['ടാർപ്പായ', 'tarpaulin'], ['ചകിരിക്കയർ', 'coir rope'], ['കൈവാൾ', 'hand saw'], ['ചിന്തേര്', 'jack plane'], ['കരണ്ടി', 'trowel'], ['തൂക്കുകട്ട', 'plumb bob'], ['ഉന്തുവണ്ടി', 'wheelbarrow'], ['ഹെൽമെറ്റ്', 'helmet'], ['പ്ലയർ', 'plier'], ['സ്പാനർ', 'spanner'], ['ഏണി', 'ladder'], ['വിജാഗിരി', 'hinge']];
 function toCatalog(g, more) {
  const key = g + (more ? '+' : ''); if (inCat.has(key) || !PAGES[g]) return; inCat.add(key); const has = new Set(CATALOG.map(i => i.name.toLowerCase()));
  PAGES[g].filter(s => !!s.more === !!more).forEach(s => s.rows.forEach(([name, ml, sizes, unit], i) => { if (has.has(name.toLowerCase())) return; CATALOG.push(Object.assign({ id: `${g === 'Civil' ? 'cv' : 'at'}-${s.id}-${i}`, cat: g, secGroup: (g === 'Civil' ? '🧱 ' : '') + s.t, name, ml, sizes, defaultQty: 0, unit: s.bulk ? BULK[0] : unit || s.unit },
   s.brands ? { brands: ['', ...s.brands] } : { brands: [''], noBrand: true, noCustomBrand: true }, s.bulk ? { unitOptions: BULK } : {})); }));
  if (g === 'Wood') try { HW_ML.forEach(x => { if (!V119_ML.some(y => y[0] === x[0])) V119_ML.push(x); }); } catch (e) { }
  try { _v47Idx = null; } catch (e) { }
 }
 toCatalog('Civil');
 try { [['സിമന്റ്', 'cement'], ['സിമൻറ്', 'cement'], ['സിമൻ്റ്', 'cement'], ['കമ്പി', 'tmt steel bar'], ['പുഴമണൽ', 'river sand'], ['മണൽ', 'sand'], ['എം സാൻഡ്', 'm-sand'], ['പി സാൻഡ്', 'p-sand'], ['വെട്ടുകല്ല്', 'laterite'], ['ഇഷ്ടിക', 'brick'], ['കട്ട', 'block']]
  .forEach(x => { if (!V119_ML.some(y => y[0] === x[0])) V119_ML.push(x); }); } catch (e) { }
 try { _v47Idx = null; } catch (e) { }
 // hardware shop items never push out what was found before: "drill" still gives the drill bits first, "tube" the tube light.
 // They come first only when nothing else has the words asked for ("chain", "plier") or the name is exactly what was asked
 { const HW = new Set((PAGES.Wood || []).filter(s => s.part).flatMap(s => s.rows.map(r => r[0]))), isH = r => r.kind === 'item' && r.e && HW.has(r.e.name), _s = v47Search;
  v47Search = function (qRaw) {
   const res = _s.apply(this, arguments); if (!res.some(isH) || !_v47Idx) return res;
   const all = _v47Idx, li = window.LOV && LOV.data && LOV.data.items, no = L => L.filter(e => !HW.has(e.name)); let old = [];
   try { _v47Idx = no(all); if (li) LOV.set({ items: no(li) }); old = _s.apply(this, arguments); } finally { _v47Idx = all; if (li) LOV.set({ items: li }); }
   let q = String(qRaw || ''); if (/[\u0D00-\u0D7F]/.test(q)) { try { q = v119MlToEn(q); } catch (e) { } }
   const w = q.toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 1 && !/^\d/.test(x)), nm = r => ' ' + String(r.e && r.e.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
   const good = r => w.length && w.every(x => nm(r).includes(' ' + x)), H = res.filter(isH), exact = H.filter(r => nm(r).trim() === q.toLowerCase().trim()), G = old.filter(good);
   const out = [...exact, ...G, ...H.filter(r => !exact.includes(r))], src = G.length ? old : res;   // nothing else has the words: the usual answer
   if (!G.length) { const r0 = res.filter(r => !out.includes(r)); out.push(...r0); } else out.push(...old.filter(r => !good(r)));
   ['_more', '_qty', '_fix'].forEach(k => { if (src[k] != null) out[k] = src[k]; }); return out;
  }; }
 // "cement", "kambi", "manal": the building material comes first; "solvent cement" is left as it was
 { const _s = v47Search; v47Search = function (qRaw) {
  let q = String(qRaw || ''); if (/[\u0D00-\u0D7F]/.test(q)) { try { q = v119MlToEn(q); } catch (e) { } }
  const q2 = q.replace(/\bkambi\b/i, 'tmt steel bar').replace(/\bmanal\b/i, 'sand').replace(/\bvettukall?u?\b/i, 'laterite'), res = _s.call(this, q2 === q ? qRaw : q2);
  const w = q2.toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 1 && !/^\d/.test(x)); if (!w.length) return res;
  const top = CATALOG.filter(i => i.cat === 'Civil' && !MORE.has(i.name) && w.every(x => (' ' + i.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ')).includes(' ' + x))).map(i => i.name); if (!top.length) return res;
  const have = res.filter(r => r.kind === 'item' && top.includes(r.e.name)), miss = top.filter(n => !have.some(r => r.e.name === n)).map(n => _v47Idx.find(e => e.name === n)).filter(Boolean).map(e => ({ kind: 'item', e, size: '' }));
  return [...have, ...miss, ...res.filter(r => !have.includes(r))];
 }; }

 // cu ft and tonne of the same item are two lines, never added together
 const bulkPut = (e, add) => { const c = cart.find(c => c.name === e.name && c.size === e.size && c.brand === e.brand && c.unit === e.unit); if (c) c.qty = add ? Number(((+c.qty || 0) + (+e.qty || 0)).toFixed(2)) : e.qty; else cart.push(e); };
 { const _u = upsertCart; upsertCart = function (e) { if (!e || !BULK_NAMES.has(e.name)) return _u.apply(this, arguments); bulkPut(e, true); updateCartUI(); renderInlineCardLists(); }; }
 { const _r = lxReplaceEntry; lxReplaceEntry = function (e) { if (!e || !BULK_NAMES.has(e.name)) return _r.apply(this, arguments); bulkPut(e, false); }; }

 // ---------- work and groups ----------
 const NEW_JOBS = [['Mason', '🧱'], ['Carpenter', '🪚'], ['Painter', '🖌️'], ['Tile worker', '◻️'], ['Welder', '🔥'], ['Ceiling worker', '🔲']];
 NEW_JOBS.forEach(([j]) => { if (!LX_JOBS.includes(j)) LX_JOBS.push(j); });
 const GROUPS = [
  ['Civil', '🧱', 'Civil', 'Cement, steel, sand, blocks'],
  ['MEP', '⚡', 'MEP', 'Electrical, plumbing'],
  ['Wood', '🚪', 'Wood & hardware', 'Plywood, hinges, tools'],
  ['Finishing', '🖌️', 'Finishing', 'Paint, tiles, false ceiling'],
  ['Metal', '🏠', 'Metal & glass', 'Fabrication, aluminium, roofing'],
  ['General', '🧰', 'General items', 'Tools, screws, tape']
 ];
 const OWN = ['Civil', 'Wood', 'Finishing', 'Metal'];   // groups with a page of this file
 const BY_JOB = { 'Mason': ['Civil'], 'Carpenter': ['Wood'], 'Painter': ['Finishing'], 'Tile worker': ['Finishing'], 'Ceiling worker': ['Finishing'], 'Welder': ['Metal'], 'Contractor': GROUPS.map(g => g[0]) };
 function jobs() {
  let p = {}; try { p = JSON.parse(ls('lo_user_prof2') || '{}') || {}; } catch (e) { }
  const j = lxJob(p.job); return Array.isArray(p.jobs) && p.jobs.includes(j) ? p.jobs : [j];
 }
 function myGroups() {
  if (ls('lo_more_trades') === '1') return GROUPS.map(g => g[0]);
  const s = new Set(CV ? [] : ['General']); jobs().forEach(j => (BY_JOB[j] || ['MEP']).forEach(g => s.add(g)));
  return GROUPS.map(g => g[0]).filter(g => s.has(g));
 }
 const CV = !!window.LO_CIVIL;   // the test version: these trades alone, no electrical, plumbing or general items
 if (CV) { GROUPS.splice(0, GROUPS.length, ...GROUPS.filter(g => !['MEP', 'General'].includes(g[0]))); BY_JOB.Contractor = GROUPS.map(g => g[0]); LX_JOBS.splice(0, LX_JOBS.length, ...NEW_JOBS.map(j => j[0]), 'Contractor'); const _j = lxJob; lxJob = j => LX_JOBS.includes(_j(j)) ? _j(j) : 'Contractor'; }
 const usual = () => { const g = myGroups(); return g.length === 2 && g.includes('MEP'); };   // electrician, plumber, MEP firm: home as before
 let openMep = false;
 const group = () => { if (!window._tradeExplicitlySelected) return openMep ? 'MEP' : ''; return /^(Electrical|Plumbing|Both)$/.test(activeTrade) ? 'MEP' : activeTrade; };

 // ---------- "I am": more than one ----------
 (function who() {
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', who); return; }
  const w = document.getElementById('lxw-who'); if (!w) return;
  const mep = w.querySelector('.lxw-mep');
  if (CV) { mep.style.display = 'none'; w.querySelectorAll('[data-w=Electrician],[data-w=Plumber]').forEach(b => { b.style.display = 'none'; }); }
  NEW_JOBS.forEach(([j, ic]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.w = j; b.innerHTML = `<span>${ic}</span>${j}`; w.insertBefore(b, mep); });
  const hint = document.createElement('div'); hint.style.cssText = 'grid-column:1/-1;font-size:12px;color:#64748b'; hint.textContent = 'You can pick more than one.'; w.insertBefore(hint, w.firstChild);
  const pick = new Set(CV && !ls('lo_user_prof2') ? [] : jobs().filter(j => j !== 'Electrician & Plumber')); if (jobs().includes('Electrician & Plumber') && ls('lo_user_prof2')) { pick.add('Electrician'); pick.add('Plumber'); }
  const paint = () => w.querySelectorAll('button[data-w]').forEach(b => { const on = pick.has(b.dataset.w); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  let sync = false, last = '';
  w.addEventListener('click', e => {
   const b = e.target.closest('button[data-w]'); if (!b || b.dataset.w === 'staff') return; const j = b.dataset.w;
   if (!sync) { if (pick.has(j)) pick.delete(j); else pick.add(j); }
   last = j; paint();
  });
  paint();
  const _s = submitLogin;
  submitLogin = function () {
   const L = LX_JOBS.filter(j => pick.has(j));
   if (L.length) {
    // the main work (sent with lists) is the first one picked in the usual order
    if (last !== L[0]) { sync = true; try { w.querySelector(`button[data-w="${L[0]}"]`).click(); } finally { sync = false; } }
    try { const p = JSON.parse(ls('lo_user_prof2') || 'null') || { email: '', gst: '', upi: '', bank: '', custom: [], inv: { gst: true, upi: true } }; p.jobs = L; ls('lo_user_prof2', JSON.stringify(p)); } catch (e) { }
   }
   return _s.apply(this, arguments);
  };
 })();

 // ---------- home ----------
 const css = document.createElement('style');
 css.textContent = `.at-hide{display:none!important}
 #at-groups{margin:0 0 10px}#at-groups h2{margin:4px 2px 8px;font-size:16px;font-weight:900;color:#0f172a}
 .at-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .at-grid button{min-height:96px;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:8px;text-align:left;padding:12px;border:1.5px solid #cbd5e1;border-radius:14px;background:#fff;color:#0f172a;cursor:pointer;font-family:inherit}
 .at-grid button.on{border-color:#c2410c;background:#fff7ed}
 .at-grid i{font-style:normal;font-size:24px;line-height:1}.at-grid b{display:block;font-size:15.5px;font-weight:900;line-height:1.25}.at-grid small{display:block;margin-top:2px;font-size:12.5px;line-height:1.35;color:#475569}
 .at-more{display:block;width:100%;min-height:44px;margin:0 0 10px;border:1.5px dashed #94a3b8;border-radius:12px;background:#fff;color:#334155;font:800 14px inherit;font-family:inherit;cursor:pointer}
 #at-groups .at-more{margin:8px 0 0}
 #at-page{margin:0 0 12px;color:#0f172a}
 .at-tabs{display:flex;gap:6px;overflow-x:auto;padding:2px 0 10px}.at-tabs button{flex:1 0 auto;min-height:44px;padding:0 12px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer}
 .at-tabs button.on{background:#0f172a;border-color:#0f172a;color:#fff}
 .at-sec{background:#fff;border:1.5px solid #cbd5e1;border-radius:14px;padding:10px 12px 4px;margin-bottom:10px}
 .at-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:8px}.at-h h3{margin:0;font-size:15.5px;font-weight:900}
 .at-h select{width:auto;max-width:58%;min-height:44px;font-size:16px;padding:0 8px;border:1.5px solid #94a3b8;border-radius:10px;background:#fff;color:#0f172a}
 .at-u{display:flex;gap:6px}.at-u button{min-height:44px;min-width:74px;border:2px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font-weight:800;font-size:14px;font-family:inherit;cursor:pointer}.at-u button.on{border-color:#c2410c;background:#fff7ed}
 .at-parts{margin:2px 0 10px}.at-parts button{flex:1}
 .at-r{display:flex;align-items:center;gap:6px;padding:8px 0;border-top:1px solid #e2e8f0}.at-r>div{flex:1;min-width:0}.at-r b{display:block;font-size:15px;line-height:1.25}.at-r small{display:block;font-size:12.5px;line-height:1.4;color:#475569}.at-r small.al{color:#9a3412;font-weight:800}
 .at-r>button{flex:none;width:44px;height:44px;padding:0;border:1.5px solid #94a3b8;border-radius:12px;background:#fff;color:#0f172a;font-size:22px;font-weight:700;cursor:pointer}
 .at-r label{flex:none;width:62px;margin:0;text-align:center;font-size:12px;font-weight:600;color:#475569;text-transform:none;letter-spacing:0}.at-r label input::-webkit-inner-spin-button,.at-r label input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}.at-r label input{appearance:textfield;-moz-appearance:textfield;display:block;width:100%;height:32px;margin:0;padding:0 2px;text-align:center;font-size:16px;font-weight:800;border:0;border-bottom:1.5px solid #94a3b8;border-radius:0;background:transparent;color:#0f172a}
 .at-r.in label input{border-color:#c2410c;color:#9a3412}
 .at-ops{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding-bottom:10px}.at-ops>div:only-child{grid-column:1/-1}.at-ops label{display:block;margin:0 0 3px;font-size:12.5px;font-weight:700;color:#475569;text-transform:none;letter-spacing:0}.at-ops input,.at-ops select{width:100%;min-height:44px;font-size:16px;padding:0 8px}
 .at-own summary{min-height:44px;margin:-12px;padding:12px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#9a3412;cursor:pointer;list-style:none}.at-own summary::-webkit-details-marker{display:none}.at-own[open] summary{margin-bottom:0}
 .at-own{background:#fff;border:1.5px solid #cbd5e1;border-radius:14px;padding:12px}.at-own p{margin:0 0 10px;font-size:14px;line-height:1.45;color:#334155}
 .at-own label{text-transform:none;letter-spacing:0;display:block;margin:0 0 4px;font-size:13px;font-weight:700;color:#475569}.at-own input,.at-own select{width:100%;min-height:44px;font-size:16px;margin-bottom:10px}`;
 document.head.appendChild(css);
 // the test version: nothing for electrical or plumbing work, and a line on top that says what this is
 if (CV) {
  const c = document.createElement('style');
  c.textContent = `.lo-inst,#lx-tut-home,#home-hero-banner,#ready-templates-card,#lx-mybr-tools,#lx-wn-tools,#lx-tut-list,.cv-off,[data-calc=Electrical],[data-calc=Plumbing],#pj-ss,[data-ppe],#lx-ph .how,#lx-ph *:has(+#pj-ss){display:none!important}
 [data-calc=Civil]{grid-column:1/-1}
 #cv-top{background:#7c2d12;color:#fff;font:700 13.5px/1.4 system-ui,sans-serif;padding:8px 14px;text-align:center}#cv-top a{color:#fed7aa;white-space:nowrap}`;
  document.head.appendChild(c); document.title = 'ListOut Civil – test version';
  const go = () => {
   document.querySelectorAll('#wk-pane-tools .tp-hdr').forEach(h => { if (/Tutorials|Load → Amps|Wire size|Pump size/.test(h.textContent)) for (let x = h; x && (x === h || !x.classList.contains('tp-hdr')) && !/^lx-/.test(x.id); x = x.nextElementSibling) x.classList.add('cv-off'); });
   const h = document.querySelector('header'), d = document.createElement('div'), m = window.lxLang && lxLang() === 'ml'; d.id = 'cv-top'; d.className = 'no-print lx-notr notranslate';
   d.innerHTML = `${m ? 'സിവിൽ, മറ്റ് പണികൾ – ടെസ്റ്റ് പതിപ്പ്' : 'Civil and other trades – test version'} · <a href="?only=off">${m ? 'സാധാരണ ListOut' : 'Usual ListOut'}</a>`; if (h) h.after(d);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
 }

 function groupsHtml() {
  const on = group();
  return `<h2>What do you need?</h2><div class="at-grid">${GROUPS.filter(g => myGroups().includes(g[0])).map(([id, ic, t, d]) => `<button type="button" data-atg="${id}" class="${on === id ? 'on' : ''}" aria-pressed="${on === id}"><i aria-hidden="true">${ic}</i><span><b>${t.replace('&', '&amp;')}</b><small>${d}</small></span></button>`).join('')}</div>` +
   (ls('lo_more_trades') === '1' ? '<button type="button" class="at-more" data-atmore="0">Show only my trades</button>' : myGroups().length < GROUPS.length ? '<button type="button" class="at-more" data-atmore="1">＋ More trades</button>' : '');
 }
 function pick(g) {
  if (g === 'MEP') {
   openMep = true;
   if (group() !== 'MEP') { window._tradeExplicitlySelected = false; ['electrical', 'plumbing', 'general'].forEach(t => { const b = document.getElementById('trade-' + t); if (b) b.classList.remove('active'); }); }
   syncFlowVisibility(); show(document.getElementById('trade-bar')); return;
  }
  openMep = false; selectTrade(g); show(OWN.includes(g) ? document.getElementById('at-page') : document.getElementById('post-customer-catalog-area'));
 }
 const show = el => { if (el) setTimeout(() => { const r = el.getBoundingClientRect(); if (r.height) window.scrollTo({ top: r.top + window.scrollY - 84, behavior: 'smooth' }); }, 80); };

 function place() {
  const tb = document.getElementById('trade-bar'); if (!tb) return;
  let g = document.getElementById('at-groups'), m = document.getElementById('at-more0'), p = document.getElementById('at-page');
  if (!g) {
   g = document.createElement('div'); g.id = 'at-groups'; g.className = 'no-print'; tb.before(g);
   m = document.createElement('button'); m.type = 'button'; m.id = 'at-more0'; m.className = 'at-more no-print'; m.dataset.atmore = '1'; m.textContent = '＋ More trades'; tb.after(m);
   p = document.createElement('div'); p.id = 'at-page'; p.className = 'no-print'; m.after(p);
  }
  myGroups().forEach(g => { toCatalog(g); if (g === 'Civil') toCatalog(g, true); });
  const started = isCustomerSetupComplete(), own = started && window._tradeExplicitlySelected && OWN.includes(activeTrade);
  g.style.display = started && !usual() ? '' : 'none'; if (started && !usual()) g.innerHTML = groupsHtml();
  m.style.display = started && usual() ? '' : 'none';
  tb.classList.toggle('at-hide', started && !usual() && group() !== 'MEP');
  const gb = document.getElementById('trade-general'); if (gb) { gb.classList.toggle('at-hide', !usual()); tb.style.setProperty('grid-template-columns', usual() ? 'repeat(3,minmax(0,1fr))' : 'repeat(2,minmax(0,1fr))', 'important'); }   // General items is one of the six groups
  p.style.display = own ? '' : 'none';
  if (own) { const b = document.getElementById('post-customer-catalog-area'); if (b) b.style.display = 'none'; paint(); }
 }
 { const _f = syncFlowVisibility; syncFlowVisibility = function () { const r = _f.apply(this, arguments); try { place(); } catch (e) { console.error(e); } return r; }; }
 { const _g = getTradeItems; getTradeItems = function () { return OWN.includes(activeTrade) ? CATALOG.filter(i => i.cat === activeTrade) : _g.apply(this, arguments).filter(i => !PAGES[i.cat]); }; }
 { const _c = coForgetList; coForgetList = function () { return window._tradeExplicitlySelected && activeTrade === 'Civil' && cart.length && cart.every(c => CIVIL_NAMES.has(c.name)) ? [] : _c.apply(this, arguments); }; }   // no tape and screws reminder for a cement order

 // ---------- the civil page ----------
 const S = { tabs: { Civil: 'All' }, opt: {}, unit: BULK.includes(ls('lo_bulk_unit')) ? ls('lo_bulk_unit') : BULK[0], brand: {} };
 try { S.brand = JSON.parse(ls('lo_civil_brand') || '{}') || {}; } catch (e) { }
 try { S.opt = JSON.parse(ls('lo_trade_opt') || '{}') || {}; } catch (e) { }
 const tabOf = g => S.tabs[g] || PAGES[g][0].tab;
 const optVal = (s, o) => { const v = (S.opt[s.id] || {})[o.k]; return v == null ? o.d || '' : v; };
 const full = (s, name) => name + (s.opts || []).map(o => optVal(s, o)).filter(Boolean).map(v => ` [${v}]`).join('');
 const secUnit = (s, r) => s.bulk ? S.unit : r && r[3] || s.unit, secStep = (s, r) => s.bulk ? (S.unit === 'tonne' ? 1 : 50) : r && r[4] || s.step, secBrand = s => s.brands ? (S.brand[s.id] || '') : '';
 const sizeIs = (c, n, z) => c.size === z || z === 'Normal' && (!CIVIL_NAMES.has(n) || MORE.has(n)) && (!c.size || c.size === '-');
 const same = (c, s, r, size) => c.name === full(s, r[0]) && sizeIs(c, r[0], size) && (c.brand || '') === secBrand(s) && c.unit === secUnit(s, r);
 const num = v => { const n = parseFloat(v); return n > 0 ? Number(n.toFixed(2)) : 0; };
 const tags = n => (String(n).match(/\[[^\]]*\]/g) || []).map(x => x.slice(1, -1)).join(', ');
 function others(s, r, size) { return cart.filter(c => base(c.name) === r[0] && sizeIs(c, r[0], size) && !same(c, s, r, size)).map(c => [`${c.qty} ${c.unit}`, c.brand, tags(c.name)].filter(Boolean).join(' ')).join(' + '); }
 function headHtml(s) {
  const br = s.brands ? `<select data-atb="${s.id}" aria-label="${esc(s.t)} brand"><option value="">Any brand</option>${[...new Set([...s.brands, secBrand(s)])].filter(Boolean).map(b => `<option ${b === secBrand(s) ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>` : '';
  if (s.bulk) return `<div class="at-h"><h3>${esc(s.t)}</h3><div class="at-u">${BULK.map(u => `<button type="button" data-atu="${u}" class="${S.unit === u ? 'on' : ''}" aria-pressed="${S.unit === u}">${u}</button>`).join('')}</div></div>`;
  const op = (s.opts || []).map(o => { const v = optVal(s, o), id = `at-o-${s.id}-${o.k}`; return `<div><label for="${id}">${esc(o.l)}</label>${o.text ? `<input id="${id}" data-ato="${s.id}|${o.k}" value="${esc(v)}" autocomplete="off">`
   : `<select id="${id}" data-ato="${s.id}|${o.k}">${o.d ? '' : '<option value="">Any</option>'}${o.v.map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>`}</div>`; }).join('');
  return `<div class="at-h"><h3>${esc(s.t)}</h3>${br}</div>${op ? `<div class="at-ops">${op}</div>` : ''}`;
 }
 function pageHtml(g) {
  const A = PAGES[g], tab = tabOf(g), parts = [...new Set(A.map(s => s.part || ''))], cur = (A.find(s => s.tab === tab) || {}).part || '', L = A.filter(s => tab === 'All' || (s.part || '') === cur), tabs = g === 'Civil' ? ['All', ...L.map(s => s.tab)] : L.map(s => s.tab);
  return (parts.length > 1 ? `<div class="at-u at-parts">${parts.map(p => `<button type="button" data-atp="${esc(p)}" class="${p === cur ? 'on' : ''}" aria-pressed="${p === cur}">${esc(p || 'Wood work')}</button>`).join('')}</div>` : '') + `<div class="at-tabs">${tabs.map(t => `<button type="button" data-att="${esc(t)}" class="${tab === t ? 'on' : ''}" aria-pressed="${tab === t}">${esc(t)}</button>`).join('')}</div>` +
   L.filter(s => tab === 'All' || tab === s.tab).map(s => `<section class="at-sec">${headHtml(s)}` +
    s.rows.map((row, r) => row[2].map((z, k) => {
     const [name, ml, sizes] = row, c = cart.find(c => same(c, s, row, z)), q = c ? c.qty : 0, o = others(s, row, z), key = `${s.id}|${r}|${k}`, t = sizes.length > 1 ? `${name} ${z}` : name, u = secUnit(s, row);
     return `<div class="at-r${q ? ' in' : ''}"><div><b>${esc(name)}${sizes.length > 1 ? ` <span style="white-space:nowrap">${esc(z)}</span>` : ''}</b><small class="lx-notr">${esc(ml)}${sizes.length > 1 || z === 'Normal' ? '' : ' · ' + esc(z)}</small>${o ? `<small class="al">${window.lxLang && lxLang() === 'ml' ? 'ലിസ്റ്റിൽ ഇതും ഉണ്ട്' : 'Also in list'}: ${esc(o)}</small>` : ''}</div>
      <button type="button" data-atq="${key}" data-d="-1" aria-label="Less ${esc(t)}">−</button><label><input type="number" inputmode="decimal" min="0" value="${q || ''}" placeholder="0" data-ati="${key}" aria-label="${esc(t)}, ${esc(u)}"><span>${esc(u)}</span></label><button type="button" data-atq="${key}" data-d="1" aria-label="More ${esc(t)}">+</button></div>`;
    }).join('')).join('') + '</section>').join('');
 }
 let saveT = 0;
 const at = key => { const [id, r, k] = key.split('|'), s = SEC[id], row = s.rows[+r]; return { s, row, z: row[2][+k] }; };
 function setQty(key, q) {
  const { s, row, z } = at(key), i = cart.findIndex(c => same(c, s, row, z));
  if (q > 0) { if (i >= 0) cart[i].qty = q; else cart.push({ name: full(s, row[0]), brand: secBrand(s), size: z === 'Normal' && (!CIVIL_NAMES.has(row[0]) || MORE.has(row[0])) ? '-' : z, qty: q, unit: secUnit(s, row), diagram: '' }); } else if (i >= 0) cart.splice(i, 1);
  updateCartUI(); try { renderInlineCardLists(); } catch (e) { }
  clearTimeout(saveT); saveT = setTimeout(autoSaveListSnapshot, 400);
 }
 const getQty = key => { const { s, row, z } = at(key), c = cart.find(c => same(c, s, row, z)); return c ? +c.qty || 0 : 0; };
 // for the calculators (lib/trade-calc.js): [section, item, size, quantity] with the brand and options chosen on the page.
 // sand and metal are worked out in cu ft
 const rowOf = (id, name) => SEC[id].rows.find(r => r[0] === name);
 window.loTradeUnit = (id, name) => SEC[id].bulk ? BULK[0] : secUnit(SEC[id], rowOf(id, name));
 // the app's translator blanks Malayalam that is typed in the code: mark the question so that it is left as it is
 function ask(m, b) { const r = lxChoice(m, b), w = [...document.querySelectorAll('.lx-choice')].pop(); if (w) w.classList.add('lx-notr'); return r; }
 // cement and sand come from more than one calculator: adding to what is there is the first choice, replacing the second
 window.loTradeAdd = async rows => {
  const E = rows.map(([id, name, size, qty]) => ({ name: full(SEC[id], name), brand: secBrand(SEC[id]), size, qty, unit: loTradeUnit(id, name), diagram: '' })), old = E.filter(e => cart.some(c => c.name === e.name && c.size === e.size && (c.brand || '') === (e.brand || '') && c.unit === e.unit)), M = window.lxLang && lxLang() === 'ml';
  let k = 0; if (old.length) { const t = [...new Set(old.map(e => e.name))].join(', '); k = await ask(M ? `ലിസ്റ്റിൽ ഇപ്പോൾ തന്നെ ഉണ്ട്: ${t}` : `Already in the list: ${t}`, [{ label: M ? 'ഉള്ളതിനോട് കൂട്ടുക (മറ്റൊരു പണി)' : 'Add to it (another work)', cls: 'btn-primary' }, { label: M ? 'പഴയതിന് പകരം ഇത്' : 'Use this instead of the old' }, { label: M ? 'റദ്ദാക്കുക' : 'Cancel' }]); if (k !== 0 && k !== 1) return false; }
  E.forEach(e => k === 1 ? lxReplaceEntry(e) : upsertCart(e));
  updateCartUI(); try { renderInlineCardLists(); } catch (e) { } autoSaveListSnapshot(); return true;
 };
 addEventListener('pagehide', () => { if (saveT) { clearTimeout(saveT); saveT = 0; if (cart.length) autoSaveListSnapshot(); } });

 // ---------- an item that is not on the page: type it ----------
 const UNITS = ['Nos', 'Kg', 'Litre', 'Sheets', 'Sq ft', 'Running ft', 'Box', 'Bags', 'Meters', 'Packet', 'Set'];
 function ownHtml(g) {
  return `<details class="at-own"><summary>＋ Add another item</summary>
   <label for="at-n">Item</label><input id="at-n" autocomplete="off"><label for="at-s">Size / type / brand</label><input id="at-s" autocomplete="off">
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label for="at-q">Quantity</label><input id="at-q" type="number" inputmode="decimal" min="0"></div><div><label for="at-u">Unit</label><select id="at-u">${UNITS.map(u => `<option>${u}</option>`).join('')}</select></div></div>
   <button type="button" class="btn btn-primary btn-block" data-atadd="1">+ Add to List</button></details>`;
 }
 async function addTyped() {
  const g = id => document.getElementById(id), name = g('at-n').value.trim(), q = num(g('at-q').value);
  if (!name) { toast('Type the item name'); g('at-n').focus(); return; } if (!q) { toast('Enter the quantity'); g('at-q').focus(); return; }
  if (!(await lxPutEntries([{ name, brand: '', size: g('at-s').value.trim() || '-', qty: q, unit: g('at-u').value, grp: activeTrade }], name))) return;
  g('at-n').value = g('at-s').value = g('at-q').value = ''; g('at-n').focus(); toast('Added: ' + name);
 }

 let shown = '';
 function paint() {
  const p = document.getElementById('at-page'); if (!p) return;
  const g = activeTrade; let L = p.querySelector('#at-list');
  if (!L || shown !== g) { p.innerHTML = '<div id="at-calc"></div><div id="at-list"></div>' + ownHtml(g); L = p.querySelector('#at-list'); }   // typed text is not wiped when the list changes
  if (window.loTradeCalc) loTradeCalc(p.querySelector('#at-calc'), g, tabOf(g));
  const a = document.activeElement; if (shown === g && a && L.contains(a) && a.tagName === 'INPUT') return;   // not while typing
  const T = L.querySelector('.at-tabs'), x = T && shown === g ? T.scrollLeft : 0; L.innerHTML = pageHtml(g); shown = g; L.querySelector('.at-tabs').scrollLeft = x;
 }
 const visible = () => { const p = document.getElementById('at-page'); return p && p.style.display !== 'none'; };
 { const _u = updateCartUI; updateCartUI = function () { const r = _u.apply(this, arguments); try { if (visible()) paint(); } catch (e) { } return r; }; }   // changed on another screen
 document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-atg],[data-atmore],[data-atp],[data-att],[data-atu],[data-atq],[data-atadd]'); if (!b) return; const d = b.dataset;
  if (d.atg) return pick(d.atg);
  if (d.atmore) { ls('lo_more_trades', d.atmore === '1' ? '1' : null); syncFlowVisibility(); show(usual() ? document.getElementById('trade-bar') : document.getElementById('at-groups')); return; }
  if (d.atp != null) { S.tabs[activeTrade] = PAGES[activeTrade].find(s => (s.part || '') === d.atp).tab; paint(); return; }
  if (d.att) { S.tabs[activeTrade] = d.att; paint(); const on = document.querySelector('#at-page .at-tabs .on'); if (on) { const T = on.parentElement; T.scrollLeft = on.offsetLeft - T.offsetLeft - (T.clientWidth - on.offsetWidth) / 2; } return; }
  if (d.atu) { S.unit = d.atu; ls('lo_bulk_unit', d.atu); paint(); return; }
  if (d.atadd) return addTyped();
  const s = SEC[d.atq.split('|')[0]]; setQty(d.atq, num(getQty(d.atq) + (+d.d) * secStep(s, at(d.atq).row)));
  const f = document.querySelector(`#at-page [data-atq="${CSS.escape(d.atq)}"][data-d="${d.d}"]`); if (f) f.focus({ preventScroll: true });
 });
 document.addEventListener('change', e => {
  const d = e.target.dataset || {};
  if (d.atb) { S.brand[d.atb] = e.target.value; ls('lo_civil_brand', JSON.stringify(S.brand)); paint(); }
  if (d.ato) { setOpt(d.ato, e.target.value); setTimeout(() => { if (visible()) paint(); }, 200); }   // a little later: a tap on + right after typing must still count
 });
 function setOpt(k, v) { const [id, o] = k.split('|'); (S.opt[id] = S.opt[id] || {})[o] = v.replace(/[\[\]]/g, '').trim(); keepOpt(); }
 // a typed shade or design code belongs to one list: it is not remembered, so the last customer's shade never goes into a new list
 const isText = (id, k) => ((SEC[id] || {}).opts || []).some(o => o.k === k && o.text);
 function keepOpt() { const o = {}; Object.entries(S.opt).forEach(([id, m]) => Object.entries(m).forEach(([k, v]) => { if (!isText(id, k)) (o[id] = o[id] || {})[k] = v; })); ls('lo_trade_opt', JSON.stringify(o)); }
 const dropText = () => Object.entries(S.opt).forEach(([id, m]) => Object.keys(m).forEach(k => { if (isText(id, k)) delete m[k]; }));
 { const _c = lxClearAfterSend; lxClearAfterSend = function () { dropText(); return _c.apply(this, arguments); }; }
 { const _c = confirmNewList; confirmNewList = function () { if (!isEditingCustomerOnly) dropText(); return _c.apply(this, arguments); }; }
 document.addEventListener('input', e => { const d = e.target.dataset || {}; if (d.ato && e.target.tagName === 'INPUT') setOpt(d.ato, e.target.value); if (d.ati) setQty(d.ati, num(e.target.value)); });
 document.addEventListener('focusout', e => { const d = e.target.dataset || {}; if (d.ati) setTimeout(() => { if (visible()) paint(); }, 150); });


 // ---------- step 2: one list, split by shop type when it is sent; delivery details for building materials (25 Dec 2026) ----------
 const GT = { MEP: 'Electrical, plumbing & general', Civil: 'Building materials', Wood: 'Wood & hardware', Finishing: 'Paint, tiles & ceiling', Metal: 'Metal & glass' }, ORDER = ['Civil', 'MEP', 'Wood', 'Finishing', 'Metal'];
 const TYPES = { 'Building materials': 'Civil', 'Wood & hardware': 'Wood', 'Paint, tiles & ceiling': 'Finishing', 'Metal & glass': 'Metal' };
 { const t = document.getElementById('sh-type'); if (t) Object.keys(TYPES).forEach(x => { const o = document.createElement('option'); o.textContent = x; t.appendChild(o); }); }
 let genNames = null;
 const isGen = c => { if (!genNames) genNames = new Set(CATALOG.filter(i => i.cat === 'General').map(i => i.name)); return genNames.has(String(c.name || '').replace(/\s*\[.*$/, '')); };
 const own1 = c => OWN.includes(c.grp) ? c.grp : GROUP_OF[base(c.name)] ? GROUP_OF[base(c.name)] : isGen(c) ? 'General' : 'MEP';
 // screws, tape and other general items go with the electrical / plumbing part, or with the first other part when there is none
 function parts() {
  const m = new Map(), gen = []; cart.forEach(c => { const g = own1(c); if (g === 'General') gen.push(c); else { if (!m.has(g)) m.set(g, new Set()); m.get(g).add(c); } });
  if (gen.length) { const g = m.has('MEP') || !m.size ? 'MEP' : ORDER.find(x => m.has(x)); if (!m.has(g)) m.set(g, new Set()); gen.forEach(c => m.get(g).add(c)); }
  return new Map(ORDER.filter(g => m.has(g)).map(g => [g, m.get(g)]));
 }
 const sells = s => Array.isArray(s.sells) ? s.sells : [TYPES[s.type] || 'MEP'];
 const ticked = () => _lxTo ? getShops().filter(s => _lxTo.shops.has(lxKey(s))) : [];
 const maySplit = () => !window.LX_INSHOP && !window.claude && window._v50Kind !== 'return' && cart.length > 0;

 // delivery: kept with the list
 const VEH = ['Pickup only', 'Small tipper', 'Big tipper / lorry']; let D = { on: '', veh: '' }, dKey = '';
 function delivery() {
  const k = window._activeSavedListTitle || '';
  if (k !== dKey) { if (dKey || !k) D = { on: '', veh: '' }; try { const x = k && JSON.parse(ls('lo_saved_lists') || '[]').find(l => l.title === k); if (x && x.meta && x.meta.del) D = Object.assign({ on: '', veh: '' }, x.meta.del); } catch (e) { } dKey = k; }
  return D;
 }
 { const _m = lxListMeta; lxListMeta = function () { const m = _m.apply(this, arguments) || {}; const d = delivery(); if (d.on || d.veh) m.del = { on: d.on, veh: d.veh }; return m; }; }
 function civilNote() {
  const d = delivery(), L = [];
  if (/^\d{4}-\d\d-\d\d$/.test(d.on)) L.push('Needed on: ' + d.on.split('-').reverse().join('/')); if (d.veh) L.push('Vehicle that can reach: ' + d.veh);
  if (window._v50Kind === 'rfq') L.push('Please quote material, transport and unloading separately, with the date the rate is valid till');
  return L.join(' · ');
 }

 const cnt = n => `${n} item${n === 1 ? '' : 's'}`;
 function splitHtml() {
  if (!maySplit()) return ''; const P = parts(), T = ticked(); let h = '';
  if (P.size > 1) h += `<div class="at-sp"><b class="at-spt">This list goes in parts</b><p>Each shop gets only what it sells. Tap a shop to change it.</p>${[...P].map(([g, set]) => `<div class="at-g"><div class="at-gh"><b>${esc(GT[g])}</b><small>${cnt(set.size)}</small></div>${T.length ? `<div class="at-gs">${T.map(s => { const on = sells(s).includes(g); return `<button type="button" data-spg="${g}" data-sps="${esc(lxKey(s))}" class="${on ? 'on' : ''}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(s.name)}</button>`; }).join('')}</div>` : ''}${T.some(s => sells(s).includes(g)) ? '' : '<div class="at-no">No shop for this part yet</div>'}</div>`).join('')}</div>`;
  if (P.has('Civil')) { const d = delivery(); h += `<div class="at-sp"><b class="at-spt">Delivery of building materials</b><div class="at-dl"><div><label for="at-on">Needed on</label><input type="date" id="at-on" value="${esc(d.on)}"></div><div><label for="at-veh">Vehicle that can reach</label><select id="at-veh"><option value="">Not decided</option>${VEH.map(v => `<option ${v === d.veh ? 'selected' : ''}>${v}</option>`).join('')}</select></div></div></div>`; }
  return h;
 }
 function paintSplit() {
  const box = document.getElementById('co-to'); if (!box) return; let d = document.getElementById('at-split');
  if (!d) {
   d = document.createElement('div'); d.id = 'at-split';
   // handled here and not passed on: the Send screen jumps to the Send button on every tap inside "Send to"
   d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-spg]'); if (!b) return;
    const all = getShops(), s = all.find(x => lxKey(x) === b.dataset.sps); if (!s) return; const v = new Set(sells(s)); if (v.has(b.dataset.spg)) v.delete(b.dataset.spg); else v.add(b.dataset.spg); s.sells = [...v]; lsSet('lo_shops', all); paintSplit(); });
   d.addEventListener('change', e => { e.stopPropagation(); delivery(); if (e.target.id === 'at-on') D.on = e.target.value; if (e.target.id === 'at-veh') D.veh = e.target.value; try { autoSaveListSnapshot(); } catch (er) { } });
  }
  d.innerHTML = splitHtml(); if (d.previousElementSibling !== box) box.after(d);
 }
 { const _r = lxRenderTo0; lxRenderTo0 = function () { const r = _r.apply(this, arguments); try { paintSplit(); } catch (e) { console.error(e); } return r; }; }
 document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#co-opts [data-ok]')) setTimeout(paintSplit, 0); });

 // the file for a shop's WhatsApp is made when its button is tapped: with that shop's part only
 let FOR = {}, cur = '';
 const swapIn = (items, note) => { const o = { c: cart, n: window._listNote }; cart = items; window._listNote = note; return () => { cart = o.c; window._listNote = o.n; }; };
 { const _w = lxWaImage; lxWaImage = function (ph) { cur = ph; try { return _w.apply(this, arguments); } finally { cur = ''; } }; }
 { const _b = coBuildFiles; coBuildFiles = async function () { const f = cur && FOR[cur]; if (!f) return _b.apply(this, arguments); const back = swapIn(f.items, f.note); try { return await _b.apply(this, arguments); } finally { back(); } }; }

 let sending = false;
 { const _send = lxSendSelected; lxSendSelected = async function () {
  if (sending) return; FOR = {};
  if (!maySplit()) return _send.apply(this, arguments);
  if (!_lxTo) lxRenderTo();
  const P = parts(), T = ticked(); if (!T.length || (P.size < 2 && !(P.has('Civil') && civilNote()))) return _send.apply(this, arguments);
  // which shop gets what; shops with the same part go together
  const jobs = new Map(), lost = P.size > 1 ? [...P.keys()].filter(g => !T.some(s => sells(s).includes(g))) : [];
  T.forEach(s => { const gs = P.size > 1 ? [...P.keys()].filter(g => sells(s).includes(g)) : [...P.keys()]; if (!gs.length) return; const k = gs.join(); if (!jobs.has(k)) jobs.set(k, { gs, shops: [] }); jobs.get(k).shops.push(s); });
  if (!jobs.size) { toast('Choose what each shop gets first'); return; }
  if (lost.length) { const n = lost.reduce((a, g) => a + P.get(g).size, 0), k = await ask(window.lxLang && lxLang() === 'ml' ? `${lost.map(g => LX_ML_UI[GT[g]] || GT[g]).join(', ')}: ഷോപ്പ് തിരഞ്ഞെടുത്തിട്ടില്ല. ${n} ഐറ്റം അയക്കില്ല.` : `${lost.map(g => GT[g]).join(', ')}: no shop is chosen. ${cnt(n)} will not be sent.`, [{ label: (window.lxLang && lxLang() === 'ml' ? 'തിരികെ' : 'Go back'), cls: 'btn-primary' }, { label: (window.lxLang && lxLang() === 'ml' ? 'ബാക്കി അയക്കുക' : 'Send the rest') }]); if (k !== 1) return; }
  const full = cart, note0 = window._listNote || '', to0 = _lxTo, save0 = autoSaveListSnapshot, sheet0 = lxSentSheet, self = lxSelfWa(), sent = [], q = [];
  save0(); sending = true;
  const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:8000'; document.body.appendChild(veil);   // the list must not be changed meanwhile
  let stop = false;
  try {
   autoSaveListSnapshot = function () { };   // a part is never saved over the whole list
   if (self) ls('lo_self_wa', '0');
   for (const j of jobs.values()) {
    const items = full.filter(c => j.gs.some(g => P.get(g).has(c))), note = [note0, j.gs.includes('Civil') ? civilNote() : ''].filter(Boolean).join(' · ');
    let got = null; lxSentSheet = (a, b) => { got = { a, b }; };
    if (!stop) { cart = items; window._listNote = note; _lxTo = { cust: false, shops: new Set(j.shops.map(lxKey)) }; await _send.apply(this, []); }
    if (!got) { stop = true; if (sent.length || q.length) j.shops.forEach(s => q.push({ who: '🏪 ' + s.name, err: 'Not sent', img: true, ph: lxPh(s.phone), url: 'https://wa.me/91' + lxPh(s.phone) })); }
    else { sent.push(...got.a); q.push(...got.b); }
    j.shops.forEach(s => { FOR[lxPh(s.phone)] = { items, note }; });
   }
  } finally { cart = full; window._listNote = note0; _lxTo = to0; autoSaveListSnapshot = save0; lxSentSheet = sheet0; if (self) ls('lo_self_wa', '1'); veil.remove(); sending = false; try { updateCartUI(); } catch (e) { } }
  if (!sent.length && !q.length) return;
  save0();
  const add = (who, ph) => { delete FOR[ph]; const t = coListText(); q.push({ who, img: true, ph, url: `https://wa.me/91${ph}?text=${encodeURIComponent(t)}` }); };   // the customer and I get the whole list
  const cw = to0.cust && lxCustWa(); if (cw) add('👤 ' + ((document.getElementById('cust-name')?.value || '').trim() || 'Customer'), cw); if (self) add('📱 Me (copy)', lxMyWa());
  lxSentSheet(sent, q);
 }; }
 css.textContent += `.at-sp{margin:10px 0 0;padding:12px;border:1.5px solid #fdba74;border-radius:14px;background:#fff}.at-spt{display:block;font-size:15px;font-weight:900;color:#0f172a}.at-sp p{margin:2px 0 4px;font-size:13px;color:#475569}
 .at-g{border-top:1px solid #e2e8f0;padding:10px 0 4px;margin-top:6px}.at-gh{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.at-gh b{font-size:14.5px}.at-gh small{font-size:12.5px;color:#475569;white-space:nowrap}
 .at-gs{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.at-gs button{min-height:44px;padding:0 14px;border:1.5px solid #94a3b8;border-radius:12px;background:#fff;color:#334155;font:700 14px inherit;font-family:inherit;cursor:pointer}.at-gs button.on{border-color:#c2410c;background:#fff7ed;color:#9a3412;font-weight:800}
 .at-no{margin-top:8px;padding:8px 10px;border-radius:10px;background:#fef2f2;color:#991b1b;font-size:13px;font-weight:700}
 .at-dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}.at-dl label{display:block;margin:0 0 4px;font-size:12.5px;font-weight:700;color:#475569;text-transform:none;letter-spacing:0}.at-dl input,.at-dl select{width:100%;min-height:44px;font-size:16px;padding:0 8px}`;

 // ---------- Malayalam ----------
 try { Object.assign(LX_ML_UI, { 'Mason': 'മേസ്തിരി', 'Carpenter': 'ആശാരി', 'Painter': 'പെയിന്റർ', 'Tile worker': 'ടൈൽ പണിക്കാരൻ', 'Welder': 'വെൽഡർ', 'Ceiling worker': 'സീലിംഗ് പണിക്കാരൻ', 'You can pick more than one.': 'ഒന്നിലധികം തിരഞ്ഞെടുക്കാം.',
  'Hardware & tools': 'ഹാർഡ്‌വെയർ, ടൂൾസ്', 'Wood work': 'മരപ്പണി', 'Bolts & hooks': 'ബോൾട്ട്, ഹുക്ക്', 'Gate & padlock': 'ഗേറ്റ്, താഴ്', 'Net & wire': 'വല, കമ്പി', 'Rope & chain': 'കയർ, ചങ്ങല', 'Hand tools': 'കൈ ആയുധങ്ങൾ', 'Wood tools': 'മരപ്പണി ആയുധങ്ങൾ', 'Mason tools': 'മേസ്തിരി ആയുധങ്ങൾ', 'Garden': 'പറമ്പുപണി', 'Power tools': 'പവർ ടൂൾസ്', 'Blades & bits': 'ബ്ലേഡ്, ബിറ്റ്', 'Glue & oil': 'പശ, ഓയിൽ', 'Safety & ladder': 'സുരക്ഷ, ഏണി', 'Screws, bolts & hooks': 'സ്ക്രൂ, ബോൾട്ട്, ഹുക്ക്', 'Door, gate & padlock': 'വാതിൽ, ഗേറ്റ്, താഴ്', 'Net, wire & sheet': 'വല, കമ്പി, ഷീറ്റ്', 'Wood work tools': 'മരപ്പണി ആയുധങ്ങൾ', 'Garden & digging': 'പറമ്പുപണി', 'Glue, oil & filler': 'പശ, ഓയിൽ, ഫില്ലർ',
  '＋ Add another item': '＋ മറ്റൊരു ഐറ്റം ചേർക്കുക', 'Plywood': 'പ്ലൈവുഡ്', 'Boards': 'ബോർഡുകൾ', 'Laminate': 'മൈക്ക', 'Laminate & Edge Band': 'മൈക്ക, എഡ്ജ് ബാൻഡ്', 'Hinges': 'ഹിഞ്ച്', 'Channels': 'ചാനൽ', 'Drawer Channels': 'ഡ്രോയർ ചാനൽ', 'Handles': 'ഹാൻഡിൽ', 'Handles & Knobs': 'ഹാൻഡിൽ, നോബ്', 'Locks': 'ലോക്ക്', 'Locks & Bolts': 'ലോക്ക്, ബോൾട്ട്', 'Screws & glue': 'സ്ക്രൂ, പശ', 'Screws & Glue': 'സ്ക്രൂ, പശ',
  'Paint': 'പെയിന്റ്', 'Primer & putty': 'പ്രൈമർ, പുട്ടി', 'Primer & Putty': 'പ്രൈമർ, പുട്ടി', 'Polish': 'പോളിഷ്', 'Polish & Thinner': 'പോളിഷ്, തിന്നർ', 'Brushes': 'ബ്രഷ്', 'Brushes & Rollers': 'ബ്രഷ്, റോളർ', 'Tiles': 'ടൈൽസ്', 'Tile fixing': 'ടൈൽ ഫിക്സിംഗ്', 'Tile Fixing': 'ടൈൽ ഫിക്സിംഗ്', 'Ceiling': 'സീലിംഗ്', 'False Ceiling': 'ഫോൾസ് സീലിംഗ്',
  'Metal Pipes': 'മെറ്റൽ പൈപ്പ്', 'Angles & rods': 'ആംഗിൾ, റോഡ്', 'Angles, Flats & Rods': 'ആംഗിൾ, ഫ്ലാറ്റ്, റോഡ്', 'Metal Sheets': 'മെറ്റൽ ഷീറ്റ്', 'Welding': 'വെൽഡിംഗ്', 'Aluminium': 'അലുമിനിയം', 'Glass': 'ഗ്ലാസ്', 'Roofing': 'റൂഫിംഗ്',
  'Grade': 'ഗ്രേഡ്', 'Sheet size': 'ഷീറ്റ് സൈസ്', 'Design / colour code': 'ഡിസൈൻ / കളർ കോഡ്', 'Finish': 'ഫിനിഷ്', 'Shade name / code': 'ഷേഡ് പേര് / കോഡ്', 'Design / code': 'ഡിസൈൻ / കോഡ്', 'Material': 'മെറ്റീരിയൽ', 'Thickness': 'കനം', 'Colour': 'കളർ', 'Sheet length': 'ഷീറ്റ് നീളം',
  'Rubble & soil': 'കല്ല്, മണ്ണ്', 'Rubble & Soil': 'കരിങ്കല്ല്, മണ്ണ്', 'Shuttering': 'ഷട്ടറിംഗ്', 'Shuttering & Cover Blocks': 'ഷട്ടറിംഗ്, കവർ ബ്ലോക്ക്', 'Plaster items': 'പ്ലാസ്റ്റർ സാധനങ്ങൾ', 'Plaster Items': 'പ്ലാസ്റ്റർ സാധനങ്ങൾ', 'Waterproofing': 'വാട്ടർപ്രൂഫിംഗ്',
  'What do you need?': 'എന്താണ് വേണ്ടത്?', 'Civil': 'സിവിൽ', 'Cement, steel, sand, blocks': 'സിമന്റ്, കമ്പി, മണൽ, കട്ട', 'Electrical, plumbing': 'ഇലക്ട്രിക്കൽ, പ്ലംബിംഗ്', 'Wood & hardware': 'വുഡ് & ഹാർഡ്‌വെയർ', 'Plywood, hinges, tools': 'പ്ലൈവുഡ്, വിജാഗിരി, ടൂൾസ്',
  'Finishing': 'ഫിനിഷിംഗ്', 'Paint, tiles, false ceiling': 'പെയിന്റ്, ടൈൽസ്, ഫോൾസ് സീലിംഗ്', 'Metal & glass': 'മെറ്റൽ & ഗ്ലാസ്', 'Fabrication, aluminium, roofing': 'ഫാബ്രിക്കേഷൻ, അലുമിനിയം, റൂഫിംഗ്', 'General items': 'പൊതു ഐറ്റങ്ങൾ', 'Tools, screws, tape': 'ടൂളുകൾ, സ്ക്രൂ, ടേപ്പ്',
  '＋ More trades': '＋ മറ്റ് പണികൾ', 'Show only my trades': 'എന്റെ പണികൾ മാത്രം കാണിക്കുക', 'Cement': 'സിമന്റ്', 'Steel': 'കമ്പി', 'Steel (TMT)': 'കമ്പി (TMT)', 'Sand': 'മണൽ', 'Metal': 'മെറ്റൽ', 'Metal (Aggregate)': 'മെറ്റൽ', 'Blocks': 'കട്ട', 'Blocks & Bricks': 'കട്ടയും ഇഷ്ടികയും',
  'cu ft': 'ക്യു. അടി', 'tonne': 'ടൺ', 'Size / type / brand': 'സൈസ് / തരം / ബ്രാൻഡ്',
  'This list goes in parts': 'ഈ ലിസ്റ്റ് പല ഭാഗമായി പോകും', 'Each shop gets only what it sells. Tap a shop to change it.': 'ഓരോ ഷോപ്പിനും അവർ വിൽക്കുന്നത് മാത്രം കിട്ടും. മാറ്റാൻ ഷോപ്പിൽ തൊടുക.', 'No shop for this part yet': 'ഈ ഭാഗത്തിന് ഷോപ്പ് തിരഞ്ഞെടുത്തിട്ടില്ല',
  'Electrical, plumbing & general': 'ഇലക്ട്രിക്കൽ, പ്ലംബിംഗ്, പൊതു ഐറ്റങ്ങൾ', 'Building materials': 'ബിൽഡിംഗ് മെറ്റീരിയൽ', 'Paint, tiles & ceiling': 'പെയിന്റ്, ടൈൽസ്, സീലിംഗ്',
  'Delivery of building materials': 'ബിൽഡിംഗ് മെറ്റീരിയൽ ഡെലിവറി', 'Needed on': 'വേണ്ട തീയതി', 'Vehicle that can reach': 'സൈറ്റിൽ എത്തുന്ന വണ്ടി', 'Go back': 'തിരികെ', 'Send the rest': 'ബാക്കി അയക്കുക', 'Choose what each shop gets first': 'ഓരോ ഷോപ്പിനും എന്ത് വേണമെന്ന് ആദ്യം തിരഞ്ഞെടുക്കുക' }); } catch (e) { }

 const boot = () => { try { syncFlowVisibility(); } catch (e) { } };
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0)); else boot();
})();
