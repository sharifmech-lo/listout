"""Every line the ListOut app can send (owner, 17 Dec 2026), for the shops' prepared matches.
Run from the repo folder:  python3 -m http.server 8765 &  then  python3 tools/build_catalog_lines.py
Writes catalog/lines.json: [[name, size, brand, unit], ...] exactly as ListOut sends them (same clean-up as lcPayload0).
Run it again whenever the catalogue changes; LO Connect ERP reads it with "Prepare again"."""
from playwright.sync_api import sync_playwright
import json
JS = r"""(()=>{
 const out = [], seen = new Set(), errs = {};
 const clean = x => String(x || '').replace(/\s*\((?:LMS|MMS|HMS)\)/gi, '').replace(/\s*\[(?:single|double)\s*door\]/gi, '').replace(/\s*[–-]?\s*\bstandard\b\s*$/i, '').trim();
 const add = (name, size, brand, unit, from) => { name = clean(name); size = size && size !== '-' && !/^standard$/i.test(size) ? clean(size) : ''; brand = brand && !/^(standard|non brand|no brand|-)$/i.test(brand) ? brand : '';
  if (!name) return; const k = [name, size, brand].join('|').toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push([name, size, brand, unit || 'Nos', from]); };
 // 1) the quick-add / search items: every size × brand × option
 v47BuildIndex();
 _v47Idx.forEach(e => { if (e.kind && e.kind !== 'item') return;
  const sz = (e.sizes || ['-']).filter(Boolean); const br = (e.brands || []).filter(b => b && b !== '-'); const o1 = e.opts && e.opts.values || [null], o2 = e.opts2 && e.opts2.values || [null];
  (sz.length ? sz : ['-']).forEach(s => (br.length ? br : ['']).forEach(b => o1.forEach(a => o2.forEach(c => {
   let n = e.name; if (a) n = e.opts.asName ? a : `${n} [${a}]`; if (c) n += ` [${c}]`; add(n, s, b, e.unit, 'item'); })))); });
 // 2) the tile screens: every row × tile × choice × brand, through the row's own out()
 Object.entries(V47P).forEach(([pk, P]) => (P.secs || []).forEach(sec => (sec.rows || []).forEach(r => {
  if (typeof r.out !== 'function') return;
  const tiles = (Array.isArray(r.tiles) ? r.tiles : []).map(t => typeof t === 'object' ? (t.v || t.label || t.t) : t).filter(Boolean);
  const sels = (Array.isArray(r.sel) ? r.sel : []).map(x => ({ k: x.k, opts: (Array.isArray(x.opts) ? x.opts : [x.def]).map(v => typeof v === 'object' && v ? (v.v || v.label) : v) }));
  let combos = [{}]; sels.forEach(x => { combos = combos.flatMap(c => x.opts.map(v => Object.assign({}, c, { [x.k]: v }))); });
  const arr = x => { try { x = typeof x === 'function' ? x() : x; } catch (er) { x = []; } return Array.isArray(x) ? x.filter(v => typeof v === 'string') : []; };
  const shB = arr(P.shared && (P.shared.brands || P.shared.opts)), rB = arr(r.brands); const rb = r.noBrand ? [''] : (rB.length ? rB : (shB.length ? shB : ['']));
  combos.forEach(sel => tiles.forEach(tv => rb.forEach(b => {
   try { const c = { rs: { sel, brand: b }, tile: { v: tv, label: tv }, s: { shared: { brand: b } }, row: r, sec };
    let o = r.out(c); (Array.isArray(o) ? o : [o]).forEach(x => x && add(x.name, x.size, x.brand != null ? x.brand : b, x.unit, 'tile:' + pk)); }
   catch (er) { errs[pk + '.' + r.k] = String(er).slice(0, 80); } }))); })));
 return { lines: out, errs };
})()"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto('http://localhost:8765/index.html'); pg.wait_for_timeout(4000)
    r = pg.evaluate(JS); b.close()
L = r['lines']
print('lines', len(L), 'from items', sum(1 for x in L if x[4]=='item'), 'from tiles', sum(1 for x in L if x[4]!='item'), 'branded', sum(1 for x in L if x[2]))
print('errors', len(r['errs']), list(r['errs'].items())[:6])
import random; random.seed(1)
for x in random.sample(L, 12): print('  ', x)
json.dump([x[:4] for x in L], open('catalog/lines.json','w'), ensure_ascii=False, separators=(',',':'))
