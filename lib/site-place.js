/* Project site address: place suggestions while typing; district and PIN code fill themselves (owner's photo, 27 Dec 2026).
   Places: lib/kl-places.js (Kerala local bodies, OpenStreetMap; post offices, India Post). Anything can still be typed. */
(() => {
 const near = (K, r) => r ? [...new Set(r[4])].flatMap(p => (K.p[p] ? K.p[p][1] : []).map(n => ({ n, d: K.p[p][0], pin: String(p) }))) : [];
 // the places of one PIN code: its towns and panchayats, then its post-office places
 const ofPin = (K, pin) => { const p = K.p[pin]; if (!p) return []; const seen = new Set(), L = K.l.map(r => ({ r, k: r[4].indexOf(+pin) })).filter(x => x.k >= 0).sort((a, b) => a.k - b.k).slice(0, 6).map(({ r }) => ({ n: r[0], d: r[1], pin, t: r[2] === 1 ? 'Municipality' : r[2] === 2 ? 'Corporation' : 'Panchayat', r })); return [...L, ...p[1].map(n => ({ n, d: p[0], pin }))].filter(x => { const k = lxaKey(x.n); return !seen.has(k) && seen.add(k); }); };
 // rows for what is typed. area = the place already chosen: its own post-office places come first
 function find(K, q, dist, area, pin) {
  const k = lxaKey(q), ml = /[\u0D00-\u0D7F]/.test(q), sc = t => t === k ? 0 : t.startsWith(k) ? 1 : k.length >= 3 && t.includes(k) ? 2 : 9, out = [], seen = new Set();
  const add = (x, s) => { const id = lxaKey(x.n) + x.d; if (s < 9) out.push({ ...x, s: s + (dist && K.d[x.d] !== dist ? 3 : 0), id }); };
  if (pin && K.p[pin]) ofPin(K, pin).forEach(x => add(x, k ? sc(lxaKey(x.n)) - 9 : -9));
  if (area) near(K, area).forEach(x => add(x, k ? sc(lxaKey(x.n)) - 5 : -5));
  if (k.length >= 2) {
   K.l.forEach(r => add({ n: r[0], d: r[1], pin: r[2] === 2 ? '' : String(r[4][0] || ''), t: r[2] === 1 ? 'Municipality' : r[2] === 2 ? 'Corporation' : 'Panchayat', r }, sc(lxaKey(ml ? r[3] : r[0]))));
   if (!ml) Object.keys(K.p).forEach(p => K.p[p][1].forEach(n => add({ n, d: K.p[p][0], pin: p }, sc(lxaKey(n)) + .3)));
  }
  return out.sort((a, b) => a.s - b.s).filter(x => !seen.has(x.id) && seen.add(x.id)).slice(0, 24);
 }
 function wire(w) {
  const g = i => w.querySelector('#pe-' + i), P = g('pl'), A = g('ar'), D = g('di'), N = g('pin'); if (!P || !A || !D || !N) return;
  let K = null, body = null; const auto = new Map(), set = (el, v) => { if (v && (!el.value.trim() || el.value === auto.get(el))) { el.value = v; auto.set(el, v); } };
  [P, A].forEach(el => { el.autocomplete = 'off'; const b = document.createElement('div'); b.className = 'sp-l notranslate'; b.hidden = true; el.after(b); el._b = b; });
  N.inputMode = 'numeric'; N.maxLength = 6;
  const nb = document.createElement('div'); nb.className = 'sp-l notranslate'; nb.hidden = true; const hint = w.querySelector('.sp-h'); (hint || N).after(nb);
  const hide = () => { P._b.hidden = A._b.hidden = nb.hidden = true; };
  const html = L => L.map((x, i) => `<button type="button" data-i="${i}"><b>${lxaEsc(x.n)}</b><span>${lxaEsc([x.t, K.d[x.d], x.pin].filter(Boolean).join(' · '))}</span></button>`).join('');
  const same = v => K.l.filter(r => lxaKey(r[0]) === lxaKey(v));
  const setBody = () => { if (!K) return; const L = same(P.value).filter(r => !D.value || D.value === auto.get(D) || K.d[r[1]] === D.value); body = L.length === 1 ? L[0] : null; };
  const show = el => { if (!K || document.activeElement !== el) return; const q = el.value.trim(), dd = D.value !== auto.get(D) || el === A ? D.value : ''; if (el === A) setBody();
   const L = find(K, q, dd, el === A ? body : null, N.value.length === 6 && (el === A || N.value !== auto.get(N)) ? N.value : '').filter(x => (lxaKey(x.n) !== lxaKey(q) || x.pin) && !(el === A && lxaKey(x.n) === lxaKey(P.value))); hide(); el._r = L; if (!L.length) return;
   el._b.innerHTML = html(L); el._b.hidden = false; el._b.scrollTop = 0; };
  const fill = (el, x) => { set(D, K.d[x.d]); if (x.pin) set(N, x.pin); if (el === P) body = x.r || null; };
  [P, A].forEach(el => {
   const open = () => lxaKL().then(k => { K = k; show(el); }).catch(() => { });
   el.addEventListener('focus', open); el.addEventListener('input', open);
   // typed in full without tapping: fill when only one place in Kerala has that name
   el.addEventListener('blur', () => { setTimeout(() => { el._b.hidden = true; }, 200); if (!K || !el.value.trim()) return; const L = el === P ? same(P.value) : near(K, body).filter(x => lxaKey(x.n) === lxaKey(A.value)); if (L.length === 1) fill(el, el === P ? { d: L[0][1], pin: L[0][2] === 2 ? '' : String(L[0][4][0] || ''), r: L[0] } : L[0]); });
   el._b.addEventListener('mousedown', e => e.preventDefault());
   el._b.addEventListener('click', e => { const b = e.target.closest('button'), x = b && el._r[+b.dataset.i]; if (!x) return; el.value = x.n; hide(); fill(el, x); });
  });
  N.addEventListener('input', () => { N.value = N.value.replace(/\D/g, ''); auto.delete(N); if (N.value.length === 6) lxaKL().then(k => { K = k; const p = K.p[N.value]; if (!p) { hide(); return; } if (!D.value.trim() || D.value === auto.get(D)) { D.value = K.d[p[0]]; auto.set(D, D.value); }
    hide(); nb._r = ofPin(K, N.value); nb.innerHTML = html(nb._r); nb.hidden = false; nb.scrollTop = 0; }).catch(() => { }); else nb.hidden = true; });
  nb.addEventListener('mousedown', e => e.preventDefault());
  // the first tap is the place / town, then the same PIN code's places come under Area
  nb.addEventListener('click', e => { const b = e.target.closest('button'), x = b && nb._r[+b.dataset.i]; if (!x) return; hide(); if (!P.value.trim() || P.value === auto.get(P) || P._pin) { P.value = x.n; P._pin = 1; body = x.r || null; if (!A.value.trim()) A.focus(); } else A.value = x.n; });
  // "I'm here" also writes the address of that spot in the empty boxes
  window.lxSiteHere = async (la, lo) => { try { const a = (await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${la.toFixed(5)}&lon=${lo.toFixed(5)}&zoom=17&addressdetails=1&accept-language=en`)).json()).address || {}; if (!P.isConnected) return;
   K = await lxaKL(); const town = a.town || a.city || a.municipality || a.village || '', spot = [a.neighbourhood, a.hamlet, a.locality, a.suburb, a.village].find(x => x && x !== town) || a.road || '', pin = String(a.postcode || '').replace(/\D/g, ''), p = K.p[pin];
   set(P, town || spot); if (town) set(A, spot); if (p) { set(N, pin); set(D, K.d[p[0]]); } else set(D, String(a.state_district || a.county || '').replace(/ district$/i, '')); } catch (e) { } };
 }
 const st = document.createElement('style'); st.textContent = '.sp-l{margin-top:4px;max-height:210px;overflow:auto;background:#fff;border:1.5px solid #fdba74;border-radius:12px}.sp-l[hidden]{display:none}.sp-l button{display:block;width:100%;box-sizing:border-box;text-align:left;border:0;border-bottom:1px solid #f1f5f9;background:none;padding:10px 12px;font:inherit;color:#0f172a;cursor:pointer}.sp-l b{display:block;font-size:15px}.sp-l span{font-size:12.5px;color:#64748b}'; document.head.appendChild(st);
 window.loSitePlace = { wire, find };
})();
