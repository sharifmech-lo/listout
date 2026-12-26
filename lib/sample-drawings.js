/* 🏠 Sample drawings (owner, 25 Dec 2026): two Kerala house plans that every user can open at any time –
   Projects → "Sample drawings", inside a project (add it to that project) and in Point Planner (starts with the scale already set).
   Pictures and PDFs are in samples/. sc = a length known on the picture: a, b as parts of the picture, m = metres. */
(function () {
  const ref = (x0, x1, y, m, u, asp) => ({ a: { x: x0, y }, b: { x: x1, y }, m, u, asp: +asp.toFixed(5), k: +(m / (x1 - x0)).toFixed(5) });
  const G2 = ref(10 / 64, 48 / 64, 3.6 / 59, 11.582, 'ft', 59 / 64), G1 = ref(75 / 705, 687 / 705, 29 / 690, 10.2, 'm', 690 / 705);
  const H = [
    { id: 'house2', n: 'Kerala house, 2 storey', d: '1,980 sq ft · 4 bedrooms · 18 × 20 m plot', floors: 2, area: '1980', fl: [{ name: 'Ground floor', beds: 2, baths: 3 }, { name: 'First floor', beds: 2, baths: 2 }], pdf: 'house2.pdf', file: 'Kerala house plan - two storey.pdf',
      p: [{ f: 'house2-ground.jpg', n: 'Ground floor', sc: G2 }, { f: 'house2-first.jpg', n: 'First floor', sc: G2 }, { f: 'house2-site.jpg', n: 'Site plan' }] },
    { id: 'house1', n: 'Kerala house, 1 storey', d: '10.2 × 9 m · 2 bedrooms', floors: 1, area: '988', fl: [{ name: 'Ground floor', beds: 2, baths: 2 }], pdf: 'house1.pdf', file: 'Kerala house plan - single storey.pdf',
      p: [{ f: 'house1-ground.jpg', n: 'House plan', sc: G1 }] }];
  const HOW = ['Projects: open a project, or add a new one.', 'Tap “＋ Add plan” → Sample house, and choose a house.', 'For a list: tap Electrical list or Plumbing list. The area, bedrooms and bathrooms come from the plan. Check them, then tap the button under the calculator.', 'For wire and points: tap “Mark points on the plan” and choose the plan. The scale is already set.', 'Mark the rooms: ListOut suggests lights, fans and sockets. Move, add or remove any.', 'Summary → “Wire & point rate” shows the wire, material and rate.'];
  const TR = { 'What do you want to make?': 'എന്താണ് ഉണ്ടാക്കേണ്ടത്?', 'Add plan': 'പ്ലാൻ ചേർക്കുക', 'Add another plan': 'മറ്റൊരു പ്ലാൻ ചേർക്കുക', 'Electrical list': 'ഇലക്ട്രിക്കൽ ലിസ്റ്റ്', 'Plumbing list': 'പ്ലംബിംഗ് ലിസ്റ്റ്', 'Mark points on the plan': 'പ്ലാനിൽ പോയിന്റ് ഇടുക', 'Civil estimate': 'സിവിൽ എസ്റ്റിമേറ്റ്',
    'Take a photo': 'ഫോട്ടോ എടുക്കുക', 'From the phone (picture or PDF)': 'ഫോണിൽ നിന്ന് (ചിത്രം / PDF)', 'Which page is the plan?': 'ഏത് പേജിലാണ് പ്ലാൻ?', 'About the house': 'വീടിനെക്കുറിച്ച്', 'Bedrooms': 'കിടപ്പുമുറി', 'Bathrooms': 'ബാത്ത്റൂം', 'Area, sq ft (if known)': 'വിസ്തീർണ്ണം, sq ft (അറിയാമെങ്കിൽ)', 'Open the calculator': 'കാൽക്കുലേറ്റർ തുറക്കുക',
    'Upload from sample drawing': 'സാമ്പിൾ ഡ്രോയിങ്ങിൽ നിന്ന് എടുക്കുക', 'The house details are filled from the plan. Now tap what you want to make.': 'പ്ലാനിൽ നിന്ന് വീടിന്റെ വിവരം നിറച്ചു. ഇനി എന്താണ് വേണ്ടതെന്ന് അമർത്തുക.', 'How to use': 'എങ്ങനെ ഉപയോഗിക്കാം',
    [HOW[0]]: 'Projects: ഒരു പ്രോജക്റ്റ് തുറക്കുക, അല്ലെങ്കിൽ പുതിയത് ചേർക്കുക.', [HOW[1]]: '“＋ പ്ലാൻ ചേർക്കുക” → സാമ്പിൾ വീട് അമർത്തി വീട് തിരഞ്ഞെടുക്കുക.', [HOW[2]]: 'ലിസ്റ്റ് വേണമെങ്കിൽ: “ഇലക്ട്രിക്കൽ ലിസ്റ്റ്” അല്ലെങ്കിൽ “പ്ലംബിംഗ് ലിസ്റ്റ്” അമർത്തുക. വിസ്തീർണ്ണം, കിടപ്പുമുറി, ബാത്ത്റൂം എന്നിവ പ്ലാനിൽ നിന്ന് വരും. ശരിയാണോ എന്ന് നോക്കി കാൽക്കുലേറ്ററിന്റെ താഴെയുള്ള ബട്ടൺ അമർത്തുക.', [HOW[3]]: 'വയറും പോയിന്റും വേണമെങ്കിൽ: “പ്ലാനിൽ പോയിന്റ് ഇടുക” അമർത്തി പ്ലാൻ തിരഞ്ഞെടുക്കുക. സ്കെയിൽ നേരത്തെ സെറ്റ് ആണ്.', [HOW[4]]: 'മുറികൾ അടയാളപ്പെടുത്തുക: ലൈറ്റ്, ഫാൻ, സോക്കറ്റ് ListOut നിർദ്ദേശിക്കും. മാറ്റാം, ചേർക്കാം, കളയാം.', [HOW[5]]: 'Summary → “Wire & point rate”: വയർ, മെറ്റീരിയൽ, റേറ്റ് എന്നിവ കാണാം.',
    'Sample drawings': 'സാമ്പിൾ ഡ്രോയിങ്ങുകൾ', 'Kerala house, 2 storey': 'കേരള വീട്, ഇരുനില', 'Kerala house, 1 storey': 'കേരള വീട്, ഒറ്റനില', '1,980 sq ft · 4 bedrooms · 18 × 20 m plot': '1,980 sq ft · 4 കിടപ്പുമുറി · 18 × 20 m പ്ലോട്ട്', '10.2 × 9 m · 2 bedrooms': '10.2 × 9 m · 2 കിടപ്പുമുറി',
    'Ground floor': 'ഗ്രൗണ്ട് ഫ്ലോർ', 'First floor': 'മുകളിലെ നില', 'Site plan': 'സൈറ്റ് പ്ലാൻ', 'House plan': 'വീടിന്റെ പ്ലാൻ', 'Open and use these two house plans at any time': 'ഈ രണ്ട് വീടിന്റെ പ്ലാനുകൾ എപ്പോൾ വേണമെങ്കിലും തുറക്കാം',
    'Tap a plan to see it large. Add it to a project to mark points and work out the wire.': 'പ്ലാനിൽ തൊട്ടാൽ വലുതായി കാണാം. പ്രോജക്റ്റിൽ ചേർത്താൽ പോയിന്റുകൾ അടയാളപ്പെടുത്തി വയർ കണക്കാക്കാം.', 'Add to project': 'പ്രോജക്റ്റിൽ ചേർക്കുക', 'Back': 'തിരികെ',
    'Which project?': 'ഏത് പ്രോജക്റ്റിൽ?', 'New project': 'പുതിയ പ്രോജക്റ്റ്', 'Sample house': 'സാമ്പിൾ വീട്', 'Cancel': 'വേണ്ട', 'Added to the project': 'പ്രോജക്റ്റിൽ ചേർത്തു', 'Already in this project': 'ഈ പ്രോജക്റ്റിൽ നേരത്തെ ഉണ്ട്', 'Could not load the drawing – check the internet': 'ഡ്രോയിങ് കിട്ടിയില്ല – ഇന്റർനെറ്റ് നോക്കുക',
    'Samples to learn and to show, not for building. For a real house, an engineer checks the plan.': 'പഠിക്കാനും കാണിക്കാനുമുള്ള സാമ്പിളുകൾ, പണിയാനുള്ളതല്ല. യഥാർത്ഥ വീടിന് പ്ലാൻ എൻജിനീയർ പരിശോധിക്കണം.' };
  const ml = () => { try { return (localStorage.getItem('lo_lang') || 'ml') === 'ml'; } catch (e) { return false; } }, T = s => ml() && TR[s] || s;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), say = m => { try { toast(T(m)); } catch (e) { } };
  const get = async f => { const r = await fetch('samples/' + f); if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw new Error('load'); return r.blob(); };
  // the project's plans are kept on the phone (the same store as uploaded plans)
  const db = () => new Promise((ok, no) => { const r = indexedDB.open('lx_photos', 1); r.onupgradeneeded = () => { const st = r.result.createObjectStore('p', { keyPath: 'id' }); st.createIndex('site', 'site'); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('p', mode), q = fn(t.objectStore('p')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = () => no(t.error); }); };
  async function addTo(h, name) {
    const site = String(name || '').toLowerCase().replace(/\s+/g, ' ').trim(), had = (await tx('readonly', s => s.getAll())).filter(p => p.site === site && p.smp), need = h.p.filter(p => !had.some(x => x.smp === p.f));
    if (!need.length) { say('Already in this project'); return; }
    const B = await Promise.all(need.map(p => get(p.f)));
    for (let i = 0; i < need.length; i++) await tx('readwrite', s => s.put({ id: 'pl' + Date.now().toString(36) + i + Math.random().toString(36).slice(2, 6), kind: 'plan', site, siteName: name, ts: Date.now() + i, cap: '', name: need[i].n + (h.floors > 1 ? '' : ' (sample)'), blob: B[i], smp: need[i].f, sc: need[i].sc || null }));
    say('Added to the project');
  }
  // a project with a sample plan and no building details yet: area, floors, bedrooms and bathrooms are filled from that house (once),
  // so the smart calculators start with them. What the person typed is never changed.
  function fill(k, plans) {
    try {
      const L = JSON.parse(localStorage.getItem('lo_projects') || '[]'), p = L.find(x => x.key === k); if (!p || p.smpFill || p.area || (p.floors || []).length) return false;
      const s = (plans || []).find(x => x.smp), h = s && H.find(h => h.p.some(q => q.f === s.smp)); if (!h) return false;
      p.area = h.area; p.floors = h.fl.map(f => Object.assign({}, f)); p.smpFill = h.id; localStorage.setItem('lo_projects', JSON.stringify(L)); setTimeout(() => say('The house details are filled from the plan. Now tap what you want to make.'), 700); return true;
    } catch (e) { return false; }
  }
  let box = null; const close = () => { if (box) box.remove(); box = null; };
  function view(h, p) {
    const v = document.createElement('div'); v.className = 'sd-v lx-notr notranslate'; let z = 1;
    v.innerHTML = `<div class="sd-t"><button type="button" data-x>← ${T('Back')}</button><b>${esc(T(p.n))}</b><button type="button" data-z="1.4" aria-label="Zoom in">＋</button><button type="button" data-z="0.714" aria-label="Zoom out">－</button></div><div class="sd-i"><img src="samples/${p.f}" alt="${esc(p.n)}"></div>`;
    v.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) { z = Math.max(1, Math.min(6, z * +b.dataset.z)); v.querySelector('img').style.width = z * 100 + '%'; } else v.remove(); };
    v.querySelector('img').onerror = () => { v.remove(); say('Could not load the drawing – check the internet'); }; document.body.appendChild(v);
  }
  function pick(h) {   // choose the project to add it to
    let L = []; try { L = JSON.parse(localStorage.getItem('lo_projects') || '[]').filter(p => p && p.name); } catch (e) { }
    const s = document.createElement('div'); s.className = 'sd-p lx-notr notranslate';
    s.innerHTML = `<div><b>${T('Which project?')}</b>${L.slice(0, 40).map((p, i) => `<button type="button" data-i="${i}">📁 ${esc(p.name)}</button>`).join('')}<button type="button" data-new="1" style="border-color:#f97316;color:#9a3412">＋ ${T('New project')}: ${T('Sample house')}</button><button type="button" style="border:0;color:#475569">${T('Cancel')}</button></div>`;
    s.onclick = async e => { const b = e.target.closest('button'); if (!b && e.target !== s) return; const n = b && (b.dataset.new ? 'Sample house' : b.dataset.i != null ? L[+b.dataset.i].name : ''); s.remove(); if (!n) return; await put(h, n); };
    document.body.appendChild(s);
  }
  async function put(h, name) { try { await addTo(h, name); close(); if (window.lxProjectOpen) window.lxProjectOpen(name); } catch (e) { say('Could not load the drawing – check the internet'); } }
  function open(name) {
    close(); box = document.createElement('div'); box.id = 'sd'; box.className = 'lx-notr notranslate';
    box.innerHTML = `<div class="sd-t"><button type="button" data-x>← ${T('Back')}</button><b>🏠 ${T('Sample drawings')}</b></div><div class="sd-b"><p>${T('Tap a plan to see it large. Add it to a project to mark points and work out the wire.')}</p><details class="sd-h"${name ? '' : ' open'}><summary>❓ ${T('How to use')}</summary><ol>${HOW.map(x => `<li>${esc(T(x))}</li>`).join('')}</ol></details>${H.map((h, i) => `<div class="sd-c"><b>${T(h.n)}</b><small>${T(h.d)}</small><div class="sd-g">${h.p.map((p, j) => `<button type="button" data-v="${i},${j}"><img src="samples/${p.f}" alt="" loading="lazy"><span>${T(p.n)}</span></button>`).join('')}</div><div class="sd-a"><button type="button" data-add="${i}" class="o">＋ ${T('Add to project')}</button><button type="button" data-pdf="${i}">⬇ PDF</button></div></div>`).join('')}<p>${T('Samples to learn and to show, not for building. For a real house, an engineer checks the plan.')}</p></div>`;
    box.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
      if (D.v) { const [i, j] = D.v.split(','); return view(H[i], H[i].p[j]); }
      if (D.add) return name ? put(H[D.add], name) : pick(H[D.add]);
      if (D.pdf) { const h = H[D.pdf]; b.disabled = true; try { const bl = await get(h.pdf); triggerBlobDownload(new Blob([bl], { type: 'application/pdf' }), h.file); } catch (er) { say('Could not load the drawing – check the internet'); } b.disabled = false; return; }
      close(); };
    document.body.appendChild(box);
  }
  const card = () => `<button type="button" class="sd-card lx-notr notranslate" data-sd="1"><span style="font-size:24px">🏠</span><span><b>${T('Sample drawings')}</b><small>${T('Open and use these two house plans at any time')}</small></span><span>›</span></button>`;
  const upBtn = name => `<button type="button" class="lx-notr notranslate" data-sd="1" data-sdn="${esc(name)}" style="width:100%;margin-top:8px;border:1.5px solid #fdba74;border-radius:12px;background:#fff7ed;color:#9a3412;font:800 14px system-ui;padding:12px;cursor:pointer">🏠 ${T('Upload from sample drawing')}</button>`;
  // ---- 26 Dec 2026 (owner: "why not make it simple?"): one Add plan button, then "What do you want to make?" ----
  const bs = 'border-radius:12px;font:800 15px system-ui;padding:13px 8px;cursor:pointer;';
  const addBtn = n => `<button type="button" id="pl-add" class="lx-notr notranslate" style="${bs}width:100%;border:1.5px solid #f97316;${n ? 'background:#fff;color:#9a3412' : 'background:#f97316;color:#fff'}">＋ ${T(n ? 'Add another plan' : 'Add plan')}</button>`;
  const makeBtns = civil => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[['Electrical', '⚡', 'Electrical list', '#fff7ed;color:#9a3412;border:1.5px solid #fdba74'], ['Plumbing', '🚿', 'Plumbing list', '#eff6ff;color:#1d4ed8;border:1.5px solid #93c5fd'], ['Points', '📐', 'Mark points on the plan', '#fff;color:#0f172a;border:1.5px solid #cbd5e1'], civil && ['Civil', '🧱', 'Civil estimate', '#fff;color:#0f172a;border:1.5px solid #cbd5e1']].filter(Boolean).map(x => `<button type="button" data-calc="${x[0]}" style="${bs}background:${x[3]}${x[0] === 'Points' && !civil ? ';grid-column:1/-1' : ''}"><span style="display:block;font-size:22px">${x[1]}</span>${T(x[2])}</button>`).join('')}</div>`;
  function sheet(html) { const s = document.createElement('div'); s.className = 'sd-p lx-notr notranslate'; s.innerHTML = `<div>${html}</div>`; s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-no]')) { s.remove(); if (s._no) s._no(); } }); document.body.appendChild(s); return s; }
  const no = () => `<button type="button" data-no="1" style="border:0;color:#475569">${T('Cancel')}</button>`;
  function addSheet(name, cam, up) {
    const s = sheet(`<b style="font-size:17px">${T('Add plan')}</b><button type="button" data-w="cam">📷 ${T('Take a photo')}</button><button type="button" data-w="up">📎 ${T('From the phone (picture or PDF)')}</button><button type="button" data-w="smp">🏠 ${T('Sample house')}</button>${no()}`);
    s.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { s.remove(); b.dataset.w === 'cam' ? cam() : b.dataset.w === 'up' ? up() : open(name); });
  }
  // the pages of a PDF: which one is the plan? (null = keep the PDF as it is)
  const pages = L => new Promise(ok => { const s = sheet(`<b style="font-size:17px">${T('Which page is the plan?')}</b><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${L.map((u, i) => `<button type="button" data-n="${i}" style="margin:0;padding:4px;text-align:center"><img src="${u}" alt="" style="width:100%;display:block">${i + 1}</button>`).join('')}</div>${no()}`); s._no = () => ok(null); s.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { s.remove(); ok(+b.dataset.n); }); });
  // the calculators need bedrooms and bathrooms: asked once, kept in the project's building details
  function quick(k, go) {
    let L = []; try { L = JSON.parse(localStorage.getItem('lo_projects') || '[]'); } catch (e) { } const p = L.find(x => x.key === k); if (!p || (p.floors || []).some(f => +f.beds || +f.baths)) return go();
    const row = (id, t, v) => `<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><span style="flex:1;font-weight:700">${T(t)}</span><button type="button" data-s="${id},-1" style="width:48px;margin:0;text-align:center">−</button><b id="sq-${id}" style="min-width:26px;text-align:center;font-size:20px">${v}</b><button type="button" data-s="${id},1" style="width:48px;margin:0;text-align:center">＋</button></div>`;
    const V = { bed: 3, bath: 3 }, s = sheet(`<b style="font-size:17px">${T('About the house')}</b>${row('bed', 'Bedrooms', 3)}${row('bath', 'Bathrooms', 3)}<div style="display:flex;align-items:center;gap:10px;margin-top:12px"><span style="flex:1;font-weight:700">${T('Area, sq ft (if known)')}</span><input id="sq-area" type="number" inputmode="numeric" value="${esc(p.area || '')}" style="width:130px;box-sizing:border-box;border:1.5px solid #cbd5e1;border-radius:12px;padding:11px;font-size:16px;text-align:right;background:#fff;color:#0f172a"></div><button type="button" data-go="1" style="background:#f97316;color:#fff;border-color:#f97316;text-align:center;margin-top:16px">${T('Open the calculator')}</button>${no()}`);
    s.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.s) { const [i, d] = b.dataset.s.split(','); V[i] = Math.max(1, Math.min(30, V[i] + +d)); s.querySelector('#sq-' + i).textContent = V[i]; }
      if (b.dataset.go) { p.area = parseFloat(s.querySelector('#sq-area').value) || p.area || ''; const F = p.floors = p.floors && p.floors.length ? p.floors : [{ name: 'House' }]; F[0].beds = V.bed; F[0].baths = V.bath; try { localStorage.setItem('lo_projects', JSON.stringify(L)); } catch (er) { } s.remove(); go(); } });
  }
  // buttons for Point Planner: start(url, house, plan) is given by the page
  function planner(go) {
    const d = document.createElement('div'); d.className = 'lx-notr notranslate'; d.innerHTML = H.map((h, i) => `<div style="font-size:12.5px;font-weight:800;color:#475569;margin:10px 0 6px">🏠 ${T(h.n)} <span style="font-weight:600">· ${T(h.d)}</span></div><div style="display:flex;gap:8px">${h.p.map((p, j) => p.sc ? `<button type="button" data-k="${i},${j}" style="flex:1;border:1.5px solid #fdba74;border-radius:12px;background:#fff7ed;color:#9a3412;font:800 14px system-ui;padding:11px">${T(p.n)}</button>` : '').join('')}</div>`).join('');
    d.onclick = async e => { const b = e.target.closest('[data-k]'); if (!b) return; const [i, j] = b.dataset.k.split(','), h = H[i], p = h.p[j]; b.disabled = true;
      try { const bl = await get(p.f), r = new FileReader(); r.onload = () => go(r.result, h, p); r.readAsDataURL(bl); } catch (er) { b.disabled = false; say('Could not load the drawing – check the internet'); } }; return d;
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sd]'); if (b) open(b.dataset.sdn || ''); });
  const st = document.createElement('style'); st.textContent = `#sd,.sd-v{position:fixed;inset:0;z-index:9996;background:#f8fafc;color:#0f172a;display:flex;flex-direction:column;font:15px/1.45 system-ui,-apple-system,sans-serif}.sd-v{z-index:9998;background:#fff}
