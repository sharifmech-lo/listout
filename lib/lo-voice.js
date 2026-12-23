/* ListOut voice reader (23 Dec 2026, owner): Malayalam and English mixed, and only ListOut's own items.
   Used by ListOut (search box and Speak your list) and LO Connect (Add list → Voice).
   LOV.set({ items, ml, num, tr }) once; LOV.strict(words) = the items a spoken / typed name means; LOV.parse(text) = rows with size, brand, quantity.
   "PVC pipe" = PVC Pipe only. "elbow" = PVC Elbow first, then the elbows of the other materials. A word that is not in ListOut is left out. */
(function () {
  let D = { items: [], ml: [], num: {}, tr: null }, V = null, BR = null, CORE = new Map();
  const isMl = /[\u0D00-\u0D7F]/;
  const EXTRA = [['ജംഗ്ഷൻ', 'junction'], ['ജങ്ഷൻ', 'junction'], ['ജംക്ഷൻ', 'junction'], ['ജെബി', 'jb'], ['ലെങ്ത്', 'length'], ['ലെങ്ങ്ത്', 'length'], ['ലെംഗ്ത്', 'length'], ['ലെന്ത്', 'length'], ['ലെൻത്', 'length'], ['നീളം', 'length'], ['എണ്ണം', 'nos'], ['എണ്ണ', 'nos'], ['നമ്പർ', 'nos'], ['പീസ്', 'nos'], ['കോയിൽ', 'coil'], ['കോയിൽസ്', 'coil'], ['കെട്ട്', 'coil'], ['ബണ്ടിൽ', 'coil'], ['റോൾ', 'roll'], ['പാക്കറ്റ്', 'packet'],
    ['റെഡ്', 'red'], ['ചുവപ്പ്', 'red'], ['ബ്ലാക്ക്', 'black'], ['കറുപ്പ്', 'black'], ['ഗ്രീൻ', 'green'], ['പച്ച', 'green'], ['യെല്ലോ', 'yellow'], ['മഞ്ഞ', 'yellow'], ['ബ്ലൂ', 'blue'], ['നീല', 'blue'], ['ഗ്രേ', 'grey'], ['വൈറ്റ്', 'white'], ['വെള്ള', 'white'], ['എസ്ഡബ്ല്യുആർ', 'swr'], ['എസ് ഡബ്ല്യു ആർ', 'swr'], ['എൻഡ്', 'end'], ['ക്യാപ്', 'cap'], ['ട്രാപ്', 'trap'], ['പോയിന്റ്', 'point'], ['ഡോർ', 'door'], ['ഡിഗ്രി', 'degree'], ['മെറ്റൽ', 'metal'], ['സർഫസ്', 'surface'], ['സർഫേസ്', 'surface'], ['കോൺക്രീറ്റ്', 'concrete'], ['വേ', 'way'], ['പോൾ', 'pole'], ['പിന്നെ', ','], ['ആൻഡ്', ','], ['ഉം', ','],
    ['ഒരിഞ്ച്', '1 inch'], ['ഒരിഞ്ചിന്റെ', '1 inch'], ['ഒന്നരയിഞ്ച്', '1.5 inch'], ['ഒന്നരിഞ്ച്', '1.5 inch'], ['ഒന്നേകാലിഞ്ച്', '1.25 inch'], ['രണ്ടിഞ്ച്', '2 inch'], ['രണ്ടരയിഞ്ച്', '2.5 inch'], ['രണ്ടരിഞ്ച്', '2.5 inch'], ['മൂന്നിഞ്ച്', '3 inch'], ['നാലിഞ്ച്', '4 inch'], ['ആറിഞ്ച്', '6 inch'], ['അരയിഞ്ച്', '1/2 inch'], ['അരിഞ്ച്', '1/2 inch'], ['മുക്കാലിഞ്ച്', '3/4 inch'],
    ['അര', '0.5'], ['മുക്കാൽ', '0.75'], ['കാൽ', '0.25'], ['ഒന്നര', '1.5'], ['രണ്ടര', '2.5'], ['ഒന്നേകാൽ', '1.25'], ['ഒരു', '1'], ['വേണം', ''], ['വേണ്ട', ''], ['തരണം', ''], ['ഇട്ടോ', ''], ['ഓക്കെ', '']];
  const NW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
  const sing = w => w.length > 3 && /[^s]s$/.test(w) && !/^(brass|cross|glass|gas|plus|nos)$/.test(w) ? w.slice(0, -1) : w;
  function lev(a, b, max) { if (Math.abs(a.length - b.length) > max) return max + 1; let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[b.length]; }
  function translit(w) { const t = D.tr; if (!t) return ''; let o = ''; for (let i = 0; i < w.length; i++) { const c = w[i], n = w[i + 1]; if (t.C[c]) { o += t.C[c]; if (n === '്') i++; else if (t.S[n]) { o += t.S[n]; i++; } else o += 'a'; } else if (t.V[c]) o += t.V[c]; else if (t.S[c]) o += t.S[c]; else if (t.CH[c]) o += t.CH[c]; else if (c !== '്' && !/[\u200c\u200d]/.test(c)) o += c; } return o; }
  function toEn(t) {
    t = String(t || '').replace(/[\u200c\u200d]/g, ''); if (!isMl.test(t)) return t;
    const all = EXTRA.concat(D.ml || []).map(x => [x[0].replace(/[\u200c\u200d]/g, ''), x[1]]); let s = ' ' + t.replace(/([,;:!?\n]|\.(?!\d))/g, ' $1 ').replace(/(\d)(?=[\u0D00-\u0D7F])/g, '$1 ').replace(/\s+/g, ' ') + ' ';
    all.filter(x => x[0].includes(' ')).forEach(([w, e]) => { s = s.split(' ' + w + ' ').join(' ' + e + ' '); });
    const one = new Map(); all.forEach(([w, e]) => { if (!w.includes(' ') && !one.has(w)) one.set(w, e); });
    const pre = [...one.keys()].filter(w => w.length >= 4).sort((a, b) => b.length - a.length), nk = Object.keys(D.num || {}).filter(k => isMl.test(k)), num = {}; nk.forEach(k => { num[k.replace(/[\u200c\u200d]/g, '')] = D.num[k]; });
    return s.trim().split(' ').map(w => { if (!isMl.test(w)) return w; if (one.has(w)) return one.get(w); if (num[w] != null) return String(num[w]); const p = pre.find(k => w.startsWith(k)); if (p) return one.get(p); const n = Object.keys(num).sort((a, b) => b.length - a.length).find(k => k.length >= 3 && w.startsWith(k)); return n ? String(num[n]) : translit(w); }).join(' ');
  }
  // one spelling for sizes: 1", 1/2", 20mm, 2.5sqmm, 6a
  function norm(t) {
    let s = ' ' + toEn(t).toLowerCase().replace(/[“”″]/g, '"').replace(/½/g, ' 1/2').replace(/¾/g, ' 3/4').replace(/¼/g, ' 1/4').replace(/\n/g, ' , ') + ' ';
    s = s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-](one|two|three|four|five|six|seven|eight|nine)\b/g, (m, a, b) => NW[a] + NW[b])
      .replace(/\bone and a half\b/g, '1.5').replace(/\bhalf(?=\s*(inch|"))/g, '1/2').replace(/\bthree\s*(fourths?|quarters?)\b/g, '3/4').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g, m => NW[m]).replace(/(\d)\s+point\s+(\d)/g, '$1.$2');
    s = s.replace(/\binch(es)?\b/g, '"').replace(/(\d)\s+(1\/2|1\/4|3\/4)\s*"/g, (m, a, f) => (+a + { '1/2': .5, '1/4': .25, '3/4': .75 }[f]) + '"').replace(/([\d/])\s+"/g, '$1"').replace(/(^|[^\d.])0?\.50?"/g, '$11/2"').replace(/(^|[^\d.])0?\.75"/g, '$13/4"').replace(/(^|[^\d.])0?\.25"/g, '$11/4"')
      .replace(/(\d)\s*(sq\.?\s*mm|square\s*mm|square|sq)\b/g, '$1sqmm').replace(/(\d)\s*(mm|swg)\b/g, '$1$2').replace(/(\d)\s*(amps?|ampere|a)\b/g, '$1a').replace(/(\d)\s*(watts?|w)\b/g, '$1w').replace(/(\d)\s*(degrees?|°)/g, '$1deg').replace(/\bco\s+box\b/g, 'co-box').replace(/\bjb\b/g, 'junction box').replace(/\bteflon\b(?! tape)/g, 'teflon tape').replace(/\b(rawl\s*plug)\b/g, 'wall plug').replace(/\bu\s*pvc\b/g, 'upvc').replace(/\bc\s+pvc\b/g, 'cpvc').replace(/\bp\s*v\s*c\b/g, 'pvc').replace(/\bpp\s*r\b/g, 'ppr').replace(/\bcoupling\b/g, 'coupler').replace(/\bsocket\s+wire\b/g, 'wire');
    return s.replace(/\s+/g, ' ').trim();
  }
  // wires carry their colour as the size and had no brand list: they take the cable makers' names (23 Dec 2026)
  function wireBrands() { const c = D.items.find(e => /multi core cable/i.test(e.name) && (e.brands || []).length); if (c) D.items.forEach(e => { if (/^Wire \d/.test(e.name) && !(e.brands || []).length) e.brands = c.brands.slice(); }); }
  const words = n => String(n || '').toLowerCase().replace(/(\d)°/g, '$1deg ').replace(/[^a-z0-9.\/+-]+/g, ' ').trim().split(' ').filter(Boolean);
  const SKIP = /^(\d[\d.\/x-]*|sq|mm|m|\d+(mm|m|a|w|sqmm)|of|with|for|the|and|or|x|\d-pole|\d+a|-+|\/)$/;
  function coreOf(e) { let c = CORE.get(e); if (c) return c; const nm = e.name, out = nm.replace(/\([^)]*\)/g, ' '), a = words(out).map(sing), par = words((nm.match(/\(([^)]*)\)/g) || []).join(' ')).map(sing);
    c = { core: a.filter(w => !SKIP.test(w)), any: new Set([...a, ...par, ...words(e.alias).map(sing)]) }; CORE.set(e, c); return c; }
  function vocab() { if (V) return; V = new Set(); BR = new Map(); D.items.forEach(e => { coreOf(e).any.forEach(w => { if (/^[a-z]/.test(w) && w.length > 1 || /deg$/.test(w)) V.add(w); }); (e.brands || []).forEach(b => { const k = String(b).toLowerCase(), f = k.split(/[^a-z0-9]+/)[0]; if (/^(non|no|plastic|nylon|standard|with|without|any)$/.test(f)) return; BR.set(k.replace(/[^a-z0-9]/g, ''), b); if (f.length > 1 && !BR.has(f)) BR.set(f, b); }); });
    ['pipe', 'wire', 'cable'].forEach(w => V.add(w)); }
  const MAT = ['pvc', 'swr', 'cpvc', 'ppr', 'upvc', 'astm', 'gi', 'ss', 'conduit'];
  const rank = e => { const c = coreOf(e).core; return c.includes('swr') ? 4 : c[0] === 'pvc' && !c.includes('conduit') ? 0 : c[0] === 'cpvc' ? 1 : c[0] === 'ppr' ? 2 : c[0] === 'astm' ? 3 : 5; };
  const base = c => c.filter(w => !MAT.includes(w)).length;
  function strict(W) {
    vocab(); W = W.map(sing); if (!W.length) return [];
    let L = D.items.filter(e => { const s = coreOf(e).any; return W.every(w => s.has(w)); }); if (!L.length) return [];
    const U = [...new Set(W)], ex = L.filter(e => { const c = new Set(coreOf(e).core); return c.size === U.length && U.every(w => c.has(w)); });
    if (ex.length && U.length > 1) return ex;
    const h = W[W.length - 1], hd = L.filter(e => { const c = coreOf(e).core; return c[c.length - 1] === h; });
    L = hd.length ? hd : ex.length ? ex : L;
    return L.map((e, i) => { const r = rank(e), x = (ex.includes(e) && words(e.name).length === U.length ? 0 : 1) + (e.group === 'Temporary Connection' ? 1 : 0); return { e, i, r, x, p: h !== 'socket' && r <= 4 && base(coreOf(e).core) === 1 ? 0 : 1 }; }).sort((a, b) => a.p - b.p || (a.p ? 0 : a.r - b.r) || a.x - b.x || a.i - b.i).map(x => x.e);
  }
  // the item list for spoken words; a word that fits nothing is dropped, the item word (the last one) stays
  function find(W) { let r = strict(W); if (r.length || W.length < 2) return r; for (let i = 0; i < W.length - 1; i++) { r = strict(W.filter((_, k) => k !== i)); if (r.length) return r; } r = strict(W.slice(-1)); if (r.length) return r; for (const w of W) { r = strict([w]); if (r.length) return r; } return []; }
  const inch = s => { const m = String(s).match(/\(([^)]+")\)/), t = (m ? m[1] : String(s)); if (!/"/.test(t) || / x /.test(t)) return null; const v = t.replace(/"/g, '').trim(); const f = v.match(/^(\d+)\/(\d+)$/); return f ? f[1] / f[2] : /^\d+(\.\d+)?$/.test(v) ? +v : null; };
  const key = s => String(s).toLowerCase().replace(/[“”″]/g, '"').replace(/sq\.?\s*mm/g, 'sqmm').replace(/\s+/g, '');
  function sizeOf(e, z) { if (!z) return ''; const S = (e.sizes || []).filter(s => s && s !== '-'), n = inch(z), k = key(z); return S.find(s => key(s) === k) || (n != null ? S.find(s => inch(s) === n) : '') || S.find(s => key(s) === k.replace(/(mm|a|w|sqmm)$/, '')) || S.find(s => key(s) === k.replace(/(module|m)$/, 'md')) || S.find(s => key(s).startsWith(k + '(') || key(s).startsWith(k + 'x')) || ''; }
  const hasSize = (e, z) => !!sizeOf(e, z) || key(e.name).includes(key(z));
  const UN = { length: 1, lengths: 1, len: 1, nos: 1, no: 1, number: 1, numbers: 1, piece: 1, pieces: 1, pcs: 1, pc: 1, coil: 1, coils: 1, roll: 1, rolls: 1, bundle: 1, bundles: 1, packet: 1, packets: 1, pkt: 1, set: 1, sets: 1, meter: 1, meters: 1, metre: 1, metres: 1, mtr: 1 };
  function tokens(text) {
    vocab(); const raw = norm(text).replace(/([,;])/g, ' $1 ').replace(/\.(?=\s|$)/g, ' , ').split(/\s+/).filter(Boolean), out = [];
    for (let i = 0; i < raw.length; i++) { const t = raw[i], n = raw[i + 1] || '';
      if (/^[,;]$/.test(t) || /^(and|then|next|plus)$/.test(t)) { out.push({ k: 'sep' }); continue; }
      if (/^\d+(\.\d+)?$/.test(t)) { if (UN[n]) { out.push({ k: 'qty', v: +t, u: n }); i++; continue; } if (/^(core|way|pole|module|m)$/.test(n)) { out.push({ k: 'spec', v: t + ' ' + n }); i++; continue; } if (n === 'x' && /^\d/.test(raw[i + 2] || '')) { out.push({ k: 'size', v: t + 'x' + raw[i + 2] }); i += 2; continue; } out.push({ k: 'num', v: +t }); continue; }
      const q = t.match(/^(\d+)(nos|pcs|coil|roll|length|lengths)$/); if (q) { out.push({ k: 'qty', v: +q[1], u: q[2] }); continue; }
      if (/^\d+deg$/.test(t)) { out.push({ k: 'word', v: t }); continue; }
      if (/^[\d./]+("|mm|sqmm|a|w|swg|m|md)$/.test(t) || /^\d+\/\d+"?$/.test(t) || /^\d+(\.\d+)?"?x\d/.test(t)) { out.push({ k: 'size', v: /^\d+\/\d+$/.test(t) ? t + '"' : t }); continue; }
      const w = sing(t.replace(/[^a-z0-9-]/g, '')); if (!w) continue; if (/^(red|black|green|yellow|blue|grey|gray|white|brown|orange)$/.test(w)) { out.push({ k: 'col', v: w === 'gray' ? 'grey' : w }); continue; } const two = (w + n.replace(/[^a-z0-9]/g, ''));
      if (BR.has(two) && n && two !== w) { out.push({ k: 'brand', v: BR.get(two) }); i++; continue; }
      if (V.has(w)) { out.push({ k: 'word', v: w }); continue; } if (BR.has(w)) { out.push({ k: 'brand', v: BR.get(w) }); continue; }
      if (w.length >= 4 && /^[a-z]/.test(w)) { const m = w.length >= 7 ? 2 : 1, c = [...V].filter(x => x.length >= 4 && x[0] === w[0] && lev(w, x, m) <= m).sort((a, b) => lev(w, a, 2) - lev(w, b, 2))[0]; if (c) { out.push({ k: 'word', v: c }); continue; }
        const b = [...BR.keys()].find(x => x.length >= 5 && x[0] === w[0] && lev(w, x, m) <= m); if (b) { out.push({ k: 'brand', v: BR.get(b) }); continue; } }
      out.push({ k: 'x', v: t }); }
    return out;
  }
  function parse(text) {
    const T = tokens(text), rows = [], miss = []; let g = null, last = null; const fresh = () => ({ W: [], size: '', brand: '', qty: 0, spec: '', col: '', x: [] });
    const flush = () => { const s = g; g = null; if (!s) return; let W = s.W;
      if (!W.length) { if (last && (s.size || s.col) && s.qty) W = last.W; else { if (s.x.length && s.qty) miss.push({ said: s.x.join(' '), qty: s.qty }); return; } }
      if (W.every(w => MAT.includes(w))) { if (s.qty && s.size) W = [...W, 'pipe']; else return; }
      let L = find(W); if (!L.length) { miss.push({ said: W.join(' '), qty: s.qty }); return; }
      if (last && last.mat && !W.some(w => MAT.includes(w))) { const m = L.filter(e => coreOf(e).core.includes(last.mat)); if (m.length) L = m; }
      if (s.spec) { const k = L.filter(e => key(e.name).includes(key(s.spec)) || (e.sizes || []).some(z => key(z) === key(s.spec))); if (k.length) L = k; else { const a = D.items.filter(e => key(e.name).includes(key(s.spec)) && W.some(w => coreOf(e).any.has(w) || w === 'wire' && coreOf(e).any.has('cable'))); if (a.length) L = a; } }
      if (!s.spec && /^[\d.]+sqmm$/.test(s.size) && W.includes('cable') && W.every(w => w === 'cable' || w === 'wire')) { const k = D.items.filter(e => /^Wire \d/.test(e.name) && key(e.name) === 'wire' + s.size); if (k.length) L = k; }   // "RR cable 1 square red" is the house wire
      if (s.brand) { const k = L.filter(e => (e.brands || []).includes(s.brand)); if (k.length && !k.includes(L[0]) && W.length < 2) L = k; }
      const e = (s.size && L.find(x => hasSize(x, s.size))) || L[0], S = (e.sizes || []).filter(z => z && z !== '-');
      let size = sizeOf(e, s.size) || (s.spec && sizeOf(e, s.spec)) || (s.col && S.find(z => z.toLowerCase() === s.col)) || ''; if (!size && S.length === 1) size = S[0];
      const br = (e.brands || []).includes(s.brand) ? s.brand : '';
      rows.push({ e, size, brand: br, qty: s.qty, said: [s.brand, ...W, s.spec, s.size, s.col].filter(Boolean).join(' ') + (s.qty ? ' × ' + s.qty : '') });
      last = { W, mat: W.find(w => MAT.includes(w)) || (last && W === last.W ? last.mat : '') }; };
    T.forEach((t, i) => { const nx = (T[i + 1] || {}).k;
      if (t.k === 'sep') { if (g && (g.W.length || g.qty)) flush(); return; }
      if (g && g.qty && g.W.length && (t.k === 'word' || t.k === 'qty' || t.k === 'num' || (t.k === 'brand' && (nx === 'word' || g.brand)) || (t.k === 'size' && g.size) || (t.k === 'col' && g.col) || (t.k === 'x' && nx === 'word'))) flush();
      g = g || fresh();
      if (t.k === 'word') g.W.push(t.v); else if (t.k === 'size') g.size = t.v; else if (t.k === 'brand') g.brand = t.v; else if (t.k === 'spec') g.spec = t.v; else if (t.k === 'col') g.col = t.v; else if (t.k === 'qty' || t.k === 'num') g.qty = t.v; else if (t.k === 'x') g.x.push(t.v); });
    flush(); return { rows, miss };
  }
  const nameOf = (e, size) => { const o = e.optsFor ? e.optsFor(size) : e.optsBy ? (e.optsBy[size] || e.optsBy['*']) : null; if (o && o.length) return o[0]; if (e.opts && e.opts.values && e.opts.values.length) return e.opts.asName ? e.opts.values[0] : `${e.name} [${e.opts.values[0]}]`; return e.name; };
  const need = r => { const S = (r.e.sizes || []).filter(s => s && s !== '-'); return !(r.qty > 0) || (S.length > 1 && !r.size); };
  const cat = () => D.items.map((e, n) => [n, e.name, (e.sizes || []).filter(s => s && s !== '-').join(', '), (e.brands || []).filter(b => b && b !== '-').join(', '), e.unit || 'Nos'].join(' | ')).join('\n');
  // what the voice service read, checked again here: its numbers for "4 length", and its gaps filled by the reader above
  function check(items, unknown, text) {
    const L = parse(text || ''), used = new Set(), rows = [], miss = [];
    (items || []).forEach(x => { const e = D.items[x.i]; if (!e) return; let size = sizeOf(e, x.size) || ((e.sizes || []).filter(s => s && s !== '-').length === 1 ? e.sizes[0] : ''), qty = +x.qty || 0;
      const k = L.rows.findIndex((r, i) => !used.has(i) && r.e === e && (!size || !r.size || r.size === size)), l = k >= 0 ? L.rows[k] : null; if (l) used.add(k);
      const TS = tokens(x.said || ''), sc = TS.find(t => t.k === 'col'), sb = TS.find(t => t.k === 'brand'), xb = tokens(x.brand || '').find(t => t.k === 'brand');
      if (!size && sc) size = (e.sizes || []).find(z => String(z).toLowerCase() === sc.v) || '';   // the colour was said: it is not asked again
      const q = TS.filter(t => t.k === 'qty').pop(); if (q) qty = q.v; else if (!qty && l) qty = l.qty; if (l && l.qty === qty && !l.size && size && sizeOf(e, String(qty) + '"') === size) size = '';   // "4 length" is not 4 inch
      if (!size && l) size = l.size; const b = (e.brands || []).find(y => y.toLowerCase() === String(x.brand || '').toLowerCase()) || [xb, sb].map(t => t && t.v).find(y => y && (e.brands || []).includes(y)) || (l && l.brand) || ''; rows.push({ e, size, brand: b, qty, said: x.said || '' }); });
    if (!rows.length) return { rows: L.rows, miss: L.rows.length ? L.miss : (unknown || []).length ? unknown : L.miss };
    (unknown || []).forEach(u => { const p = parse(u.said || ''); if (p.rows.length && !need({ ...p.rows[0], qty: p.rows[0].qty || +u.qty || 0 })) rows.push({ ...p.rows[0], qty: p.rows[0].qty || +u.qty || 0 }); else miss.push(u); });
    return { rows, miss };
  }
  window.LOV = { set(d) { D = Object.assign(D, d); V = BR = null; CORE = new Map(); wireBrands(); }, get data() { return D; }, norm, tokens, strict, find, parse, sizeOf, nameOf, need, cat, check,
    query(text) { const T = tokens(text), W = T.filter(t => t.k === 'word').map(t => t.v), q = T.filter(t => t.k === 'qty').pop(), z = T.find(t => t.k === 'size'), b = T.find(t => t.k === 'brand'); return { W, qty: q ? q.v : 0, size: z ? z.v : '', brand: b ? b.v : '', spec: T.some(t => t.k === 'spec' || t.k === 'num'), x: T.filter(t => t.k === 'x').map(t => t.v) }; } };
})();
