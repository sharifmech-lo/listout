/* ListOut – civil estimate from a house plan (owner, 26 Dec 2026, 4:26 am: "give the plan and the height, get the estimate").
   Plan (project / sample / photo) → scale → trace the walls with a finger → height, doors and windows → material for every trade → list.
   - The walls are tapped by the person, not read by AI: a line is drawn on the plan with its length, so it can be seen and corrected.
   - Walls are measured on their centre line. Outside face = centre + half the thickness, floor area = centre area less the walls.
   - One set of measurements feeds block work, plaster, slab, levelling concrete, floor tiles and paint (numbers in lib/trade-calc.js).
   - Not included, and said on the screen: foundation, columns, beams, lintels, sunshades, stairs, steel – they come from the engineer's drawing.
   Kept on the phone in its own store (lo_civil), one estimate for each project. */
(function (root) {
 const n = v => { const x = parseFloat(v); return x > 0 ? x : 0; }, FT = 1 / 0.3048, len = (p, q, a) => Math.hypot(q.x - p.x, (q.y - p.y) * a);
 const thick = b => parseFloat(String(b).split('|')[1].split(' x ')[2]) / 30.48;   // wall thickness in ft
 // one floor, in feet: outside wall (centre line), inside walls, area inside the centre line
 function measure(f) {
  if (f.typed) return { P: n(f.typed.P), I: n(f.typed.I), A: 0, floor: n(f.typed.A), ok: n(f.typed.P) > 0 && n(f.typed.A) > 0 };
  const s = f.sc, o = f.out || [], z = { P: 0, I: 0, A: 0, ok: false }; if (!s || !s.k) return z; const k = s.k * FT, a = s.asp;
  if (f.closed && o.length > 2) { let ar = 0; o.forEach((p, i) => { const q = o[(i + 1) % o.length]; z.P += len(p, q, a) * k; ar += (p.x * q.y - q.x * p.y) * a; }); z.A = Math.abs(ar) / 2 * k * k; z.ok = true; }
  z.I = (f.inn || []).reduce((t, w) => t + len(w[0], w[1], a) * k, 0); return z;
 }
 function areas(f, set, first) {
  const m = measure(f), h = n(f.h); if (!m.ok || !h) return null; const To = thick(set.bo), Ti = thick(set.bi), op = k => (f.op || []).filter(x => x.k === k).reduce((t, x) => t + n(x.w) * n(x.h) * n(x.q), 0), oo = op('o'), oi = op('i');
  const A = m.A || m.floor + m.P * To / 2 + m.I * Ti, fl = Math.max(0, A - m.P * To / 2 - m.I * Ti), inn = Math.max(0, m.I * h - oi);
  return { P: m.P, I: m.I, open: oo + oi, wo: Math.max(0, m.P * h - oo), wi: inn, po: Math.max(0, (m.P + 4 * To) * h - oo), pi: Math.max(0, (m.P - 4 * To) * h - oo) + 2 * inn, fl, slab: A + m.P * To / 2 + To * To, gf: first ? fl : 0 };
 }
 const WORK = [['wall', 'Walls (block work)'], ['pin', 'Plaster: inside walls'], ['pout', 'Plaster: outside walls'], ['pcl', 'Plaster: ceiling'], ['slab', 'Roof slab concrete'], ['pcc', 'Ground floor levelling concrete (1:4:8)'], ['tile', 'Floor tiles'], ['paint', 'Paint: inside walls and ceiling']];
 const START = () => ({ bo: 'Laterite Stone|35 x 20 x 20 cm', bi: 'Laterite Stone|35 x 20 x 20 cm', cem: 'Cement PPC', slab: '5', smix: '1:1.5:3', pcc: '4', tile: 'Floor Tile|2 x 2 ft', on: { wall: 1, pin: 1, pout: 1, pcl: 1, slab: 1, pcc: 1, tile: 1, paint: 1 } });
 function estimate(E, C, raw) {
  const s = E.set, F = E.floors.map((f, i) => areas(f, s, i === 0)).filter(Boolean), T = { P: 0, I: 0, open: 0, wo: 0, wi: 0, po: 0, pi: 0, fl: 0, slab: 0, gf: 0 }; F.forEach(a => Object.keys(T).forEach(k => { T[k] += a[k]; }));
  const m = new Map(), by = {}, put = (w, r) => { if (!r) return; by[w] = r.rows; r.rows.forEach(([id, nm, z, q]) => { const k = [id, nm, z].join('|'), o = m.get(k) || [id, nm, z, 0]; o[3] += q; m.set(k, o); }); }, on = s.on, mix = b => /^Solid/.test(b) ? '1:6' : '1:5';
  if (on.wall) { const w = [[s.bo, T.wo], [s.bi, T.wi]]; w.forEach(([b, a], i) => { if (a) put('wall' + i, raw('block', { area: a, block: b, mix: mix(b), cem: s.cem })); }); }
  if (on.pin && T.pi) put('pin', raw('plaster', { area: T.pi, t: 12, mix: '1:4', cem: s.cem })); if (on.pout && T.po) put('pout', raw('plaster', { area: T.po, t: 16, mix: '1:4', cem: s.cem })); if (on.pcl && T.fl) put('pcl', raw('plaster', { area: T.fl, t: 12, mix: '1:4', cem: s.cem }));
  if (on.slab && T.slab) put('slab', raw('concrete', { l: T.slab, w: 1, t: s.slab, mix: s.smix, cem: s.cem })); if (on.pcc && T.gf) put('pcc', raw('concrete', { l: T.gf, w: 1, t: s.pcc, mix: '1:4:8', cem: s.cem }));
  if (on.tile && T.fl) put('tile', raw('tile', { area: T.fl, size: s.tile, box: 15.5 })); if (on.paint && T.pi) put('paint', C.paint({ area: T.pi + T.fl, putty: true, primer: true }));
  return { floors: F.length, T, by, rows: [...m.values()].map(r => [r[0], r[1], r[2], Math.ceil(r[3] - 1e-9)]) };
 }
 if (typeof module !== 'undefined' && module.exports) { module.exports = { measure, areas, estimate, START }; return; }

 const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), r1 = x => Math.round(x * 10) / 10;
 const ML = { 'Civil estimate from the plan': 'പ്ലാനിൽ നിന്ന് സിവിൽ എസ്റ്റിമേറ്റ്', 'Mark the walls on the plan, give the height – cement, sand, blocks, tiles and paint come by themselves': 'പ്ലാനിൽ ചുമരുകൾ അടയാളപ്പെടുത്തി ഉയരം കൊടുത്താൽ സിമന്റ്, മണൽ, കട്ട, ടൈൽ, പെയിന്റ് എല്ലാം കണക്കാക്കും',
  'Back': 'തിരികെ', 'Plan': 'പ്ലാൻ', 'Walls': 'ചുമരുകൾ', 'Estimate': 'എസ്റ്റിമേറ്റ്', 'Choose the plan of this floor': 'ഈ നിലയുടെ പ്ലാൻ തിരഞ്ഞെടുക്കുക', 'From this project': 'ഈ പ്രോജക്റ്റിൽ നിന്ന്', 'Photo of plan': 'പ്ലാനിന്റെ ഫോട്ടോ', 'Upload picture': 'ചിത്രം അപ്‌ലോഡ്', 'Sample plans, to learn': 'പഠിക്കാൻ സാമ്പിൾ പ്ലാനുകൾ',
  'No plan? Type the lengths': 'പ്ലാൻ ഇല്ലേ? നീളം എഴുതാം', 'A PDF plan: open it and take a screenshot, then upload that.': 'PDF പ്ലാൻ ആണെങ്കിൽ തുറന്ന് സ്ക്രീൻഷോട്ട് എടുത്ത് അത് അപ്‌ലോഡ് ചെയ്യുക.', 'Could not open this picture': 'ഈ ചിത്രം തുറക്കാനായില്ല',
  'Outside': 'പുറം ചുമർ', 'Inside': 'അകത്തെ ചുമർ', 'Remove': 'കളയുക', 'Scale': 'സ്കെയിൽ', 'Undo': 'പിന്നോട്ട്', 'Next: height': 'അടുത്തത്: ഉയരം',
  'Tap the two ends of a length written on the plan': 'പ്ലാനിൽ അളവ് എഴുതിയ ഒരു നീളത്തിന്റെ രണ്ടറ്റത്തും തൊടുക', 'Now tap the other end': 'ഇനി മറ്റേ അറ്റത്ത് തൊടുക', 'What is the length of this line?': 'ഈ വരയുടെ നീളം എത്ര?', 'Set': 'ശരി',
  'Tap each corner of the outside wall, going round. Tap the first corner again to finish.': 'പുറം ചുമരിന്റെ ഓരോ മൂലയിലും ചുറ്റി തൊടുക. അവസാനം ആദ്യത്തെ മൂലയിൽ വീണ്ടും തൊടുക.', 'The outside wall is done. Now tap “Inside”.': 'പുറം ചുമർ കഴിഞ്ഞു. ഇനി “അകത്തെ ചുമർ” തൊടുക.',
  'Inside walls: tap one end, then the other end.': 'അകത്തെ ചുമർ: ഒരറ്റത്ത് തൊടുക, പിന്നെ മറ്റേ അറ്റത്ത്.', 'Tap an inside wall to remove it.': 'കളയേണ്ട അകത്തെ ചുമരിൽ തൊടുക.', 'This is on the outside wall – already counted': 'ഇത് പുറം ചുമരാണ് – നേരത്തെ എണ്ണിയതാണ്', 'This wall is already marked': 'ഈ ചുമർ നേരത്തെ അടയാളപ്പെടുത്തിയതാണ്', 'Finish the outside wall first': 'ആദ്യം പുറം ചുമർ പൂർത്തിയാക്കുക',
  'Floor': 'നില', 'Ground floor': 'ഗ്രൗണ്ട് ഫ്ലോർ', '+ Floor above': '+ മുകളിലെ നില', 'Change plan / walls': 'പ്ലാൻ / ചുമർ മാറ്റുക', 'Remove this floor': 'ഈ നില കളയുക', 'Wall height, floor to ceiling (ft)': 'ചുമരിന്റെ ഉയരം, തറ മുതൽ സീലിംഗ് വരെ (അടി)', 'Outside wall, total length (ft)': 'പുറം ചുമർ ആകെ നീളം (അടി)', 'Inside walls, total length (ft)': 'അകത്തെ ചുമരുകൾ ആകെ നീളം (അടി)', 'Floor area of the rooms (sq ft)': 'മുറികളുടെ തറ വിസ്തീർണ്ണം (ച. അടി)',
  'Doors and windows': 'വാതിലും ജനലും', 'Width': 'വീതി', 'Height': 'ഉയരം', 'How many': 'എണ്ണം', 'Outside door': 'പുറം വാതിൽ', 'Inside door': 'അകത്തെ വാതിൽ', 'Window': 'ജനൽ', 'Ventilator': 'വെന്റിലേറ്റർ', 'Sizes are in feet; change them to yours.': 'അളവുകൾ അടിയിലാണ്; നിങ്ങളുടെ അളവിലേക്ക് മാറ്റുക.',
  'What to include': 'എന്തൊക്കെ വേണം', 'Walls (block work)': 'ചുമർ (കട്ടപ്പണി)', 'Plaster: inside walls': 'തേപ്പ്: അകത്തെ ചുമരുകൾ', 'Plaster: outside walls': 'തേപ്പ്: പുറം ചുമരുകൾ', 'Plaster: ceiling': 'തേപ്പ്: സീലിംഗ്', 'Roof slab concrete': 'റൂഫ് സ്ലാബ് കോൺക്രീറ്റ്', 'Ground floor levelling concrete (1:4:8)': 'ഗ്രൗണ്ട് ഫ്ലോർ PCC (1:4:8)', 'Floor tiles': 'തറയിലെ ടൈൽ', 'Paint: inside walls and ceiling': 'പെയിന്റ്: അകത്തെ ചുമരും സീലിംഗും',
  'Outside wall block': 'പുറം ചുമരിന്റെ കട്ട', 'Inside wall block': 'അകത്തെ ചുമരിന്റെ കട്ട', 'Slab thickness (inch)': 'സ്ലാബ് കനം (ഇഞ്ച്)', 'Slab mix': 'സ്ലാബ് മിക്സ്', 'Levelling concrete (inch)': 'PCC കനം (ഇഞ്ച്)', 'Tile': 'ടൈൽ', 'Cement': 'സിമന്റ്', 'Material and thickness': 'മെറ്റീരിയലും കനവും',
  'Measurements': 'അളവുകൾ', 'Outside wall length': 'പുറം ചുമരിന്റെ നീളം', 'Inside wall length': 'അകത്തെ ചുമരുകളുടെ നീളം', 'Floor area of rooms': 'മുറികളുടെ തറ', 'Slab area': 'സ്ലാബ് വിസ്തീർണ്ണം', 'Outside wall area': 'പുറം ചുമരിന്റെ വിസ്തീർണ്ണം', 'Inside wall area': 'അകത്തെ ചുമരുകളുടെ വിസ്തീർണ്ണം', 'Inside plaster area': 'അകത്തെ തേപ്പ്', 'Outside plaster area': 'പുറത്തെ തേപ്പ്', 'Doors and windows taken out': 'കുറച്ച വാതിൽ, ജനൽ',
  'Material needed': 'വേണ്ട സാധനങ്ങൾ', '+ Add to List': '+ ലിസ്റ്റിൽ ചേർക്കുക', '+ Make a list for this project': '+ ഈ പ്രോജക്റ്റിന് ലിസ്റ്റ് ഉണ്ടാക്കുക', 'items added to the list': 'ഐറ്റം ലിസ്റ്റിൽ ചേർത്തു', 'Write the wall height to see the material.': 'ചുമരിന്റെ ഉയരം എഴുതിയാൽ സാധനങ്ങൾ കാണാം.', 'Write how many doors and windows – without them the quantity is a little more.': 'വാതിലിന്റെയും ജനലിന്റെയും എണ്ണം എഴുതുക – ഇല്ലെങ്കിൽ സാധനം കുറച്ച് കൂടുതൽ കാണിക്കും.', 'Some floors are not measured yet and are not in this total.': 'ചില നിലകൾ അളന്നിട്ടില്ല; അവ ഈ കണക്കിൽ ഇല്ല.',
  'NOT included: foundation, columns, beams, lintels, sunshades, stairs and steel (kambi). Take them from the engineer’s drawing.': 'ഇതിൽ ഇല്ലാത്തത്: ഫൗണ്ടേഷൻ, പില്ലർ, ബീം, ലിന്റൽ, സൺഷേഡ്, സ്റ്റെയർ, കമ്പി. അവ എൻജിനീയറുടെ ഡ്രോയിംഗിൽ നിന്ന് എടുക്കുക.', 'An approximate quantity for buying and comparing rates. The engineer decides the thickness and the mix.': 'വാങ്ങാനും റേറ്റ് താരതമ്യം ചെയ്യാനുമുള്ള ഏകദേശ കണക്കാണിത്. കനവും മിക്സും എൻജിനീയർ തീരുമാനിക്കണം.', 'Start this estimate again?': 'ഈ എസ്റ്റിമേറ്റ് ആദ്യം മുതൽ തുടങ്ങട്ടെ?', 'Start again': 'ആദ്യം മുതൽ', 'Cancel': 'വേണ്ട', 'Remove it': 'കളയുക' };
 const ml = () => { try { return lxLang() === 'ml'; } catch (e) { return false; } }, T = s => ml() && ML[s] || s, say = m => { try { toast(T(m)); } catch (e) { } };
 const KEY = 'store'; let _db; const db = () => _db || (_db = new Promise((ok, no) => { const r = indexedDB.open('lo_civil', 1); r.onupgradeneeded = () => r.result.createObjectStore(KEY, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
 const tx = async (m, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(KEY, m), q = fn(t.objectStore(KEY)); t.oncomplete = () => ok(q.result); t.onerror = () => no(t.error); }); };
 const floor = () => ({ h: '10', out: [], inn: [], closed: false, op: [{ t: 'Outside door', k: 'o', w: '3.5', h: '7', q: '' }, { t: 'Inside door', k: 'i', w: '3', h: '7', q: '' }, { t: 'Window', k: 'o', w: '5', h: '4.5', q: '' }, { t: 'Ventilator', k: 'o', w: '2', h: '1.5', q: '' }] });
 let W = null, E = null, X = null, fi = 0, step = 'plan', mode = 'out', a0 = null, sp = [], zoom = 1, url = '', saveT = 0;
 const f = () => E.floors[fi], $ = q => W.querySelector(q);
 const save = () => { clearTimeout(saveT); saveT = setTimeout(flush, 300); }, flush = () => { clearTimeout(saveT); saveT = 0; if (E) tx('readwrite', s => s.put(E)).catch(() => { }); };
 const RAW = (id, i) => root.loTradeRaw(id, i), result = () => estimate(E, root.loTradeC, RAW);
 async function open(ctx) {
  X = ctx || {}; const id = X.k ? 'p:' + X.k : 'free'; E = null; try { E = await tx('readonly', s => s.get(id)); } catch (e) { }
  if (!E || !E.floors) E = { id, set: START(), floors: [floor()] }; E.set = Object.assign(START(), E.set); fi = 0; step = ready(E.floors[0]) ? 'est' : f().img ? 'walls' : 'plan'; mode = f().sc ? 'out' : 'scale';
  if (W) W.remove(); W = document.createElement('div'); W.id = 'pc'; W.className = 'lx-notr notranslate no-print'; document.body.appendChild(W); W.addEventListener('click', click); W.addEventListener('input', input); /* not 'change': it would redraw the result while Add is being tapped */ draw();
 }
 const ready = x => measure(x).ok;
 function close() { flush(); if (url) URL.revokeObjectURL(url); url = ''; if (W) W.remove(); W = null; }
 const fname = i => i ? T('Floor') + ' ' + i : T('Ground floor');
 const top = () => `<div class="pc-t"><button type="button" data-pc="back">← ${T('Back')}</button><b>${T('Civil estimate from the plan')}</b></div><div class="pc-s">${[['plan', 'Plan'], ['walls', 'Walls'], ['est', 'Estimate']].map(([k, t], i) => `<span class="${k === step ? 'on' : ''}">${i + 1}. ${T(t)}</span>`).join('')}</div>`;
 function draw() { if (url) { URL.revokeObjectURL(url); url = ''; } if (step === 'plan') plan(); else if (step === 'walls') walls(); else est(); }
 async function plan() {
  const H = root.LXSD ? LXSD.houses : [];
  W.innerHTML = top() + `<div class="pc-b"><h3>${esc(fname(fi))}: ${T('Choose the plan of this floor')}</h3><div id="pc-pj"></div><div class="pc-2"><button type="button" data-pc="cam">📷 ${T('Photo of plan')}</button><button type="button" data-pc="up">📎 ${T('Upload picture')}</button></div><p>${T('A PDF plan: open it and take a screenshot, then upload that.')}</p><input type="file" id="pc-f1" accept="image/*" capture="environment" hidden><input type="file" id="pc-f2" accept="image/*" hidden>
   <button type="button" class="pc-w" data-pc="type">✏️ ${T('No plan? Type the lengths')}</button><h3>${T('Sample plans, to learn')}</h3><div class="pc-g">${H.map((h, i) => h.p.map((p, j) => p.sc ? `<button type="button" data-smp="${i},${j}"><img src="samples/${p.f}" alt=""><span>${esc(LXSD.t(p.n))}</span></button>` : '').join('')).join('')}</div></div>`;
  ['#pc-f1', '#pc-f2'].forEach(q => { $(q).onchange = async e => { const x = e.target.files[0]; e.target.value = ''; if (x) try { await use(await shrink(x), null); } catch (er) { say('Could not open this picture'); } }; });
  if (X.k) { let L = []; try { L = (await root.lxPjPlans({ proj: X.k, name: X.name })) || []; } catch (e) { } if (!L.length || !W || step !== 'plan') return; const b = $('#pc-pj'); if (!b) return; b.innerHTML = `<h4>📐 ${T('From this project')}</h4><div class="pc-g">${L.map((p, i) => `<button type="button" data-i="${i}"><img src="${URL.createObjectURL(p.blob)}" alt=""><span>${esc(p.name || T('Plan'))}</span></button>`).join('')}</div>`;
   b.querySelectorAll('img').forEach(m => { m.onload = () => URL.revokeObjectURL(m.src); }); b.onclick = e => { const c = e.target.closest('[data-i]'); if (c) { const p = L[+c.dataset.i]; use(p.blob, p.sc); } }; }
 }
 const pic = b => new Promise((ok, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 5000); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')); }; i.src = u; });
 async function shrink(b) { const i = await pic(b), s = Math.min(1, 2000 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return new Promise((ok, no) => c.toBlob(x => x ? ok(x) : no(new Error('img')), 'image/jpeg', 0.85)); }
 async function use(blob, sc) { const i = await pic(blob); Object.assign(f(), { img: blob, asp: i.height / i.width, sc: sc ? JSON.parse(JSON.stringify(sc)) : null, out: [], inn: [], closed: false, typed: null }); mode = sc ? 'out' : 'scale'; a0 = null; sp = []; zoom = 1; step = 'walls'; save(); draw(); }

 // ---------- the walls ----------
 const lab = m => f().sc.u === 'ft' ? `${r1(m * FT)} ft` : `${Math.round(m * 100) / 100} m`;
 function walls() {
  url = URL.createObjectURL(f().img); a0 = null; sp = [];
  W.innerHTML = top() + `<div class="pc-h"><span role="status"></span><button type="button" data-z="1.5" aria-label="Zoom in">＋</button><button type="button" data-z="0.667" aria-label="Zoom out">－</button></div><div class="pc-m"><div class="pc-p" style="width:${zoom * 100}%"><img src="${url}" alt=""><svg></svg></div></div><div class="pc-ln" hidden></div>
   <div class="pc-k"><button type="button" data-m="scale">📏 ${T('Scale')}</button><button type="button" data-m="out">⬛ ${T('Outside')}</button><button type="button" data-m="in">➖ ${T('Inside')}</button><button type="button" data-m="del">✕ ${T('Remove')}</button><button type="button" data-pc="undo">↶ ${T('Undo')}</button><button type="button" class="go" data-pc="next">${T('Next: height')} →</button></div>`;
  $('.pc-p').addEventListener('click', tap); lines();
 }
 function hint() { const x = f(); return mode === 'scale' ? sp.length === 1 ? 'Now tap the other end' : 'Tap the two ends of a length written on the plan' : mode === 'out' ? x.closed ? 'The outside wall is done. Now tap “Inside”.' : 'Tap each corner of the outside wall, going round. Tap the first corner again to finish.' : mode === 'in' ? a0 ? 'Now tap the other end' : 'Inside walls: tap one end, then the other end.' : 'Tap an inside wall to remove it.'; }
 function lines() {
  const x = f(), A = x.asp * 1000, px = 1000 / ($('.pc-p').clientWidth || 390), g = []; const ln = (p, q, c, w) => g.push(`<line x1="${p.x * 1000}" y1="${p.y * 1000 * x.asp}" x2="${q.x * 1000}" y2="${q.y * 1000 * x.asp}" stroke="${c}" stroke-width="${w * px}" stroke-linecap="round"/>`), dot = (p, c, r) => g.push(`<circle cx="${p.x * 1000}" cy="${p.y * 1000 * x.asp}" r="${r * px}" fill="${c}" stroke="#fff" stroke-width="${2 * px}"/>`), tx = [];
  const tag = (p, q, c) => { if (!x.sc) return; const s = lab(len(p, q, x.asp) * x.sc.k), w = (s.length * 6.4 + 8) * px, cx = (p.x + q.x) * 500, cy = (p.y + q.y) * 500 * x.asp; tx.push(`<rect x="${cx - w / 2}" y="${cy - 8 * px}" width="${w}" height="${16 * px}" rx="${4 * px}" fill="${c}"/><text x="${cx}" y="${cy + 4 * px}" font-size="${11 * px}" text-anchor="middle" fill="#fff">${s}</text>`); };
  const O = x.out, m = O.length; O.forEach((p, i) => { const q = O[i + 1] || (x.closed ? O[0] : null); if (q) { ln(p, q, '#ea580c', 5); tag(p, q, '#9a3412'); } }); x.inn.forEach(w => { ln(w[0], w[1], '#2563eb', 5); tag(w[0], w[1], '#1e40af'); });
  if (!x.closed) O.forEach((p, i) => dot(p, i ? '#ea580c' : '#16a34a', i ? 5 : 8)); if (a0) dot(a0, '#2563eb', 7);
  if (mode === 'scale') { const S = sp.length ? sp : x.sc ? [x.sc.a, x.sc.b] : []; if (S.length === 2) ln(S[0], S[1], '#16a34a', 4); S.forEach(p => dot(p, '#16a34a', 6)); }
  const v = $('.pc-p svg'); v.setAttribute('viewBox', `0 0 1000 ${A}`); v.innerHTML = g.join('') + tx.join('');
  $('.pc-h span').textContent = T(hint()); W.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', b.dataset.m === mode); b.setAttribute('aria-pressed', b.dataset.m === mode); });
 }
 const segs = x => x.out.map((p, i) => [p, x.out[(i + 1) % x.out.length]]).slice(0, x.closed ? undefined : -1).concat(x.inn);
 const near = (p, q) => len(p, q, f().asp) * $('.pc-p').clientWidth;   // on the screen, in px
 function foot(p, s) { const a = f().asp, dx = s[1].x - s[0].x, dy = (s[1].y - s[0].y) * a, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p.x - s[0].x) * dx + (p.y - s[0].y) * a * dy) / L)) : 0; return { x: s[0].x + t * (s[1].x - s[0].x), y: s[0].y + t * (s[1].y - s[0].y) }; }
 function straight(a, p) { const dx = Math.abs(p.x - a.x), dy = Math.abs(p.y - a.y) * f().asp; return dy < dx * 0.14 ? { x: p.x, y: a.y, d: 'h' } : dx < dy * 0.14 ? { x: a.x, y: p.y, d: 'v' } : Object.assign({}, p); }
 function snap(p, from) {   // to a corner or a wall end, then to a wall; a wall from a point stays straight
  const x = f(), S = segs(x), pts = S.flat(); let b = null, d = 15; if (from) p = straight(from, p); const ax = p.d;
  const fit = q => !ax || Math.abs(ax === 'h' ? (q.y - p.y) * x.asp : q.x - p.x) * $('.pc-p').clientWidth < 1;
  pts.forEach(q => { const k = near(p, q); if (k < d && fit(q)) { d = k; b = q; } }); if (b) return { x: b.x, y: b.y };
  S.forEach(s => { let q = foot(p, s); if (ax) { const u = ax === 'h' ? s[1].y - s[0].y : s[1].x - s[0].x; if (Math.abs(u) < 1e-9) return; const t = ax === 'h' ? (p.y - s[0].y) / u : (p.x - s[0].x) / u; if (t < -0.02 || t > 1.02) return; q = { x: ax === 'h' ? s[0].x + t * (s[1].x - s[0].x) : p.x, y: ax === 'h' ? p.y : s[0].y + t * (s[1].y - s[0].y) }; } const k = near(p, q); if (k < d) { d = k; b = q; } });
  return b ? { x: b.x, y: b.y } : { x: p.x, y: p.y };
 }
 function tap(e) {
  const r = $('.pc-p').getBoundingClientRect(), x = f(); let p = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  if (mode === 'scale') { if (sp.length > 1) sp = []; if (sp.length) p = straight(sp[0], p); sp.push({ x: p.x, y: p.y }); if (sp.length === 2) { if (near(sp[0], sp[1]) < 20) sp.pop(); else ask(); } return lines(); }
  if (mode === 'out') {
   if (x.closed) return; const O = x.out; if (O.length > 2 && near(p, O[0]) < 20) { const l = O[O.length - 1], b = O[O.length - 2], q = straight(O[0], l); if (q.d === 'v' && Math.abs(b.y - l.y) < 1e-9 || q.d === 'h' && Math.abs(b.x - l.x) < 1e-9) O[O.length - 1] = { x: q.x, y: q.y }; x.closed = true; save(); return lines(); }
   if (O.length) { const l = O[O.length - 1], s = straight(l, p); if (O.length > 1 && s.d === 'h' && Math.abs(s.x - O[0].x) * r.width < 15) s.x = O[0].x; if (O.length > 1 && s.d === 'v' && Math.abs(s.y - O[0].y) * r.height < 15) s.y = O[0].y; if (near(s, l) < 8) return; p = { x: s.x, y: s.y }; }
   O.push(p); save(); return lines();
  }
  if (mode === 'del') { let b = -1, d = 18; x.inn.forEach((s, i) => { const k = near(p, foot(p, s)); if (k < d) { d = k; b = i; } }); if (b >= 0) { x.inn.splice(b, 1); save(); } return lines(); }
  if (!a0) { a0 = snap(p); return lines(); } const q = snap(p, a0); if (near(q, a0) < 8) { a0 = null; return lines(); }
  const on = s => near(a0, foot(a0, s)) < 2 && near(q, foot(q, s)) < 2, w = [a0, q]; a0 = null;
  if (segs(Object.assign({}, x, { inn: [] })).some(s => { a0 = w[0]; const v = on(s); a0 = null; return v; })) { say('This is on the outside wall – already counted'); return lines(); }
  if (x.inn.some(s => { a0 = w[0]; const v = on(s) || near(s[0], foot(s[0], w)) < 2 && near(s[1], foot(s[1], w)) < 2; a0 = null; return v; })) { say('This wall is already marked'); return lines(); }
  x.inn.push(w); save(); lines();
 }
 function ask() { const b = $('.pc-ln'), u = f().sc ? f().sc.u : 'ft'; b.hidden = false; b.innerHTML = `<label for="pc-len">${T('What is the length of this line?')}</label><div><input id="pc-len" type="number" inputmode="decimal" min="0"><select id="pc-u" aria-label="ft / m"><option value="ft" ${u === 'ft' ? 'selected' : ''}>ft</option><option value="m" ${u === 'm' ? 'selected' : ''}>m</option></select><button type="button" data-pc="len">${T('Set')}</button></div>`; $('#pc-len').focus(); }

 // ---------- height, openings, result ----------
 const opt = (L, v) => L.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o.replace('|', ' '))}</option>`).join(''), BL = ['Laterite Stone|35 x 20 x 20 cm', 'Solid Concrete Block|30 x 20 x 10 cm', 'Solid Concrete Block|35 x 20 x 15 cm', 'Hollow Concrete Block|40 x 20 x 20 cm'];
 const num = (k, l, v) => `<div><label for="pc-${k}">${T(l)}</label><input id="pc-${k}" data-v="${k}" type="number" inputmode="decimal" min="0" value="${esc(v)}"></div>`, sel = (k, l, L) => `<div><label for="pc-${k}">${T(l)}</label><select id="pc-${k}" data-s="${k}">${opt(L, E.set[k])}</select></div>`;
 function est() {
  const x = f(), s = E.set;
  W.innerHTML = top() + `<div class="pc-b"><div class="pc-f">${E.floors.map((_, i) => `<button type="button" data-fl="${i}" class="${i === fi ? 'on' : ''}" aria-pressed="${i === fi}">${esc(fname(i))}</button>`).join('')}<button type="button" data-pc="addf">${T('+ Floor above')}</button></div>
   <div class="pc-c">${x.typed ? num('P', 'Outside wall, total length (ft)', x.typed.P) + num('I', 'Inside walls, total length (ft)', x.typed.I) + num('A', 'Floor area of the rooms (sq ft)', x.typed.A) : ''}${num('h', 'Wall height, floor to ceiling (ft)', x.h)}
   <h4>${T('Doors and windows')}</h4><table><tr><th></th><th>${T('Width')}</th><th>${T('Height')}</th><th>${T('How many')}</th></tr>${x.op.map((o, i) => `<tr><td>${T(o.t)}</td>${['w', 'h', 'q'].map(k => `<td><input type="number" inputmode="decimal" min="0" data-o="${i}|${k}" aria-label="${esc(T(o.t) + ' ' + T({ w: 'Width', h: 'Height', q: 'How many' }[k]))}" value="${esc(o[k])}"></td>`).join('')}</tr>`).join('')}</table><p>${T('Sizes are in feet; change them to yours.')}</p>
   <div class="pc-2"><button type="button" data-pc="edit">✏️ ${T('Change plan / walls')}</button>${E.floors.length > 1 ? `<button type="button" data-pc="delf">✕ ${T('Remove this floor')}</button>` : `<button type="button" data-pc="again">↺ ${T('Start again')}</button>`}</div></div>
   <details class="pc-c"><summary>${T('Material and thickness')}</summary>${sel('bo', 'Outside wall block', BL)}${sel('bi', 'Inside wall block', BL)}<div class="pc-2">${num('slab', 'Slab thickness (inch)', s.slab)}${sel('smix', 'Slab mix', ['1:1.5:3', '1:2:4'])}${num('pcc', 'Levelling concrete (inch)', s.pcc)}${sel('tile', 'Tile', ['Floor Tile|2 x 2 ft', 'Floor Tile|4 x 2 ft'])}</div>${sel('cem', 'Cement', ['Cement PPC', 'Cement OPC 53 Grade', 'Cement OPC 43 Grade'])}</details>
   <div class="pc-c"><h4>${T('What to include')}</h4>${WORK.map(([k, t]) => `<label class="pc-ck"><input type="checkbox" data-w="${k}" ${s.on[k] ? 'checked' : ''}><span>${T(t)}</span></label>`).join('')}</div><div id="pc-r"></div></div>`;
  res();
 }
 function res() {
  const R = result(), t = R.T, sq = v => Math.round(v).toLocaleString('en-IN') + ' sq ft', box = $('#pc-r'); if (!box) return;
  if (!R.floors) { box.innerHTML = `<p>${T('Write the wall height to see the material.')}</p>`; return; }
  const M = [['Outside wall length', r1(t.P) + ' ft'], ['Inside wall length', r1(t.I) + ' ft'], ['Floor area of rooms', sq(t.fl)], ['Slab area', sq(t.slab)], ['Outside wall area', sq(t.wo)], ['Inside wall area', sq(t.wi)], ['Outside plaster area', sq(t.po)], ['Inside plaster area', sq(t.pi)], ['Doors and windows taken out', sq(t.open)]];
  box.innerHTML = `${R.floors < E.floors.length ? `<p class="pc-warn">${T('Some floors are not measured yet and are not in this total.')}</p>` : ''}${t.open ? '' : `<p class="pc-warn">${T('Write how many doors and windows – without them the quantity is a little more.')}</p>`}<div class="pc-c"><h4>${T('Material needed')}</h4>${R.rows.map(r => `<div class="pc-l"><b>${esc(r[1])} <span>${esc(/^(Concrete|Plastering)$/.test(r[2]) ? '' : r[2])}</span></b><b>${r[3].toLocaleString('en-IN')} ${esc(root.loTradeUnit(r[0], r[1]))}</b></div>`).join('')}</div>
   ${R.rows.length ? `<button type="button" class="pc-go" data-pc="add">${T(X.k ? '+ Make a list for this project' : '+ Add to List')}</button>` : ''}<p class="pc-warn">${T('NOT included: foundation, columns, beams, lintels, sunshades, stairs and steel (kambi). Take them from the engineer’s drawing.')}</p><p>${T('An approximate quantity for buying and comparing rates. The engineer decides the thickness and the mix.')}</p><details class="pc-c"><summary>${T('Measurements')}</summary>${M.map(m => `<div class="pc-l"><span>${T(m[0])}</span><b>${m[1]}</b></div>`).join('')}</details><p>Powered by ListOut</p>`;
 }
 function input(e) {
  const d = e.target.dataset, v = e.target.value; if (!d) return; if (d.v) { if ('PIA'.includes(d.v)) f().typed[d.v] = v; else if (d.v === 'h') f().h = v; else E.set[d.v] = v; } else if (d.s) E.set[d.s] = v; else if (d.w) E.set.on[d.w] = e.target.checked ? 1 : 0; else if (d.o) { const [i, k] = d.o.split('|'); f().op[i][k] = v; } else return; save(); res();
 }
 const sure = async (m, y) => { const p = lxChoice(T(m), [{ label: T(y), cls: 'btn-primary' }, { label: T('Cancel') }]), w = [...document.querySelectorAll('.lx-choice')].pop(); if (w) w.classList.add('lx-notr'); return (await p) === 0; };
 async function click(e) {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, x = f();
  if (d.smp) { const [i, j] = d.smp.split(','), p = LXSD.houses[i].p[j]; try { const r = await fetch('samples/' + p.f); if (!r.ok) throw 0; await use(await r.blob(), p.sc); } catch (er) { say('Could not open this picture'); } return; }
  if (d.z) { const m = $('.pc-m'), cx = (m.scrollLeft + m.clientWidth / 2) / m.scrollWidth, cy = (m.scrollTop + m.clientHeight / 2) / m.scrollHeight; zoom = Math.max(1, Math.min(5, zoom * +d.z)); $('.pc-p').style.width = zoom * 100 + '%'; m.scrollLeft = cx * m.scrollWidth - m.clientWidth / 2; m.scrollTop = cy * m.scrollHeight - m.clientHeight / 2; return lines(); }
  if (d.m) { if (d.m !== 'scale' && !x.sc) return say('Tap the two ends of a length written on the plan'); if ((d.m === 'in' || d.m === 'del') && !x.closed) return say('Finish the outside wall first'); mode = d.m; a0 = null; sp = []; $('.pc-ln').hidden = true; return lines(); }
  if (d.fl) { fi = +d.fl; if (ready(f()) || f().typed) return est(); step = f().img ? 'walls' : 'plan'; mode = f().sc ? 'out' : 'scale'; zoom = 1; return draw(); }
  switch (d.pc) {
   case 'back': if (step === 'walls') { step = 'plan'; draw(); } else if (step === 'plan' && E.floors.some(ready)) { fi = E.floors.findIndex(ready); step = 'est'; draw(); } else close(); break;
   case 'cam': $('#pc-f1').click(); break; case 'up': $('#pc-f2').click(); break;
   case 'type': x.typed = x.typed || { P: '', I: '', A: '' }; step = 'est'; save(); draw(); break;
   case 'len': { const m = n($('#pc-len').value) * ($('#pc-u').value === 'ft' ? 0.3048 : 1); if (!m) return $('#pc-len').focus(); x.sc = { a: sp[0], b: sp[1], m, u: $('#pc-u').value, asp: x.asp, k: m / len(sp[0], sp[1], x.asp) }; sp = []; $('.pc-ln').hidden = true; mode = x.closed ? 'in' : 'out'; save(); lines(); break; }
   case 'undo': if (mode === 'scale') { sp.pop(); $('.pc-ln').hidden = true; } else if (a0) a0 = null; else if (x.inn.length) x.inn.pop(); else if (x.closed) { x.closed = false; mode = 'out'; } else x.out.pop(); save(); lines(); break;
   case 'next': if (!x.sc) return say('Tap the two ends of a length written on the plan'); if (!x.closed) return say('Finish the outside wall first'); step = 'est'; draw(); break;
   case 'edit': x.typed = null; step = x.img ? 'walls' : 'plan'; mode = x.sc ? x.closed ? 'in' : 'out' : 'scale'; zoom = 1; draw(); break;
   case 'addf': E.floors.push(floor()); fi = E.floors.length - 1; step = 'plan'; save(); draw(); break;
   case 'delf': if (await sure('Remove this floor', 'Remove it')) { E.floors.splice(fi, 1); fi = 0; if (!ready(f()) && !f().typed) step = 'plan'; save(); draw(); } break;
   case 'again': if (await sure('Start this estimate again?', 'Start again')) { E.floors = [floor()]; E.set = START(); fi = 0; step = 'plan'; save(); draw(); } break;
   case 'add': { const R = result().rows; if (!R.length) return; if (X.k) { const c = X; close(); root._loCivilRows = R; c.start(); } else if (await root.loTradeAdd(R)) { close(); root.toast(`${R.length} ${T('items added to the list')}`); } }
  }
 }
 // from a project: the new list is open and Civil is chosen – put the material in
 root.loPlanCivil = { open, flush: async () => { const R = root._loCivilRows; root._loCivilRows = null; if (R && await root.loTradeAdd(R)) root.toast(`${R.length} ${T('items added to the list')}`); }, card: () => `<button type="button" class="pc-card lx-notr notranslate" data-pcopen="1"><span>📐</span><span><b>${T('Civil estimate from the plan')}</b><small>${T('Mark the walls on the plan, give the height – cement, sand, blocks, tiles and paint come by themselves')}</small></span><span>›</span></button>` };
 document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-pcopen]')) open(); });
 addEventListener('pagehide', () => { if (saveT) flush(); }); addEventListener('resize', () => { if (W && step === 'walls') lines(); });
 const st = document.createElement('style');
 st.textContent = `#pc{position:fixed;inset:0;z-index:9990;background:#f8fafc;color:#0f172a;display:flex;flex-direction:column;font:15px/1.45 system-ui,-apple-system,sans-serif}#pc button{font:800 14px system-ui;min-height:44px;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;padding:8px 10px;cursor:pointer}
 .pc-t{flex:none;display:flex;gap:10px;align-items:center;background:#0f172a;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px}#pc .pc-t button{background:#f97316;border-color:#f97316;color:#fff}.pc-t b{font-size:16px;line-height:1.25;min-width:0}.pc-s{flex:none;display:flex;background:#fff;border-bottom:1px solid #e2e8f0}.pc-s span{flex:1;text-align:center;padding:8px 2px;font-size:13px;font-weight:700;color:#64748b}.pc-s .on{color:#9a3412;box-shadow:inset 0 -3px #f97316}
 .pc-b{flex:1;overflow:auto;padding:12px 12px calc(env(safe-area-inset-bottom,0px) + 30px)}.pc-b h3{font-size:16px;margin:12px 0 8px}.pc-b h4{font-size:14.5px;margin:6px 0 8px}.pc-b p{font-size:13px;color:#475569;margin:8px 0}.pc-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:end}.pc-w{width:100%}
 .pc-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#pc .pc-g button{padding:0;overflow:hidden;font-size:12.5px}.pc-g img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#fff}.pc-g span{display:block;padding:6px 2px}
 .pc-h{flex:none;background:#fff7ed;color:#7c2d12;font-weight:700;font-size:13.5px;padding:9px 12px}.pc-m{flex:1;min-height:0;overflow:auto;background:#cbd5e1}.pc-p{position:relative;margin:0 auto;cursor:crosshair;touch-action:pan-x pan-y}.pc-p img{display:block;width:100%;pointer-events:none;user-select:none}.pc-p svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;font-family:system-ui;font-weight:800}
 .pc-h{display:flex;gap:6px;align-items:center}.pc-h span{flex:1}#pc .pc-h button{flex:none;width:46px;font-size:20px;padding:0}.pc-k{flex:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;background:#fff;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 8px);border-top:1px solid #e2e8f0}#pc .pc-k button{font-size:13px;padding:6px 4px}#pc .pc-k .on{background:#0f172a;color:#fff;border-color:#0f172a}#pc .go,#pc .pc-go{background:#c2410c;border-color:#c2410c;color:#fff}#pc .pc-go{width:100%;min-height:50px;font-size:16px}
 .pc-ln{flex:none;background:#f0fdf4;padding:10px 12px}.pc-ln[hidden]{display:none}.pc-ln>div{display:flex;gap:8px;margin-top:4px}.pc-ln input{flex:1}.pc-ln #pc-u{width:74px}#pc label{display:block;font-size:13px;font-weight:700;color:#334155;margin:0 0 4px}#pc input[type=number],#pc select{width:100%;box-sizing:border-box;min-height:44px;font-size:16px;border:1.5px solid #cbd5e1;border-radius:10px;padding:8px;background:#fff;color:#0f172a;margin:0}#pc .pc-ln input{width:auto;min-width:0}#pc .pc-ln select{width:74px}
 .pc-c{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;margin:0 0 10px}.pc-c>div+div{margin-top:8px}.pc-c>summary{min-height:32px;display:flex;align-items:center;font-weight:800;color:#9a3412;cursor:pointer}.pc-c table{width:100%;border-collapse:collapse;table-layout:fixed}.pc-c th{font-size:12px;color:#475569;padding:2px}.pc-c th:first-child{width:34%}.pc-c td{padding:3px 2px;font-size:13.5px}#pc td input{text-align:center;padding:6px 2px}
 .pc-f{display:flex;gap:8px;overflow-x:auto;margin-bottom:10px}#pc .pc-f button{flex:none}#pc .pc-f .on{background:#0f172a;color:#fff;border-color:#0f172a}#pc .pc-ck{display:flex;align-items:center;gap:10px;min-height:42px;margin:0;font-size:14.5px;color:#0f172a}.pc-ck input{width:22px;height:22px;flex:none;margin:0;accent-color:#c2410c}
 #pc .pc-l{display:flex;justify-content:space-between;gap:12px;padding:8px 0;margin:0;font-size:14.5px;border-top:1px solid #f1f5f9}.pc-l b:last-child,.pc-l b span{white-space:nowrap}#pc .pc-warn{background:#fffbeb;border:1px solid #fcd34d;color:#78350f;border-radius:10px;padding:9px 11px}
 .pc-card{display:flex;width:100%;align-items:center;gap:10px;text-align:left;background:#fff;border:1.5px solid #f97316;border-radius:14px;padding:12px;color:#0f172a;font:15px system-ui;cursor:pointer}.pc-card>span:first-child{font-size:24px}.pc-card>span:nth-child(2){flex:1}.pc-card b,.pc-card small{display:block}.pc-card small{color:#475569;font-size:12.5px;line-height:1.4}`;
 document.head.appendChild(st);
})(typeof window !== 'undefined' ? window : globalThis);
