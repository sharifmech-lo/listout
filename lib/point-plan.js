/* 📐 Point Planner – Electrical lives in Projects (owner, 26 Dec 2026, 12:37 pm). It left the Electrical section.
   Projects → card → choose the project → pick the plan: the project's own plans first, then one 🏠 Sample drawings folder with every sample.
   The planner itself is in index.html ("site survey"); it calls project() and plan() to fill its bottom sheet. */
(function () {
  const TR = { 'Point Planner – Electrical': 'പോയിന്റ് പ്ലാനർ – ഇലക്ട്രിക്കൽ', 'Pick a plan, mark the points: wire to buy and point rate': 'പ്ലാൻ എടുത്ത് പോയിന്റുകൾ അടയാളപ്പെടുത്താം: വാങ്ങാനുള്ള വയറും പോയിന്റ് റേറ്റും കിട്ടും',
    'Which project?': 'ഏത് പ്രോജക്റ്റിന്?', 'New project name': 'പുതിയ പ്രോജക്റ്റിന്റെ പേര്', 'Next': 'അടുത്തത്', 'Type a project name': 'പ്രോജക്റ്റിന്റെ പേര് എഴുതുക', 'plan': 'പ്ലാൻ', 'plans': 'പ്ലാനുകൾ', 'No plan yet': 'പ്ലാൻ ചേർത്തിട്ടില്ല',
    'Pick a plan': 'പ്ലാൻ എടുക്കുക', 'Plans in this project': 'ഈ പ്രോജക്റ്റിലെ പ്ലാനുകൾ', 'No plans in this project yet. Add one below; it is kept in the project too.': 'ഈ പ്രോജക്റ്റിൽ പ്ലാൻ ഇല്ല. താഴെ നിന്ന് ചേർക്കാം; അത് പ്രോജക്റ്റിലും സൂക്ഷിക്കും.',
    'Photo of plan': 'പ്ലാനിന്റെ ഫോട്ടോ', 'From phone / PDF': 'ഫോണിൽ നിന്ന് / PDF', 'Sample drawings': 'സാമ്പിൾ ഡ്രോയിങ്ങുകൾ', 'drawings': 'ഡ്രോയിങ്ങുകൾ', 'Back': 'തിരികെ', 'No plan? Use a blank grid': 'പ്ലാൻ ഇല്ലേ? ഒഴിഞ്ഞ ഷീറ്റ് എടുക്കാം',
    'Tap the drawing you want': 'വേണ്ട ഡ്രോയിങ്ങിൽ തൊടുക', 'Kerala house, 5 bedrooms': 'കേരള വീട്, 5 കിടപ്പുമുറി', '2 storey · 2,800 sq ft · no scale': 'ഇരുനില · 2,800 sq ft · സ്കെയിൽ ഇല്ല', 'Ground floor': 'ഗ്രൗണ്ട് ഫ്ലോർ', 'First floor': 'മുകളിലെ നില', 'Could not load the drawing – check the internet': 'ഡ്രോയിങ് കിട്ടിയില്ല – ഇന്റർനെറ്റ് നോക്കുക', 'New: pick a plan': 'പുതിയത്: പ്ലാൻ എടുക്കുക', 'Choose the project, then one of its plans or a sample drawing. It is kept under that project.': 'പ്രോജക്റ്റ് തിരഞ്ഞെടുത്ത്, അതിലെ പ്ലാനോ സാമ്പിൾ ഡ്രോയിങ്ങോ എടുക്കുക. അത് ആ പ്രോജക്റ്റിൽ സൂക്ഷിക്കും.',
    'PDF: page 1': 'PDF: പേജ് 1' };
  const ml = () => { try { return (localStorage.getItem('lo_lang') || 'ml') === 'ml'; } catch (e) { return false; } };
  const T = s => ml() && TR[s] || (window.LXSD ? LXSD.t(s) : s), say = m => { try { toast(T(m)); } catch (e) { } };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const projects = () => { try { return JSON.parse(localStorage.getItem('lo_projects') || '[]').filter(p => p && p.name); } catch (e) { return []; } };
  const isPdf = p => p.blob && p.blob.type === 'application/pdf';
  // every sample in one folder: the houses of sample-drawings.js that have a scale, and the older 2,800 sq ft house
  const samples = () => (window.LXSD ? LXSD.houses : []).map(h => ({ n: h.n, d: h.d, p: h.p.filter(x => x.sc).map(x => ({ f: x.f, n: x.n, sc: x.sc, id: h.id, fl: h.floors })) }))
    .concat({ n: 'Kerala house, 5 bedrooms', d: '2 storey · 2,800 sq ft · no scale', p: [{ f: 'plan-ground.jpg', n: 'Ground floor', id: 'ground', fl: 2 }, { f: 'plan-first.jpg', n: 'First floor', id: 'first', fl: 2 }] });

  const card = () => `<button type="button" class="sd-card lx-notr notranslate" data-ppe="1"><span style="font-size:24px">📐</span><span><b>${T('Point Planner – Electrical')}</b><small>${T('Pick a plan, mark the points: wire to buy and point rate')}</small></span><span>›</span></button>`;
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-ppe]') && window.lxPointPlannerE) lxPointPlannerE(); });

  // step 1: the project. next(meta) goes on to the plan
  async function project(sheet, next) {
    const L = projects(), n = await Promise.all(L.map(p => window.lxPjPlansOf ? lxPjPlansOf(p.key).then(x => x.length).catch(() => 0) : 0));
    const go = name => { const p = lxPjEnsure(name); let cu = p.cust && p.cust !== p.name ? p.cust : '', pj = p.name; if (cu && pj.toLowerCase().startsWith(cu.toLowerCase() + ' – ')) pj = pj.slice(cu.length + 3);
      next({ cust: cu, phone: p.phone || '', loc: lxPjAddr(p) || p.loc || '', cid: p.cid || '', pid: p.pid, proj: pj }); };
    sheet(`<div class="ppe lx-notr notranslate"><h3>${T('Which project?')}</h3><form><input id="ppe-new" maxlength="60" autocomplete="off" placeholder="${T('New project name')}"><button class="o">${T('Next')}</button></form>${L.map((p, i) => `<button type="button" class="r" data-i="${i}"><span>📁</span><span><b>${esc(p.name)}</b><small>${n[i] ? n[i] + ' ' + T(n[i] === 1 ? 'plan' : 'plans') : T('No plan yet')}</small></span><span>›</span></button>`).join('')}</div>`, w => {
      w.querySelectorAll('[data-i]').forEach(b => b.onclick = () => go(L[+b.dataset.i].name));
      w.querySelector('form').onsubmit = e => { e.preventDefault(); const v = w.querySelector('#ppe-new').value.trim(); if (!v) { say('Type a project name'); return; } go(v); };
    });
  }

  // step 2: the plan. api = { load(file), start(dataUrl, floors), blank() } of the planner
  async function plan(sheet, meta, api) {
    const pr = projects().find(p => p.pid && p.pid === meta.pid), P = await (pr && window.lxPjPlansOf ? lxPjPlansOf(pr.key) : window.lxPjPlans ? lxPjPlans(meta) : Promise.resolve([])).catch(() => []);
    const U = P.map(p => isPdf(p) ? '' : URL.createObjectURL(p.blob)), S = samples(), nS = S.reduce((a, h) => a + h.p.length, 0);
    const scale = sc => { if (sc) meta.scale = JSON.parse(JSON.stringify(sc)); else delete meta.scale; };
    const main = () => `<h3>${T('Pick a plan')} · ${esc(meta.proj)}</h3><h4>📐 ${T('Plans in this project')}</h4>${P.length ? `<div class="g">${P.map((p, i) => `<button type="button" data-p="${i}">${U[i] ? `<img src="${U[i]}" alt="">` : '<i>📄</i>'}<span>${esc(T(p.name || 'plan'))}${isPdf(p) ? `<small>${T('PDF: page 1')}</small>` : ''}</span></button>`).join('')}</div>` : `<p>${T('No plans in this project yet. Add one below; it is kept in the project too.')}</p>`}
      <div class="two"><button type="button" data-f="1">📷 ${T('Photo of plan')}</button><button type="button" data-f="2">📎 ${T('From phone / PDF')}</button></div>
      <button type="button" class="r s" data-smp="1"><span>🏠</span><span><b>${T('Sample drawings')}</b><small>${nS} ${T('drawings')}</small></span><span>›</span></button><button type="button" class="q" data-blank="1">${T('No plan? Use a blank grid')}</button>`;
    const folder = () => `<div class="h"><button type="button" data-main="1">← ${T('Back')}</button><h3>🏠 ${T('Sample drawings')}</h3></div><p>${T('Tap the drawing you want')}</p>${S.map((h, i) => `<h4>${T(h.n)}<small>${T(h.d)}</small></h4><div class="g">${h.p.map((p, j) => `<button type="button" data-s="${i},${j}"><img src="samples/${p.f}" alt="" loading="lazy"><span>${T(p.n)}</span></button>`).join('')}</div>`).join('')}`;
    sheet(`<div class="ppe lx-notr notranslate"><div id="ppe-b">${main()}</div><input type="file" id="ppe-f1" accept="image/*" capture="environment" hidden><input type="file" id="ppe-f2" accept="image/*,application/pdf" hidden></div>`, w => {
      const box = w.querySelector('#ppe-b'), free = () => setTimeout(() => U.forEach(u => u && URL.revokeObjectURL(u)), 4000);
      w.querySelectorAll('input').forEach(f => f.onchange = async () => { const x = f.files[0]; f.value = ''; if (!x) return; scale();
        if (pr && window.lxPjPlanAdd) try { await lxPjPlanAdd(pr.key, pr.name, x, P.length + 1); } catch (e) { }   // kept with the project's plans
        free(); api.load(x); });
      box.onclick = async e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const D = b.dataset;
        if (D.f) return w.querySelector('#ppe-f' + D.f).click();
        if (D.blank) { free(); scale(); return api.blank(); }
        if (D.smp || D.main) { box.innerHTML = D.smp ? folder() : main(); box.closest('.ppe').parentElement.scrollTop = 0; return; }
        if (D.p) { const p = P[+D.p]; scale(p.sc); free(); return api.load(new File([p.blob], isPdf(p) ? 'plan.pdf' : 'plan.jpg', { type: p.blob.type || 'image/jpeg' })); }
        if (D.s) { const [i, j] = D.s.split(','), s = S[i].p[j]; b.disabled = true;
          try { const r = await fetch('samples/' + s.f); if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw 0; const bl = await r.blob(), rd = new FileReader(); rd.onload = () => { meta.sample = s.id; scale(s.sc); free(); api.start(rd.result, s.fl); }; rd.readAsDataURL(bl); }
          catch (er) { b.disabled = false; say('Could not load the drawing – check the internet'); } } };
    });
  }
  const st = document.createElement('style'); st.textContent = `.ppe{font:15px/1.4 system-ui,-apple-system,sans-serif;color:#0f172a}.ppe h3{font-size:18px;margin:0 0 12px;overflow-wrap:anywhere}.ppe h4{font-size:14px;margin:14px 0 8px}.ppe small{display:block;font-weight:500;font-size:12.5px;color:#475569}.ppe p{margin:0 0 10px;font-size:13.5px;color:#475569}
.ppe button{border:1.5px solid #cbd5e1;border-radius:12px;background:#fff;color:#0f172a;font:700 14px system-ui;padding:12px;cursor:pointer;min-height:46px}.ppe form{display:flex;gap:8px;margin-bottom:12px}.ppe form input{flex:1;min-width:0;border:1.5px solid #cbd5e1;border-radius:12px;padding:11px;font-size:16px;background:#fff;color:#0f172a}.ppe .o{background:#f97316;border-color:#f97316;color:#fff}
.ppe .r{display:flex;width:100%;align-items:center;gap:10px;text-align:left;margin-bottom:8px}.ppe .r span:nth-child(2){flex:1;min-width:0;overflow-wrap:anywhere}.ppe .r b,.ppe .r small{display:block}.ppe .r span:first-child{font-size:22px}.ppe .s{background:#fff7ed;border-color:#fdba74;margin-top:10px}
.ppe .g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.ppe .g button{padding:0;overflow:hidden}.ppe .g img,.ppe .g i{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:1.15;object-fit:contain;background:#fff;font-size:44px;font-style:normal}.ppe .g span{display:block;padding:7px 6px;border-top:1px solid #e2e8f0;overflow-wrap:anywhere}
.ppe .two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.ppe .q{width:100%;border-style:dashed;color:#475569}.ppe .h{display:flex;gap:10px;align-items:center;margin-bottom:8px}.ppe .h h3{margin:0}`;
  document.head.appendChild(st);
  window.loPointPlan = { card, project, plan, t: T };
})();
