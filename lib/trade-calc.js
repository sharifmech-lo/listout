/* ListOut – calculators for the new trades (step 4, 25 Dec 2026): paint, tiles, concrete, plaster. Sizes in, items for the list out.
   Starting numbers (owner, 25 Dec 2026, 9:49 am: look at what 2-3 companies recommend and take the common one; change later).
   Rule: the lower end of the range the companies share, so that the list does not come out short. Each can be changed on the screen.
   - emulsion, 2 coats, sq ft a litre: 130. Asian Paints Apcolite Premium 130-150, Berger Bison 130-150, Nerolac Beauty Gold 130-150
   - primer, 1 coat, sq ft a litre: 130. Asian Paints TruCare ST 130-160, Nerolac Popular 120-140 (reseller), Berger BP White 80-100 (reseller): they differ
   - putty, 2 coats, sq ft a kg: 16. Birla White 1.5-2.0 sq m (16-21), JK SmoothMaxX 20
   - tile adhesive, 3 mm, sq ft a 20 kg bag: 54. Roff T01 5-6 sq m (54-65), MYK Laticrete 305 55-60, Weber 4-4.65 kg a sq m (46-54)
   - tiles in a box, sq ft: Kajaria 600x600 4 pcs and 600x1200 2 pcs = 1.44 sq m, 300x300 10 pcs = 0.90, 300x450 6 pcs = 0.81, 300x600 5 pcs = 0.90, 400x400 5 pcs = 0.80
   - concrete: dry volume 1.54 x wet, M20 = 1:1.5:3 (UltraTech, JK Cement). Mortar: 1.33 x wet (JK Cement)
   - plaster: 1:4 everywhere; inside 12 mm, outside 16 mm, under slabs 12 mm – from a real apartment bill in Manjeri the owner sent (26 Dec 2026).
     UltraTech says inside 1:6, outside 1:4, ceiling 1:3; the mix can be changed on the screen
   - levelling concrete (PCC): 1:4:8 with 40 mm metal (same bill)
   - block work: block sizes and mortar from the same bill – solid 1:6, hollow and laterite 1:5. Joint 10 mm and 5% breakage are Claude's
   Quantities only. The mix and the thickness are the engineer's decision. */