.sd-t{flex:none;display:flex;gap:8px;align-items:center;background:#0f172a;color:#fff;padding:calc(env(safe-area-inset-top,0px) + 9px) 12px 9px}.sd-t b{flex:1;font-size:17px;min-width:0}.sd-t button{border:0;border-radius:12px;background:#fff;color:#0f172a;font:800 15px system-ui;padding:10px 14px}.sd-t [data-x]{background:#f97316;color:#fff}
.sd-b{flex:1;overflow:auto;padding:12px 12px 40px}.sd-b p{margin:0 0 10px;color:#475569;font-size:13px}.sd-c{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:12px}.sd-c>b{font-size:16px}.sd-c small{display:block;color:#475569}
.sd-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}.sd-g button{border:1.5px solid #e2e8f0;border-radius:10px;background:#fff;padding:0;overflow:hidden;color:#0f172a;font:700 12px system-ui}.sd-g img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:#fff}.sd-g span{display:block;padding:5px 2px}
.sd-a{display:flex;gap:8px}.sd-a button{flex:1;border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font:800 14px system-ui;padding:12px}.sd-a .o{flex:2;background:#f97316;border-color:#f97316;color:#fff}.sd-i{flex:1;overflow:auto}.sd-i img{display:block;width:100%;max-width:none}
.sd-p{position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:flex-end}.sd-p>div{background:#fff;color:#0f172a;width:100%;max-height:75%;overflow:auto;box-sizing:border-box;border-radius:18px 18px 0 0;padding:16px;font:15px system-ui}.sd-p button{display:block;width:100%;text-align:left;margin-top:8px;border:1.5px solid #e2e8f0;border-radius:12px;background:#fff;color:#0f172a;font:700 15px system-ui;padding:12px}
.sd-card{display:flex;width:100%;align-items:center;gap:10px;text-align:left;background:#fff7ed;border:1.5px solid #fdba74;border-radius:14px;padding:10px 12px;margin-bottom:10px;color:#0f172a;font:15px system-ui;cursor:pointer}.sd-card span:nth-child(2){flex:1}.sd-card b,.sd-card small{display:block}.sd-card small{color:#475569;font-size:12.5px}`;
  st.textContent += '.sd-h{background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:14px;padding:10px 12px;margin-bottom:12px}.sd-h summary{font-weight:800;cursor:pointer}.sd-h ol{margin:8px 0 2px;padding-left:22px;font-size:14px}.sd-h li{margin-bottom:5px}';
  document.head.appendChild(st);
  window.LXSD = { open, fill, addBtn, makeBtns, addSheet, pages, quick, card, upBtn, t: T, planner, houses: H };
})();
