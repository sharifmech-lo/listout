/* 🤝 My QR: bring a friend, and Pro kept alive with points (owner, 26 Dec 2026, 3:38 – 3:42 am).
   - Every electrician / plumber has ONE own QR (owner, 3:52 am): listout/j/?ref=<his ListOut id>. The phone makes it, nothing is ordered or
     stored. Whoever scans it says "electrician / plumber" (opens ListOut) or "I have a shop" (opens LO Connect).
   - A new person who opens it and makes an account is counted for him: ptreq/{new person} = { by, n, at }.
   - The first shop bill of 10 items or more is noted there (b1). The ListOut admin approves: 2,000 welcome points to the new person,
     200 points to the one who brought him. One step only, never a chain; an account that was there before does not count.
   - A shop: 500 points to the first one who brings that shop (owner, 26 Dec, 3:46 am),
     and 1,000 more when that shop takes a paid plan (3:47 am).
   - Pro: free for 50 days, then 30 days for every 1,327 points, by itself while the switch is on. Nobody is ever charged by itself.
     No feature is closed by this yet: it only shows the dates.
   - Wallet (owner, 26 Dec, 4:03 am): the points can be taken out when they are worth Rs 2,000, or 6 months after joining. Shown only; paying out is not built. */
(function () {
 const APP = 'https://sharifmech-lo.github.io/listout/', DAY = 864e5;
 const R = { ref: 200, shop: 500, paid: 1000, maxF: 10, maxS: 3, cash: 20000, months: 6, free: 50, per: 30, need: Math.ceil(199 / LX_PT.pro * LX_PT.perRs), from: Date.parse('2027-02-01T00:00:00+05:30') };
 const J = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch (e) { return d; } }, S = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
 const T = lxT, first = () => String(localStorage.getItem('lo_user_name') || '').trim().split(/\s+/)[0].slice(0, 30);
 const day = t => new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), nf = n => Number(n).toLocaleString('en-IN');

 // opened through somebody's QR: remembered only on a phone that has no account yet; the first one stays
 try {
  const q = new URLSearchParams(location.search), by = q.get('ref') || '';
  if (/^[A-Za-z0-9]{20,40}$/.test(by) && !localStorage.getItem('lo_acct') && !localStorage.getItem('lo_ref')) {
   S('lo_ref', { by, n: (q.get('n') || '').slice(0, 30), at: Date.now() });
   setTimeout(() => { try { toast(T('Invited by ' + (q.get('n') || 'a friend').slice(0, 30) + '. Make your account to join.', (q.get('n') || 'ഒരു സുഹൃത്ത്').slice(0, 30) + ' ക്ഷണിച്ചതാണ്. അക്കൗണ്ട് ഉണ്ടാക്കി ചേരൂ.')); } catch (e) { } }, 2500);
  }
 } catch (e) { }

 const firstBill = () => { const L = J('lo_pts', {}), k = Object.keys(L).filter(k => !L[k].r && L[k].l >= 10).sort((a, b) => L[a].at - L[b].at)[0]; return k ? { b1: k.slice(0, 80), l1: L[k].l } : null; };
 let busy = 0;
 async function sync() {   // my own card, and the people I brought
  if (busy || window.LX_INSHOP || !lxaDone()) return; busy = 1;
  try {
   const fb = await lxFb(), F = fb.F, u = fb.auth.currentUser, ref = F.doc(fb.db, 'ptreq', fb.uid), made = Date.parse((u.metadata || {}).creationTime || '') || 0;
   if (made) S('lo_join_at', made);
   const s = await F.getDoc(ref), me = s.exists() ? s.data() : null, r = J('lo_ref', null), b = firstBill();
   if (!me) {
    const ok = r && r.by !== fb.uid && made >= r.at - 6e5;
    if (ok || b) await F.setDoc(ref, Object.assign({ n: first(), at: F.serverTimestamp() }, ok ? { by: r.by } : {}, b || {}));
   } else {
    if (b && !me.b1) await F.updateDoc(ref, b);
    S('lo_ptme', { ok: me.ok === true, b1: me.b1 || '' });
   }
   const Q = await F.getDocs(F.query(F.collection(fb.db, 'ptreq'), F.where('by', '==', fb.uid)));
   S('lo_ref_list', Q.docs.map(d => { const x = d.data(); return { n: x.n || '', b: !!x.b1, ok: x.ok === true, no: x.ok === false, at: x.at && x.at.toMillis ? x.at.toMillis() : 0 }; }));
   const Z = await F.getDocs(F.query(F.collection(fb.db, 'sref'), F.where('by', '==', fb.uid)));
   S('lo_sref_list', Z.docs.map(d => { const x = d.data(); return { n: x.n || '', ok: x.ok === true, no: x.ok === false, paid: x.paid === true, at: x.at && x.at.toMillis ? x.at.toMillis() : 0 }; }));
  } catch (e) { } finally { busy = 0; }
 }
 // extra points approved by ListOut: my welcome points and the friends I brought
 window.lxRefPts = () => { const L = J('lo_ref_list', []), Z = J('lo_sref_list', []), n = L.filter(x => x.ok).length, sn = Z.filter(x => x.ok).length, sp = Z.filter(x => x.ok && x.paid).length;   // one person gets points for 10 people and 3 free shops, and only once business was done (first bill, checked by ListOut); shops on a paid plan have no limit (owner, 26 Dec, 6:12 am)
  return { n, sn, sp, pts: Math.min(R.maxF, n) * R.ref + Math.min(R.maxS, sn - sp) * R.shop + sp * (R.shop + R.paid), wel: (J('lo_ptme', {}).ok) ? LX_PT.welcome : 0, all: L.length + Z.length, wait: L.filter(x => !x.ok && !x.no).length }; };

 // Pro dates: 50 days free (from 1 Feb 2027, or from joining if later), then 30 days at a time out of the points
 window.lxPro = function (total, now) {
  now = now || Date.now(); const st = Math.max(R.from, J('lo_join_at', 0) || 0), P = J('lo_pro', {}); let until = Math.max(P.until || 0, st + R.free * DAY), used = P.used || 0; const auto = P.auto !== false;
  if (auto && now >= until && total - used >= R.need) { until = now + R.per * DAY; used += R.need; S('lo_pro', { auto, until, used, last: now, log: [...(P.log || []), [now, R.need]].slice(-60) }); }
  return { until, used, auto, left: Math.max(0, total - used), need: R.need, on: now < until, more: Math.max(0, R.need - (total - used)) };
 };
 window.lxWallet = function (total, now) {   // what is left after Pro, and when it can be taken out
  const p = lxPro(total, now), j = J('lo_join_at', 0) || 0, d = new Date(j || now || Date.now()); d.setMonth(d.getMonth() + R.months);
  return { pts: p.left, rs: Math.floor(p.left / LX_PT.perRs), from: +d, ok: p.left > 0 && (p.left >= R.cash || (!!j && (now || Date.now()) >= +d)) };
 };
 window.lxProBox = function (total) {   // shown inside My plan & points
  const p = lxPro(total), r = lxRefPts(), v = lxWallet(total);
  return `<div class="notranslate lx-notr" id="lx-probox" style="margin:12px 0;border:1.5px solid #f97316;border-radius:14px;padding:12px;background:#fff7ed;font-size:13.5px;line-height:1.55">
   <b style="font-size:15px">⭐ Pro: ${p.on ? T('free till ' + day(p.until), day(p.until) + ' വരെ ഫ്രീ') : T('ended. You are on Basic (free).', 'കഴിഞ്ഞു. ഇപ്പോൾ Basic (ഫ്രീ).')}</b>
   <div>${p.more ? T(nf(p.more) + ' more points give the next 30 days.', 'അടുത്ത 30 ദിവസത്തിന് ' + nf(p.more) + ' പോയിന്റ് കൂടി വേണം.') : T('Your points already cover the next 30 days.', 'അടുത്ത 30 ദിവസത്തിനുള്ള പോയിന്റ് ഇപ്പോൾത്തന്നെ ഉണ്ട്.')}</div>
   <label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-weight:700"><input type="checkbox" id="lx-proauto" ${p.auto ? 'checked' : ''} style="width:20px;height:20px">${T('Use my points for Pro by itself', 'പോയിന്റ് കൊണ്ട് Pro തനിയെ പുതുക്കുക')}</label>
   <div style="font-size:12.5px;color:#475569">${T('No money is ever taken by itself. When the points end, Basic stays free and your lists stay.', 'പണം ഒരിക്കലും തനിയെ എടുക്കില്ല. പോയിന്റ് തീർന്നാൽ Basic ഫ്രീയായി തുടരും, ലിസ്റ്റുകൾ പോകില്ല.')}</div>
   <div style="margin-top:10px;padding-top:10px;border-top:1px dashed #fdba74"><b style="font-size:15px">👛 ${T('Wallet', 'വാലറ്റ്')}: ₹${nf(v.rs)}</b> <span style="color:#475569">(${nf(v.pts)} ${T('points', 'പോയിന്റ്')})</span>
    <div style="font-size:12.5px;color:#475569">${v.ok ? T('You can redeem it now. Redeeming opens when the plans start.', 'ഇപ്പോൾ റിഡീം ചെയ്യാൻ അർഹതയുണ്ട്. പ്ലാനുകൾ തുടങ്ങുമ്പോൾ റിഡീം തുറക്കും.') : T('Redeem when it reaches ₹2,000, or from ' + day(v.from) + ' (6 months).', '₹2,000 ആകുമ്പോൾ, അല്ലെങ്കിൽ ' + day(v.from) + ' മുതൽ (6 മാസം) റിഡീം ചെയ്യാം.')} ${T('To save for that, switch off the Pro renewal above.', 'അതിനായി കൂട്ടിവെക്കാൻ മുകളിലെ Pro പുതുക്കൽ ഓഫ് ചെയ്യുക.')}</div></div>
   <button type="button" class="btn btn-primary btn-block" style="margin-top:10px" onclick="lxRefer()">🤝 ${T('My QR: bring friends and shops', 'എന്റെ QR: കൂട്ടുകാരെയും ഷോപ്പിനെയും ചേർക്കൂ')}${r.all ? ' (' + r.all + ')' : ''}</button></div>`;
 };
 document.addEventListener('change', e => { if (e.target && e.target.id === 'lx-proauto') S('lo_pro', Object.assign(J('lo_pro', {}), { auto: e.target.checked })); });

 const loadQR = () => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/qrcode.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
 window.lxRefLink = uid => APP + 'j/?ref=' + uid + (/^[A-Za-z.]{1,20}$/.test(first()) ? '&n=' + first() : '');   // a Malayalam name would make the QR too fine to scan
 function card(link, name) {   // the picture to share or print: 1080 x 1350
  const q = window.qrcode(0, 'M'); q.addData(link); q.make(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  x.fillStyle = '#0F172A'; x.fillRect(0, 0, 1080, 1350); x.textAlign = 'center'; x.fillStyle = '#F97316'; x.font = '800 104px sans-serif'; x.fillText('ListOut', 540, 160);
  x.fillStyle = '#fff'; x.font = '600 44px sans-serif'; x.fillText('ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന്', 540, 240, 980);
  const n = q.getModuleCount(), z = Math.floor(720 / (n + 8)), w = z * (n + 8), l = (1080 - w) / 2, t = 300; x.fillStyle = '#fff'; x.fillRect(l, t, w, w); x.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(l + (k + 4) * z, t + (r + 4) * z, z, z);
  x.fillStyle = '#fff'; x.font = '700 48px sans-serif'; x.fillText('എല്ലാ പണിക്കാർക്കും ഷോപ്പിനും: സ്കാൻ ചെയ്ത് ചേരൂ', 540, t + w + 90, 980); x.font = '500 42px sans-serif'; x.fillStyle = '#FDBA74'; x.fillText((name || '') + ' ക്ഷണിക്കുന്നു', 540, t + w + 160, 980); return c;
 }
 window.lxRefer = async function () {
  { const o = document.getElementById('lx-refer'); if (o) o.remove(); }
  if (!lxaDone()) { toast(T('Make your ListOut account first; then you get your own QR', 'ആദ്യം ListOut അക്കൗണ്ട് ഉണ്ടാക്കൂ, അപ്പോൾ സ്വന്തം QR കിട്ടും')); try { document.getElementById('login-modal').classList.add('open'); lxaMode('new'); } catch (e) { } return; }
  let uid = ''; try { uid = (await lxFb()).uid; await loadQR(); } catch (e) { toast(T('No internet – try again', 'ഇന്റർനെറ്റ് ഇല്ല, വീണ്ടും ശ്രമിക്കൂ')); return; }
  const link = lxRefLink(uid), c = card(link, first()), w = document.createElement('div'); w.id = 'lx-refer'; w.className = 'notranslate lx-notr';
  const msg = T(first() + ' invites you to ListOut. Electricians, plumbers, masons, painters and every other trade get quotations and invoices fast; shops get the lists straight. Free to join: ', first() + ' നിങ്ങളെ ListOut-ലേക്ക് ക്ഷണിക്കുന്നു. ഇലക്ട്രീഷ്യൻ, പ്ലംബർ, മേസ്തിരി, പെയിന്റർ തുടങ്ങി എല്ലാ പണിക്കാർക്കും ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന് കിട്ടും; ഷോപ്പുകൾക്ക് ലിസ്റ്റ് നേരെ കിട്ടും. ഫ്രീയായി ചേരാം: ') + link;
  const line = (n, v) => `<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="flex:1">${n}</span><b>${v}</b></div>`, chk = T('being checked', 'പരിശോധിക്കുന്നു'), no = T('not counted', 'എണ്ണിയില്ല');
  const list = () => { const old = (a, b) => (a.at || 0) - (b.at || 0), L = J('lo_ref_list', []).sort(old), Z = J('lo_sref_list', []).sort(old), over = T('limit reached', 'പരിധി കഴിഞ്ഞു'); L.filter(x => x.ok).slice(R.maxF).forEach(x => { x.over = 1; }); Z.filter(x => x.ok && !x.paid).slice(R.maxS).forEach(x => { x.over = 1; }); return Z.map(x => line('🏪 ' + lxEsc(x.n || '–'), x.over ? over : x.ok ? '+' + nf(R.shop + (x.paid ? R.paid : 0)) : x.no ? no : chk)).concat(L.map(x => line('👷 ' + lxEsc(x.n || '–'), x.over ? over : x.ok ? '+' + R.ref : x.no ? no : x.b ? chk : T('joined, no bill yet', 'ചേർന്നു, ബില്ല് ആയിട്ടില്ല')))).join('') || `<div style="font-size:13.5px;color:#64748b">${T('Nobody has joined through your QR yet.', 'നിങ്ങളുടെ QR വഴി ആരും ഇതുവരെ ചേർന്നിട്ടില്ല.')}</div>`; };
  w.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  w.innerHTML = `<div style="background:#fff;width:min(520px,100%);max-height:94vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px">
   <div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px;flex:1">🤝 ${T('My QR: bring friends and shops', 'എന്റെ QR: കൂട്ടുകാരെയും ഷോപ്പിനെയും ചേർക്കൂ')}</b><button type="button" class="btn btn-sm btn-outline" data-x="1">✕</button></div>
   <img alt="QR" src="${c.toDataURL('image/png')}" style="display:block;width:min(300px,78%);margin:12px auto;border-radius:16px">
   <div style="display:grid;gap:8px"><a class="btn btn-primary btn-block" style="background:#16a34a;text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a>
   <button type="button" class="btn btn-outline btn-block" data-x="img">🖼 ${T('Share or save the picture', 'ചിത്രം അയക്കുക / സേവ് ചെയ്യുക')}</button></div>
   <div style="font-size:13.5px;line-height:1.6;margin:12px 0"><b>${T('One QR for everybody', 'എല്ലാവർക്കും ഈ ഒരു QR മതി')}</b><br>${T('Whoever scans it chooses the trades (electrician, plumber, mason, painter and others) or “I have a shop”.', 'സ്കാൻ ചെയ്യുന്നയാൾ സ്വന്തം ജോലി (ഇലക്ട്രീഷ്യൻ, പ്ലംബർ, മേസ്തിരി, പെയിന്റർ…) അല്ലെങ്കിൽ "എനിക്ക് ഷോപ്പുണ്ട്" എന്ന് തിരഞ്ഞെടുക്കും.')}
    <div style="margin-top:8px">${line('👷 ' + T('New person in any trade: first order of 10 items billed (up to 10 people)', 'ഏത് പണിയിലുള്ള പുതിയ ആളും: 10 ഐറ്റമുള്ള ആദ്യ ഓർഡർ ബില്ലായാൽ (10 പേർ വരെ)'), '+' + R.ref)}${line('🏪 ' + T('Shop: first ListOut order billed (up to 3 free shops)', 'ഷോപ്പ്: ListOut വഴിയുള്ള ആദ്യ ഓർഡർ ബില്ലാക്കിയാൽ (3 ഫ്രീ ഷോപ്പ് വരെ)'), '+' + R.shop)}${line('⭐ ' + T('That shop takes a paid plan', 'ആ ഷോപ്പ് പെയ്ഡ് പ്ലാൻ എടുത്താൽ'), '+' + nf(R.paid))}</div>
    <div style="font-size:12.5px;color:#64748b;margin-top:6px">${T('ListOut checks each one first. Only the first person who brings somebody counts. Joining alone gives no points: business must be done first. No limit for shops on a paid plan; there you get 1,500 even after the limit.', 'ListOut പരിശോധിച്ച ശേഷം പോയിന്റ് ചേരും. ആദ്യം കൊണ്ടുവന്നയാളെ മാത്രം എണ്ണും. ചേർന്നതുകൊണ്ട് മാത്രം പോയിന്റ് ഇല്ല, ബിസിനസ് നടക്കണം. പെയ്ഡ് പ്ലാൻ എടുത്ത ഷോപ്പിന് പരിധിയില്ല: പരിധി കഴിഞ്ഞാലും 1,500 കിട്ടും.')}</div></div>
   <b style="font-size:14.5px">${T('Who joined through me', 'ഞാൻ വഴി ചേർന്നവർ')}</b><div id="lx-ref-list">${list()}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', async e => {
   const b = e.target.closest('[data-x]'); if (e.target === w || (b && b.dataset.x === '1')) return w.remove(); if (!b) return;
   const f = await new Promise(ok => c.toBlob(z => ok(new File([z], 'ListOut QR ' + (first().replace(/[^\p{L}\p{M}\p{N} _-]/gu, '') || 'my') + '.png', { type: 'image/png' })), 'image/png'));
   try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (er) { if (er && er.name === 'AbortError') return; }
   const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  await sync(); const l = document.getElementById('lx-ref-list'); if (l) l.innerHTML = list();
 };
 // 📋 a list opened by the QR on its PDF / picture (owner, 26 Dec 2026, 3:54 am): ?e=CODE -> put a copy in My Lists. Items only; the
 // customer's name, number and site on it are not shown or kept.
 async function openCode(id) {
  let d, fb; try { fb = await lxFb(); d = await fb.F.getDoc(fb.F.doc(fb.db, 'links', id)); } catch (e) { toast(T('Could not open the list. Check the internet.', 'ലിസ്റ്റ് തുറക്കാനായില്ല. ഇന്റർനെറ്റ് നോക്കൂ.')); return; }
  if (!d.exists() || d.data().t !== 'e') { toast(T('No list with this code', 'ഈ കോഡിൽ ലിസ്റ്റ് ഇല്ല')); return; }
  const x = d.data(), P = JSON.parse(x.p), items = (P.i || []).map(r => { const o = String(r[5] || '').match(/^([\d.]+) (Nos|g)$/); return { name: String(r[0] || ''), size: String(r[1] || ''), brand: String(r[2] || ''), qty: o ? +o[1] : Number(r[3]) || 0, unit: o ? o[2] : r[4] || 'Nos', diagram: '' }; }).filter(i => i.name);
  if (!items.length) { toast(T('This list has no items', 'ഈ ലിസ്റ്റിൽ ഐറ്റം ഇല്ല')); return; }
  if (x.by !== fb.uid && !localStorage.getItem('lo_acct') && !localStorage.getItem('lo_ref') && /^[A-Za-z0-9]{20,40}$/.test(x.by || '')) S('lo_ref', { by: x.by, n: String(P.f || '').split(/\s+/)[0].slice(0, 30), at: Date.now() });
  const w = document.createElement('div'); w.id = 'lx-opencode'; w.className = 'notranslate lx-notr'; w.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  w.innerHTML = `<div style="background:#fff;width:min(520px,100%);max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px"><b style="font-size:18px">📋 ${T('Material list', 'മെറ്റീരിയൽ ലിസ്റ്റ്')}</b>
   <div style="font-size:14px;color:#475569;margin:4px 0 10px">${P.f ? lxEsc(P.f) + ' · ' : ''}${items.length} ${T('items', 'ഐറ്റം')} · ${lxEsc(id.slice(0, 4) + '-' + id.slice(4))}</div>
   ${items.map(i => `<div style="display:flex;gap:8px;font-size:14px;padding:6px 0;border-bottom:1px solid #f1f5f9"><span style="flex:1">${lxEsc([i.name, i.size, i.brand].filter(Boolean).join(' · '))}</span><b>${lxEsc(i.qty + ' ' + i.unit)}</b></div>`).join('')}
   <div style="position:sticky;bottom:-18px;background:#fff;padding:12px 0 18px;display:grid;gap:8px"><button type="button" class="btn btn-primary btn-block" data-x="add">＋ ${T('Add to My Lists', 'എന്റെ ലിസ്റ്റുകളിൽ ചേർക്കുക')}</button><button type="button" class="btn btn-outline btn-block" data-x="no">${T('Close', 'അടയ്ക്കുക')}</button></div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; w.remove(); if (b.dataset.x !== 'add') return;
   const sv = J('lo_saved_lists', []), base = T('List', 'ലിസ്റ്റ്') + ' ' + id.slice(0, 4) + '-' + id.slice(4) + (P.f ? ' – ' + P.f : ''); let t = base, k = 2; while (sv.some(z => String(z.title).toLowerCase() === t.toLowerCase())) t = base + ' (' + k++ + ')';
   sv.unshift({ title: t, trade: '', date: new Date().toLocaleDateString('en-IN'), ts: Date.now(), sent: false, items, meta: { from: 'code', code: id }, note: '' }); S('lo_saved_lists', sv);
   try { renderSavedLists(); } catch (er) { } toast(T('Saved in My Lists: ', 'എന്റെ ലിസ്റ്റുകളിൽ ചേർത്തു: ') + t); });
 }
 window.lxOpenCode = openCode;
 try { const q = new URLSearchParams(location.search), c = (q.get('e') || '').toUpperCase(); if (/^[A-Z0-9]{6,12}$/.test(c)) { q.delete('e'); history.replaceState(null, '', location.pathname + (String(q) ? '?' + q : '') + location.hash); setTimeout(() => openCode(c), 1800); } } catch (e) { }
 try { const o = window.lxaSaveCard; if (typeof o === 'function') window.lxaSaveCard = function () { const r = o.apply(this, arguments); setTimeout(sync, 2500); return r; }; } catch (e) { }
 setTimeout(sync, 9000);
 window.lxRefSync = sync;
})();