(function (root) {
 let RAW = 0; const up = x => RAW ? x : Math.ceil(x - 1e-9), n = v => { const x = parseFloat(v); return x > 0 ? x : 0; };
 const BAG = 0.0347 * 35.3147;   // one 50 kg cement bag in cu ft
 // litres or kilos -> packs, never less than needed
 function packs(need, sizes) {
  const out = {}; let r = up(need); if (!r) return out; const S = sizes.slice().sort((a, b) => b - a), min = S[S.length - 1];
  S.forEach(p => { const k = p === min ? up(r / p) : Math.floor(r / p); if (k > 0) { out[p] = k; r -= k * p; } });
  for (let i = S.length - 1; i > 0; i--) { const a = S[i], b = S[i - 1]; if ((out[a] || 0) * a > b * 0.7) { out[b] = (out[b] || 0) + 1; delete out[a]; } }   // 3 tins of 1 L -> one of 4 L
  return out;
 }
 const C = {
  paint(i) {
   const walls = n(i.area) || 2 * (n(i.l) + n(i.w)) * n(i.h) * (n(i.rooms) || 1), ceil = i.ceil && !n(i.area) ? n(i.l) * n(i.w) * (n(i.rooms) || 1) : 0, a = Math.max(0, walls + ceil - (n(i.area) ? 0 : n(i.open)));
   if (!a) return null; const rows = [], info = [['Area to paint', Math.round(a) + ' sq ft']];
   const add = (sec, name, need, unit, sizes) => { info.push([name, up(need) + ' ' + unit]); const p = packs(need, sizes); Object.keys(p).sort((x, y) => y - x).forEach(s => rows.push([sec, name, s + ' ' + unit, p[s]])); };
   if (i.putty) add('prim', 'Wall Putty', a / (n(i.cput) || 16), 'kg', [5, 20, 40]);
   if (i.primer) add('prim', 'Interior Wall Primer', a / (n(i.cpri) || 130), 'L', [1, 4, 10, 20]);
   add('paint', 'Interior Emulsion', a / (n(i.cemu) || 130), 'L', [1, 4, 10, 20]);
   return { rows, info };
  },
  tile(i) {
   const a = n(i.area) || n(i.l) * n(i.w); if (!a) return null; const w = a * (1 + (i.waste === '' || i.waste == null ? 10 : Math.max(0, parseFloat(i.waste) || 0)) / 100), box = n(i.box); if (!box) return { rows: [], info: [], ask: 'Write how many sq ft one box has' };
   const [name, size] = String(i.size || 'Floor Tile|2 x 2 ft').split('|'), rows = [['tile', name, size, up(w / box)]], info = [['Area', Math.round(a) + ' sq ft'], ['With wastage', up(w) + ' sq ft']];
   if (i.adh) rows.push(['tfix', 'Tile Adhesive', '20 kg', up(a / (n(i.cadh) || 54))]);
   return { rows, info };
  },
  concrete(i) {
   const v = n(i.l) * n(i.w) * n(i.t) / 12; if (!v) return null; const [c, s, g] = String(i.mix || '1:1.5:3').split(':').map(Number), d = v * 1.54 / (c + s + g);
   return { info: [['Concrete', Math.round(v * 10) / 10 + ' cu ft']], rows: [['cement', i.cem || 'Cement PPC', '50 kg bag', up(d * c / BAG)], ['sand', 'M-Sand', 'Concrete', up(d * s)], ['metal', 'Metal (Aggregate)', g >= 8 ? '40 mm' : '20 mm', up(d * g)]] };
  },
  // blocks on the face of the wall with their joints; the mortar is what the blocks leave of the wall
  block(i) {
   const a = Math.max(0, n(i.area) || n(i.l) * n(i.h) - n(i.open)); if (!a) return null; const [name, size] = String(i.block || 'Solid Concrete Block|30 x 20 x 10 cm').split('|'), [L, H, T] = size.split(' x ').map(parseFloat), j = (i.joint === '' || i.joint == null ? 10 : Math.max(0, parseFloat(i.joint) || 0)) / 10;
   const cm2 = a * 929.0304, k = cm2 / ((L + j) * (H + j)), w = i.waste === '' || i.waste == null ? 5 : Math.max(0, parseFloat(i.waste) || 0), v = (cm2 - k * L * H) * T / 28316.85, s = n(String(i.mix || '1:6').split(':')[1]) || 6, d = v * 1.33 / (1 + s), rows = [['blocks', name, size, up(k * (1 + w / 100))]];
   if (d > 0.01) rows.push(['cement', i.cem || 'Cement PPC', '50 kg bag', up(d / BAG)], ['sand', 'M-Sand', 'Concrete', up(d * s)]);
   return { info: [['Wall area', Math.round(a) + ' sq ft'], ['Wall thickness', T + ' cm'], ['Mortar', Math.round(v * 10) / 10 + ' cu ft']], rows };
  },
  plaster(i) {
   const a = n(i.area) || n(i.l) * n(i.h); if (!a || !n(i.t)) return null; const s = n(String(i.mix || '1:4').split(':')[1]) || 4, v = a * n(i.t) / 304.8, d = v * 1.33 / (1 + s);
   return { info: [['Area', Math.round(a) + ' sq ft'], ['Mortar', Math.round(v * 10) / 10 + ' cu ft']], rows: [['cement', i.cem || 'Cement PPC', '50 kg bag', up(d / BAG)], ['sand', 'P-Sand', 'Plastering', up(d * s)]] };
  }
 };
 // for the estimate from a plan (lib/plan-civil.js): not rounded, so that many works can be added up first
 const raw = (id, i) => { RAW = 1; try { return C[id](i); } finally { RAW = 0; } };
 if (typeof module !== 'undefined' && module.exports) { module.exports = { C, packs, raw }; return; }
 root.loTradeRaw = raw; root.loTradeC = C;

 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
 const F = (k, l, d, o) => Object.assign({ k, l, d }, o), CEM = F('cem', 'Cement', 'Cement PPC', { v: ['Cement PPC', 'Cement OPC 53 Grade', 'Cement OPC 43 Grade'] });
 const BOX = { 'Floor Tile|2 x 2 ft': 15.5, 'Floor Tile|4 x 2 ft': 15.5, 'Floor Tile|1 x 1 ft': 9.7, 'Wall Tile|12 x 18 in': 8.7, 'Wall Tile|12 x 24 in': 9.7, 'Parking Tile|16 x 16 in': 8.6 };
 const WHERE = { 'Inside wall': ['12', '1:4'], 'Outside wall': ['16', '1:4'], 'Ceiling': ['12', '1:4'] };   // thickness in mm, mix
 const DEF = {
  paint: { t: 'Paint calculator', f: [F('l', 'Room length (ft)', ''), F('w', 'Room width (ft)', ''), F('h', 'Wall height (ft)', '10'), F('rooms', 'Rooms of this size', '1'), F('open', 'Doors & windows, total (sq ft)', ''), F('area', 'Or: wall area (sq ft)', ''), F('ceil', 'Ceiling too', false, { c: 1 }), F('putty', 'Putty, 2 coats', true, { c: 1 }), F('primer', 'Primer, 1 coat', true, { c: 1 })],
   more: [F('cemu', 'Emulsion 2 coats: sq ft a litre', '130'), F('cput', 'Putty 2 coats: sq ft a kg', '16'), F('cpri', 'Primer: sq ft a litre', '130')], note: 'Interior walls. From what Asian Paints, Berger, Nerolac, Birla White and JK recommend. It changes with the wall and the brand – check the tin.' },
  tile: { t: 'Tile calculator', f: [F('l', 'Length (ft)', ''), F('w', 'Width / height (ft)', ''), F('area', 'Or: area (sq ft)', ''), F('size', 'Tile', 'Floor Tile|2 x 2 ft', { v: ['Floor Tile|2 x 2 ft', 'Floor Tile|4 x 2 ft', 'Floor Tile|1 x 1 ft', 'Wall Tile|10 x 15 in', 'Wall Tile|12 x 18 in', 'Wall Tile|12 x 24 in', 'Parking Tile|12 x 12 in', 'Parking Tile|16 x 16 in'] }), F('box', 'Sq ft in one box (see the box)', '15.5'), F('waste', 'Wastage %', '10'), F('adh', 'Tile adhesive', false, { c: 1 })],
   more: [F('cadh', 'Adhesive 3 mm: sq ft a 20 kg bag', '54')], note: 'Tiles in a box as Kajaria packs them, adhesive as Roff and MYK recommend. Other brands differ – look at the box before you order.' },
  concrete: { t: 'Concrete calculator', f: [F('l', 'Length (ft)', ''), F('w', 'Width (ft)', ''), F('t', 'Thickness (inch)', ''), F('mix', 'Mix (cement : sand : metal)', '1:1.5:3', { v: ['1:1.5:3', '1:2:4', '1:4:8'] }), CEM], note: 'Quantity only, without steel or wastage. 1:4:8 is levelling concrete (PCC) with 40 mm metal. Ask the engineer for the thickness and the mix.' },
  plaster: { t: 'Plaster calculator', f: [F('where', 'Where', 'Inside wall', { v: Object.keys(WHERE) }), F('l', 'Wall length (ft)', ''), F('h', 'Wall height (ft)', ''), F('area', 'Or: area (sq ft)', ''), F('t', 'Thickness (mm)', '12'), F('mix', 'Mix (cement : sand)', '1:4', { v: ['1:3', '1:4', '1:5', '1:6'] }), CEM], note: 'Quantity only, without wastage. Ask the engineer for the mix.' },
  block: { t: 'Block work calculator', f: [F('block', 'Block', 'Solid Concrete Block|30 x 20 x 10 cm', { v: ['Solid Concrete Block|30 x 20 x 10 cm', 'Solid Concrete Block|35 x 20 x 15 cm', 'Hollow Concrete Block|40 x 20 x 20 cm', 'Laterite Stone|35 x 20 x 20 cm'], wide: 1 }), F('l', 'Wall length (ft)', ''), F('h', 'Wall height (ft)', ''), F('open', 'Doors & windows, total (sq ft)', ''), F('area', 'Or: wall area (sq ft)', ''), F('mix', 'Mix (cement : sand)', '1:6', { v: ['1:4', '1:5', '1:6', '1:8'] }), CEM],
   more: [F('joint', 'Joint (mm)', '10'), F('waste', 'Breakage %', '5')], moreT: 'Change joint and breakage', note: 'Block sizes differ from place to place – measure one block first. Quantity only; ask the engineer for the mix.' }
 };
 const FOR = { Civil: { All: ['concrete', 'block', 'plaster'], Cement: ['concrete', 'block', 'plaster'], Sand: ['concrete', 'block', 'plaster'], Metal: ['concrete'], Blocks: ['block'], 'Plaster items': ['plaster'] }, Finishing: { Paint: ['paint'], 'Primer & putty': ['paint'], Tiles: ['tile'], 'Tile fixing': ['tile'] } };
 const V = {}, val = (id, f) => { const m = V[id] || {}; return f.k in m ? m[f.k] : f.d; };
 const get = id => { const o = {}; [...DEF[id].f, ...(DEF[id].more || [])].forEach(f => { o[f.k] = val(id, f); }); return o; };
 function field(id, f) {
  const x = `atc-${id}-${f.k}`, v = val(id, f);
  if (f.c) return `<label class="at-ck"><input type="checkbox" data-atc="${id}|${f.k}" ${v ? 'checked' : ''}><span>${esc(f.l)}</span></label>`;
  return `<div${f.wide ? ' style="grid-column:1/-1"' : ''}><label for="${x}">${esc(f.l)}</label>${f.v ? `<select id="${x}" data-atc="${id}|${f.k}">${f.v.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o.replace('|', ' '))}</option>`).join('')}</select>` : `<input id="${x}" type="number" inputmode="decimal" min="0" data-atc="${id}|${f.k}" value="${esc(v)}">`}</div>`;
 }
 function result(id) {
  const r = C[id](get(id)); if (!r) return '<p class="at-cn">Write the sizes to see the quantity.</p>'; if (r.ask) return `<p class="at-cn">${esc(r.ask)}</p>`;
  return `<div class="at-cr">${r.info.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}${r.rows.map(x => `<div><b>${esc(x[1])} <span style="white-space:nowrap">${esc(x[2] === 'Concrete' || x[2] === 'Plastering' ? '' : x[2])}</span></b><b>${x[3]} ${esc(root.loTradeUnit(x[0], x[1]))}</b></div>`).join('')}</div><button type="button" class="btn btn-primary btn-block" data-atca="${id}">+ Add to List</button>`;
 }
 const html = id => `<details class="at-calc" data-calc="${id}"><summary>🧮 <span>${DEF[id].t}</span></summary><div class="at-ops">${DEF[id].f.map(f => field(id, f)).join('')}</div>${DEF[id].more ? `<details class="at-cm"><summary>${DEF[id].moreT || 'Change coverage'}</summary><div class="at-ops">${DEF[id].more.map(f => field(id, f)).join('')}</div></details>` : ''}<div data-res="${id}">${result(id)}</div><p class="at-cn">${esc(DEF[id].note)}</p></details>`;
 let shown = '';
 root.loTradeCalc = function (box, g, tab) {   // called by lib/all-trades.js whenever the page or the tab changes
  const L = (FOR[g] || {})[tab] || [], k = L.join(); if (box.dataset.k === k && shown === k) return; const open = [...box.querySelectorAll('details.at-calc[open]')].map(d => d.dataset.calc);
  box.dataset.k = shown = k; box.innerHTML = (g === 'Civil' && L.length && root.loPlanCivil ? root.loPlanCivil.card() : '') + L.map(html).join(''); open.forEach(id => { const d = box.querySelector(`[data-calc="${id}"]`); if (d) d.open = true; });
 };
 const redo = id => { const r = document.querySelector(`[data-res="${id}"]`); if (r) r.innerHTML = result(id); };
 document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.atc; if (!k) return; const [id, f] = k.split('|'); (V[id] = V[id] || {})[f] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (k === 'tile|size') { V.tile.box = String(BOX[e.target.value] || ''); const b = document.getElementById('atc-tile-box'); if (b) b.value = V.tile.box; }
  if (k === 'plaster|where') { [V.plaster.t, V.plaster.mix] = WHERE[e.target.value]; ['t', 'mix'].forEach(x => { const el = document.getElementById('atc-plaster-' + x); if (el) el.value = V.plaster[x]; }); }
  if (k === 'block|block') { V.block.mix = /^Solid/.test(e.target.value) ? '1:6' : '1:5'; const el = document.getElementById('atc-block-mix'); if (el) el.value = V.block.mix; }
  redo(id);
 });
 document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-atca]'); if (!b) return; const r = C[b.dataset.atca](get(b.dataset.atca)); if (!r || !r.rows.length) return;
  if (await root.loTradeAdd(r.rows)) toast(`Added ${r.rows.length} items`);
 });
 const st = document.createElement('style');
 st.textContent = `#at-calc{display:grid;gap:8px}#at-calc:not(:empty){margin-bottom:10px}.at-calc{background:#fff7ed;border:1.5px solid #fdba74;border-radius:14px;padding:0 12px}.at-calc[open]{padding-bottom:10px}
 .at-calc>summary{min-height:46px;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:900;color:#9a3412;cursor:pointer;list-style:none}.at-calc>summary::-webkit-details-marker{display:none}.at-calc>summary::after{content:'▾';margin-left:auto}.at-calc[open]>summary::after{content:'▴'}
 .at-calc .at-ops{align-items:end}.at-calc .at-ck{display:flex;align-items:center;gap:8px;min-height:44px;margin:0;font-size:14px;color:#0f172a}.at-calc .at-ck input{width:22px;height:22px;min-height:0;flex:none;margin:0;accent-color:#c2410c}
 .at-cm>summary{min-height:44px;display:flex;align-items:center;font-size:13.5px;font-weight:800;color:#9a3412;cursor:pointer}
 .at-cr{background:#fff;border:1px solid #fdba74;border-radius:12px;padding:4px 12px;margin:0 0 10px}.at-cr div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;font-size:14.5px}.at-cr div+div{border-top:1px solid #f1f5f9}.at-cr b:last-child,.at-cr span:last-child{white-space:nowrap}
 .at-cn{margin:8px 0;font-size:13px;line-height:1.45;color:#475569}`;
 document.head.appendChild(st);
 try { Object.assign(LX_ML_UI, { 'Block work calculator': 'കട്ടപ്പണി കാൽക്കുലേറ്റർ', 'Block': 'കട്ട', 'Joint (mm)': 'ജോയിന്റ് (mm)', 'Breakage %': 'പൊട്ടിപ്പോകുന്നത് %', 'Change joint and breakage': 'ജോയിന്റും പൊട്ടലും മാറ്റുക', 'Wall area': 'ചുമരിന്റെ വിസ്തീർണ്ണം', 'Wall thickness': 'ചുമരിന്റെ കനം', 'Block sizes differ from place to place – measure one block first. Quantity only; ask the engineer for the mix.': 'കട്ടയുടെ സൈസ് പല സ്ഥലത്തും വ്യത്യാസമുണ്ട് – ആദ്യം ഒരു കട്ട അളന്നു നോക്കുക. സാധനത്തിന്റെ അളവ് മാത്രം; മിക്സ് എൻജിനീയറോട് ചോദിക്കുക.',
  'Paint calculator': 'പെയിന്റ് കാൽക്കുലേറ്റർ', 'Tile calculator': 'ടൈൽ കാൽക്കുലേറ്റർ', 'Concrete calculator': 'കോൺക്രീറ്റ് കാൽക്കുലേറ്റർ', 'Plaster calculator': 'പ്ലാസ്റ്റർ കാൽക്കുലേറ്റർ',
  'Room length (ft)': 'മുറിയുടെ നീളം (അടി)', 'Room width (ft)': 'മുറിയുടെ വീതി (അടി)', 'Wall height (ft)': 'ചുമരിന്റെ ഉയരം (അടി)', 'Wall length (ft)': 'ചുമരിന്റെ നീളം (അടി)', 'Rooms of this size': 'ഇതേ അളവിലുള്ള മുറികൾ', 'Doors & windows, total (sq ft)': 'വാതിൽ, ജനൽ ആകെ (ചതുരശ്ര അടി)', 'Or: wall area (sq ft)': 'അല്ലെങ്കിൽ ചുമരിന്റെ വിസ്തീർണ്ണം (ച. അടി)', 'Or: area (sq ft)': 'അല്ലെങ്കിൽ വിസ്തീർണ്ണം (ച. അടി)',
  'Ceiling too': 'സീലിംഗും വേണം', 'Putty, 2 coats': 'പുട്ടി, 2 കോട്ട്', 'Primer, 1 coat': 'പ്രൈമർ, 1 കോട്ട്', 'Length (ft)': 'നീളം (അടി)', 'Width (ft)': 'വീതി (അടി)', 'Width / height (ft)': 'വീതി / ഉയരം (അടി)', 'Tile': 'ടൈൽ', 'Sq ft in one box (see the box)': 'ഒരു ബോക്സിൽ എത്ര ച. അടി (ബോക്സിൽ നോക്കുക)', 'Wastage %': 'വേസ്റ്റേജ് %', 'Tile adhesive': 'ടൈൽ പശ',
  'Thickness (inch)': 'കനം (ഇഞ്ച്)', 'Thickness (mm)': 'കനം (mm)', 'Mix (cement : sand : metal)': 'മിക്സ് (സിമന്റ് : മണൽ : മെറ്റൽ)', 'Mix (cement : sand)': 'മിക്സ് (സിമന്റ് : മണൽ)', 'Change coverage': 'കവറേജ് മാറ്റുക', 'Emulsion 2 coats: sq ft a litre': 'എമൽഷൻ 2 കോട്ട്: 1 ലിറ്ററിന് ച. അടി', 'Putty 2 coats: sq ft a kg': 'പുട്ടി 2 കോട്ട്: 1 കിലോയ്ക്ക് ച. അടി', 'Primer: sq ft a litre': 'പ്രൈമർ: 1 ലിറ്ററിന് ച. അടി', 'Adhesive 3 mm: sq ft a 20 kg bag': 'പശ 3 mm: 20 കിലോ ബാഗിന് ച. അടി',
  'Write the sizes to see the quantity.': 'അളവുകൾ എഴുതിയാൽ വേണ്ട സാധനം കാണാം.', 'Write how many sq ft one box has': 'ഒരു ബോക്സിൽ എത്ര ചതുരശ്ര അടി ഉണ്ടെന്ന് എഴുതുക', 'Area to paint': 'പെയിന്റ് ചെയ്യേണ്ട വിസ്തീർണ്ണം', 'Area': 'വിസ്തീർണ്ണം', 'With wastage': 'വേസ്റ്റേജ് ചേർത്ത്', 'Concrete': 'കോൺക്രീറ്റ്', 'Mortar': 'ചാന്ത്',
  'Interior walls. From what Asian Paints, Berger, Nerolac, Birla White and JK recommend. It changes with the wall and the brand – check the tin.': 'അകത്തെ ചുമരുകൾക്ക്. Asian Paints, Berger, Nerolac, Birla White, JK എന്നിവർ പറയുന്ന കണക്ക് അനുസരിച്ച്. ചുമരും ബ്രാൻഡും അനുസരിച്ച് മാറും – ടിന്നിൽ നോക്കുക.', 'Where': 'എവിടെ', 'Tiles in a box as Kajaria packs them, adhesive as Roff and MYK recommend. Other brands differ – look at the box before you order.': 'ബോക്സിലെ ടൈൽ Kajaria-യുടെ കണക്കും പശ Roff, MYK പറയുന്ന കണക്കുമാണ്. മറ്റ് ബ്രാൻഡിൽ മാറും – ഓർഡർ ചെയ്യുന്നതിന് മുമ്പ് ബോക്സിൽ നോക്കുക.',
  'Quantity only, without steel or wastage. 1:4:8 is levelling concrete (PCC) with 40 mm metal. Ask the engineer for the thickness and the mix.': 'സാധനത്തിന്റെ അളവ് മാത്രം; കമ്പിയും വേസ്റ്റേജും ചേർത്തിട്ടില്ല. 1:4:8 എന്നത് 40 mm മെറ്റൽ ഇട്ട PCC-ക്കാണ്. കനവും മിക്സും എൻജിനീയറോട് ചോദിക്കുക.', 'Quantity only, without wastage. Ask the engineer for the mix.': 'സാധനത്തിന്റെ അളവ് മാത്രം; വേസ്റ്റേജ് ചേർത്തിട്ടില്ല. മിക്സ് എൻജിനീയറോട് ചോദിക്കുക.' }); } catch (e) { }
})(typeof window !== 'undefined' ? window : globalThis);
