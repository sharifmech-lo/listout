/* Item words for "Where can I buy?" (owner, 25 Dec 2026). Used by LO Connect (to write the shop's item list) and ListOut (to search it),
   so both sides read a name the same way: "GOLDMEDAL" = "gold medal", "elbo" = "elbow", 1 inch = 1", Junction Box = JB. */
(function () {
  const norm = s => String(s || '').toLowerCase().replace(/[“”″]/g, '"').replace(/½/g, '1/2').replace(/¾/g, '3/4').replace(/¼/g, '1/4')
    .replace(/\bjunction(\s*box(es)?)?\b|\bj\s*\.\s*b\b\.?/g, ' jb ').replace(/''|""/g, '"').replace(/(\d)\s*-?\s*(?:inches|inch)\b/g, '$1"')
    .replace(/(\d)[\s-]+(\d\/\d)/g, '$1-$2').replace(/sq\.?\s*mm|mm2|mm²|\bsq\b/g, 'sqmm').replace(/(\d)\s+(sqmm|mm|a|amps?|kg|w|way|m)\b/g, '$1$2').replace(/(\d)amps?\b/g, '$1a').replace(/×/g, 'x');
  const STOP = new Set('with and of the for type nos pcs no loose pack roll length lengths mtr in at to me near nearest shop shops where get buy'.split(' '));
  function split(s) {   // → { w: words, z: sizes }
    const w = [], z = []; norm(s).split(/[^a-z0-9.\/"-]+/).forEach(t => { t = t.replace(/^[.\-\/"]+|[.\-\/]+$/g, ''); if (!t) return;
      if (/^\d/.test(t)) { t.split(/(?<=[\d"])x(?=\d)/).forEach(p => z.push(p.replace(/"+$/, ''))); return; }
      t.split(/[-.\/"]+/).forEach(p => { if (p.length > 1 && !STOP.has(p)) w.push(p.length > 3 && /[^s]s$/.test(p) ? p.slice(0, -1) : p); }); });
    return { w: [...new Set(w)], z: [...new Set(z)], c: code(s) };
  }
  /* a product code (owner, 26 Dec 2026): "SP-ELB-110", "4011 B", "SPE110" – letters and digits only, small letters.
     A query is taken as a code when it is one or two words with a digit in it, or one word of 5+ letters and digits. */
  const cz = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function code(s) {   // → the codes to try: the whole text, then each word with a digit ("Supreme 4011" → supreme4011, 4011)
    const t = String(s || '').trim(), p = t.split(/\s+/); if (p.length > 2) return [];
    const ok = c => c.length >= 3 && c.length <= 24, o = [], c = cz(t);
    if (ok(c) && (/\d/.test(c) || (c.length >= 5 && p.length === 1))) o.push(c);
    if (p.length === 2) p.forEach(w => { const x = cz(w); if (ok(x) && /\d/.test(x) && !o.includes(x)) o.push(x); });
    return o;
  }
  // sounds the same (Kerala / Indian English): the rules of LO Connect's search
  const memo = new Map();
  function snd(w) {
    if (memo.has(w)) return memo.get(w); let k = w;
    k = k.replace(/(.)\1+/g, '$1').replace(/[ts]ion|shan/g, 'shn').replace(/ph|f/g, 'p').replace(/c(?=[ei])/g, 's').replace(/ck|c|q/g, 'k').replace(/z/g, 's').replace(/w/g, 'v').replace(/sh/g, 's').replace(/th/g, 't').replace(/y/g, 'i');
    k = k[0] + k.slice(1).replace(/[aeiou]/g, ''); k = k.replace(/(.)\1+/g, '$1').replace(/(..)s$/, '$1'); memo.set(w, k); return k;
  }
  const same = (q, w) => q === w || (q.length >= 3 && w.startsWith(q)) || (q.length >= 4 && w.length >= 4 && snd(q).length >= 3 && snd(q) === snd(w));
  // every word of the query is in the words? Two words written as one, or one as two, still count.
  function has(Q, W) {
    const J = W.slice(0, -1).map((x, i) => x + W[i + 1]), any = t => W.some(w => same(t, w)) || (t.length >= 5 && J.includes(t)), ok = Q.map(any);
    for (let i = 0; i < Q.length - 1; i++) if (!(ok[i] && ok[i + 1])) { const j = Q[i] + Q[i + 1]; if (j.length >= 5 && W.some(w => w === j)) ok[i] = ok[i + 1] = true; }
    return ok;
  }
  /* a price list → text for the cloud: "#brand" then "item words|size,size" lines. No rate, no stock, no quantity. */
  function pack(rows, max) {
    const B = new Map();
    // a row's product code goes on its item line as "=code" (owner, 26 Dec 2026), so a code typed in ListOut finds the shop
    const C = new Map();
    rows.forEach(r => { const b = split(r.brand).w.join(' '), bs = new Set(b.split(' ')), x = split(r.name), k = x.w.filter(w => !bs.has(w)).slice(0, 9).join(' '); if (!k) return;
      let m = B.get(b); if (!m) B.set(b, m = new Map()); let s = m.get(k); if (!s) m.set(k, s = new Set()); x.z.forEach(v => { if (s.size < 24 && v.length <= 10) s.add(v); });
      const c = cz(r.code); if (c.length >= 3 && c.length <= 24) { const ck = b + '\n' + k; let cs = C.get(ck); if (!cs) C.set(ck, cs = new Set()); if (cs.size < 24) cs.add(c); } });
    let o = '', n = 0; max = max || 600000;
    for (const [b, m] of B) { if (o.length + b.length > max) break; o += '#' + b + '\n'; for (const [k, s] of m) { const cs = C.get(b + '\n' + k), l = k + (cs ? ' =' + [...cs].join(' =') : '') + (s.size ? '|' + [...s].join(',') : '') + '\n'; if (o.length + l.length > max) break; o += l; n++; } }
    return { t: o, n };
  }
  function unpack(t) { const L = []; let b = ''; String(t || '').split('\n').forEach(l => { if (!l) return; if (l[0] === '#') { b = l.slice(1); return; } const i = l.indexOf('|'), kc = (i < 0 ? l : l.slice(0, i)).split(' '), k = kc.filter(x => x[0] !== '=').join(' '), cd = kc.filter(x => x[0] === '=').map(x => x.slice(1)); L.push({ b, k, cd, w: (b ? b.split(' ') : []).concat(k.split(' ')), z: i < 0 ? [] : l.slice(i + 1).split(',') }); }); return L; }
  /* one shop: { lv: 3 item and size, 2 item (this size not in its list), 1 brand only, 0 nothing; hits } */
  function find(q, L) {
    for (const c of q.c || []) {   // a product code: the item line that carries it (the whole code, or its start when 5+ long)
      const hits = L.filter(l => (l.cd || []).some(x => x === c || (c.length >= 5 && x.startsWith(c)))).map(l => ({ l, sz: true, code: 1 }));
      if (hits.length) return { lv: 3, hits, code: c };
    }
    if (!q.w.length) return { lv: 0, hits: [] };
    const hits = []; let br = '';
    for (const l of L) { const ok = has(q.w, l.w); if (ok.every(Boolean)) hits.push({ l, sz: !q.z.length || q.z.some(z => l.z.includes(z)) }); else if (!br && l.b && has(q.w, l.b.split(' ')).some(Boolean) && l.b.length > 2) br = l.b; }
    hits.sort((a, b) => b.sz - a.sz || a.l.w.length - b.l.w.length);
    return hits.length ? { lv: hits[0].sz ? 3 : 2, hits } : br ? { lv: 1, hits: [], br } : { lv: 0, hits: [] };
  }
  function ll(v) { const s = decodeURIComponent(String(v || '')); const m = s.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/) || s.match(/(-?\d{1,2}\.\d+)\s*,\s*\+?(-?\d{1,3}\.\d+)/) || s.match(/^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/); return m && Math.abs(+m[1]) <= 90 ? { lat: +m[1], lng: +m[2] } : null; }
  const cell = (a, o) => Math.floor(a * 4) + '_' + Math.floor(o * 4);   // about 27 km squares
  const cells = (p, n) => { const r = [], y = Math.floor(p.lat * 4), x = Math.floor(p.lng * 4); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) r.push((y + i) + '_' + (x + j)); return r; };
  function km(a, b) { const r = x => x * Math.PI / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); }
  const api = { split, pack, unpack, find, has, ll, cell, cells, km }; if (typeof window !== 'undefined') window.LOIW = api; if (typeof module !== 'undefined') module.exports = api;
})();
