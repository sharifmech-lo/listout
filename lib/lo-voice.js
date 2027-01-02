/* ListOut voice reader (23 Dec 2026, owner): Malayalam and English mixed, and only ListOut's own items.
   Used by ListOut (search box and Speak your list) and LO Connect (Add list → Voice).
   LOV.set({ items, ml, num, tr }) once; LOV.strict(words) = the items a spoken / typed name means; LOV.parse(text) = rows with size, brand, quantity.
   "PVC pipe" = PVC Pipe only. "elbow" = PVC Elbow first, then the elbows of the other materials. A word that is not in ListOut is left out. */
(function () {
  let TYPED = false;   // a pasted or typed list: "UPVC" stays as written
  let VOICE = false;   // spoken lists: no guessing on short or everyday words; the search box still forgives a typo in a short word
  let D = { items: [], ml: [], num: {}, tr: null }, V = null, BR = null, CORE = new Map();
  const isMl = /[\u0D00-\u0D7F]/;
  // tee and vent cowl as the voice service writes them (owner's list, 31 Dec 2026, 7:37 am: "tee 2, cowl 1" were not taken)
  const EXTRA = [['ടി വി', 'tv'], ['വയറിംഗ്', 'wiring'], ['വയറിങ്', 'wiring'], ['വയറിങ്ങ്', 'wiring'], ['വാട്ടർ', 'water'], ['വെള്ളത്തിന്റെ', 'water'], ['കോണ്ടുയിറ്റ്', 'conduit'], ['കോൺഡ്യൂട്ട്', 'conduit'], ['കോൺഡ്യുട്ട്', 'conduit'], ['കോണ്ടൂട്ട്', 'conduit'], ['കണ്ട്യൂട്ട്', 'conduit'], ['കോൺട്യൂട്ട്', 'conduit'], ['കോണ്ട്യൂട്ട്', 'conduit'], ['എം എം', 'mm'], ['എംഎം', 'mm'], ['എമ്മെം', 'mm'], ['സാഡിൽ', 'saddle'], ['യു പി വി സി', 'upvc'], ['സി പി വി സി', 'cpvc'], ['പി വി സി', 'pvc'], ['പി പി ആർ', 'ppr'], ['എ എസ് ടി എം', 'astm'], ['എഎസ് ടിഎം', 'astm'], ['എസ്ടിഎം', 'astm'], ['ആസ്റ്റം', 'astm'], ['ഒരെണ്ണം', '1 nos'], ['ഒന്നെണ്ണം', '1 nos'], ['രണ്ടെണ്ണം', '2 nos'], ['മൂന്നെണ്ണം', '3 nos'], ['നാലെണ്ണം', '4 nos'], ['അഞ്ചെണ്ണം', '5 nos'], ['ആറെണ്ണം', '6 nos'], ['ഏഴെണ്ണം', '7 nos'], ['എട്ടെണ്ണം', '8 nos'], ['ഒമ്പതെണ്ണം', '9 nos'], ['ഒൻപതെണ്ണം', '9 nos'], ['പത്തെണ്ണം', '10 nos'], ['പതിനഞ്ചെണ്ണം', '15 nos'], ['ഇരുപതെണ്ണം', '20 nos'], ['ഇരുപത്തഞ്ചെണ്ണം', '25 nos'], ['മുപ്പതെണ്ണം', '30 nos'], ['അമ്പതെണ്ണം', '50 nos'], ['നൂറെണ്ണം', '100 nos'], ['ടി', 'tee'], ['ടീ', 'tee'], ['റ്റി', 'tee'], ['റ്റീ', 'tee'], ['ടിയും', 'tee ,'], ['ടീയും', 'tee ,'], ['ടീസ്', 'tee'], ['വെന്റ്', 'vent'], ['വെൻറ്', 'vent'], ['വെൻ്റ്', 'vent'], ['കൗൾ', 'cowl'], ['കൗള്', 'cowl'], ['കൗളു', 'cowl'], ['കൗൽ', 'cowl'], ['കൗല്', 'cowl'], ['കവൾ', 'cowl'], ['കൌൾ', 'cowl'], ['കൌള്', 'cowl'], ['ഇൻസ്റ്റലേഷൻ', 'insulation'], ['ഇൻസ്റ്റാലേഷൻ', 'insulation'], ['ഇൻസുലേഷൻ', 'insulation'], ['ഇൻസുലേഷൻ', 'insulation'], ['ടേപ്പ്', 'tape'], ['ടേപ്', 'tape'], ['ഇഫാബ്', 'efab'], ['ഈഫാബ്', 'efab'], ['ഫാബ്', 'efab'], ['ജംഗ്ഷൻ', 'junction'], ['ജങ്ഷൻ', 'junction'], ['ജംക്ഷൻ', 'junction'], ['ജെബി', 'jb'], ['ലെങ്ത്', 'length'], ['ലെങ്ങ്ത്', 'length'], ['ലെംഗ്ത്', 'length'], ['ലെന്ത്', 'length'], ['ലെൻത്', 'length'], ['നീളം', 'length'], ['എണ്ണം', 'nos'], ['എണ്ണ', 'nos'], ['നമ്പർ', 'nos'], ['പീസ്', 'nos'], ['കോയിൽ', 'coil'], ['കോയിൽസ്', 'coil'], ['കെട്ട്', 'coil'], ['ബണ്ടിൽ', 'coil'], ['റോൾ', 'roll'], ['പാക്കറ്റ്', 'packet'],
    ['റെഡ്', 'red'], ['ചുവപ്പ്', 'red'], ['ബ്ലാക്ക്', 'black'], ['കറുപ്പ്', 'black'], ['ഗ്രീൻ', 'green'], ['പച്ച', 'green'], ['യെല്ലോ', 'yellow'], ['മഞ്ഞ', 'yellow'], ['ബ്ലൂ', 'blue'], ['നീല', 'blue'], ['ഗ്രേ', 'grey'], ['വൈറ്റ്', 'white'], ['വെള്ള', 'white'], ['എസ്ഡബ്ല്യുആർ', 'swr'], ['എസ് ഡബ്ല്യു ആർ', 'swr'], ['എൻഡ്', 'end'], ['ക്യാപ്', 'cap'], ['ട്രാപ്', 'trap'], ['പോയിന്റ്', 'point'], ['ഡോർ', 'door'], ['ഡിഗ്രി', 'degree'], ['മെറ്റൽ', 'metal'], ['സർഫസ്', 'surface'], ['സർഫേസ്', 'surface'], ['കോൺക്രീറ്റ്', 'concrete'], ['വേ', 'way'], ['പോൾ', 'pole'], ['പിന്നെ', ','], ['ആൻഡ്', ','], ['ഉം', ','],
    ['ഒരിഞ്ച്', '1 inch'], ['ഒരിഞ്ചിന്റെ', '1 inch'], ['ഒന്നരയിഞ്ച്', '1.5 inch'], ['ഒന്നരിഞ്ച്', '1.5 inch'], ['ഒന്നേകാലിഞ്ച്', '1.25 inch'], ['രണ്ടിഞ്ച്', '2 inch'], ['രണ്ടരയിഞ്ച്', '2.5 inch'], ['രണ്ടരിഞ്ച്', '2.5 inch'], ['മൂന്നിഞ്ച്', '3 inch'], ['നാലിഞ്ച്', '4 inch'], ['ആറിഞ്ച്', '6 inch'], ['അരയിഞ്ച്', '1/2 inch'], ['അരിഞ്ച്', '1/2 inch'], ['മുക്കാലിഞ്ച്', '3/4 inch'],
    ['ആമ്പിയർ', 'amp'], ['ആംപിയർ', 'amp'], ['ആമ്പിയർസ്', 'amp'], ['ആമ്പ്', 'amp'], ['ആംപ്', 'amp'], ['അപ്പെക്സ്', 'apex'], ['അപെക്സ്', 'apex'], ['അപാക്സ്', 'apex'], ['സൊലോട്ടോ', 'zoloto'], ['സോളോട്ടോ', 'zoloto'], ['സൊളോട്ടോ', 'zoloto'], ['ആങ്കർ', 'anchor'], ['റോമ', 'roma'], ['വാൽവ്', 'valve'], ['വാൽവ്സ്', 'valve'],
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
    let s = ' ' + toEn(String(t || '').replace(/\n/g, ' , ')).toLowerCase().replace(/[“”″]/g, '"').replace(/½/g, ' 1/2').replace(/¾/g, ' 3/4').replace(/¼/g, ' 1/4').replace(/\n/g, ' , ') + ' ';
    s = s.replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[\s-](one|two|three|four|five|six|seven|eight|nine)\b/g, (m, a, b) => NW[a] + NW[b])
      .replace(/\bone and a half\b/g, '1.5').replace(/\bhalf(?=\s*(inch|"))/g, '1/2').replace(/\bthree\s*(fourths?|quarters?)\b/g, '3/4').replace(/\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b/g, m => NW[m]).replace(/(\d)\s+point\s+(\d)/g, '$1.$2');
    s = s.replace(/\b(installation|instalation|insulations?|insolation)\s+tapes?\b/g, 'insulation tape').replace(/\bfab\b(?=.*\btape)|(?<=\btapes?\b.*)\bfab\b/g, 'efab');   // 24 Dec 2026: the voice often hears "installation tape" and "FAB"
    s = s.replace(/\binch(es)?\b/g, '"').replace(/(\d)\s+(1\/2|1\/4|3\/4)\s*"/g, (m, a, f) => (+a + { '1/2': .5, '1/4': .25, '3/4': .75 }[f]) + '"').replace(/([\d/])\s+"/g, '$1"').replace(/(^|[^\d.])0?\.50?"/g, '$11/2"').replace(/(^|[^\d.])0?\.75"/g, '$13/4"').replace(/(^|[^\d.])0?\.25"/g, '$11/4"')
      .replace(/(\d)\s*(sq\.?\s*mm|square\s*mm|square|sq)\b/g, '$1sqmm').replace(/(\d)\s*(mm|swg)\b/g, '$1$2').replace(/(\d)\s*(amps?|ampere|a)\b/g, '$1a').replace(/(\d)\s*(watts?|w)\b/g, '$1w').replace(/(\d)\s*(degrees?|°)/g, '$1deg').replace(/\bco\s+box\b/g, 'co-box').replace(/\bjb\b/g, 'junction box').replace(/\bteflon\b(?! tape)/g, 'teflon tape').replace(/\b(rawl\s*plug)\b/g, 'wall plug').replace(/\b(p|c|u)\.\s*(?=[pvc]\b)/g, '$1 ').replace(/\bv\.\s*(?=c\b)/g, 'v ').replace(/\bp\s*v\s*c\b/g, 'pvc').replace(/\b(u|you|yu)\s*pvc\b/g, 'upvc').replace(/\bc\s+pvc\b/g, 'cpvc').replace(/\ba\.?\s*s\.?\s*t\.?\s*m\b\.?/g, 'astm').replace(/\b(estm|hstm|astem|astim|asdm)\b/g, 'astm').replace(/\bpp\s*r\b/g, 'ppr').replace(/\bcoupling\b/g, 'coupler').replace(/\bsocket\s+wire\b/g, 'wire').replace(/\btea\b/g, 'tee');
    // spoken "UPVC" is plain PVC; the UPVC pipe is taken only when "ASTM" is said (owner, 31 Dec 2026, 8:02 am)
    if (VOICE && !TYPED) s = s.replace(/\b(astm)\s+u?pvc\b|\bu?pvc\s+(astm)\b/g, 'astm').replace(/\bupvc\b/g, 'pvc');
    s = s.replace(/(\d[\d.\/]*")\s*(?:x|by|into)\s*(\d[\d.\/]*")/g, '$1x$2');   // "1.5 inch x 1 inch" is one size
    // in a list of pipes and fittings: "call 1" is a cowl, "T 2" is a tee
    if (/\b(pipe|elbow|bend|coupler|clamp|reducer|pvc|cpvc|ppr|swr|tee)s?\b/.test(s)) s = s.replace(/\b(cowel|cowell|cowls|cawl|caul|kaul|kavul|kaval|kol|kaal|kal|call|cal|cool|coal|owl|cavil)\b(?=\s*(\d|,|$))/g, 'cowl').replace(/\b(t|ti|tii|thi)\b(?=\s*(\d|,|$))/g, 'tee');
    return s.replace(/\s+/g, ' ').trim();
  }
  // wires carry their colour as the size and had no brand list: they take the cable makers' names (23 Dec 2026)
  function wireBrands() { const c = D.items.find(e => /multi core cable/i.test(e.name) && (e.brands || []).length); if (c) D.items.forEach(e => { if (/^Wire \d/.test(e.name) && !(e.brands || []).length) e.brands = c.brands.slice(); }); }
  const words = n => String(n || '').toLowerCase().replace(/(\d)°/g, '$1deg ').replace(/[^a-z0-9.\/+-]+/g, ' ').trim().split(' ').filter(Boolean);
  const SKIP = /^(\d[\d.\/x-]*|sq|mm|m|\d+(mm|m|a|w|sqmm)|of|with|for|the|and|or|x|\d-pole|\d+a|-+|\/)$/;
  function coreOf(e) { let c = CORE.get(e); if (c) return c; const nm = e.name, out = nm.replace(/\([^)]*\)/g, ' '), a = words(out).map(sing), par = words((nm.match(/\(([^)]*)\)/g) || []).join(' ')).map(sing);
    c = { core: a.filter(w => !SKIP.test(w)), any: new Set([...a, ...par, ...words(e.alias).map(sing)]) }; CORE.set(e, c); return c; }
  function vocab() { if (V) return; V = new Set(); BR = new Map(); D.items.forEach(e => { coreOf(e).any.forEach(w => { if (/^[a-z]/.test(w) && w.length > 1 || /deg$/.test(w)) V.add(w); }); (e.brands || []).forEach(b => { const k = String(b).toLowerCase(), f = k.split(/[^a-z0-9]+/)[0]; if (/^(non|no|plastic|nylon|standard|with|without|any)$/.test(f)) return; BR.set(k.replace(/[^a-z0-9]/g, ''), b); if (f.length > 1 && !BR.has(f)) BR.set(f, b); }); });
    ['pipe', 'wire', 'cable', 'water', 'wiring', 'conduit'].forEach(w => V.add(w));
    // what people say for a brand that ListOut spells another way (24 Dec 2026, owner: "Apex" valves are Apaxx in ListOut)
    const has = b => D.items.some(e => (e.brands || []).includes(b)); [['apex', 'Apaxx'], ['apaxx', 'Apaxx'], ['roma', 'Anchor'], ['anchorroma', 'Anchor'], ['rrkable', 'RR Kabel'], ['rrcable', 'RR Kabel']].forEach(([k, b]) => { if (has(b)) BR.set(k, b); }); }
  /* pipes by mm (owner, 31 Dec 2026, 8:03 am): 16, 20, 25 or 32 mm pipe and "wiring pipe" = the conduit pipe; "25 mm WATER pipe" = PVC pipe 3/4" (20 mm = 1/2" …).
     A PPR, CPVC, ASTM or SWR pipe said by name stays that. */
  const MM_IN = { 20: '1/2"', 25: '3/4"', 32: '1"', 40: '1.25"', 50: '1.5"', 63: '2"', 75: '2.5"', 90: '3"', 110: '4"', 160: '6"' }, mmIn = z => { const m = String(z || '').match(/^(\d+)mm$/); return m && MM_IN[m[1]] || ''; };
  const CONDUIT = ['PVC Conduit Coupler', 'PVC Conduit Tee', 'PVC Conduit Elbow', 'PVC Conduit Inspection Bend', 'Wiring Clamp (Saddle)'];   // as the catalogue's "Conduit Fittings" card writes them
  const FITW = /^(pipe|elbow|bend|tee|coupler|reducer|clamp|union|cap|bush|mta|fta|valve|nipple|adapter)$/;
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
  function sizeOf(e, z) { if (!z) return ''; const S = (e.sizes || []).filter(s => s && s !== '-'), n = inch(z), k = key(z); return S.find(s => key(s) === k) || S.find(s => key(s) === 'jb' + k) || (n != null ? S.find(s => inch(s) === n) : '') || S.find(s => key(s) === k.replace(/(mm|a|w|sqmm)$/, '')) || S.find(s => key(s) === k.replace(/(module|m)$/, 'md')) || S.find(s => key(s).startsWith(k + '(') || key(s).startsWith(k + 'x')) || ''; }
  const hasSize = (e, z) => !!sizeOf(e, z) || key(e.name).includes(key(z));
  // ordinary words that must never be read as an item or a brand (24 Dec 2026, owner: only ListOut's own items, no other words)
  const FILL = new Set('okay first second third then next that this these those with from give take want need also some more only said says tell told friend please brother chetta chettan ikka sir bhai number numbers total items item list there here where what which about after before again'.split(' '));
  const WIRESZ = { '0.75': 1, '1': 1, '1.5': 1, '2.5': 1, '4': 1, '6': 1, '10': 1, '16': 1 };
  const UN = { length: 1, lengths: 1, len: 1, nos: 1, no: 1, number: 1, numbers: 1, piece: 1, pieces: 1, pcs: 1, pc: 1, coil: 1, coils: 1, roll: 1, rolls: 1, bundle: 1, bundles: 1, packet: 1, packets: 1, pkt: 1, set: 1, sets: 1, meter: 1, meters: 1, metre: 1, metres: 1, mtr: 1 };
  const COLR = /^(red|black|green|yellow|blue|grey|gray|white|brown|orange)$/;
  function tokens(text) {
    vocab(); const raw = norm(text).replace(/([,;])/g, ' $1 ').replace(/\.(?=\s|$)/g, ' , ').split(/\s+/).filter(Boolean), out = []; let ri = 0; const add = t => { t.r = ri; out.push(t); }; out.raw = raw;
    for (let i = 0; i < raw.length; i++) { const t = raw[i], n = raw[i + 1] || ''; ri = i;
      // "PVC pipe 2 inch 15 meter" (മീറ്റർ comes as "m"; 28 Dec 2026): on a pipe, wire or cable line that is the quantity in metres, not "15 module"
      { const mm = /^\d+(\.\d+)?$/.test(t) && /^(m|mtrs?|feet|foot|ft)$/.test(n) ? [t, n] : (t.match(/^(\d+(?:\.\d+)?)(m|mtrs?|ft)$/) || []).slice(1); if (mm.length && n !== 'x') { const LEN = /^(pipe|wire|cable|tray|trunking|channel|hose|flexible|flex)s?$/; let k = i - 1, ok = false; while (k >= 0 && !/^[,;]$/.test(raw[k])) if (LEN.test(raw[k--])) ok = true; for (let j = i + 1, c = 0; !ok && c < 5 && j < raw.length && !/^[,;]$/.test(raw[j]); j++, c++) if (LEN.test(raw[j])) ok = true;
        // "4 inch 5 length, 2 inch 15 meter": the pipe was said in the part before, this part has only a size
        if (!ok && !raw.slice(k + 1, i).some(x => V.has(sing(x)) && !COLR.test(x))) { const P = raw.slice(0, Math.max(0, k)); ok = P.map(x => LEN.test(x) ? 1 : V.has(sing(x)) && !UN[x] && !COLR.test(x) && !BR.has(x) && !MAT.includes(x) ? 2 : 0).filter(Boolean).pop() === 1; }
        if (ok) { add({ k: 'qty', v: +mm[0], u: /^m/.test(mm[1]) ? 'meter' : 'feet' }); if (mm[1] === n) i++; continue; } } }
      if (/^[,;]$/.test(t) || /^(and|then|next|plus)$/.test(t)) { add({ k: 'sep' }); continue; }
      if (/^\d+(\.\d+)?$/.test(t) && WIRESZ[t] && /^(wire|cable)s?$/.test(n) && (/\./.test(t) || raw.slice(i + 2, i + 9).some((x, k, a) => /^\d/.test(x) && UN[a[k + 1]]))) { add({ k: 'size', v: t + 'sqmm' }); continue; }   // "1.5 wire red 3 coil": 1.5 is the wire size
      // "wire 1.5 3 coil" / "വയർ 1.5 മൂന്ന് കോയിൽ" (24 Dec 2026): the number after "wire" is its size when the quantity comes after it, or when it is 0.75, 1.5 or 2.5
      if (WIRESZ[t] && !UN[n] && !/^(core|way|pole|module|m|x|sq|sqmm|mm|square)$/.test(n) && (/^(wire|cable)s?$/.test(raw[i - 1] || '') || (/^(wire|cable)s?$/.test(raw[i - 2] || '') && COLR.test(raw[i - 1]))) && (/\./.test(t) || (/^\d+$/.test(n) && UN[raw[i + 2]]))) { add({ k: 'size', v: t + 'sqmm' }); continue; }
      if (/^\d+$/.test(t) && /^(ml|kg|gm|ltr|litre)$/.test(n) && raw[i + 2] && /^\d/.test(raw[i + 2])) { add({ k: 'size', v: t + n }); i++; continue; }   // "solvent cement 250 ml 2"
      if (/^\d+(\.\d+)?$/.test(t)) { if (UN[n]) { add({ k: 'qty', v: +t, u: n }); i++; continue; } if (/^(core|way|pole|module|m)$/.test(n)) { add({ k: 'spec', v: t + ' ' + n }); i++; continue; } if (n === 'x' && /^\d/.test(raw[i + 2] || '')) { add({ k: 'size', v: t + 'x' + raw[i + 2] }); i += 2; continue; } add({ k: 'num', v: +t }); continue; }
      const q = t.match(/^(\d+)(nos|pcs|coil|roll|length|lengths)$/); if (q) { add({ k: 'qty', v: +q[1], u: q[2] }); continue; }
      if (/^\d+deg$/.test(t)) { add({ k: 'word', v: t }); continue; }
      if (/^[\d./]+("|mm|sqmm|a|w|swg|m|md)$/.test(t) || /^\d+\/\d+"?$/.test(t) || /^\d+(\.\d+)?"?x\d/.test(t)) { add({ k: 'size', v: /^\d+\/\d+$/.test(t) ? t + '"' : t }); continue; }
      const w = sing(t.replace(/[^a-z0-9-]/g, '')); if (!w) continue; if (/^(red|black|green|yellow|blue|grey|gray|white|brown|orange)$/.test(w)) { add({ k: 'col', v: w === 'gray' ? 'grey' : w }); continue; } const two = (w + n.replace(/[^a-z0-9]/g, ''));
      if (BR.has(two) && n && two !== w) { add({ k: 'brand', v: BR.get(two) }); i++; continue; }
      if (V.has(w)) { add(BR.has(w) ? { k: 'word', v: w, b: BR.get(w) } : { k: 'word', v: w }); continue; } if (BR.has(w)) { add({ k: 'brand', v: BR.get(w) }); continue; }
      if (w.length >= (VOICE ? 5 : 4) && /^[a-z]/.test(w) && !(VOICE && FILL.has(w))) { const m = w.length >= 8 ? 2 : 1, c = [...V].filter(x => x.length >= 4 && x[0] === w[0] && lev(w, x, m) <= m).sort((a, b) => lev(w, a, 2) - lev(w, b, 2))[0]; if (c) { add({ k: 'word', v: c }); continue; }
        const b = [...BR.keys()].find(x => x.length >= 5 && x[0] === w[0] && lev(w, x, m) <= m); if (b) { add({ k: 'brand', v: BR.get(b) }); continue; } }
      add({ k: 'x', v: t }); }
    return out;
  }
  // 24 Dec 2026 (owner): a brand said anywhere – first, last or in the middle – is the brand of every item it fits, as in the ListOut catalogue;
  // an item said with its own brand keeps that one. Valves are apart: "valve" is the ball valve, Apex (Apaxx) unless another make is said (e.g. "Zoloto valve").
  const isValve = e => /valve/i.test(e.name);
  const VALVE_BR = 'Apaxx', valveBr = e => /ball cock/i.test(e.name) && (e.brands || []).includes('Runs') ? 'Runs' : VALVE_BR;   // ball cock: Runs, Star, Supreme (owner, 24 Dec 2026)
  function glob(e, pos, BS) { const B = e.brands || []; if (isValve(e)) { const v = valveBr(e); return B.includes(v) ? v : ''; }
    const ok = BS.filter(x => B.includes(x.b)); if (!ok.length) return ''; const same = ok.filter(x => x.g && x.g === e.group), pick = A => { const before = A.filter(x => x.i <= pos); return (before.length ? before[before.length - 1] : A[0]).b; };
    return pick(same.length ? same : ok); }   // the brand said for the same kind of item first (switch brand for sockets, not the wire brand)
  const ours = m => { vocab(); return tokens(m && m.said || '').some(t => t.k === 'word' || t.k === 'brand'); };
  function parse(text) { VOICE = true; try { return parse0(text); } finally { VOICE = false; } }
  function parse0(text) {
    const T = tokens(text), rows = [], miss = [], BS = []; let g = null, last = null, lastSz = '', mat = '', pipeSz = ''; const CT = []; const fresh = i => ({ W: [], wb: [], size: '', brand: '', qty: 0, u: '', pre: false, spec: '', col: '', x: [], i, led: false });
    T.forEach((t, i) => { if (t.k === 'brand') BS.push({ i, b: t.v }); });
    // how sure the reader is (24 Dec 2026, speed): every size, amp, way and colour said is in the item found. The app shows sure items at once and asks the AI only about the rest.
    const UNITX = /^(ml|ltr|litres?|liters?|kg|grams?|gm|feet|ft|hp|watts?|volts?|swg)$/, txtOf = s => T.raw.slice((T[s.i] || {}).r || 0, s.end == null ? undefined : (T[s.end] || {}).r + (T[s.end] && T[s.end].k === 'qty' && T[s.end].u ? 2 : 1)).join(' ');
    const flush = () => { const s = g; g = null; if (!s) return; let W = s.W; const txt = txtOf(s);
      W = W.filter((w, k) => W.indexOf(w) === k);   // "pipe pipe 2 inch"
      if (W.includes('water') && W.some(w => FITW.test(w)) && !W.some(w => /^(tank|heater|meter|tap|filter|pump|closet)$/.test(w))) { W = W.filter(w => w !== 'water'); s.water = true; }
      if (W.includes('pipe') && !W.includes('clamp') && !W.some(w => /^(cpvc|ppr|swr|astm|upvc|gi|waste|connection|cutter|wrench|bender|earth|strainer|filter)$/.test(w))) {
        const mm = (s.size.match(/^(\d+)mm$/) || [])[1];
        if (s.water) { W = ['pvc', 'pipe']; s.size = mmIn(s.size) || s.size; }
        else if (W.some(w => /^(wiring|conduit|electrical|electric)$/.test(w)) || (/^(16|19|20|25|32)$/.test(mm || '') && (W.includes('pvc') || mat !== 'ppr'))) { W = ['conduit', 'pipe']; if (mm === '19') s.size = '20mm'; if (!/mm$/.test(s.size)) { const z = Object.keys(MM_IN).find(k => MM_IN[k] === s.size); if (z) s.size = z + 'mm'; } }
        else if (mm && mat !== 'ppr') { W = ['pvc', 'pipe']; s.size = mmIn(s.size) || s.size; } }
      if (!mat && W.length === 1 && /^(elbow|bend|tee|coupler)$/.test(W[0]) && /^(16|20|25|32)mm$/.test(s.size)) W = ['conduit', W[0]];   // "25 mm bend" with no pipe before it
      const bare = !s.size && !s.qty && !s.spec && !s.col;
      if (!W.length && /sqmm$/.test(s.size) && s.qty) W = ['wire'];   // "RR Kabel 1 square red 2 roll"
      else if (!W.length && s.col && !s.size && s.qty && last && /sqmm$/.test(lastSz) && last.W.some(w => w === 'wire' || w === 'cable')) s.size = lastSz;   // "1.5 wire red 3 coil, black 2 coil"
      // a word that is also a brand ("anchor"): the brand when the other words are an item of that brand ("anchor 6a socket"), else the item ("anchor bolt")
      s.wb.forEach(x => { const R = W.filter(w => w !== x.w); if (R.length && find(R).some(e => (e.brands || []).includes(x.b))) { W = R; if (!s.brand) s.brand = x.b; BS.push({ i: s.i, b: x.b }); BS.sort((a, b) => a.i - b.i); } });
      if (!W.length) { if (last && (s.size || s.col) && s.qty) W = last.W; else { if (s.x.length && s.qty) miss.push({ said: s.x.join(' '), qty: s.qty, txt, pos: s.i }); return; } }
      if (W.every(w => MAT.includes(w))) { if (s.qty && s.size) W = [...W, 'pipe']; else return; }
      let L;
      if (W.length === 1 && W[0] === 'valve') { const V = D.items.filter(e => isValve(e) && !/cpvc|astm|upvc/i.test(e.name)), bv = V.filter(e => /^ball valve$/i.test(e.name)); L = s.brand && !(bv[0] && (bv[0].brands || []).includes(s.brand)) ? V.filter(e => (e.brands || []).includes(s.brand)) : []; if (!L.length) L = bv.length ? bv : V; }   // plain "valve" = ball valve
      else L = find(W); if (!L.length) { miss.push({ said: W.join(' '), qty: s.qty, txt, pos: s.i }); return; }
      // the material goes on from item to item till another one is said (31 Dec 2026, owner: "we are still speaking about the PVC pipe said before")
      if (mat && !W.some(w => MAT.includes(w) || /^(clamp|valve|tape|nipple|screw|nail|plug)$/.test(w))) { const m = L.filter(e => { const c = coreOf(e).core; return c.includes(mat) && (mat !== 'pvc' || !c.includes('conduit') && !c.includes('swr')); }); if (m.length) L = m; }
      if (mat === 'conduit' && W.length === 1 && /^(clamp|saddle|clip)$/.test(W[0])) { const k = D.items.filter(e => e.name === CONDUIT[4]); if (k.length) L = k; }   // the clamp of a conduit pipe is the saddle
      if (s.size && mmIn(s.size) && !L.some(x => hasSize(x, s.size)) && L.some(x => hasSize(x, mmIn(s.size)))) s.size = mmIn(s.size);   // "25 mm elbow" after a PVC pipe = 3/4"
      if (s.spec) { const k = L.filter(e => key(e.name).includes(key(s.spec)) || (e.sizes || []).some(z => key(z) === key(s.spec))); if (k.length) L = k; else { const a = D.items.filter(e => key(e.name).includes(key(s.spec)) && W.some(w => coreOf(e).any.has(w) || w === 'wire' && coreOf(e).any.has('cable'))); if (a.length) L = a; } }
      if (!s.spec && /^[\d.]+sqmm$/.test(s.size) && W.includes('cable') && W.every(w => w === 'cable' || w === 'wire')) { const k = D.items.filter(e => /^Wire \d/.test(e.name) && key(e.name) === 'wire' + s.size); if (k.length) L = k; }   // "RR cable 1 square red" is the house wire
      if (s.brand) { const k = L.filter(e => (e.brands || []).includes(s.brand)); if (k.length && !k.includes(L[0]) && W.length < 2) L = k; }
      const e = (s.size && L.find(x => hasSize(x, s.size))) || L[0], S = (e.sizes || []).filter(z => z && z !== '-');
      let size = sizeOf(e, s.size) || (s.spec && sizeOf(e, s.spec)) || (s.col && S.find(z => z.toLowerCase() === s.col)) || ''; if (!size && S.length === 1) size = S[0];
      // no size said with this item: the size said just before, when this item comes in it (24 Dec 2026, owner: "elbow 1 inch 20, tee 10" = 1" tee)
      // general rule (31 Dec 2026, 8:03 am, owner): fittings, clamps and all that goes with a pipe follow the size and material of the PIPE said before, not of the fitting before
      const fol = pipeSz || lastSz; if (!size && !s.size && !s.col && fol) size = sizeOf(e, fol) || ''; if (s.size) lastSz = s.size; const isPipe = W.includes('pipe') && !/clamp/i.test(e.name); if (isPipe && (s.size || size)) pipeSz = s.size || size;
      const oz = e.opts && (e.opts.values || []).find(v => key(v) === key(s.size || pipeSz || lastSz)), opt = oz && /mm$/.test(oz) ? oz : '';   // junction box: its mm is an option
      const br = (e.brands || []).includes(s.brand) ? s.brand : '';
      const nk = key(e.name), sure = (!s.size || sizeOf(e, s.size) || nk.includes(key(s.size))) && (!s.spec || nk.includes(key(s.spec)) || sizeOf(e, s.spec)) && (!s.col || String(size).toLowerCase() === s.col) && !s.x.some(x => UNITX.test(x)) && !(s.nq > 1) && !(!s.size && !s.spec && W.length === 1 && /^(wire|cable|socket|switch|mcb|box|pipe)$/.test(W[0]));
      rows.push({ e, size, brand: br, own: !!br, pos: s.i, sure: !!sure, bare, W, opt, txt, qty: s.qty, u: s.u, said: [s.brand, ...W, s.spec, s.size, s.col].filter(Boolean).join(' ') + (s.qty ? ' × ' + s.qty : '') });
      const M = W.filter(w => MAT.includes(w) && w !== 'gi' && w !== 'ss'); if (M.length) { if (isPipe || !pipeSz) mat = ['conduit', 'swr'].find(x => M.includes(x)) || M[0]; }
      else if (W.includes('pipe')) mat = mat || MAT.find(x => coreOf(e).core.includes(x)) || ''; else if (!coreOf(e).core.some(w => MAT.includes(w)) && !/clamp|valve|cowl|trap|solvent|tape|nipple|plug|tap|cock|screw|nail|tank|jali|seal|junction|bend|adapter/i.test(e.name)) mat = pipeSz = '';
      last = { W, mat }; CT.push({ i: s.i, size: pipeSz || lastSz, mat }); };
    T.forEach((t, i) => { const nx = (T[i + 1] || {}).k;
      if (t.k === 'sep') { if (g && (g.W.length || g.qty)) flush(); return; }
      if (g && g.pre && t.k === 'qty' && g.W.length) { g.qty = t.v; g.u = t.u; g.pre = false; g.end = i; return; }   // "one is 1 inch pipe 5 length": the 5 lengths are the quantity, the first number was talk
      if (g && g.qty && g.W.length && ((t.k === 'word' && !g.pre && !(g.led && (T[i - 1] || {}).k === 'word')) || t.k === 'qty' || t.k === 'num' || (t.k === 'brand' && (nx === 'word' || g.brand)) || (t.k === 'size' && g.size) || (t.k === 'col' && g.col) || (t.k === 'x' && nx === 'word'))) flush();
      // "PVC pipe 4 inch 5 length 2 inch 15 meter wire 1.5 …" said without a pause: the 15 metres of 2" are still the pipe
      if (g && t.k === 'word' && !g.W.length && /"/.test(g.size) && /^(m|feet|len)/.test(g.u) && last && last.W.includes('pipe') && t.v !== 'pipe' && !MAT.includes(t.v)) flush();
      g = g || fresh(i); g.end = i; if (t.k === 'num' || t.k === 'qty') g.nq = (g.nq || 0) + 1;
      if (t.k === 'num' && !g.W.length && !g.qty) g.pre = true; if (t.k === 'qty' && !g.W.length) g.led = true;   // "15 meter 2 inch pvc pipe": one item
      if (t.k === 'word') { g.W.push(t.v); if (t.b) g.wb.push({ w: t.v, b: t.b }); } else if (t.k === 'size') g.size = t.v; else if (t.k === 'brand') g.brand = t.v; else if (t.k === 'spec') g.spec = t.v; else if (t.k === 'col') g.col = t.v; else if (t.k === 'qty' || t.k === 'num') { g.qty = t.v; g.u = t.u || ''; } else if (t.k === 'x') g.x.push(t.v); });
    flush();
    // an item only named, and then said again with its size or number ("pipe … pipe 2 inch 5"): one item
    for (let k = rows.length - 1; k >= 0; k--) { const a = rows[k], f = w => w && w.filter(x => !MAT.includes(x)).join(' '), same = b => b && !b.bare && f(b.W) === f(a.W); if (a.bare && same(rows[k + 1])) rows.splice(k, 1); }
    BS.forEach(x => { const r = rows.find(r => r.own && r.brand === x.b && r.pos <= x.i && (rows.find(q => q.pos > r.pos) || { pos: Infinity }).pos > x.i); if (r) x.g = r.e.group; });
    rows.forEach(r => { if (!r.brand) r.brand = glob(r.e, r.pos, BS); });
    // words that are not ListOut items are left out (24 Dec 2026, owner): a miss stays only when it has a ListOut word in it
    const drop = []; for (let k = miss.length - 1; k >= 0; k--) if (!ours(miss[k])) drop.push(miss.splice(k, 1)[0]);
    const ctx = pos => CT.filter(c => c.i < pos).pop() || { size: '', mat: '' };
    return { rows, miss, drop, BS, ctx, brandFor: (e, pos) => glob(e, pos == null ? Infinity : pos, BS) };
  }
  // what the AI answered for the parts the reader was not sure of (ask: [{ t, pos }]), put back at its place in the spoken order; a size or material
  // that was not said is the one of the item before, and a number said without "inch" is the quantity (31 Dec 2026, owner)
  const PIPEM = ['swr', 'cpvc', 'ppr', 'astm', 'pvc'], matOf = e => { const c = coreOf(e).core; return c.includes('conduit') ? '' : PIPEM.find(z => c.includes(z)) || ''; };
  // the same pipe or fitting in the material that was said (the AI took "ASTM UPVC Pipe" for a PVC pipe)
  function fixMat(x, mat) { const own = matOf(x.e); if (!own || !mat || own === mat) return; const f = e => coreOf(e).core.filter(z => !PIPEM.includes(z) && z !== 'upvc').join(' '), nm = f(x.e), e = D.items.find(y => matOf(y) === mat && f(y) === nm);
    if (e) { x.e = e; x.size = sizeOf(e, x.size) || ''; if (!(e.brands || []).includes(x.brand)) x.brand = ''; } }
  function place(L, ask, rows) {
    VOICE = true; try {
      let at = 0; const A = ask.map(a => ({ ...a, T: tokens(a.t) }));
      rows.forEach((x, n) => {
        const w = new Set(tokens(x.said || '').filter(t => t.v).map(t => String(t.v))), sc = a => a.T.filter(t => w.has(String(t.v))).length;
        let k = rows.length === A.length ? n : at; if (rows.length !== A.length) { let b = 0; for (let j = at; j < A.length; j++) if (sc(A[j]) > b) { b = sc(A[j]); k = j; } at = k; } k = Math.min(k, A.length - 1); const a = A[k]; if (!a) return;
        x.pos = a.pos + n / 1000; if (rows.filter(y => y !== x && Math.floor(y.pos) === a.pos).length) return; const c = L.ctx(a.pos), core = coreOf(x.e).core;
        fixMat(x, (a.T.find(t => t.k === 'word' && PIPEM.includes(t.v)) || {}).v || c.mat);
        const nums = a.T.filter(t => t.k === 'num' || t.k === 'qty');
        if (!a.T.some(t => t.k === 'size' || t.k === 'spec' || t.k === 'col')) { const z = c.size && sizeOf(x.e, c.size); if (z) x.size = z; if (nums.length === 1) { x.qty = nums[0].v; if (nums[0].u) x.u = nums[0].u; } }
      });
      return rows; } finally { VOICE = false; }
  }
  const nameOf = (e, size, opt) => { if (opt) return `${e.name} [${opt}]`; const o = e.optsFor ? e.optsFor(size) : e.optsBy ? (e.optsBy[size] || e.optsBy['*']) : null; if (o && o.length) return o[0]; if (e.opts && e.opts.values && e.opts.values.length) return e.opts.asName ? e.opts.values[0] : `${e.name} [${e.opts.values[0]}]`; return e.name; };
  // the unit said is the unit of the line (28 Dec 2026): "15 meter" of a pipe sold in lengths is 15 Meters. "Nos" of a pipe stays its own unit.
  function unitOf(e, u) { const o = e && e.unit || 'Nos', k = String(u || '').toLowerCase();
    if (/^(m|mtr|met(er|re))s?$/.test(k)) return /^met/i.test(o) ? o : 'Meters'; if (/^(feet|foot|ft)$/.test(k)) return 'Feet';
    if (/^len/.test(k)) return /length|^nos \(/i.test(o) ? o : 'Lengths'; if (/^(coil|roll|bundle)/.test(k)) return /roll|coil/i.test(o) ? o : /^roll/.test(k) ? 'Rolls' : /^bundle/.test(k) && /length/i.test(o) ? 'Bundles' : 'Coils';
    if (/^(packet|pkt)/.test(k)) return /packet/i.test(o) ? o : 'Packets'; if (/^set/.test(k)) return /^set/i.test(o) ? o : 'Sets'; if (/^(no|nos|numbers?|pieces?|pcs?)$/.test(k) && /^met/i.test(o)) return 'Nos'; return o; }
  const need = r => { const S = (r.e.sizes || []).filter(s => s && s !== '-'); return !(r.qty > 0) || (S.length > 1 && !r.size); };
  const cat = () => D.items.map((e, n) => [n, e.name, (e.sizes || []).filter(s => s && s !== '-').join(', '), (e.brands || []).filter(b => b && b !== '-').join(', '), e.unit || 'Nos'].join(' | ')).join('\n');
  // what the voice service read, checked again here: its numbers for "4 length", and its gaps filled by the reader above
  function check(items, unknown, text) { VOICE = true; try { return check0(items, unknown, text); } finally { VOICE = false; } }
  function check0(items, unknown, text) {
    const L = parse(text || ''), used = new Set(), rows = [], miss = [];
    if (L.rows.length && L.rows.every(r => r.sure) && !L.miss.length && !L.drop.some(m => m.qty)) return { rows: L.rows, miss: [] };   // the reader's own rules (material, conduit, sizes) are sure: the AI is not needed
    (items || []).forEach(x => { const e = D.items[x.i]; if (!e) return; let size = sizeOf(e, x.size) || ((e.sizes || []).filter(s => s && s !== '-').length === 1 ? e.sizes[0] : ''), qty = +x.qty || 0;
      const k = L.rows.findIndex((r, i) => !used.has(i) && r.e === e && (!size || !r.size || r.size === size)), l = k >= 0 ? L.rows[k] : null; if (l) used.add(k);
      const TS = tokens(x.said || ''), sc = TS.find(t => t.k === 'col'), sb = TS.find(t => t.k === 'brand'), xb = tokens(x.brand || '').find(t => t.k === 'brand');
      if (!size && sc) size = (e.sizes || []).find(z => String(z).toLowerCase() === sc.v) || '';   // the colour was said: it is not asked again
      const q = TS.filter(t => t.k === 'qty').pop(); let u = q ? q.u : ''; if (q) qty = q.v; else if (!qty && l) qty = l.qty; if (!u && l && l.qty === qty) u = l.u; if (l && l.qty === qty && !l.size && size && sizeOf(e, String(qty) + '"') === size) size = '';   // "4 length" is not 4 inch
      if (!size && l) size = l.size;
      const saidB = [sb, ...TS.filter(t => t.b).map(t => ({ v: t.b }))].map(t => t && t.v).find(y => y && (e.brands || []).includes(y)), aiB = (e.brands || []).find(y => y.toLowerCase() === String(x.brand || '').toLowerCase()) || (xb && (e.brands || []).includes(xb.v) ? xb.v : '');
      // a valve keeps a brand only when it was said with it; other items: their own, else the brand said for the list
      const b = saidB || (l && l.own && l.brand) || (isValve(e) ? '' : aiB) || (l && l.brand) || glob(e, l ? l.pos : Infinity, L.BS); const row = { e, size, brand: b, qty, u, said: x.said || '' }; if (!TYPED) fixMat(row, (TS.find(t => t.k === 'word' && PIPEM.includes(t.v)) || {}).v || (matOf(e) === 'astm' && !tokens(text || '').some(t => t.v === 'astm') ? 'pvc' : '')); rows.push(row); });
    if (!rows.length) return { rows: L.rows, miss: L.rows.length ? L.miss : (unknown || []).filter(ours).length ? unknown.filter(ours) : L.miss };
    (unknown || []).forEach(u => { const p = parse(u.said || ''); if (p.rows[0] && !p.rows[0].own) p.rows[0].brand = glob(p.rows[0].e, Infinity, L.BS); if (p.rows.length && !need({ ...p.rows[0], qty: p.rows[0].qty || +u.qty || 0 })) rows.push({ ...p.rows[0], qty: p.rows[0].qty || +u.qty || 0 }); else if (ours(u)) miss.push(u); });
    return { rows, miss };
  }
  // ---------- read while speaking (owner, 28 Dec 2026, 11:54 pm: the wait after Done is long) ----------
  // Beside the full recording, the sound is also cut at a pause (from CUT_FROM seconds on) and each piece is read while the person still speaks.
  // After Done only the last piece is left to read. If any piece fails, the app sends the full recording as before, so nothing is lost.
  const CUT_FROM = 7;
  function parts(stream, mime, one, max) {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) return null;   // two recorders at a time are not tried on an iPhone yet: it sends the full recording as before
    let cur = null, n = 0, over = false, ac = null, an = null, buf = null, peak = 0, quiet = 0, bad = false; const J = [], opt = Object.assign(mime ? { mimeType: mime } : {}, { audioBitsPerSecond: 32000 }), t0 = Date.now();
    const begin = () => { const mr = new MediaRecorder(stream, opt), ch = [], c = { mr, at: Date.now() }; mr.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
      c.job = new Promise((ok, no) => { mr.onerror = () => no(new Error('part')); mr.onstop = () => { if (c.drop) return no(new Error('dropped')); const type = (mr.mimeType || mime || 'audio/webm').split(';')[0].trim().toLowerCase(), b = new Blob(ch, { type }); if (b.size < 500) return ok({ text: '' }); one(b, Math.min(30, Math.max(1, Math.round((c.end - c.at) / 1000))), type).then(ok, no); }; });
      c.job.catch(() => { bad = true; }); mr.start(); n++; return c; };
    const close = c => { c.end = Date.now(); J.push(c.job); try { if (c.mr.state !== 'inactive') c.mr.stop(); } catch (e) { bad = true; } };
    const end = () => { over = true; clearInterval(tick); if (ac) try { ac.close(); } catch (e) { } };
    let tick = 0; try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an); buf = new Uint8Array(1024); if (ac.state === 'suspended') ac.resume().catch(() => { }); cur = begin(); } catch (e) { if (ac) try { ac.close(); } catch (x) { } return null; }
    tick = setInterval(() => { an.getByteTimeDomainData(buf); let q = 0; for (const v of buf) q += (v - 128) * (v - 128); const r = Math.sqrt(q / buf.length); peak = Math.max(r, peak * .995); quiet = r < Math.max(1.2, peak * .18) ? quiet + 1 : 0;
      if (bad || peak < 2 || (Date.now() - cur.at) / 1000 < CUT_FROM || quiet < 4 || max - (Date.now() - t0) / 1000 < 2) return; const old = cur; try { cur = begin(); } catch (e) { bad = true; return; } quiet = 0; close(old); }, 100);
    return { cancel() { if (over) return; end(); cur.drop = true; close(cur); },
      // the words of all pieces; null = nothing was cut or a piece failed: send the full recording
      finish() { if (over) return null; end(); if (n < 2 || bad) { cur.drop = true; close(cur); return null; } close(cur); return Promise.all(J).then(R => { const L = R.map(r => r.left).filter(x => x != null), text = joinParts(R.map(r => r.text)); if (!text) throw new Error('part'); return Object.assign({}, R[R.length - 1], { text, items: [], unknown: [], left: L.length ? Math.min(...L) : null, parts: R.length }); }); } };
  }
  // The voice service takes less than 30 seconds a file (owner's photo, 2 Jan 2027, 3:57 pm: "exceeds the maximum limit of 30 seconds"). A recording that is
  // longer all the same, or whose file says a wrong length (owner, 3:58 pm: he had not spoken 30 s), is opened here, written again as a plain sound file with its true length, and cut at its quietest place into pieces of at most 25 s, and all are read.
  const TOO_LONG = e => /30 ?sec|maximum limit|duration exceeds/i.test(String(e && e.message || e || ''));
  // a phone whose files were refused though short: from then on it sends the plain sound file at once
  const PLAIN = v => { try { if (v) localStorage.setItem('lo_voice_wav', '1'); return localStorage.getItem('lo_voice_wav') === '1'; } catch (e) { return false; } };
  async function long(blob, one) {
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); let a; try { a = await ac.decodeAudioData(await blob.arrayBuffer()); } finally { try { ac.close(); } catch (e) { } }
    const x = a.getChannelData(0), sr = a.sampleRate, W = Math.round(sr * .1), cuts = [0]; let from = 0;
    while (x.length - from > 25 * sr) { let best = from + 24 * sr, low = Infinity; for (let i = from + 14 * sr; i < from + 25 * sr - W; i += W) { let q = 0; for (let k = 0; k < W; k += 4) q += x[i + k] * x[i + k]; if (q < low) { low = q; best = i + (W >> 1); } } from = Math.round(best); cuts.push(from); }
    const wav = (b, e) => { const r = 16000, n = Math.floor((e - b) * r / sr), d = new DataView(new ArrayBuffer(44 + n * 2)), t = (o, z) => [...z].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))), st = sr / r; t(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, r, true); d.setUint32(28, r * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) { const p = b + i * st, f = Math.floor(p), z = Math.min(e, Math.max(f + 1, Math.floor(p + st))); let v = 0; for (let k = f; k < z; k++) v += x[k] || 0; d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v / (z - f))) * 32767, true); } return new Blob([d.buffer], { type: 'audio/wav' }); };
    const A = await Promise.all(cuts.map((b, i) => { const e = i + 1 < cuts.length ? cuts[i + 1] : x.length; return one(wav(b, e), Math.max(1, Math.round((e - b) / sr)), 'audio/wav'); })), L = A.map(r => r.left).filter(v => v != null), text = joinParts(A.map(r => r.text));
    return Object.assign({}, A[A.length - 1], { text, items: [], unknown: [], left: L.length ? Math.min(...L) : null, parts: A.length });
  }
  // a full stop at a cut is not the end of an item ("elbow 1 inch" | "10 nos")
  const joinParts = A => A.map(x => String(x || '').trim()).filter(Boolean).map((x, i, a) => { if (i === a.length - 1) return x; const y = x.replace(/[.,।\s]+$/, ''), t = tokens(y).pop() || {};
    return y + (t.k === 'qty' || (t.k === 'num' && !UN[(tokens(y + ' ' + a[i + 1].split(/\s+/)[0]).pop() || {}).u] && !/^(inch|ഇഞ്ച്|mm|എം|sq|സ്ക്വയർ|amp|ആമ്പിയർ|way|core)/i.test(a[i + 1])) ? ',' : ''); }).join(' ');
  window.LOV = { typed(v) { TYPED = !!v; }, parts, long, tooLong: TOO_LONG, plain: PLAIN, MAX: 28, joinParts, set(d) { D = Object.assign(D, d); if (D.items.some(e => /conduit pipe/i.test(e.name))) D.items = D.items.concat(CONDUIT.filter(n => !D.items.some(e => e.name === n)).map(n => ({ kind: 'item', name: n, alias: n === CONDUIT[4] ? 'conduit clamp clip' : '', group: 'Electrical Conduits & Fittings', sizes: ['20 mm', '25 mm', '16 mm', '32 mm'], brands: [], unit: 'Nos' }))); V = BR = null; CORE = new Map(); wireBrands(); }, get data() { return D; }, norm, tokens, strict, find, parse, place, sizeOf, nameOf, unitOf, need, cat, check,
    query(text) { const T = tokens(text), W = T.filter(t => t.k === 'word').map(t => t.v), q = T.filter(t => t.k === 'qty').pop(), z = T.find(t => t.k === 'size'), b = T.find(t => t.k === 'brand'); return { W, qty: q ? q.v : 0, size: z ? z.v : '', brand: b ? b.v : '', spec: T.some(t => t.k === 'spec' || t.k === 'num'), x: T.filter(t => t.k === 'x').map(t => t.v) }; } };
})();
