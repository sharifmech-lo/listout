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
 // block sizes in mm: length x height x thickness. The person can change every one; [4] = the size as the Civil page writes it
 const FT = mm => String(mm / 304.8), BLK = { solid1: ['Solid Concrete Block', 300, 200, 100, '30 x 20 x 10 cm'], solid2: ['Solid Concrete Block', 350, 200, 150, '35 x 20 x 15 cm'], hollow: ['Hollow Concrete Block', 400, 200, 200, '40 x 20 x 20 cm'], laterite: ['Laterite Stone', 350, 200, 200, '35 x 20 x 20 cm'], brick: ['Brick', 190, 90, 90], aac: ['AAC Block', 600, 200, 100] };
 const C = {
  // bars x length x kg a metre, or the other way round
  steel(i) {
   const L = n(i.len) * 0.3048, kg = /^Weight/.test(i.know || ''), W = { 8: 0.395, 10: 0.617, 12: 0.888, 16: 1.58, 20: 2.47, 25: 3.85, 32: 6.31 }, rows = [], info = []; let T = 0; if (!L) return null;
   Object.keys(W).forEach(d => { const v = n(i['d' + d]); if (!v) return; const one = L * W[d], w = kg ? v : v * one, r1 = x => Math.round(x * 100) / 100; T += w; info.push(kg ? [`${d} mm: ${v} kg ÷ ${r1(one)} kg`, `≈ ${Math.ceil(v / one - 1e-9)} Nos`] : [`${d} mm: ${v} × ${r1(one)} kg`, `≈ ${Math.round(w * 10) / 10} kg`]); rows.push(['steel', 'TMT Steel Bar', d + ' mm', up(w)]); });
   if (!rows.length) return null; info.push(['Total weight', Math.round(T * 10) / 10 + ' kg']); return { rows, info };
  },
  paint(i) {
   const walls = n(i.area) || 2 * (n(i.l) + n(i.w)) * n(i.h) * (n(i.rooms) || 1), ceil = i.ceil && !n(i.area) ? n(i.l) * n(i.w) * (n(i.rooms) || 1) : 0, a = Math.max(0, walls + ceil - (n(i.area) ? 0 : n(i.open)));
   if (!a) return null; const rows = [], info = [['Area to paint', Math.round(a * 100) / 100 + ' sq ft']];
   const add = (sec, name, need, unit, sizes) => { info.push([name, up(need) + ' ' + unit]); const p = packs(need, sizes); Object.keys(p).sort((x, y) => y - x).forEach(s => rows.push([sec, name, s + ' ' + unit, p[s]])); };
   if (i.putty) add('prim', 'Wall Putty', a / (n(i.cput) || 16), 'kg', [5, 20, 40]);
   if (i.primer) add('prim', 'Interior Wall Primer', a / (n(i.cpri) || 130), 'L', [1, 4, 10, 20]);
   add('paint', 'Interior Emulsion', a / (n(i.cemu) || 130), 'L', [1, 4, 10, 20]);
   return { rows, info };
  },
  tile(i) {
   const a = n(i.area) || n(i.l) * n(i.w); if (!a) return null; const w = a * (1 + (i.waste === '' || i.waste == null ? 10 : Math.max(0, parseFloat(i.waste) || 0)) / 100), box = n(i.box); if (!box) return { rows: [], info: [], ask: 'Write how many sq ft one box has' };
   const [name, size] = String(i.size || 'Floor Tile|2 x 2 ft').split('|'), rows = [['tile', name, size, up(w / box)]], info = [['Area', Math.round(a * 100) / 100 + ' sq ft'], ['With wastage', Math.round(w * 100) / 100 + ' sq ft']];
   if (i.adh) rows.push(['tfix', 'Tile Adhesive', '20 kg', up(a / (n(i.cadh) || 54))]);
   return { rows, info };
  },
  concrete(i) {
   const v = n(i.l) * n(i.w) * n(i.t) / 12; if (!v) return null; const [c, s, g] = String(i.mix || '1:1.5:3').split(':').map(Number), d = v * 1.54 / (c + s + g);
   return { info: [['Concrete', Math.round(v * 1000) / 1000 + ' cu ft']], rows: [['cement', i.cem || 'Cement PPC', '50 kg bag', up(d * c / BAG)], ['sand', 'M-Sand', 'Concrete', up(d * s)], ['metal', 'Metal (Aggregate)', g >= 8 ? '40 mm' : '20 mm', up(d * g)]] };
  },
  // blocks on the face of the wall with their joints; the mortar is what the blocks leave of the wall
  block(i) {
   const a = Math.max(0, n(i.area) || n(i.l) * n(i.h) - n(i.open)); if (!a) return null; const B = BLK[i.block], cm = v => Math.round(n(v) * 304.8) / 10, own = B && [cm(i.bl), cm(i.bh), cm(i.bt)]; if (own && own.some(v => !v)) return null;
   const [name, size] = B ? [B[0], B[4] && own.every((v, q) => v * 10 === B[q + 1]) ? B[4] : own.map(v => v * 10).join(' x ') + ' mm'] : String(i.block || 'Solid Concrete Block|30 x 20 x 10 cm').split('|'), [L, H, T] = own || size.split(' x ').map(parseFloat), j = (i.joint === '' || i.joint == null ? 10 : Math.max(0, parseFloat(i.joint) || 0)) / 10;
   const cm2 = a * 929.0304, k = cm2 / ((L + j) * (H + j)), w = i.waste === '' || i.waste == null ? 5 : Math.max(0, parseFloat(i.waste) || 0), v = (cm2 - k * L * H) * T / 28316.85, s = n(String(i.mix || '1:6').split(':')[1]) || 6, d = v * 1.33 / (1 + s), rows = [['blocks', name, size, up(k * (1 + w / 100))]];
   if (d > 0.01) rows.push(['cement', i.cem || 'Cement PPC', '50 kg bag', up(d / BAG)], ['sand', 'M-Sand', 'Concrete', up(d * s)]);
   return { info: [['Wall area', Math.round(a * 100) / 100 + ' sq ft'], ['Wall thickness', T * 10 + ' mm'], ['Blocks in 1 sq m', Math.round(10000 / ((L + j) * (H + j)) * 10) / 10], ['Mortar', Math.round(v * 1000) / 1000 + ' cu ft']], rows };
  },
  plaster(i) {
   const a = n(i.area) || n(i.l) * n(i.h); if (!a || !n(i.t)) return null; const s = n(String(i.mix || '1:4').split(':')[1]) || 4, v = a * n(i.t) / 304.8, d = v * 1.33 / (1 + s);
   return { info: [['Area', Math.round(a * 100) / 100 + ' sq ft'], ['Mortar', Math.round(v * 1000) / 1000 + ' cu ft']], rows: [['cement', i.cem || 'Cement PPC', '50 kg bag', up(d / BAG)], ['sand', 'P-Sand', 'Plastering', up(d * s)]] };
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
 const LOOK = { solid1: '#a8a29e', solid2: '#a8a29e', hollow: '#a8a29e', laterite: '#c2603d', brick: '#b4532a', aac: '#e7e5e4' };
 // TMT bars: kg a metre (IS 1786 nominal; the usual bar is 12 m)
 const BAR = { 8: 0.395, 10: 0.617, 12: 0.888, 16: 1.58, 20: 2.47, 25: 3.85, 32: 6.31 };
 const DEF = {
  steel: { t: 'Steel (kambi) calculator', f: [F('know', 'I know the', 'Number of bars', { v: ['Number of bars', 'Weight (kg)'] }), F('len', 'Length of one bar', FT(12000), { u: 'len' }), ...Object.keys(BAR).map(d => F('d' + d, d + ' mm', ''))], note: 'Approximate weight. Real bars can be a few percent lighter or heavier – the shop’s weighing scale decides.' },
  paint: { t: 'Paint calculator', f: [F('l', 'Room length', '', { u: 'len' }), F('w', 'Room width', '', { u: 'len' }), F('h', 'Wall height', String(3000 / 304.8), { u: 'len' }), F('rooms', 'Rooms of this size', '1'), F('open', 'Doors & windows, total', '', { u: 'area' }), F('area', 'Or: wall area', '', { u: 'area' }), F('ceil', 'Ceiling too', false, { c: 1 }), F('putty', 'Putty, 2 coats', true, { c: 1 }), F('primer', 'Primer, 1 coat', true, { c: 1 })],
   more: [F('cemu', 'Emulsion 2 coats: sq ft a litre', '130'), F('cput', 'Putty 2 coats: sq ft a kg', '16'), F('cpri', 'Primer: sq ft a litre', '130')], note: 'Interior walls. From what Asian Paints, Berger, Nerolac, Birla White and JK recommend. It changes with the wall and the brand – check the tin.' },
  tile: { t: 'Tile calculator', f: [F('l', 'Length', '', { u: 'len' }), F('w', 'Width / height', '', { u: 'len' }), F('area', 'Or: area', '', { u: 'area' }), F('size', 'Tile', 'Floor Tile|2 x 2 ft', { v: ['Floor Tile|2 x 2 ft', 'Floor Tile|4 x 2 ft', 'Floor Tile|1 x 1 ft', 'Wall Tile|10 x 15 in', 'Wall Tile|12 x 18 in', 'Wall Tile|12 x 24 in', 'Parking Tile|12 x 12 in', 'Parking Tile|16 x 16 in'] }), F('box', 'Sq ft in one box (see the box)', '15.5'), F('waste', 'Wastage %', '10'), F('adh', 'Tile adhesive', false, { c: 1 })],
   more: [F('cadh', 'Adhesive 3 mm: sq ft a 20 kg bag', '54')], note: 'Tiles in a box as Kajaria packs them, adhesive as Roff and MYK recommend. Other brands differ – look at the box before you order.' },
  concrete: { t: 'Concrete calculator', f: [F('l', 'Length', '', { u: 'len' }), F('w', 'Width', '', { u: 'len' }), F('t', 'Thickness', '', { u: 'thk' }), F('mix', 'Mix (cement : sand : metal)', '1:1.5:3', { v: ['1:1.5:3', '1:2:4', '1:4:8'] }), CEM], note: 'Quantity only, without steel or wastage. 1:4:8 is levelling concrete (PCC) with 40 mm metal. Ask the engineer for the thickness and the mix.' },
  plaster: { t: 'Plaster calculator', f: [F('where', 'Where', 'Inside wall', { v: Object.keys(WHERE) }), F('l', 'Wall length', '', { u: 'len' }), F('h', 'Wall height', '', { u: 'len' }), F('area', 'Or: area', '', { u: 'area' }), F('t', 'Thickness (mm)', '12'), F('mix', 'Mix (cement : sand)', '1:4', { v: ['1:3', '1:4', '1:5', '1:6'] }), CEM], note: 'Quantity only, without wastage. Ask the engineer for the mix.' },
  block: { t: 'Block work calculator', pre: () => blockBox(), f: [F('block', 'Block', 'solid1', { v: Object.keys(BLK), names: 1, wide: 1 }), F('bl', 'Length', FT(300), { u: 'len', hide: 1 }), F('bh', 'Height', FT(200), { u: 'len', hide: 1 }), F('bt', 'Thickness', FT(100), { u: 'len', hide: 1 }), F('l', 'Wall length', '', { u: 'len' }), F('h', 'Wall height', '', { u: 'len' }), F('open', 'Doors & windows, total', '', { u: 'area' }), F('area', 'Or: wall area', '', { u: 'area' }), F('mix', 'Mix (cement : sand)', '1:6', { v: ['1:4', '1:5', '1:6', '1:8'] }), CEM],
     more: [F('joint', 'Joint (mm)', '10'), F('waste', 'Breakage %', '5')], moreT: 'Change joint and breakage', note: 'Block sizes differ from place to place – measure one block first. Quantity only; ask the engineer for the mix.' }
 };
 const FOR = { Civil: { All: ['concrete', 'steel', 'block', 'plaster'], Steel: ['steel'], Cement: ['concrete', 'block', 'plaster'], Sand: ['concrete', 'block', 'plaster'], Metal: ['concrete'], Blocks: ['block'], 'Plaster items': ['plaster'] }, Finishing: { Paint: ['paint'], 'Primer & putty': ['paint'], Tiles: ['tile'], 'Tile fixing': ['tile'] } };
 const V = {}, val = (id, f) => { const m = V[id] || {}; return f.k in m ? m[f.k] : f.d; };
 const get = id => { const o = {}; [...DEF[id].f, ...(DEF[id].more || [])].forEach(f => { o[f.k] = val(id, f); }); return o; };
 function field(id, f) {
  const x = `atc-${id}-${f.k}`, v = val(id, f); if (f.hide) return '';
  if (f.c) return `<label class="at-ck"><input type="checkbox" data-atc="${id}|${f.k}" ${v ? 'checked' : ''}><span>${esc(f.l)}</span></label>`;
  return `<div${f.wide ? ' style="grid-column:1/-1"' : ''}><label for="${x}"><span>${esc(f.l)}</span>${f.u ? ` <span class="lx-notr notranslate">(${LOU.name(f.u)})</span>` : ''}</label>${f.v ? `<select ${id === 'steel' ? 'class="lx-notr notranslate" ' : ''}id="${x}" data-atc="${id}|${f.k}">${f.v.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(f.names ? BLK[o][0].replace('Concrete ', '') + ' ' + BLK[o].slice(1, 4).join(' x ') : id === 'steel' && window.lxLang && lxLang() === 'ml' && LX_ML_UI[o] || o.replace('|', ' '))}</option>`).join('')}</select>` : `<input id="${x}" type="number" inputmode="decimal" min="0" data-atc="${id}|${f.k}" value="${esc(f.u ? LOU.show(v, f.u) : v)}">`}</div>`;
 }
 const fmt = v => { const m = /^([\d.]+) (sq|cu) ft$/.exec(v); return m ? m[2] === 'sq' ? LOU.area(+m[1]) : LOU.vol(+m[1]) : v; }, kind = (id, k) => (DEF[id].f.find(f => f.k === k) || {}).u;
 // the block drawn in its real shape, with the three sizes typed on it
 function shape() {
  const g = get('block'), S = ['bl', 'bh', 'bt'].map(k => Math.max(1, n(g[k]) * 304.8)), dx = S[2] * 0.62, dy = S[2] * 0.42, s = Math.min(176 / (S[0] + dx), 108 / (S[1] + dy)), w = S[0] * s, h = S[1] * s, a = dx * s, b = dy * s, x = 76 + (176 - w - a) / 2, y = 14 + (108 - h - b) / 2 + b, c = LOOK[g.block] || '#a8a29e', P = (...p) => p.map(q => q.join()).join(' ');
  const hole = g.block === 'hollow' ? [0.08, 0.54].map(o => { const q = (u, v) => [x + (o + u * 0.38) * w + (0.18 + v * 0.64) * a, y - (0.18 + v * 0.64) * b]; return `<polygon points="${P(q(0, 0), q(1, 0), q(1, 1), q(0, 1))}" fill="#44403c"/>`; }).join('') : '';
  const svg = `<polygon points="${P([x, y], [x + w, y], [x + w, y + h], [x, y + h])}" fill="${c}"/><polygon points="${P([x, y], [x + a, y - b], [x + w + a, y - b], [x + w, y])}" fill="${c}"/><polygon points="${P([x, y], [x + a, y - b], [x + w + a, y - b], [x + w, y])}" fill="#fff" fill-opacity=".38"/><polygon points="${P([x + w, y], [x + w + a, y - b], [x + w + a, y + h - b], [x + w, y + h])}" fill="${c}"/><polygon points="${P([x + w, y], [x + w + a, y - b], [x + w + a, y + h - b], [x + w, y + h])}" fill="#000" fill-opacity=".28"/>${hole}<g fill="none" stroke="#292524" stroke-width="1.2" stroke-linejoin="round"><polygon points="${P([x, y], [x + w, y], [x + w, y + h], [x, y + h])}"/><polyline points="${P([x, y], [x + a, y - b], [x + w + a, y - b], [x + w, y])}"/><polyline points="${P([x + w + a, y - b], [x + w + a, y + h - b], [x + w, y + h])}"/></g>
   <g stroke-width="3" stroke-linecap="round"><line x1="${x}" y1="${y + h + 7}" x2="${x + w}" y2="${y + h + 7}" stroke="#c2410c"/><line x1="${x - 7}" y1="${y}" x2="${x - 7}" y2="${y + h}" stroke="#1d4ed8"/><line x1="${x + w + 6}" y1="${y + h + 4}" x2="${x + w + a + 6}" y2="${y + h - b + 4}" stroke="#15803d"/></g>`;
  return { svg, at: { bl: [x + w / 2, y + h + 32], bh: [Math.max(36, x - 43), y + h / 2], bt: [Math.min(284, x + w + a + 34), Math.min(150, y + h - b / 2 + 24)] } };
 }
 function blockBox() {
  const d = shape(), K = { bl: ['Length', '#c2410c'], bh: ['Height', '#1d4ed8'], bt: ['Thickness', '#15803d'] };
  return `<div class="at-3d"><svg viewBox="0 0 320 180" aria-hidden="true">${d.svg}</svg>${Object.keys(K).map(k => `<label data-3d="${k}" style="left:${d.at[k][0] / 3.2}%;top:${d.at[k][1] / 1.8}%;color:${K[k][1]}"><span>${K[k][0]}</span><input type="number" inputmode="decimal" min="0" id="atc-block-${k}" data-atc="block|${k}" value="${esc(LOU.show(get('block')[k], 'len'))}" style="border-color:${K[k][1]}"></label>`).join('')}</div>`;
 }
 function draw3d(fill) { const d = shape(), b = document.querySelector('.at-3d'); if (!b) return; b.querySelector('svg').innerHTML = d.svg; b.querySelectorAll('[data-3d]').forEach(l => { const k = l.dataset['3d'], p = d.at[k]; l.style.left = p[0] / 3.2 + '%'; l.style.top = p[1] / 1.8 + '%'; if (fill) l.querySelector('input').value = LOU.show(get('block')[k], 'len'); }); }
 function result(id) {
  const r = C[id](get(id)); if (!r) return '<p class="at-cn">Write the sizes to see the quantity.</p>'; if (r.ask) return `<p class="at-cn">${esc(r.ask)}</p>`;
  return `<div class="at-cr">${r.info.map(([k, v]) => `<div><span>${esc(k)}</span><span>${esc(fmt(v))}</span></div>`).join('')}${r.rows.map(x => `<div><b>${esc(x[1])} <span style="white-space:nowrap">${esc(x[2] === 'Concrete' || x[2] === 'Plastering' ? '' : x[2])}</span></b><b>${x[3]} ${esc(root.loTradeUnit(x[0], x[1]))}</b></div>`).join('')}</div><button type="button" class="btn btn-primary btn-block" data-atca="${id}">+ Add to List</button>`;
 }
 const html = id => `<details class="at-calc" data-calc="${id}"><summary>🧮 <span>${DEF[id].t}</span></summary>${LOU.pick()}${DEF[id].pre ? field(id, DEF[id].f[0]) + DEF[id].pre() : ''}<div class="at-ops">${DEF[id].f.slice(DEF[id].pre ? 1 : 0).map(f => field(id, f)).join('')}</div>${DEF[id].more ? `<details class="at-cm"><summary>${DEF[id].moreT || 'Change coverage'}</summary><div class="at-ops">${DEF[id].more.map(f => field(id, f)).join('')}</div></details>` : ''}<div data-res="${id}">${result(id)}</div><p class="at-cn">${esc(DEF[id].note)}</p></details>`;
 let shown = '', last = null;
 document.addEventListener('lounit', () => { if (last && last[0].isConnected) { shown = ''; last[0].dataset.k = ''; root.loTradeCalc(...last); } });
 root.loTradeCalc = function (box, g, tab) {   // called by lib/all-trades.js whenever the page or the tab changes
  last = [box, g, tab]; const L = (FOR[g] || {})[tab] || [], k = L.join(); if (box.dataset.k === k && shown === k) return; const open = [...box.querySelectorAll('details.at-calc[open]')].map(d => d.dataset.calc);
  box.dataset.k = shown = k; box.innerHTML = (g === 'Civil' && L.length && root.loPlanCivil ? root.loPlanCivil.card() : '') + L.map(html).join(''); open.forEach(id => { const d = box.querySelector(`[data-calc="${id}"]`); if (d) d.open = true; });
 };
 const redo = id => { const r = document.querySelector(`[data-res="${id}"]`); if (r) r.innerHTML = result(id); };
 document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.atc; if (!k) return; const [id, f] = k.split('|'); (V[id] = V[id] || {})[f] = e.target.type === 'checkbox' ? e.target.checked : kind(id, f) ? LOU.read(e.target.value, kind(id, f)) : e.target.value;
  if (k === 'tile|size') { V.tile.box = String(BOX[e.target.value] || ''); const b = document.getElementById('atc-tile-box'); if (b) b.value = V.tile.box; }
  if (k === 'plaster|where') { [V.plaster.t, V.plaster.mix] = WHERE[e.target.value]; ['t', 'mix'].forEach(x => { const el = document.getElementById('atc-plaster-' + x); if (el) el.value = V.plaster[x]; }); }
  if (/^block\|b[lht]$/.test(k)) draw3d();
  if (k === 'block|block') { const B = BLK[e.target.value]; [V.block.bl, V.block.bh, V.block.bt] = B.slice(1, 4).map(FT); draw3d(true); V.block.mix = /^(hollow|laterite)$/.test(e.target.value) ? '1:5' : '1:6'; const el = document.getElementById('atc-block-mix'); if (el) el.value = V.block.mix; }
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
 .at-3d{position:relative;margin:4px 0 12px;background:#fff;border:1px solid #fdba74;border-radius:12px;overflow:hidden}.at-3d svg{display:block;width:100%}.at-3d label{position:absolute;transform:translate(-50%,-50%);width:20%;margin:0;text-align:center;font-size:11.5px;font-weight:800;line-height:1.2}.at-3d span{display:block}.at-calc .at-3d input{width:100%;min-height:34px;height:34px;box-sizing:border-box;margin:0;padding:2px;text-align:center;font-size:16px;font-weight:800;border:2px solid;border-radius:9px;background:#fff;color:#0f172a}
 .at-cn{margin:8px 0;font-size:13px;line-height:1.45;color:#475569}`;
 document.head.appendChild(st);
 try { Object.assign(LX_ML_UI, { 'Steel (kambi) calculator': 'കമ്പി കാൽക്കുലേറ്റർ', 'I know the': 'അറിയാവുന്നത്', 'Number of bars': 'കമ്പിയുടെ എണ്ണം', 'Weight (kg)': 'തൂക്കം (kg)', 'Length of one bar': 'ഒരു കമ്പിയുടെ നീളം', 'Total weight': 'ആകെ തൂക്കം', 'Blocks in 1 sq m': '1 ച. മീറ്ററിൽ എത്ര കട്ട', 'Height': 'ഉയരം', 'Approximate weight. Real bars can be a few percent lighter or heavier – the shop’s weighing scale decides.': 'ഏകദേശ തൂക്കമാണ്. യഥാർത്ഥ കമ്പിക്ക് ഏതാനും ശതമാനം കൂടുകയോ കുറയുകയോ ചെയ്യാം – കടയിലെ തൂക്കമാണ് ശരി.', 'Room length': 'മുറിയുടെ നീളം', 'Room width': 'മുറിയുടെ വീതി', 'Wall height': 'ചുമരിന്റെ ഉയരം', 'Wall length': 'ചുമരിന്റെ നീളം', 'Length': 'നീളം', 'Width': 'വീതി', 'Width / height': 'വീതി / ഉയരം', 'Thickness': 'കനം', 'Doors & windows, total': 'വാതിൽ, ജനൽ ആകെ വിസ്തീർണ്ണം', 'Or: wall area': 'അല്ലെങ്കിൽ ചുമരിന്റെ വിസ്തീർണ്ണം', 'Or: area': 'അല്ലെങ്കിൽ വിസ്തീർണ്ണം', 'Block work calculator': 'കട്ടപ്പണി കാൽക്കുലേറ്റർ', 'Block': 'കട്ട', 'Joint (mm)': 'ജോയിന്റ് (mm)', 'Breakage %': 'പൊട്ടിപ്പോകുന്നത് %', 'Change joint and breakage': 'ജോയിന്റും പൊട്ടലും മാറ്റുക', 'Wall area': 'ചുമരിന്റെ വിസ്തീർണ്ണം', 'Wall thickness': 'ചുമരിന്റെ കനം', 'Block sizes differ from place to place – measure one block first. Quantity only; ask the engineer for the mix.': 'കട്ടയുടെ സൈസ് പല സ്ഥലത്തും വ്യത്യാസമുണ്ട് – ആദ്യം ഒരു കട്ട അളന്നു നോക്കുക. സാധനത്തിന്റെ അളവ് മാത്രം; മിക്സ് എൻജിനീയറോട് ചോദിക്കുക.',
  'Paint calculator': 'പെയിന്റ് കാൽക്കുലേറ്റർ', 'Tile calculator': 'ടൈൽ കാൽക്കുലേറ്റർ', 'Concrete calculator': 'കോൺക്രീറ്റ് കാൽക്കുലേറ്റർ', 'Plaster calculator': 'പ്ലാസ്റ്റർ കാൽക്കുലേറ്റർ',
  'Room length (ft)': 'മുറിയുടെ നീളം (അടി)', 'Room width (ft)': 'മുറിയുടെ വീതി (അടി)', 'Wall height (ft)': 'ചുമരിന്റെ ഉയരം (അടി)', 'Wall length (ft)': 'ചുമരിന്റെ നീളം (അടി)', 'Rooms of this size': 'ഇതേ അളവിലുള്ള മുറികൾ', 'Doors & windows, total (sq ft)': 'വാതിൽ, ജനൽ ആകെ (ചതുരശ്ര അടി)', 'Or: wall area (sq ft)': 'അല്ലെങ്കിൽ ചുമരിന്റെ വിസ്തീർണ്ണം (ച. അടി)', 'Or: area (sq ft)': 'അല്ലെങ്കിൽ വിസ്തീർണ്ണം (ച. അടി)',
  'Ceiling too': 'സീലിംഗും വേണം', 'Putty, 2 coats': 'പുട്ടി, 2 കോട്ട്', 'Primer, 1 coat': 'പ്രൈമർ, 1 കോട്ട്', 'Length (ft)': 'നീളം (അടി)', 'Width (ft)': 'വീതി (അടി)', 'Width / height (ft)': 'വീതി / ഉയരം (അടി)', 'Tile': 'ടൈൽ', 'Sq ft in one box (see the box)': 'ഒരു ബോക്സിൽ എത്ര ച. അടി (ബോക്സിൽ നോക്കുക)', 'Wastage %': 'വേസ്റ്റേജ് %', 'Tile adhesive': 'ടൈൽ പശ',
  'Thickness (inch)': 'കനം (ഇഞ്ച്)', 'Thickness (mm)': 'കനം (mm)', 'Mix (cement : sand : metal)': 'മിക്സ് (സിമന്റ് : മണൽ : മെറ്റൽ)', 'Mix (cement : sand)': 'മിക്സ് (സിമന്റ് : മണൽ)', 'Change coverage': 'കവറേജ് മാറ്റുക', 'Emulsion 2 coats: sq ft a litre': 'എമൽഷൻ 2 കോട്ട്: 1 ലിറ്ററിന് ച. അടി', 'Putty 2 coats: sq ft a kg': 'പുട്ടി 2 കോട്ട്: 1 കിലോയ്ക്ക് ച. അടി', 'Primer: sq ft a litre': 'പ്രൈമർ: 1 ലിറ്ററിന് ച. അടി', 'Adhesive 3 mm: sq ft a 20 kg bag': 'പശ 3 mm: 20 കിലോ ബാഗിന് ച. അടി',
  'Write the sizes to see the quantity.': 'അളവുകൾ എഴുതിയാൽ വേണ്ട സാധനം കാണാം.', 'Write how many sq ft one box has': 'ഒരു ബോക്സിൽ എത്ര ചതുരശ്ര അടി ഉണ്ടെന്ന് എഴുതുക', 'Area to paint': 'പെയിന്റ് ചെയ്യേണ്ട വിസ്തീർണ്ണം', 'Area': 'വിസ്തീർണ്ണം', 'With wastage': 'വേസ്റ്റേജ് ചേർത്ത്', 'Concrete': 'കോൺക്രീറ്റ്', 'Mortar': 'ചാന്ത്',
  'Interior walls. From what Asian Paints, Berger, Nerolac, Birla White and JK recommend. It changes with the wall and the brand – check the tin.': 'അകത്തെ ചുമരുകൾക്ക്. Asian Paints, Berger, Nerolac, Birla White, JK എന്നിവർ പറയുന്ന കണക്ക് അനുസരിച്ച്. ചുമരും ബ്രാൻഡും അനുസരിച്ച് മാറും – ടിന്നിൽ നോക്കുക.', 'Where': 'എവിടെ', 'Tiles in a box as Kajaria packs them, adhesive as Roff and MYK recommend. Other brands differ – look at the box before you order.': 'ബോക്സിലെ ടൈൽ Kajaria-യുടെ കണക്കും പശ Roff, MYK പറയുന്ന കണക്കുമാണ്. മറ്റ് ബ്രാൻഡിൽ മാറും – ഓർഡർ ചെയ്യുന്നതിന് മുമ്പ് ബോക്സിൽ നോക്കുക.',
  'Quantity only, without steel or wastage. 1:4:8 is levelling concrete (PCC) with 40 mm metal. Ask the engineer for the thickness and the mix.': 'സാധനത്തിന്റെ അളവ് മാത്രം; കമ്പിയും വേസ്റ്റേജും ചേർത്തിട്ടില്ല. 1:4:8 എന്നത് 40 mm മെറ്റൽ ഇട്ട PCC-ക്കാണ്. കനവും മിക്സും എൻജിനീയറോട് ചോദിക്കുക.', 'Quantity only, without wastage. Ask the engineer for the mix.': 'സാധനത്തിന്റെ അളവ് മാത്രം; വേസ്റ്റേജ് ചേർത്തിട്ടില്ല. മിക്സ് എൻജിനീയറോട് ചോദിക്കുക.' }); } catch (e) { }
})(typeof window !== 'undefined' ? window : globalThis);
