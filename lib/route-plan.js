/* 🗺️ Day route on the map for ListOut Vendors (owner, 2 Jan 2027, 4:35 am).
   From – to (Kondotty – Vatakara), the towns to pass, the shops on the way, minutes at each shop, and the time of reaching each one.
   - Map: Leaflet (lib/leaflet) with OpenStreetMap pictures. The line joins the stops; it is not the road. The road comes from Google Maps (button).
   - Distance = straight line × 1.35; time = distance ÷ the average speed chosen. Both are estimates and are marked so.
   - A shop with no saved location is shown at the middle of its panchayat or town (lib/kl-places.js) and marked "about".
   - Saved in the route itself: r.plan = { f, t, v: [towns], st, sp, w, ret, stops: [{ s: shop id, m } | { b: 'Lunch', m }] }, r.vis = { d, x: { shop id: time } }. */
(function () {
  const V = window.LVAPP; if (!V) return;
  const { S, $, esc, uid, today, ph10, DAYS, put, get, can, wa, toast, sheet, closeSheet, closeAll, render } = V;
  const here = (document.currentScript || {}).src || '', BASE = here.replace(/route-plan\.js.*$/, '');
  const ALIAS = { quilandy: 'koyilandy', calicut: 'kozhikode', vadakara: 'vatakara', badagara: 'vatakara', cannanore: 'kannur', tellicherry: 'thalassery', taliparamba: 'thaliparambu', thaliparamba: 'thaliparambu', thaliparambu: 'thaliparambu', areekode: 'areacode', padinjarathara: 'padinharathara', sultanbathery: 'sulthan bathery', bathery: 'sulthan bathery', trichur: 'thrissur', palghat: 'palakkad', cochin: 'kochi', trivandrum: 'thiruvananthapuram' };
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z\u0D00-\u0D7F]+/g, '').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/zh/g, 'l').replace(/th/g, 't').replace(/d/g, 't').replace(/ph/g, 'f').replace(/y/g, 'i').replace(/([a-z])\1+/g, '$1');
  let PL = null, IDX = null, LP = null, DIR = null;
  const load = (src, css) => new Promise((ok, no) => { const e = document.createElement(css ? 'link' : 'script'); if (css) { e.rel = 'stylesheet'; e.href = src; } else e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
  async function places() {
    if (PL) return PL; if (!window.LXKL) await load(BASE + 'kl-places.js');
    PL = LXKL.l.map(x => ({ n: x[0], d: LXKL.d[x[1]], k: x[2], ml: x[3], la: x[5], lo: x[6] })); IDX = new Map();
    PL.forEach(p => { [p.n, p.ml].forEach(w => { const k = norm(w); if (!k) return; if (!IDX.has(k)) IDX.set(k, []); IDX.get(k).push(p); }); });
    // a post-office place (Elathur) stands at a local body of the same PIN code
    const by = new Map(); LXKL.l.forEach((x, i) => (x[4] || []).forEach((c, j) => { if (!by.has(+c) || j < by.get(+c)[1]) by.set(+c, [i, j]); }));
    Object.keys(LXKL.p || {}).forEach(c => { const h = by.get(+c); if (h) (LXKL.p[c][1] || []).forEach(n => { const k = norm(n); if (k.length > 3 && !IDX.has(k)) IDX.set(k, [PL[h[0]]]); }); });
    return PL;
  }
  const leaf = () => LP || (LP = Promise.all([load(BASE + 'leaflet/leaflet.css', 1), window.L ? 0 : load(BASE + 'leaflet/leaflet.js')]).catch(e => { LP = null; throw e; }));
  // "Mukkam, Kozhikode" → Mukkam; the town nearest to the route when two places have the same name
  function place(t, near) {
    if (!IDX) return null; const W = String(t || '').split(/[,/()\n]| - | – /).map(w => w.trim()).filter(Boolean);
    for (const w of W) { const a = ALIAS[w.toLowerCase().replace(/\s+/g, '')]; const L = IDX.get(norm(a || w)); if (L) return near && L.length > 1 ? L.slice().sort((x, y) => near(x) - near(y))[0] : L.slice().sort((x, y) => y.k - x.k)[0]; }
    const k = norm(W[0]); if (k.length >= 4) for (const [n, L] of IDX) if (n.startsWith(k)) return L[0];
    return null;
  }
  const km = (a, b) => { const r = Math.PI / 180, x = (b.lo - a.lo) * r * Math.cos((a.la + b.la) / 2 * r), y = (b.la - a.la) * r; return Math.sqrt(x * x + y * y) * 6371; };
  // where a point falls on the line from – towns – to: [km along, km away]
  function onLine(P, p) {
    let best = [0, 1e9], run = 0; if (P.length === 1) return [0, km(P[0], p)];
    for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], c = Math.cos(a.la * Math.PI / 180), dx = (b.lo - a.lo) * c, dy = b.la - a.la, q = dx * dx + dy * dy || 1e-9, len = km(a, b);
      const t = Math.max(0, Math.min(1, ((p.lo - a.lo) * c * dx + (p.la - a.la) * dy) / q)), at = { la: a.la + dy * t, lo: a.lo + (b.lo - a.lo) * t }, off = km(at, p);
      if (off < best[1]) best = [run + len * t, off]; run += len; }
    return best;
  }
  const hm = m => { m = Math.round(m); const d = Math.floor(m / 60) % 24, x = m % 60; return (d % 12 || 12) + ':' + String(x).padStart(2, '0') + (d < 12 ? ' am' : ' pm'); };
  const dur = m => { m = Math.round(m); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + m % 60 + ' min' : ''); };
  const toM = t => { const [h, m] = String(t || '9:00').split(':').map(Number); return h * 60 + (m || 0); };

  let R = null, P = null, B = null, MAP = null, LAY = null, pickFor = '', dirty = false;
  const line = () => [P.f].concat(P.v || [], P.t ? [P.t] : []).filter(Boolean);
  const posOf = s => { if (s.lat) return { la: +s.lat, lo: +s.lng }; const L = P && P.f ? line() : null, p = place(s.place, L && (x => onLine(L, x)[1])); return p ? { la: p.la, lo: p.lo, ap: p.n } : null; };
  const edit = () => can('shops');

  // reach and leave time of every stop
  function times() {
    const Ln = P.f ? line() : [], out = []; let t = toM(P.st), last = P.f || null, lastA = 0, tot = 0;
    const leg = (to, a) => { if (!last || !to) return 0; let d = 0, p = last; (P.v || []).forEach(v => { const va = onLine(Ln, v)[0]; if (va > lastA + 2 && va < a - 2) { d += km(p, v); p = v; } }); return (d + km(p, to)) * 1.35; };
    P.stops.forEach(x => {
      if (x.b != null) { out.push({ x, t0: t, t1: t + x.m }); t += x.m; return; }
      const s = get('shops', x.s); if (!s) return; const p = posOf(s), a = p && Ln.length ? onLine(Ln, p)[0] : lastA, d = p ? leg(p, a) : 0; tot += d; t += d / P.sp * 60;
      out.push({ x, s, p, d, t0: t, t1: t + x.m }); t += x.m; if (p) { last = p; lastA = a; }
    });
    let end = null; const go = P.ret ? P.f : P.t; if (go && last) { const d = P.ret ? km(last, go) * 1.35 : leg(go, onLine(Ln, go)[0]); tot += d; t += d / P.sp * 60; end = { n: go.n, t, d }; }
    return { L: out, end, km: tot, t };
  }
  const nShops = () => P.stops.filter(x => x.s).length;

  async function open(id) {
    const r = id ? get('routes', id) : null; R = r || { id: uid(), name: '', orderDays: [], delivDays: [], isNew: 1 };
    const p = R.plan || {}; P = { f: p.f || null, t: p.t || null, v: (p.v || []).slice(), st: p.st || '09:00', sp: p.sp || 30, w: p.w || 6, ret: !!p.ret, stops: (p.stops || []).map(x => ({ ...x })) };
    const ids = (r ? (R.order || S.shops.filter(s => s.routeId === R.id).map(s => s.id)) : []); P.stops = P.stops.filter(x => x.b != null || (get('shops', x.s) && ids.includes(x.s)));
    ids.forEach(i => { if (get('shops', i) && !P.stops.some(x => x.s === i)) P.stops.push({ s: i, m: 20 }); });
    B = sheet(R.name || 'Day route'); MAP = null; pickFor = ''; dirty = false; B.innerHTML = '<div class="mu" style="padding:20px 0;text-align:center">Opening the map…</div>';
    const me = B; try { await places(); } catch (e) { if (B === me) B.innerHTML = '<div class="card empty">The list of places could not be loaded. Check the internet and try again.</div>'; return; }
    if (B !== me || !me.isConnected) return;
    B.innerHTML = `<div class="g2"><div><label for="rp-f">From</label><input id="rp-f" list="rp-pl" autocomplete="off" placeholder="e.g. Kondotty" value="${esc(P.f ? P.f.n : '')}"></div><div><label for="rp-t">To</label><input id="rp-t" list="rp-pl" autocomplete="off" placeholder="e.g. Vatakara" value="${esc(P.t ? P.t.n : '')}"></div></div>
      <datalist id="rp-pl">${PL.map(x => `<option value="${esc(x.n)}">${esc(x.d)}</option>`).join('')}</datalist><div class="mu red" id="rp-err" role="status"></div>
      <div id="rp-via"></div><div id="rp-map" style="height:min(46vh,340px);border-radius:14px;overflow:hidden;border:1px solid var(--line);margin-top:10px;background:var(--soft);z-index:0;position:relative"></div><div class="mu" id="rp-hint" style="margin-top:4px"></div>
      <div id="rp-sum"></div><div class="g3"><div><label for="rp-st">Start at</label><input id="rp-st" type="time" value="${esc(P.st)}"></div><div><label for="rp-sp">Speed</label><select id="rp-sp">${[20, 25, 30, 35, 40, 50].map(v => `<option value="${v}"${v === P.sp ? ' selected' : ''}>${v} km/h</option>`).join('')}</select></div><div><label for="rp-ret">End at</label><select id="rp-ret"><option value="">To place</option><option value="1"${P.ret ? ' selected' : ''}>Come back</option></select></div></div>
      <div id="rp-list" style="margin-top:10px"></div>
      ${edit() ? `<div class="g2" style="margin-top:10px"><button class="btn bb" data-rp="way">🏪 Shops on the way</button><button class="btn bo" data-rp="new">＋ New shop</button><button class="btn bo" data-rp="brk">☕ Add a break</button><button class="btn bo" data-rp="sort">↕ Best order</button></div>
      <details style="margin-top:12px"${R.name ? '' : ' open'}><summary style="cursor:pointer;font-weight:700;padding:8px 0">Name and days of this route</summary><label for="rp-name">Route name</label><input id="rp-name" value="${esc(R.name)}" placeholder="Kondotty – Vatakara"><label>Days you go</label><div class="days">${DAYS.map((d, i) => `<label><input type="checkbox" data-rpd value="${i}"${(R.orderDays || []).includes(i) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div></details>
      <button class="btn bp" style="width:100%;margin-top:12px" data-rp="save">Save this route</button>` : ''}
      <div id="rp-go" style="margin-top:8px"></div>`;
    B.addEventListener('change', change); B.addEventListener('click', click); via(); draw();
    try { await leaf(); } catch (e) { if (B === me) { const m = B.querySelector('#rp-map'); m.innerHTML = '<div class="mu" style="padding:30px 14px;text-align:center">The map needs the internet. The list and the times below still work.</div>'; } return; }
    if (B !== me || !me.isConnected) return; mapOn(); setTimeout(() => { if (MAP) { MAP.invalidateSize(); fit(); } }, 250);
  }
  function mapOn() {
    MAP = L.map(B.querySelector('#rp-map'), { zoomControl: true, attributionControl: true }).setView([11.3, 75.9], 10); MAP.attributionControl.setPrefix('');
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(MAP); LAY = L.layerGroup().addTo(MAP);
    MAP.on('click', e => { if (!pickFor) return; const s = get('shops', pickFor); pickFor = ''; if (!s) return; s.lat = r5(e.latlng.lat); s.lng = r5(e.latlng.lng); put('shops', s); toast('Place of ' + s.name + ' saved'); draw(); });
    marks(); fit();
  }
  const r5 = n => Math.round(n * 1e5) / 1e5;
  const pin = (t, c, sm) => L.divIcon({ className: '', iconSize: [sm ? 22 : 30, sm ? 22 : 30], html: `<div style="width:${sm ? 22 : 30}px;height:${sm ? 22 : 30}px;border-radius:50%;background:${c};color:#fff;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.5);display:grid;place-items:center;font:800 ${sm ? 11 : 13}px/1 Inter,sans-serif">${t}</div>` });
  function marks() {
    if (!MAP) return; LAY.clearLayers(); const T = times(), vis = seen(), path = [];
    if (P.f) { L.marker([P.f.la, P.f.lo], { icon: pin('A', '#131a2e') }).bindTooltip(esc(P.f.n)).addTo(LAY); }
    if (P.t) L.marker([P.t.la, P.t.lo], { icon: pin('B', '#131a2e') }).bindTooltip(esc(P.t.n)).addTo(LAY);
    (P.v || []).forEach(v => L.circleMarker([v.la, v.lo], { radius: 6, color: '#fff', weight: 2, fillColor: '#1E44B0', fillOpacity: 1 }).bindTooltip(esc(v.n), { permanent: true, direction: 'right', offset: [6, 0] }).addTo(LAY));
    let n = 0; const used = new Map(), Ln = P.f ? line() : [], Q = [];
    T.L.forEach(o => { if (!o.s) return; n++; if (!o.p) return; const k = o.p.la + ',' + o.p.lo, c = used.get(k) || 0; used.set(k, c + 1); const la = o.p.la + (c ? .004 * Math.cos(c * 1.3) : 0), lo = o.p.lo + (c ? .004 * Math.sin(c * 1.3) : 0);
      L.marker([la, lo], { icon: pin(n, vis[o.x.s] ? '#1f9d55' : o.p.ap ? '#a8671a' : '#DF6438'), title: o.s.name }).bindPopup(`<b>${n}. ${esc(o.s.name)}</b><br>${esc(o.s.place || '')}<br>${hm(o.t0)} – ${hm(o.t1)}${o.p.ap ? '<br><small>about: the middle of ' + esc(o.p.ap) + '</small>' : ''}`).addTo(LAY); Q.push({ la, lo, a: Ln.length ? onLine(Ln, o.p)[0] : 0 }); });
    // the line passes the chosen towns where they come between two stops
    let la = 0; const add = p => path.push([p.la, p.lo]); if (P.f) add(P.f); const thru = a => (P.v || []).forEach(v => { const x = onLine(Ln, v)[0]; if (x > la + 2 && x < a - 2) add(v); });
    Q.forEach(p => { if (Ln.length) thru(p.a); add(p); la = p.a; }); if (P.ret && P.f) add(P.f); else if (P.t) { thru(onLine(Ln, P.t)[0]); add(P.t); }
    if (path.length > 1) L.polyline(path, { color: '#1E44B0', weight: 4, opacity: .75, dashArray: '8 7' }).addTo(LAY);
  }
  function fit() { if (!MAP) return; const A = line().concat(times().L.filter(o => o.p).map(o => o.p)).map(p => [p.la, p.lo]); if (A.length > 1) MAP.fitBounds(A, { padding: [26, 26], maxZoom: 14 }); else if (A.length) MAP.setView(A[0], 12); }
  const seen = () => R.vis && R.vis.d === today() ? R.vis.x || {} : {};

  // the towns between the two places: tapped = the route passes it
  function via() {
    const o = B.querySelector('#rp-via'); if (!P.f || !P.t) { o.innerHTML = ''; return; }
    const A = [P.f, P.t], len = km(P.f, P.t), on = n => P.v.some(v => v.n === n);
    const T = PL.filter(p => p.k && p.n !== P.f.n && p.n !== P.t.n).map(p => ({ p, a: onLine(A, p) })).filter(x => on(x.p.n) || (x.a[0] > 1 && x.a[0] < len - 1 && x.a[1] < Math.max(8, len * .32))).sort((x, y) => x.a[0] - y.a[0]).slice(0, 24);
    o.innerHTML = T.length ? `<label>Towns you pass (tap them)</label><div class="chips" style="flex-wrap:wrap">${T.map(x => `<button type="button" class="${on(x.p.n) ? 'on' : ''}" aria-pressed="${on(x.p.n)}" data-rp="via" data-n="${esc(x.p.n)}">${esc(x.p.n)}</button>`).join('')}</div>` : '';
  }
  const sortVia = () => { const A = [P.f, P.t]; P.v.sort((x, y) => onLine(A, x)[0] - onLine(A, y)[0]); };

  function draw() {
    if (!B || !B.isConnected) return; const T = times(), vis = seen(), E = edit(), n0 = nShops(), dn = P.stops.filter(x => x.s && vis[x.s]).length;
    B.querySelector('#rp-sum').innerHTML = P.f || n0 ? `<div class="card" style="margin:10px 0 0"><b style="font-size:17px">${n0} ${n0 === 1 ? 'shop' : 'shops'} · about ${Math.round(T.km)} km</b><div class="mu">${hm(toM(P.st))} → ${hm(T.t)} (${dur(T.t - toM(P.st))})${dn ? ' · ' + dn + ' visited' : ''}</div></div>` : '';
    let n = 0; const ap = T.L.some(o => o.p && o.p.ap), no = T.L.some(o => o.s && !o.p);
    B.querySelector('#rp-hint').textContent = pickFor ? 'Tap the place of the shop on the map.' : P.f || n0 ? 'The line joins the stops, not the road. Kilometres and times are estimates.' : 'Type where you start and where you go.';
    B.querySelector('#rp-list').innerHTML = (P.f ? `<div class="ln row"><b style="width:76px;flex:none">${hm(toM(P.st))}</b><div style="flex:1"><b>Start: ${esc(P.f.n)}</b></div></div>` : '') + T.L.map((o, i) => {
      const k = P.stops.indexOf(o.x), mv = E ? `<button class="x" data-rp="up" data-i="${k}" aria-label="Move up"${k ? '' : ' disabled'}>↑</button><button class="x" data-rp="dn" data-i="${k}" aria-label="Move down"${k < P.stops.length - 1 ? '' : ' disabled'}>↓</button><button class="x" data-rp="rm" data-i="${k}" aria-label="Remove">×</button>` : '';
      const mins = [...new Set([5, 10, 15, 20, 30, 45, 60, 90, o.x.m])].sort((a, b) => a - b), sel = `<select data-rpm="${k}" aria-label="Minutes here" style="width:auto;padding:6px 8px;font-size:14px"${E ? '' : ' disabled'}>${mins.map(m => `<option value="${m}"${m === o.x.m ? ' selected' : ''}>${m} min</option>`).join('')}</select>`;
      if (!o.s) return `<div class="ln"><div class="row"><b style="width:76px;flex:none">${hm(o.t0)}</b><div style="flex:1"><b>☕ ${esc(o.x.b)}</b></div></div><div class="row" style="margin-top:6px;padding-left:84px">${sel}${mv}</div></div>`;
      n++; const v = vis[o.x.s];
      return `<div class="ln"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div style="width:76px;flex:none"><b>${hm(o.t0)}</b><div class="mu">to ${hm(o.t1)}</div></div><div style="flex:1"><b>${n}. ${esc(o.s.name)}</b><div class="mu">${esc(o.s.place || '')}${o.d ? ' · ' + (o.d < 1 ? '< 1' : Math.round(o.d)) + ' km' : ''}${o.p ? o.p.ap ? ' · place is about' : '' : ' · <span class="red">place not known</span>'}</div>${v ? `<span class="tag g">✓ Visited ${esc(v)}</span>` : ''}</div></div>
       <div class="row" style="margin-top:6px;gap:6px">${sel}<a class="btn bo" style="flex:none;min-height:38px;padding:6px 10px" target="_blank" rel="noopener" href="${esc(nav(o))}">➤ Go</a>${ph10(o.s.phone).length === 10 ? `<a class="btn bo" style="flex:none;min-height:38px;padding:6px 10px" href="tel:${ph10(o.s.phone)}" aria-label="Call">📞</a>` : ''}${E ? `<button class="btn ${v ? 'bg' : 'bo'}" style="flex:none;min-height:38px;padding:6px 10px" data-rp="vis" data-i="${k}">${v ? '✓' : 'Visited'}</button>${o.s.lat ? '' : `<button class="btn bo" style="flex:none;min-height:38px;padding:6px 10px" data-rp="pin" data-i="${k}">📍 Set place</button>`}` : ''}${mv}</div></div>`; }).join('')
      + (T.end ? `<div class="ln row"><b style="width:76px;flex:none">${hm(T.end.t)}</b><div style="flex:1"><b>${P.ret ? 'Back at' : 'Reach'} ${esc(T.end.n)}</b><div class="mu">${Math.round(T.end.d)} km</div></div></div>` : '') + (ap || no ? `<div class="mu" style="margin-top:8px">${ap ? '“Place is about” = the shop is put at the middle of its town or panchayat. ' : ''}Tap 📍 Set place, or open the shop and tap Here when you stand in it, for the exact place.</div>` : '');
    const G = parts(T); B.querySelector('#rp-go').innerHTML = (G.length ? G.map((u, i) => `<a class="btn bb" style="width:100%;margin-top:6px" target="_blank" rel="noopener" href="${esc(u)}">➤ Open in Google Maps${G.length > 1 ? ' – part ' + (i + 1) + ' of ' + G.length : ''}</a>`).join('') : '') + (n0 ? `<a class="btn bo" style="width:100%;margin-top:6px" target="_blank" rel="noopener" href="${esc(wa('', txt(T)))}">Send this plan on WhatsApp</a>` : '');
    marks();
  }
  const nav = o => o.s.lat ? `https://www.google.com/maps/dir/?api=1&destination=${o.s.lat},${o.s.lng}` : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([o.s.name, o.s.address || o.s.place].filter(Boolean).join(', '));
  // Google Maps takes at most 9 stops between two ends: a long route opens in parts
  function parts(T) {
    const Ln = P.f ? line() : [], X = []; let la = 0; const c = p => r5(p.la) + ',' + r5(p.lo), thru = a => (P.v || []).forEach(v => { const x = onLine(Ln, v)[0]; if (x > la + 2 && x < a - 2) X.push(c(v)); });
    if (P.f) X.push(c(P.f)); T.L.forEach(o => { if (!o.p) return; const a = Ln.length ? onLine(Ln, o.p)[0] : 0; if (Ln.length) thru(a); X.push(c(o.p)); la = a; }); if (P.ret && P.f) X.push(c(P.f)); else if (P.t) { thru(onLine(Ln, P.t)[0]); X.push(c(P.t)); }
    const Y = X.filter((v, i) => v !== X[i - 1]), out = []; for (let i = 0; i < Y.length - 1; i += 10) { const q = Y.slice(i, i + 11); out.push('https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=' + q[0] + '&destination=' + q[q.length - 1] + (q.length > 2 ? '&waypoints=' + encodeURIComponent(q.slice(1, -1).join('|')) : '')); } return out;
  }
  const txt = T => { let n = 0; return `*${nameNow()}*\n${hm(toM(P.st))} start${P.f ? ' from ' + P.f.n : ''}\n` + T.L.map(o => o.s ? `${hm(o.t0)}  ${++n}. ${o.s.name}${o.s.place ? ', ' + o.s.place : ''} (${o.x.m} min)` : `${hm(o.t0)}  ${o.x.b} (${o.x.m} min)`).join('\n') + (T.end ? `\n${hm(T.end.t)}  ${T.end.n}` : '') + `\nAbout ${Math.round(T.km)} km. Times are estimates.`; };
  const nameNow = () => { const e = B && B.querySelector('#rp-name'); return (e && e.value.trim()) || R.name || (P.f ? P.f.n + (P.t ? ' – ' + P.t.n : '') : 'Day route'); };

  function change(ev) {
    const t = ev.target; if (t.id === 'rp-f' || t.id === 'rp-t') {
      const k = t.id === 'rp-f' ? 'f' : 't', v = t.value.trim(), p = v ? place(v) : null, er = B.querySelector('#rp-err'); er.textContent = v && !p ? '“' + v + '” is not in the list of Kerala towns and panchayats. Type the name of the panchayat or a town near it.' : '';
      P[k] = p ? { n: p.n, la: p.la, lo: p.lo } : null; if (p) t.value = p.n; P.v = []; via(); if (P.f && P.t && nShops() > 1) order(); draw(); fit(); dirty = true; return;
    }
    if (t.id === 'rp-st') P.st = t.value || '09:00'; else if (t.id === 'rp-sp') P.sp = +t.value; else if (t.id === 'rp-ret') P.ret = !!t.value; else if (t.dataset.rpm != null) P.stops[+t.dataset.rpm].m = +t.value; else return; dirty = true; draw();
  }
  function order() {   // along the way; with only a starting place, always the nearest next
    const br = P.stops.map((x, i) => [x, i]).filter(x => x[0].b != null), A = P.stops.filter(x => x.s).map(x => ({ x, p: posOf(get('shops', x.s)) })), no = A.filter(a => !a.p); let Y = A.filter(a => a.p);
    if (P.f && P.t) { const Ln = line(); Y.forEach(a => { a.a = onLine(Ln, a.p)[0]; }); Y.sort((a, b) => a.a - b.a); } else if (Y.length) { const o = []; let c = P.f || Y[0].p; while (Y.length) { Y.sort((a, b) => km(c, a.p) - km(c, b.p)); const n = Y.shift(); o.push(n); c = n.p; } Y = o; }
    P.stops = Y.concat(no).map(a => a.x); br.forEach(([x, i]) => P.stops.splice(Math.min(i, P.stops.length), 0, x));
  }
  function click(ev) {
    const b = ev.target.closest('[data-rp]'); if (!b) return; const a = b.dataset.rp, i = +b.dataset.i;
    if (a === 'via') { const n = b.dataset.n, k = P.v.findIndex(v => v.n === n); if (k >= 0) P.v.splice(k, 1); else { const p = PL.find(x => x.k && x.n === n); P.v.push({ n: p.n, la: p.la, lo: p.lo }); sortVia(); } order(); via(); draw(); fit(); dirty = true; return; }
    if (a === 'up' || a === 'dn') { const j = i + (a === 'up' ? -1 : 1); if (j < 0 || j >= P.stops.length) return; [P.stops[i], P.stops[j]] = [P.stops[j], P.stops[i]]; dirty = true; draw(); return; }
    if (a === 'rm') { P.stops.splice(i, 1); dirty = true; draw(); return; }
    if (a === 'sort') { order(); dirty = true; draw(); toast('Shops put in the order of the way'); return; }
    if (a === 'brk') { P.stops.splice(Math.ceil(P.stops.length / 2), 0, { b: 'Break', m: 30 }); dirty = true; draw(); return; }
    if (a === 'pin') { if (!MAP) { toast('The map needs the internet'); return; } pickFor = P.stops[i].s; const s = get('shops', pickFor), p = posOf(s); draw(); if (p) MAP.setView([p.la, p.lo], 15); B.querySelector('#rp-map').scrollIntoView({ block: 'center' }); toast('Tap the place of ' + s.name + ' on the map'); return; }
    if (a === 'vis') { const id = P.stops[i].s; if (!R.vis || R.vis.d !== today()) R.vis = { d: today(), x: {} }; if (R.vis.x[id]) delete R.vis.x[id]; else { const d = new Date(); R.vis.x[id] = hm(d.getHours() * 60 + d.getMinutes()); } if (!R.isNew) put('routes', R); draw(); return; }
    if (a === 'way') return way(); if (a === 'new') return newShop(); if (a === 'save') return save();
  }
  function save() {
    if (!P.f && !nShops()) { toast('Type where you start, or add a shop'); return; } const was = R.order || [], ids = P.stops.filter(x => x.s).map(x => x.s);
    const r = Object.assign({}, R, { name: nameNow(), plan: JSON.parse(JSON.stringify(P)), order: ids, orderDays: [...B.querySelectorAll('[data-rpd]:checked')].map(x => +x.value) }); delete r.isNew; if (!r.area) r.area = P.v.map(v => v.n).join(', ');
    ids.forEach(i => { const s = get('shops', i); if (s && !s.routeId) { s.routeId = r.id; put('shops', s); } }); was.filter(i => !ids.includes(i)).forEach(i => { const s = get('shops', i); if (s && s.routeId === r.id) { s.routeId = ''; put('shops', s); } });
    put('routes', r); R = r; dirty = false; toast('Route saved'); closeSheet(); render();
  }

  // ---- shops on the way: the business's own shops, and ListOut's shop list (names, numbers and places only) ----
  async function dir() { if (DIR) return DIR; const A = []; try { if (!window.LXSHOPS) await load(BASE + 'shop-dir.js'); LXSHOPS.s.forEach(x => A.push({ name: x[0], phone: /^[6-9]\d{9}$/.test(x[1]) ? x[1] : '', tel: x[1], place: x[2], lc: '' })); } catch (e) { }
    const FB = V.fb(); if (!FB) return A; try { await cloud(FB, A); } catch (e) { return A; } DIR = A; return A; }
  async function cloud(FB, DIR) {
    const q = await FB.F.getDocs(FB.F.collection(FB.db, 'shopdir')); const had = new Set(DIR.map(x => x.phone).filter(Boolean)); q.docs.forEach(d => { try { JSON.parse(d.data().l).forEach(x => had.has(ph10(x[1])) || DIR.push({ name: x[0] || '', phone: ph10(x[1]), place: x[2] || '', lc: x[3] || '' })); } catch (e) { } });
  }
  function way() {
    if (!P.f) { toast('Type where you start first'); return; }
    const host = B, b = sheet('Shops on the way'), Ln = line(), pk = new Map(); let D = [], busy = true, Q = '', W = P.w;
    b.innerHTML = `<div class="g2"><div><label for="rw-w">How far from the way</label><select id="rw-w">${[2, 4, 6, 10, 15, 25].map(v => `<option value="${v}"${v === W ? ' selected' : ''}>up to ${v} km</option>`).join('')}</select></div><div><label for="rw-q">Search</label><input id="rw-q" type="search" placeholder="Name or place"></div></div><div id="rw-l" style="margin-top:8px"></div><div style="position:sticky;bottom:-14px;background:var(--bg);padding:10px 0"><button class="btn bp" style="width:100%" id="rw-ok">Add to the route</button></div>`;
    const near = (o, p) => { if (!p) return null; const a = onLine(Ln, p); return Object.assign(o, { a: a[0], off: a[1], ap: p.ap }); };
    const own = () => S.shops.filter(s => !P.stops.some(x => x.s === s.id)).map(s => near({ k: 's:' + s.id, n: s.name, pl: s.place, own: 1 }, posOf(s)) || { k: 's:' + s.id, n: s.name, pl: s.place, own: 1, a: 1e9, off: null });
    const mine = new Set(S.shops.map(s => ph10(s.phone)).filter(x => x.length === 10));
    const list = () => { const f = Q.toLowerCase(), A = own().concat(D); return A.filter(x => f ? (x.n + ' ' + x.pl).toLowerCase().includes(f) : x.off != null && x.off <= W).sort((x, y) => (y.own || 0) - (x.own || 0) || x.a - y.a); };
    const show = () => { const f = Q, un = own().filter(x => x.off == null).length, A = list(), M = A.filter(x => x.own), O = A.filter(x => !x.own), row = x => `<label class="ln row" style="margin:0;color:inherit;font-weight:400;font-size:15px;flex-wrap:nowrap;cursor:pointer"><input type="checkbox" style="width:22px;height:22px;flex:none" data-rwk="${esc(x.k)}"${pk.has(x.k) ? ' checked' : ''}><span style="flex:1"><b>${esc(x.n)}</b><span class="mu" style="display:block">${esc(x.pl || 'no place')}${x.off != null ? ' · ' + (x.off < 1 ? 'on the way' : Math.round(x.off) + ' km away') : ' · place not known'}</span></span></label>`;
      b.querySelector('#rw-l').innerHTML = `<div class="sh"><h2 style="font-size:18px">Your shops</h2><span class="tag">${M.length}</span></div>${f || !un ? '' : `<div class="mu">Not shown: ${un} of your shops, because the map does not know the place. Search the name to add.</div>`}${M.length ? M.slice(0, 150).map(row).join('') : '<div class="mu">None of your shops is on this way.</div>'}<div class="sh"><h2 style="font-size:18px">Other shops in ListOut’s list</h2>${O.length ? `<span class="tag">${O.length}</span>` : ''}</div>${O.length ? '<div class="mu">From public dealer lists and ListOut. Names and numbers are not checked.</div>' : ''}${O.length ? O.slice(0, 150).map(row).join('') + (O.length > 150 ? `<div class="mu">+ ${O.length - 150} more: search by name or place</div>` : '') : `<div class="mu">${busy ? 'Looking…' : D.length ? 'None on this way.' : 'ListOut’s shop list could not be read now.'}</div>`}`; cnt(); };
    const cnt = () => { b.querySelector('#rw-ok').textContent = pk.size ? `Add ${pk.size} ${pk.size === 1 ? 'shop' : 'shops'} to the route` : 'Add to the route'; };
    b.addEventListener('change', ev => { const t = ev.target; if (t.id === 'rw-w') { W = P.w = +t.value; show(); } else if (t.dataset.rwk) { const k = t.dataset.rwk, x = own().concat(D).find(y => y.k === k); if (t.checked) pk.set(k, x); else pk.delete(k); cnt(); } });
    b.querySelector('#rw-q').addEventListener('input', ev => { Q = ev.target.value.trim(); show(); });
    b.querySelector('#rw-ok').onclick = () => { if (!pk.size) { toast('Tick the shops first'); return; } pk.forEach((x, k) => { let id = k.slice(2); if (!x.own) { const s = { id: uid(), name: x.n, phone: x.ph, place: x.pl, days: 30 }; if (x.tel) s.note = 'Phone ' + x.tel; put('shops', s); id = s.id; } P.stops.push({ s: id, m: 20 }); }); const n = pk.size; order(); dirty = true; closeSheet(); B = host; draw(); fit(); toast(n + (n === 1 ? ' shop' : ' shops') + ' added. Save the route to keep it.'); };
    show(); dir().then(A => { D = A.filter(x => !(x.phone && mine.has(x.phone))).map((x, i) => near({ k: 'd:' + i, n: x.name, pl: x.place, ph: x.phone, tel: x.phone ? '' : x.tel }, (p => p && { la: p.la, lo: p.lo, ap: p.n })(place(x.place, y => onLine(Ln, y)[1])))).filter(Boolean); }).catch(() => { }).then(() => { busy = false; if (b.isConnected) show(); });
  }
  function newShop() {
    const host = B, b = sheet('New shop on this route'); let pos = null;
    b.innerHTML = `<label for="rn-n">Shop name</label><input id="rn-n"><div class="g2"><div><label for="rn-p">WhatsApp number</label><input id="rn-p" type="tel" inputmode="numeric" maxlength="10"></div><div><label for="rn-l">Place</label><input id="rn-l" list="rp-pl" autocomplete="off"></div></div><button class="btn bo" style="width:100%;margin-top:10px" id="rn-h">📍 I am at the shop now: save its exact place</button><div class="mu" id="rn-m" role="status" style="margin-top:4px"></div><button class="btn bp" style="width:100%;margin-top:12px" id="rn-ok">Add to the route</button>`;
    const m = t => { b.querySelector('#rn-m').textContent = t; };
    b.querySelector('#rn-h').onclick = () => { if (!navigator.geolocation) { m('This phone does not give its location.'); return; } m('Finding the place…'); navigator.geolocation.getCurrentPosition(g => { pos = { la: r5(g.coords.latitude), lo: r5(g.coords.longitude) }; m('✓ Exact place taken (within ' + Math.round(g.coords.accuracy) + ' m).'); }, () => m('The location was not allowed or not found. You can still add the shop by its place name.'), { enableHighAccuracy: true, timeout: 15000 }); };
    b.querySelector('#rn-ok').onclick = () => { const n = b.querySelector('#rn-n').value.trim(), l = b.querySelector('#rn-l').value.trim(); if (!n) { m('Type the name of the shop.'); return; } const s = { id: uid(), name: n, phone: ph10(b.querySelector('#rn-p').value), place: l, days: 30 }; if (pos) { s.lat = pos.la; s.lng = pos.lo; } put('shops', s); P.stops.push({ s: s.id, m: 20 }); if (P.f && P.t && posOf(s)) order(); dirty = true; closeSheet(); B = host; draw(); fit(); toast(n + ' added. Save the route to keep it.'); };
  }
  window.rpOpen = open;
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-rpopen]'); if (!b) return; ev.stopPropagation(); ev.preventDefault(); closeAll(); open(b.dataset.rpopen || ''); }, true);

  // Home: today's route
  window.rpHome = function () { const dw = new Date().getDay(), q = $('tab-home').querySelector('.qa'), T = S.routes.filter(x => x.plan && (x.orderDays || []).concat(x.delivDays || []).includes(dw)); if (q) q.insertAdjacentHTML('beforebegin', T.map(x => { const n = (x.plan.stops || []).filter(y => y.s).length, v = x.vis && x.vis.d === today() ? Object.keys(x.vis.x || {}).length : 0; return `<button class="btn bb" style="width:100%;margin:0 0 10px;justify-content:flex-start;text-align:left" data-rpopen="${x.id}">🗺️ Today’s route: ${esc(x.name)} · ${n} shops${v ? ' · ' + v + ' visited' : ' · start ' + hm(toM(x.plan.st))}</button>`; }).join('')); };
  try { if (V.me()) render(); } catch (e) { }
})();
