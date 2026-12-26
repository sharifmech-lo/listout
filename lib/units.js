/* Length unit for every calculator and plan (owner, 26 Dec 2026): mm is always the default; m and ft are the alternatives.
   Inside, the calculators keep feet (thickness in inches); only what is shown and typed changes. One choice for the whole app (lo_unit).
   Areas: sq m, with sq ft beside it. Concrete and mortar: cu m, with cu ft beside it. Sand and metal are still ordered in cu ft or tonne. */
(function (root) {
 const U = ['mm', 'm', 'ft'], PER = { mm: 304.8, m: 0.3048, ft: 1 }, num = v => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : NaN; };
 const get = () => { let u = ''; try { u = localStorage.getItem('lo_unit'); } catch (e) { } return U.includes(u) ? u : 'mm'; }, set = u => { try { localStorage.setItem('lo_unit', U.includes(u) ? u : 'mm'); } catch (e) { } };
 const rd = (x, d) => Math.round(x * 10 ** d) / 10 ** d, per = k => { const u = get(); return k === 'area' ? u === 'ft' ? 1 : 0.09290304 : k === 'thk' ? u === 'ft' ? 1 : 25.4 : PER[u]; };
 const dec = k => { const u = get(); return k === 'area' ? 2 : k === 'thk' ? u === 'ft' ? 2 : 0 : u === 'mm' ? 0 : u === 'm' ? 3 : 2; };
 // k: 'len' (kept in ft), 'thk' (kept in inches), 'area' (kept in sq ft)
 const show = (v, k) => { const x = num(v); return isNaN(x) ? '' : String(rd(x * per(k), dec(k))); }, read = (v, k) => { const x = num(v); return isNaN(x) ? '' : String(x / per(k)); };
 const name = k => { const u = get(); return k === 'area' ? u === 'ft' ? 'sq ft' : 'sq m' : k === 'thk' ? u === 'ft' ? 'inch' : 'mm' : u; }, IN = (x, d) => rd(x, d).toLocaleString('en-IN');
 const len = ft => { const u = get(); return IN(ft * PER[u], u === 'mm' ? 0 : u === 'm' ? 2 : 1) + ' ' + u; }, area = sf => (get() === 'ft' ? '' : IN(sf * 0.09290304, 1) + ' sq m (') + IN(sf, 0) + ' sq ft' + (get() === 'ft' ? '' : ')'), vol = cf => (get() === 'ft' ? '' : IN(cf * 0.0283168, 2) + ' cu m (') + IN(cf, 1) + ' cu ft' + (get() === 'ft' ? '' : ')');
 const toM = (v, u) => num(v) / PER[u] * 0.3048, fromM = (m, u) => rd(m / 0.3048 * PER[u], u === 'mm' ? 0 : u === 'm' ? 3 : 2);
 const pick = () => `<div class="lo-un lx-notr notranslate" role="group" aria-label="Unit">${U.map(u => `<button type="button" data-lounit="${u}" class="${u === get() ? 'on' : ''}" aria-pressed="${u === get()}">${u}</button>`).join('')}</div>`, opts = () => U.map(u => `<option value="${u}" ${u === get() ? 'selected' : ''}>${u}</option>`).join('');
 root.LOU = { U, get, set, show, read, name, len, area, vol, toM, fromM, pick, opts };
 if (typeof document === 'undefined') return;
 document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lounit]'); if (!b || b.dataset.lounit === get()) return; set(b.dataset.lounit); document.dispatchEvent(new Event('lounit')); });
 const st = document.createElement('style'); st.textContent = '.lo-un{display:flex;gap:6px;margin:0 0 10px}.lo-un button,#pc .lo-un button{flex:1;min-height:40px;border:1.5px solid #cbd5e1;border-radius:10px;background:#fff;color:#0f172a;font:800 14px system-ui;padding:6px;cursor:pointer}.lo-un .on,#pc .lo-un .on{background:#0f172a;border-color:#0f172a;color:#fff}'; document.head.appendChild(st);
})(typeof window !== 'undefined' ? window : globalThis);
