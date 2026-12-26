/* ListOut – "Read the plan" for all smart calculators (owner, 26 Dec 2026, 4:51 am): one reading serves civil, electrical and plumbing.
   1. PDF page or photo → picture, turned straight. 2. The phone finds the walls (lib/plan-core.js); this works without internet.
   3. The AI (our Worker, /plan) reads lengths, scale bar, room names, doors and windows. No AI: the rest still works.
   The person always sees the result on the plan and confirms the width of the house. A plan once read is kept, so it is not paid for twice. */
(function (root) {
 const C = root.LOPlan, load = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
 const pic = b => new Promise((ok, no) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 8000); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('img')); }; i.src = u; });
 const jpg = (c, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('img')), 'image/jpeg', q || 0.88)), isPdf = f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name || '');
 // a file from the phone → a picture no larger than 2000 px. choose(list of small pictures) is asked when a PDF has many pages
 async function image(file, choose) {
  let src; if (isPdf(file)) {
   if (!(root.pdfjsLib && root.pdfjsWorker)) { const B = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/'; await load(B + 'pdf.min.js'); await load(B + 'pdf.worker.min.js'); }
   const doc = await root.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise, page = async (n, max) => { const p = await doc.getPage(n), v = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: max / Math.max(v.width, v.height) }), c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; return c; };
   let n = 1; if (doc.numPages > 1 && choose) { const L = []; for (let i = 1; i <= Math.min(12, doc.numPages); i++) L.push((await page(i, 320)).toDataURL('image/jpeg', 0.7)); n = await choose(L); if (n == null) return null; n++; } src = await page(n, 2000);
  } else src = await pic(file);
  const s = Math.min(1, 2000 / Math.max(src.width, src.height)), c = document.createElement('canvas'); c.width = Math.round(src.width * s); c.height = Math.round(src.height * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height); return jpg(c);
 }
 // the size the AI sees without shrinking it again: long side 1568 px, 1568 squares of 28 px
 const fit = (w, h) => { let s = Math.min(1, 1568 / Math.max(w, h)); while (Math.ceil(w * s / 28) * Math.ceil(h * s / 28) > 1568) s *= 0.99; return s; };
 const draw = (src, w, h, a) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; if (a) { g.translate(w / 2, h / 2); g.rotate(-a * Math.PI / 180); g.translate(-w / 2, -h / 2); } g.drawImage(src, 0, 0, w, h); return c; };
 const grey = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = new Uint8Array(c.width * c.height); for (let i = 0, j = 0; j < o.length; i += 4, j++) o[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; return o; };
 const url = () => { let u = ''; try { u = localStorage.getItem('lo_voice_url') || ''; } catch (e) { } try { return (u || LX_VOICE_URL).replace(/\/+$/, ''); } catch (e) { return ''; } };
 const DB = () => new Promise((ok, no) => { const r = indexedDB.open('lo_planai', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }), tx = async (m, f) => { const d = await DB(); return new Promise((ok, no) => { const t = d.transaction('p', m), q = f(t.objectStore('p')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = () => { d.close(); no(t.error); }; }); };
 async function ask(c, walls) {
  const u = url(); if (!u || navigator.onLine === false) return { err: 'offline' };
  const b = await jpg(c, 0.85), buf = await b.arrayBuffer(), id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('') + (walls ? 'w' : '');
  try { const o = await tx('readonly', s => s.get(id)); if (o) return o.r; } catch (e) { }
  try {
   await lxFb(); const a = LXFB && LXFB.auth; if (!a || !a.currentUser) return { err: 'login' };
   const img = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); }), ac = new AbortController(), t = setTimeout(() => ac.abort(), 90000);
   const r = await fetch(u + '/plan', { method: 'POST', signal: ac.signal, headers: { Authorization: 'Bearer ' + await a.currentUser.getIdToken(), 'Content-Type': 'application/json' }, body: JSON.stringify({ img, w: c.width, h: c.height, walls: walls ? 1 : 0, app: 'listout' }) }), j = await r.json().catch(() => ({})); clearTimeout(t);
   if (!r.ok) return { err: r.status === 404 ? 'none' : j.error || 'fail', msg: j.msg || '' }; if (j.plan !== false) tx('readwrite', s => s.put({ id, r: j, at: Date.now() })).catch(() => { }); return j;
  } catch (e) { return { err: 'fail' }; }
 }
 /* read(blob) → { blob (turned straight if needed), asp, geo: walls in parts of the picture, k: metres for the width of the picture, src, sure, rooms, counts, ai }
    step(name) tells the screen what is being done */
 async function read(blob, step) {
  const im = await pic(blob), D = Math.max(im.width, im.height), s = Math.min(1, 1200 / D), w = Math.round(im.width * s), h = Math.round(im.height * s); step && step('walls'); await new Promise(r => setTimeout(r, 30));
  let c = draw(im, w, h), g = grey(c), turn = C.tilt(C.ink(g, w, h), w, h), out = blob; if (turn) { out = await jpg(draw(im, im.width, im.height, turn)); c = draw(im, w, h, turn); g = grey(c); }
  let geo = C.read(g, w, h); step && step('ai'); const f = fit(im.width, im.height), W = Math.round(im.width * f), H = Math.round(im.height * f), a = await ask(draw(im, W, H, turn), !geo), ok = !a.err && a.plan !== false, q = w / W;
  const px = o => { const r = Object.assign({}, o); ['x0', 'x1', 'x2', 'y0', 'y1', 'y2'].forEach(k => { if (k in r) r[k] *= q; }); return r; }, ai = ok ? { dims: (a.dims || []).map(px), bar: a.bar && px(a.bar), rooms: (a.rooms || []).map(px), counts: a.counts, walls: (a.walls || []).map(v => v.map(x => x * q)) } : null;
  if (!geo && ai) geo = C.fromAI(ai, w, h); const sc = C.scaleOf(ai, geo, w, h), n = p => ({ x: p.x / w, y: p.y / h }), rooms = C.nameRooms(geo, ai).map(r => ({ x0: r.x0 / w, y0: r.y0 / h, x1: r.x1 / w, y1: r.y1 / h, type: r.type, name: r.name }));
  return { blob: out, turn, asp: im.height / im.width, notPlan: a.plan === false, ai: ok, err: a.err || '', msg: a.msg || '', geo: geo && { out: geo.outline.map(n), inn: geo.inner.map(z => z.map(n)) }, k: sc ? sc.k * 0.3048 * w : 0, src: sc ? sc.src : '', sure: !!(sc && sc.sure), rooms, counts: ok ? a.counts : geo ? { doors_in: geo.gaps.filter(x => x.inside).length } : null };
 }
 root.LOPlanRead = { image, read, isPdf };
})(window);
