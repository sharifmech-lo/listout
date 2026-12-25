/* 🤝 My QR: bring a friend, and Pro kept alive with points (owner, 26 Dec 2026, 3:38 – 3:42 am).
   - Every electrician / plumber has his own QR: the app's link + ?ref=<his ListOut id>. The phone makes it, nothing is ordered or stored.
   - A new person who opens it and makes an account is counted for him: ptreq/{new person} = { by, n, at }.
   - The first shop bill of 10 items or more is noted there (b1). The ListOut admin approves: 2,000 welcome points to the new person,
     200 points to the one who brought him. One step only, never a chain; an account that was there before does not count.
   - A shop: the second QR opens LO Connect (connect/?ref=…). 500 points to the first one who brings that shop (owner, 26 Dec, 3:46 am),
     and 1,000 more when that shop takes a paid plan (3:47 am).
   - Pro: free for 50 days, then 30 days for every 1,327 points, by itself while the switch is on. Nobody is ever charged by itself.
     No feature is closed by this yet: it only shows the dates. */
(function () {
 const APP = 'https://sharifmech-lo.github.io/listout/', DAY = 864e5;
 const R = { ref: 200, shop: 500, paid: 1000, free: 50, per: 30, need: Math.ceil(199 / LX_PT.pro * LX_PT.perRs), from: Date.parse('2027-02-01T00:00:00+05:30') };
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
   S('lo_sref_list', Z.docs.map(d => { const x = d.data(); return { n: x.n || '', ok: x.ok === true, no: x.ok === false, paid: x.paid === true }; }));
  } catch (e) { } finally { busy = 0; }
 }
 // extra points approved by ListOut: my welcome points and the friends I brought
 window.lxRefPts = () => { const L = J('lo_ref_list', []), Z = J('lo_sref_list', []), n = L.filter(x => x.ok).length, sn = Z.filter(x => x.ok).length, sp = Z.filter(x => x.ok && x.paid).length; return { n, sn, sp, pts: n * R.ref + sn * R.shop + sp * R.paid, wel: (J('lo_ptme', {}).ok) ? LX_PT.welcome : 0, all: L.length + Z.length, wait: L.filter(x => !x.ok && !x.no).length }; };

 // Pro dates: 50 days free (from 1 Feb 2027, or from joining if later), then 30 days at a time out of the points
 window.lxPro = function (total, now) {
  now = now || Date.now(); const st = Math.max(R.from, J('lo_join_at', 0) || 0), P = J('lo_pro', {}); let until = Math.max(P.until || 0, st + R.free * DAY), used = P.used || 0; const auto = P.auto !== false;
  if (auto && now >= until && total - used >= R.need) { until = now + R.per * DAY; used += R.need; S('lo_pro', { auto, until, used, last: now }); }
  return { until, used, auto, left: Math.max(0, total - used), need: R.need, on: now < until, more: Math.max(0, R.need - (total - used)) };
 };
 window.lxProBox = function (total) {   // shown inside My plan & points
  const p = lxPro(total), r = lxRefPts();
  return `<div class="notranslate lx-notr" id="lx-probox" style="margin:12px 0;border:1.5px solid #f97316;border-radius:14px;padding:12px;background:#fff7ed;font-size:13.5px;line-height:1.55">
   <b style="font-size:15px">⭐ Pro: ${p.on ? T('free till ' + day(p.until), day(p.until) + ' വരെ ഫ്രീ') : T('ended. You are on Basic (free).', 'കഴിഞ്ഞു. ഇപ്പോൾ Basic (ഫ്രീ).')}</b>
   <div>${p.more ? T(nf(p.more) + ' more points give the next 30 days.', 'അടുത്ത 30 ദിവസത്തിന് ' + nf(p.more) + ' പോയിന്റ് കൂടി വേണം.') : T('Your points already cover the next 30 days.', 'അടുത്ത 30 ദിവസത്തിനുള്ള പോയിന്റ് ഇപ്പോൾത്തന്നെ ഉണ്ട്.')}</div>
   <label style="display:flex;gap:8px;align-items:center;margin-top:6px;font-weight:700"><input type="checkbox" id="lx-proauto" ${p.auto ? 'checked' : ''} style="width:20px;height:20px">${T('Use my points for Pro by itself', 'പോയിന്റ് കൊണ്ട് Pro തനിയെ പുതുക്കുക')}</label>
   <div style="font-size:12.5px;color:#475569">${T('No money is ever taken by itself. When the points end, Basic stays free and your lists stay.', 'പണം ഒരിക്കലും തനിയെ എടുക്കില്ല. പോയിന്റ് തീർന്നാൽ Basic ഫ്രീയായി തുടരും, ലിസ്റ്റുകൾ പോകില്ല.')}</div>
   <button type="button" class="btn btn-primary btn-block" style="margin-top:10px" onclick="lxRefer()">🤝 ${T('My QR: bring a friend', 'എന്റെ QR: സുഹൃത്തിനെ ചേർക്കൂ')}${r.all ? ' (' + r.all + ')' : ''}</button></div>`;
 };
 document.addEventListener('change', e => { if (e.target && e.target.id === 'lx-proauto') S('lo_pro', Object.assign(J('lo_pro', {}), { auto: e.target.checked })); });

 const loadQR = () => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/qrcode.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
 window.lxRefLink = (uid, shop) => APP + (shop ? 'connect/' : '') + '?ref=' + uid + (/^[A-Za-z.]{1,20}$/.test(first()) ? '&n=' + first() : '');   // a Malayalam name would make the QR too fine to scan
 function card(link, name, shop) {   // the picture to share or print: 1080 x 1350
  const q = window.qrcode(0, 'M'); q.addData(link); q.make(); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350;
  x.fillStyle = '#0F172A'; x.fillRect(0, 0, 1080, 1350); x.textAlign = 'center'; x.fillStyle = '#F97316'; x.font = '800 104px sans-serif'; x.fillText(shop ? 'LO Connect' : 'ListOut', 540, 160);
  x.fillStyle = '#fff'; x.font = '600 44px sans-serif'; x.fillText(shop ? 'ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന് കൊടുക്കാം' : 'ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന് കിട്ടും', 540, 240, 980);
  const n = q.getModuleCount(), z = Math.floor(720 / (n + 8)), w = z * (n + 8), l = (1080 - w) / 2, t = 300; x.fillStyle = '#fff'; x.fillRect(l, t, w, w); x.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(l + (k + 4) * z, t + (r + 4) * z, z, z);
  x.fillStyle = '#fff'; x.font = '700 48px sans-serif'; x.fillText(shop ? 'സ്കാൻ ചെയ്ത് ഷോപ്പിനെ ഫ്രീയായി ചേർക്കൂ' : 'സ്കാൻ ചെയ്ത് ഫ്രീയായി ചേരൂ', 540, t + w + 90, 980); x.font = '500 42px sans-serif'; x.fillStyle = '#FDBA74'; x.fillText((name || '') + ' ക്ഷണിക്കുന്നു', 540, t + w + 160, 980); return c;
 }
 window.lxRefer = async function (shop) {
  shop = shop === true; { const o = document.getElementById('lx-refer'); if (o) o.remove(); }
  if (!lxaDone()) { toast(T('Make your ListOut account first; then you get your own QR', 'ആദ്യം ListOut അക്കൗണ്ട് ഉണ്ടാക്കൂ, അപ്പോൾ സ്വന്തം QR കിട്ടും')); try { document.getElementById('login-modal').classList.add('open'); lxaMode('new'); } catch (e) { } return; }
  let uid = ''; try { uid = (await lxFb()).uid; await loadQR(); } catch (e) { toast(T('No internet – try again', 'ഇന്റർനെറ്റ് ഇല്ല, വീണ്ടും ശ്രമിക്കൂ')); return; }
  const link = lxRefLink(uid, shop), c = card(link, first(), shop), w = document.createElement('div'); w.id = 'lx-refer'; w.className = 'notranslate lx-notr';
  const msg = shop ? T(first() + ' invites your shop to LO Connect: electricians’ and plumbers’ lists come straight to you, so quotations and invoices go out fast. Free to start: ', 'നിങ്ങളുടെ ഷോപ്പിനെ ' + first() + ' LO Connect-ലേക്ക് ക്ഷണിക്കുന്നു. ഇലക്ട്രീഷ്യന്മാരുടെയും പ്ലംബർമാരുടെയും ലിസ്റ്റ് നേരെ കിട്ടും; ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന് കൊടുക്കാം. ഫ്രീയായി തുടങ്ങാം: ') + link : T(first() + ' invites you to ListOut: get quotations and invoices from shops fast. Say it, and the material list is ready. Free to join: ', first() + ' നിങ്ങളെ ListOut-ലേക്ക് ക്ഷണിക്കുന്നു. ഷോപ്പിൽ നിന്ന് ക്വട്ടേഷനും ഇൻവോയ്സും പെട്ടെന്ന് കിട്ടും. പറഞ്ഞാൽ മതി, മെറ്റീരിയൽ ലിസ്റ്റ് റെഡി. ഫ്രീയായി ചേരാം: ') + link;
  const list = () => { if (shop) { const Z = J('lo_sref_list', []); return Z.length ? Z.map(x => `<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="flex:1">🏪 ${lxEsc(x.n || '–')}</span><b>${x.ok ? '+' + nf(R.shop + (x.paid ? R.paid : 0)) : x.no ? T('not counted', 'എണ്ണിയില്ല') : T('being checked', 'പരിശോധിക്കുന്നു')}</b></div>`).join('') : `<div style="font-size:13.5px;color:#64748b">${T('No shop has joined through your QR yet.', 'നിങ്ങളുടെ QR വഴി ഷോപ്പുകൾ ഇതുവരെ ചേർന്നിട്ടില്ല.')}</div>`; } const L = J('lo_ref_list', []); return L.length ? L.map(x => `<div style="display:flex;gap:8px;padding:7px 0;border-bottom:1px solid #f1f5f9;font-size:14px"><span style="flex:1">${lxEsc(x.n || '–')}</span><b>${x.ok ? '+' + R.ref : x.no ? T('not counted', 'എണ്ണിയില്ല') : x.b ? T('being checked', 'പരിശോധിക്കുന്നു') : T('joined, no bill yet', 'ചേർന്നു, ബില്ല് ആയിട്ടില്ല')}</b></div>`).join('') : `<div style="font-size:13.5px;color:#64748b">${T('Nobody has joined through your QR yet.', 'നിങ്ങളുടെ QR വഴി ആരും ഇതുവരെ ചേർന്നിട്ടില്ല.')}</div>`; };
  w.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  w.innerHTML = `<div style="background:#fff;width:min(520px,100%);max-height:94vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px">
   <div style="display:flex;align-items:center;gap:8px"><b style="font-size:17px;flex:1">🤝 ${T('My QR: bring a friend', 'എന്റെ QR: സുഹൃത്തിനെ ചേർക്കൂ')}</b><button type="button" class="btn btn-sm btn-outline" data-x="1">✕</button></div>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px"><button type="button" class="btn ${shop ? 'btn-outline' : 'btn-primary'}" data-x="el">👷 ${T('Electrician', 'ഇലക്ട്രീഷ്യൻ')} +${R.ref}</button><button type="button" class="btn ${shop ? 'btn-primary' : 'btn-outline'}" data-x="sh">🏪 ${T('Shop', 'ഷോപ്പ്')} +${R.shop}</button></div>
   <img alt="QR" src="${c.toDataURL('image/png')}" style="display:block;width:min(300px,78%);margin:12px auto;border-radius:16px">
   <div style="display:grid;gap:8px"><a class="btn btn-primary btn-block" style="background:#16a34a;text-decoration:none;text-align:center" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">WhatsApp</a>
   <button type="button" class="btn btn-outline btn-block" data-x="img">🖼 ${T('Share or save the picture', 'ചിത്രം അയക്കുക / സേവ് ചെയ്യുക')}</button></div>
   <div style="font-size:13.5px;line-height:1.6;margin:12px 0"><b>${T('How it works', 'എങ്ങനെ')}</b><br>${shop ? `1. ${T('The shop owner scans it and makes the shop’s account in LO Connect.', 'ഷോപ്പുടമ സ്കാൻ ചെയ്ത് LO Connect-ൽ ഷോപ്പിന്റെ അക്കൗണ്ട് ഉണ്ടാക്കും.')}<br>2. ${T('The shop bills its first order that came through ListOut.', 'ListOut വഴി വന്ന ആദ്യ ഓർഡർ ഷോപ്പ് ബില്ലാക്കും.')}<br>3. ${T('ListOut checks it: you get ' + R.shop + ' points. Only the first one who brings a shop gets them.', 'ListOut പരിശോധിക്കും: നിങ്ങൾക്ക് ' + R.shop + ' പോയിന്റ്. ഒരു ഷോപ്പിനെ ആദ്യം കൊണ്ടുവരുന്നയാൾക്ക് മാത്രം.')}<br>4. ${T('When that shop takes a paid plan: ' + nf(R.paid) + ' points more.', 'ആ ഷോപ്പ് പെയ്ഡ് പ്ലാൻ എടുത്താൽ ' + nf(R.paid) + ' പോയിന്റ് കൂടി.')}` : `1. ${T('Your friend scans it with the phone camera and makes an account.', 'സുഹൃത്ത് ഫോൺ ക്യാമറയിൽ സ്കാൻ ചെയ്ത് അക്കൗണ്ട് ഉണ്ടാക്കും.')}<br>2. ${T('A shop bills his first order of 10 items or more.', 'അദ്ദേഹത്തിന്റെ 10 ഐറ്റമെങ്കിലുമുള്ള ആദ്യ ഓർഡർ ഷോപ്പ് ബില്ലാക്കും.')}<br>3. ${T('ListOut checks it: you get ' + R.ref + ' points, he gets ' + nf(LX_PT.welcome) + '.', 'ListOut പരിശോധിക്കും: നിങ്ങൾക്ക് ' + R.ref + ' പോയിന്റ്, അദ്ദേഹത്തിന് ' + nf(LX_PT.welcome) + '.')}<br>${T('Seven friends = one month of Pro.', '7 പേർ ചേർന്നാൽ ഒരു മാസം Pro.')}`}</div>
   <b style="font-size:14.5px">${shop ? T('Shops I brought', 'ഞാൻ ചേർത്ത ഷോപ്പുകൾ') : T('People I brought', 'ഞാൻ ചേർത്തവർ')}</b><div id="lx-ref-list">${list()}</div></div>`;
  document.body.appendChild(w);
  w.addEventListener('click', async e => {
   const b = e.target.closest('[data-x]'); if (e.target === w || (b && b.dataset.x === '1')) return w.remove(); if (!b) return; if (b.dataset.x === 'el') return lxRefer(); if (b.dataset.x === 'sh') return lxRefer(true);
   const f = await new Promise(ok => c.toBlob(z => ok(new File([z], 'ListOut QR ' + (first().replace(/[^\p{L}\p{M}\p{N} _-]/gu, '') || 'my') + '.png', { type: 'image/png' })), 'image/png'));
   try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (er) { if (er && er.name === 'AbortError') return; }
   const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  await sync(); const l = document.getElementById('lx-ref-list'); if (l) l.innerHTML = list();
 };
 try { const o = window.lxaSaveCard; if (typeof o === 'function') window.lxaSaveCard = function () { const r = o.apply(this, arguments); setTimeout(sync, 2500); return r; }; } catch (e) { }
 setTimeout(sync, 9000);
 window.lxRefSync = sync;
})();
