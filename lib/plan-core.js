/* ListOut – reading a house plan on the phone, without internet (owner, 26 Dec 2026): finds the walls in the picture.
   Picture (grey) → dark lines → long straight pieces → walls joined across doors and windows → outside wall, inside walls, rooms.
   The same join is used for the walls the AI gives, so both end in the same clean drawing. All in pixels of the picture given.
   Works for straight, square plans; slanting and round walls are left to the person. Tested with tools/plans (14 drawn plans). */
(function (root) {
 const sum = a => a.reduce((t, x) => t + x, 0), med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
 // dark lines on light paper; a blue print is turned round. The light of a phone photo is taken out block by block
 function ink(g, w, h) {
  const B = Math.max(24, Math.round(Math.max(w, h) / 24)), bw = Math.ceil(w / B), bh = Math.ceil(h / B), hist = new Uint32Array(256); for (let i = 0; i < g.length; i += 7) hist[g[i]]++;
  let c = 0, md = 0; const half = Math.ceil(g.length / 7) / 2; while (md < 255 && (c += hist[md]) < half) md++; const inv = md < 115, v = i => inv ? 255 - g[i] : g[i], bg = new Float32Array(bw * bh);
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const H = new Uint32Array(256); let n = 0; for (let j = y * B; j < Math.min(h, y * B + B); j += 2) for (let i = x * B; i < Math.min(w, x * B + B); i += 2) { H[v(j * w + i)]++; n++; } let k = 255, s = 0; while (k > 0 && (s += H[k]) < n * 0.2) k--; bg[y * bw + x] = k; }
  const m = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const fy = Math.max(0, Math.min(bh - 1, (y + 0.5) / B - 0.5)), y0 = fy | 0, y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0; for (let x = 0; x < w; x++) { const fx = Math.max(0, Math.min(bw - 1, (x + 0.5) / B - 0.5)), x0 = fx | 0, x1 = Math.min(bw - 1, x0 + 1), tx = fx - x0; const b = (bg[y0 * bw + x0] * (1 - tx) + bg[y0 * bw + x1] * tx) * (1 - ty) + (bg[y1 * bw + x0] * (1 - tx) + bg[y1 * bw + x1] * tx) * ty; if (v(y * w + x) < b * 0.78) m[y * w + x] = 1; } }
  return m;
 }
 // how far the picture is turned (degrees): the turn that puts most ink on few rows and columns
 function tilt(m, w, h) {
  const Q = 16, qw = Math.ceil(w / Q), F = new Uint16Array(qw * Math.ceil(h / Q)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x]) F[(y / Q | 0) * qw + (x / Q | 0)]++;   // the dark table round a photo is left out
  const P = []; for (let y = 0; y < h; y++) for (let x = (y * 3) % 5; x < w; x += 5) if (m[y * w + x] && F[(y / Q | 0) * qw + (x / Q | 0)] < Q * Q * 0.92) P.push(x - w / 2, y - h / 2); if (P.length < 400) return 0; const st = Math.max(1, Math.floor(P.length / 2 / 40000)), D = Math.ceil(Math.hypot(w, h));
  const score = a => { const c = Math.cos(a), s = Math.sin(a), R = new Float64Array(D + 2), C = new Float64Array(D + 2); for (let i = 0; i < P.length; i += 2 * st) { R[(P[i + 1] * c - P[i] * s + D / 2) | 0]++; C[(P[i] * c + P[i + 1] * s + D / 2) | 0]++; } let t = 0; for (let i = 0; i < D; i++) t += R[i] * R[i] + C[i] * C[i]; return t; };
  let b = 0, bs = score(0); const go = (from, to, d) => { for (let a = from; a <= to; a += d) { const s = score(a * Math.PI / 180); if (s > bs * 1.0001) { bs = s; b = a; } } }; go(-6, 6, 0.5); const b0 = b; go(b0 - 0.45, b0 + 0.45, 0.1); return Math.abs(b) < 0.15 ? 0 : b;
 }
 const flip = (m, w, h) => { const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = m[y * w + x]; return o; };
 // level straight pieces: {c: middle line, a, b: ends, t: thickness}
 function pieces(m, w, h, L, tmin, tmax, fill) {
  const o = new Uint8Array(w * h); for (let y = 0; y < h; y++) { let s = -1, e = -1; const R = y * w; for (let x = 0; x <= w + 2; x++) { if (x < w && m[R + x]) { if (s < 0) s = x; e = x; } else if (s >= 0 && x - e > 2) { if (e - s + 1 >= L) for (let i = s; i <= e; i++) o[R + i] = 1; s = -1; } } }
  if (fill) { const src = o.slice(); for (let x = 0; x < w; x++) { let last = -1; for (let y = 0; y < h; y++) if (src[y * w + x]) { if (last >= 0 && y - last > 1 && y - last <= fill) for (let k = last + 1; k < y; k++) o[k * w + x] = 2; last = y; } } }   // two thin lines close together = one wall
  // pieces of columns with the right thickness, joined along the line; a slanting photo may step up or down a little
  const S = [], act = []; const done = q => { if (q.n >= L * 0.8) S.push({ c: q.sc / q.n, a: q.a, b: q.b, t: q.st / q.n, n: q.n }); };
  for (let x = 0; x < w; x++) { const cur = []; for (let y = 0; y < h; y++) if (o[y * w + x]) { let e = y; while (e + 1 < h && o[(e + 1) * w + x]) e++; const t = e - y + 1; if (t >= tmin && t <= tmax) cur.push([(y + e) / 2, t]); y = e; }
   for (let i = act.length - 1; i >= 0; i--) { const q = act[i], k = cur.findIndex(z => Math.abs(z[0] - q.l) <= 1.6 + (x - q.b > 1 ? 1 : 0) && z[1] < q.lt * 1.7 + 1 && z[1] > q.lt / 1.7 - 1); if (k >= 0) { const z = cur.splice(k, 1)[0]; q.l = q.l * 0.6 + z[0] * 0.4; q.lt = q.lt * 0.8 + z[1] * 0.2; q.b = x; q.n++; q.sc += z[0]; q.st += z[1]; } else if (x - q.b > 3) { done(q); act.splice(i, 1); } }
   cur.forEach(z => act.push({ l: z[0], lt: z[1], a: x, b: x, n: 1, sc: z[0], st: z[1] })); }
  act.forEach(done); return S;
 }
 // walls → clean drawing. H: level walls {c,a,b,t}, V: upright walls, G: widest door or window to join across
 function join(H, V, G, T) {
  const tol = Math.max(3, T * 1.1), cl = L => { const S = L.slice().sort((p, q) => p.c - q.c), O = []; S.forEach(s => { const g = O[O.length - 1]; if (g && s.c - g.c <= tol) { const n = g.n + s.b - s.a; g.c = (g.c * g.n + s.c * (s.b - s.a)) / n; g.t = (g.t * g.n + s.t * (s.b - s.a)) / n; g.n = n; g.r.push([s.a, s.b]); } else O.push({ c: s.c, t: s.t, n: s.b - s.a, r: [[s.a, s.b]] }); }); O.forEach(g => { g.r.sort((p, q) => p[0] - q[0]); const m = []; g.r.forEach(r => { const l = m[m.length - 1]; if (l && r[0] - l[1] <= G) { if (r[0] - l[1] > T * 1.2) (g.gap = g.gap || []).push([l[1], r[0]]); l[1] = Math.max(l[1], r[1]); } else m.push(r.slice()); }); g.r = m; }); return O; };
  let A = cl(H), B = cl(V); const at = (g, v, e) => g.r.some(r => v >= r[0] - e && v <= r[1] + e);
  // a loose end goes on to the wall it points at
  const reach = (P, Q) => P.forEach(g => g.r.forEach(r => { const most = Math.max(T * 2, (r[1] - r[0]) * 1.3); [0, 1].forEach(k => { const e = r[k]; let b = null, bd = G; Q.forEach(q => { const d = k ? q.c - e : e - q.c; if (d < -tol * 1.3 || d > most) return; if (at(q, g.c, G) && Math.abs(d) < bd) { bd = Math.abs(d); b = q.c; } }); if (b != null) { if (Math.abs(b - e) > T * 1.2) (g.gap = g.gap || []).push(k ? [e, b] : [b, e]); r[k] = b; } }); }));
  reach(A, B); reach(B, A); reach(A, B);
  // only the biggest group that hangs together: a scale bar, a title line or a north mark drops out
  const N = []; A.forEach(g => g.r.forEach(r => N.push({ k: 'h', g, r }))); B.forEach(g => g.r.forEach(r => N.push({ k: 'v', g, r }))); const up = N.map((_, i) => i), f = i => up[i] === i ? i : (up[i] = f(up[i]));
  N.forEach((p, i) => N.forEach((q, j) => { if (p.k === 'h' && q.k === 'v' && q.g.c >= p.r[0] - tol && q.g.c <= p.r[1] + tol && p.g.c >= q.r[0] - tol && p.g.c <= q.r[1] + tol) up[f(i)] = f(j); }));
  const wt = {}; N.forEach((p, i) => { wt[f(i)] = (wt[f(i)] || 0) + p.r[1] - p.r[0]; }); const top = +Object.keys(wt).sort((x, y) => wt[y] - wt[x])[0], K = N.filter((_, i) => f(i) === top); if (K.length < 4) return null;
  const hs = [...new Set(K.filter(p => p.k === 'h').map(p => p.g))].sort((p, q) => p.c - q.c), vs = [...new Set(K.filter(p => p.k === 'v').map(p => p.g))].sort((p, q) => p.c - q.c); if (hs.length < 2 || vs.length < 2) return null;
  const ys = hs.map(g => g.c), xs = vs.map(g => g.c), nx = xs.length - 1, ny = ys.length - 1, cov = (g, a, b) => sum(K.filter(p => p.g === g).map(p => Math.max(0, Math.min(b, p.r[1]) - Math.max(a, p.r[0])))) >= (b - a) * 0.6;
  const hb = hs.map(g => xs.slice(0, -1).map((x, i) => cov(g, x, xs[i + 1]))), vb = vs.map(g => ys.slice(0, -1).map((y, j) => cov(g, y, ys[j + 1])));   // wall on the edge of a cell
  // what the open air reaches is outside
  const out = new Set(), q = [], key = (i, j) => i + ',' + j, add = (i, j) => { if (!out.has(key(i, j))) { out.add(key(i, j)); q.push([i, j]); } }; add(-1, -1);
  while (q.length) { const [i, j] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = i + dx, b = j + dy; if (a < -1 || b < -1 || a > nx || b > ny) return; let w = false; if (dx) { const x = dx > 0 ? a : i; w = x >= 0 && x <= nx && j >= 0 && j < ny && vb[x][j]; } else { const y = dy > 0 ? b : j; w = y >= 0 && y <= ny && i >= 0 && i < nx && hb[y][i]; } if (!w) add(a, b); }); }
  const inside = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && !out.has(key(i, j)), comp = {}, groups = [];
  const spread = (test, C) => { const L = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (inside(i, j) && C[key(i, j)] == null) { const id = L.length, c = []; const s = [[i, j]]; C[key(i, j)] = id; while (s.length) { const [a, b] = s.pop(); c.push([a, b]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const u = a + dx, v = b + dy; if (!inside(u, v) || C[key(u, v)] != null) return; if (test && (dx ? vb[dx > 0 ? u : a][b] : hb[dy > 0 ? v : b][a])) return; C[key(u, v)] = id; s.push([u, v]); }); } L.push(c); } return L; };
  const area = c => sum(c.map(([i, j]) => (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]))); const body = spread(false, comp).sort((p, q) => area(q) - area(p))[0]; if (!body) return null; const IN = new Set(body.map(c => key(...c))), isIn = (i, j) => IN.has(key(i, j));
  // go round the edge of the house
  const next = {}, ed = (a, b) => { (next[a] = next[a] || []).push(b); }; body.forEach(([i, j]) => { if (!isIn(i, j - 1)) ed(key(i, j), [i + 1, j]); if (!isIn(i + 1, j)) ed(key(i + 1, j), [i + 1, j + 1]); if (!isIn(i, j + 1)) ed(key(i + 1, j + 1), [i, j + 1]); if (!isIn(i - 1, j)) ed(key(i, j + 1), [i, j]); });
  let best = []; Object.keys(next).forEach(k0 => { while (next[k0].length) { const lp = []; let k = k0.split(',').map(Number); for (let s = 0; s < 4000; s++) { const l = next[key(...k)]; if (!l || !l.length) break; lp.push(k); k = l.pop(); if (key(...k) === k0) break; } const ar = Math.abs(lp.reduce((t, p, i) => { const n = lp[(i + 1) % lp.length]; return t + xs[p[0]] * ys[n[1]] - xs[n[0]] * ys[p[1]]; }, 0)); if (!best.ar || ar > best.ar) { best = lp; best.ar = ar; } } });
  const O = best.filter((p, i) => { const a = best[(i + best.length - 1) % best.length], b = best[(i + 1) % best.length]; return !(a[0] === p[0] && p[0] === b[0] || a[1] === p[1] && p[1] === b[1]); }).map(p => ({ x: xs[p[0]], y: ys[p[1]] }));
  const I = []; hs.forEach((g, y) => { let s = -1; for (let i = 0; i <= nx; i++) { const on = i < nx && hb[y][i] && isIn(i, y - 1) && isIn(i, y); if (on && s < 0) s = i; if (!on && s >= 0) { I.push([{ x: xs[s], y: ys[y] }, { x: xs[i], y: ys[y] }]); s = -1; } } }); vs.forEach((g, x) => { let s = -1; for (let j = 0; j <= ny; j++) { const on = j < ny && vb[x][j] && isIn(x - 1, j) && isIn(x, j); if (on && s < 0) s = j; if (!on && s >= 0) { I.push([{ x: xs[x], y: ys[s] }, { x: xs[x], y: ys[j] }]); s = -1; } } });
  const rc = {}, RM = spread(true, rc).filter(c => isIn(...c[0])).map(c => ({ x0: xs[Math.min(...c.map(p => p[0]))], x1: xs[Math.max(...c.map(p => p[0])) + 1], y0: ys[Math.min(...c.map(p => p[1]))], y1: ys[Math.max(...c.map(p => p[1])) + 1], cells: c.map(([i, j]) => [xs[i], ys[j], xs[i + 1], ys[j + 1]]) }));
  // openings in the inside walls: mostly doors, so their width is the last way to guess the scale
  const gaps = []; [['h', hs, ys], ['v', vs, xs]].forEach(([k, L]) => L.forEach(g => (g.gap || []).forEach(([a, b]) => { const m = (a + b) / 2, hit = I.some(w => k === 'h' ? Math.abs(w[0].y - g.c) < 1 && w[0].y === w[1].y && m > w[0].x && m < w[1].x : Math.abs(w[0].x - g.c) < 1 && w[0].x === w[1].x && m > w[0].y && m < w[1].y); gaps.push({ k, c: g.c, a, b, inside: hit }); })));
  const to = med(K.map(p => p.g.t)); return { outline: O, inner: I, rooms: RM, gaps, xs, ys, t: to, tx: vs.map(g => g.t), ty: hs.map(g => g.t), area: best.ar / 2 };
 }
 function read(g, w, h) {
  const m = ink(g, w, h), mt = flip(m, w, h), D = Math.max(w, h), L = Math.max(10, D * 0.02); let best = null;
  for (const fill of [0, Math.round(D * 0.02)]) {
   const tmax = D * 0.026; let H = pieces(m, w, h, L, fill ? 4 : 3, tmax, fill), V = pieces(mt, h, w, L, fill ? 4 : 3, tmax, fill); const all = H.concat(V); if (all.length < 4) continue;
   // thin lines (dimensions, furniture) are much thinner than walls
   const big = all.slice().sort((p, q) => q.t - p.t); let acc = 0; const tot = sum(all.map(s => s.n)); let T = big[0].t; for (const s of big) { acc += s.n; T = s.t; if (acc > tot * 0.25) break; } const lo = Math.max(3, T * 0.36); H = H.filter(s => s.t >= lo); V = V.filter(s => s.t >= lo);
   if (H.length < 2 || V.length < 2) continue;
   // the widest opening to join across goes by the size of the house in the picture
   const lo2 = (L, k) => Math.min(...L.map(s => s[k])), hi2 = (L, k) => Math.max(...L.map(s => s[k])), G = 0.16 * Math.sqrt((hi2(H, 'b') - lo2(H, 'a')) * (hi2(V, 'b') - lo2(V, 'a')));
   // an open door drawn as a short bar is thinner than the inside walls: not a wall
   const lt = H.concat(V).filter(s => s.n >= G * 0.8).map(s => s.t).sort((p, q) => p - q), t25 = lt[lt.length >> 2] || 0, wall = s => s.n >= G * 0.8 || s.t >= t25 * 0.78; H = H.filter(wall); V = V.filter(wall); if (H.length < 2 || V.length < 2) continue;
   const r = join(H, V, G, Math.max(4, T)); if (!r || r.outline.length < 4) continue; r.fill = fill; const s = r.area / (w * h) * Math.min(1, 0.4 + r.rooms.length * 0.1); if (r.area > w * h * 0.06 && (!best || s > best.s * 1.15)) { best = r; best.s = s; }
  }
  return best;
 }
 // ---------- the scale (owner, 26 Dec 2026, 4:52 am): a written length → a scale bar → the width of a door → by hand ----------
 // ai: what the AI read, in pixels of the same picture. Gives feet for one pixel, where it came from, and whether it is only approximate
 const DOOR = 3;   // ft, a usual inside door; the person is asked to confirm
 function scaleOf(ai, geo, w, h) {
  const D = Math.max(w, h), X = [], Y = []; if (geo) { geo.xs.forEach((c, i) => X.push(c, c - geo.tx[i] / 2, c + geo.tx[i] / 2)); geo.ys.forEach((c, i) => Y.push(c, c - geo.ty[i] / 2, c + geo.ty[i] / 2)); }
  // the ends of a length line lie on a wall line: put them exactly there
  const snap = (v, L) => { let b = v, d = D * 0.015; L.forEach(x => { if (Math.abs(x - v) < d) { d = Math.abs(x - v); b = x; } }); return b; };
  const one = d => { let { x1, y1, x2, y2 } = d; const m = +d.m; if (!(m > 0.3 && m < 100) || [x1, y1, x2, y2].some(v => !isFinite(v))) return null; if (Math.abs(x2 - x1) > Math.abs(y2 - y1) * 5) { x1 = snap(x1, X); x2 = snap(x2, X); y1 = y2; } else if (Math.abs(y2 - y1) > Math.abs(x2 - x1) * 5) { y1 = snap(y1, Y); y2 = snap(y2, Y); x1 = x2; } const L = Math.hypot(x2 - x1, y2 - y1); return L > D * 0.03 ? { k: m / 0.3048 / L, L } : null; };
  const box = geo ? Math.max(...geo.outline.map(p => p.x)) - Math.min(...geo.outline.map(p => p.x)) : 0, fits = k => !box || (box * k > 8 && box * k < 250), dr = geo ? med(geo.gaps.filter(g => g.inside).map(g => g.b - g.a)) : 0;
  const C = ((ai && ai.dims) || []).map(one).filter(c => c && fits(c.k));
  if (C.length) { let b = null; C.forEach(c => { const near = C.filter(q => Math.abs(q.k / c.k - 1) < 0.04), wt = sum(near.map(q => q.L)); if (!b || wt > b.wt) b = { wt, near }; }); const k = sum(b.near.map(q => q.k * q.L)) / b.wt, odd = C.length - b.near.length; if (b.near.length > 1 || C.length === 1) return { k, src: 'dim', n: b.near.length, sure: b.near.length > 1 && odd <= b.near.length / 2, door: dr * k }; }
  if (ai && ai.bar) { const L = Math.hypot(ai.bar.x2 - ai.bar.x1, ai.bar.y2 - ai.bar.y1), k = ai.bar.m / 0.3048 / L; if (L > D * 0.05 && isFinite(k) && fits(k)) return { k, src: 'bar', n: 1, sure: false, door: dr * k }; }
  if (dr && geo.gaps.filter(g => g.inside).length > 1 && fits(DOOR / dr)) return { k: DOOR / dr, src: 'door', n: 0, sure: false, door: DOOR };
  return null;
 }
 // names from the AI on the rooms the phone found; an open hall with two names (living + dining) is shared by the AI's own boxes
 function nameRooms(geo, ai) {
  const A = ((ai && ai.rooms) || []).filter(r => r.x1 > r.x0 && r.y1 > r.y0); if (!geo) return A; const inC = (r, x, y) => r.cells.some(c => x >= c[0] && x <= c[2] && y >= c[1] && y <= c[3]), out = [], used = new Set();
  geo.rooms.forEach(r => { const L = A.filter(a => inC(r, (a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2)); L.forEach(a => used.add(a)); const b = { x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1 }; if (L.length < 2) out.push(Object.assign(b, { type: L[0] ? L[0].type : '', name: L[0] ? L[0].name : '' })); else L.forEach(a => out.push({ x0: Math.max(a.x0, r.x0), y0: Math.max(a.y0, r.y0), x1: Math.min(a.x1, r.x1), y1: Math.min(a.y1, r.y1), type: a.type, name: a.name })); });
  return out;
 }
 // walls the AI gives (only asked when the phone finds none) go through the same join
 function fromAI(ai, w, h) {
  const D = Math.max(w, h), T = D * 0.012, H = [], V = []; ((ai && ai.walls) || []).forEach(q => { const [x1, y1, x2, y2] = q; if ([x1, y1, x2, y2].some(v => !isFinite(v))) return; const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1); if (dx > dy * 6) H.push({ c: (y1 + y2) / 2, a: Math.min(x1, x2), b: Math.max(x1, x2), t: T, n: dx }); else if (dy > dx * 6) V.push({ c: (x1 + x2) / 2, a: Math.min(y1, y2), b: Math.max(y1, y2), t: T, n: dy }); });
  return H.length > 1 && V.length > 1 ? join(H, V, D * 0.03, T) : null;
 }
 const P = { ink, tilt, pieces, join, read, med, scaleOf, nameRooms, fromAI }; if (typeof module !== 'undefined' && module.exports) module.exports = P; else root.LOPlan = P;
})(typeof window !== 'undefined' ? window : globalThis);
