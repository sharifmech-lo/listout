/* 📷 Find by photo (owner, 31 Dec 2026, 7:20 pm: "like Google Lens: show the object, it is identified, searched, and where it can be bought").
   A photo → our Worker (/see) says what it is → the ListOut items that match (size, + Add) and "Where can I buy?" for that name.
   The button shows only when the Worker can do it. The photo is made small here, sent once and not kept. No sure answer: the photo itself can be sent to a shop. */
(function () {
  if (window.LX_INSHOP || window.claude) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ml = () => { try { return (localStorage.getItem('lo_lang') || 'en') === 'ml'; } catch (e) { return false; } }, T = (en, m) => ml() ? m : en;
  const url = () => { let u = ''; try { u = localStorage.getItem('lo_voice_url') || ''; } catch (e) { } try { return (u || LX_VOICE_URL).replace(/\/+$/, ''); } catch (e) { return ''; } };
  async function call(path, body, ms) {
    await lxFb(); const a = LXFB && LXFB.auth; if (!a || !a.currentUser) throw new Error(T('Please sign in first', 'ആദ്യം സൈൻ ഇൻ ചെയ്യുക'));
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms); try {
      const r = await fetch(url() + path, { method: 'POST', signal: ac.signal, headers: { Authorization: 'Bearer ' + await a.currentUser.getIdToken(), 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.msg || T('Photo search did not answer', 'ഫോട്ടോ സെർച്ച് മറുപടി തന്നില്ല')); e.st = r.status; throw e; } return j;
    } catch (e) { if (e.st || !/abort|fetch|network|load failed/i.test(e.name + ' ' + e.message)) throw e; throw new Error(T('No answer. Check the internet and try again.', 'മറുപടി കിട്ടിയില്ല. ഇന്റർനെറ്റ് നോക്കി വീണ്ടും ശ്രമിക്കുക.')); } finally { clearTimeout(t); }
  }
  async function small(f) {
    const u = URL.createObjectURL(f); try {
      const i = await new Promise((ok, no) => { const x = new Image(); x.onload = () => ok(x); x.onerror = () => no(new Error(T('This photo could not be opened', 'ഈ ഫോട്ടോ തുറക്കാനായില്ല'))); x.src = u; });
      const s = Math.min(1, 1024 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .82);
    } finally { setTimeout(() => URL.revokeObjectURL(u), 3000); }
  }
  // ListOut items for what was seen: full name first, then the kind; brand and size only when they were read on the object
  function items(R) {
    const out = [], seen = new Set(), z = R.size || ''; if (typeof v47Search !== 'function') return out;
    for (const q of [].concat(...R.guesses.map(g => [g.name, g.kind]))) { if (!q || out.length >= 6) continue; let L = []; try { L = v47Search(q); } catch (e) { } for (const x of L.filter(x => x.kind === 'item').slice(0, 3)) if (!seen.has(x.e.name) && out.length < 6) { seen.add(x.e.name); const s = (x.e.sizes || []).find(v => z && String(v).toLowerCase().replace(/\s/g, '') === z.toLowerCase().replace(/\s/g, '')); out.push({ e: x.e, size: s || x.size || '' }); } }
    // near names are left out when an item with all the words is there; without one, only those of the same kind (its last word) stay
    const W = t => String(t || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 1).map(w => w.replace(/s$/, '')), has = (x, L) => { const n = W(x.e.name + ' ' + (x.e.group || '')); return L.length && L.every(w => n.includes(w)); };
    const g = R.guesses[0], full = out.filter(x => has(x, W(g.name))), kind = out.filter(x => has(x, W(g.kind || g.name))), last = out.filter(x => has(x, W(g.kind || g.name).slice(-1)));
    return [...new Set([...full, ...kind, ...(full.length + kind.length ? [] : last)])].slice(0, 4);
  }
  let box = null, IMG = '', run = 0;
  const close = () => { run++; if (box) box.remove(); box = null; IMG = ''; };
  function shell(h) {
    if (!box) { box = document.createElement('div'); box.id = 'pf'; box.className = 'lx-notr notranslate'; document.body.appendChild(box); box.addEventListener('click', click); }
    box.innerHTML = `<div class="pf-s" role="dialog" aria-label="Find by photo"><div class="pf-t"><b>📷 ${T('Find by photo', 'ഫോട്ടോ വെച്ച് കണ്ടുപിടിക്കാം')}</b><button type="button" data-p="x" aria-label="Close">✕</button></div>${IMG ? `<img src="${IMG}" alt="">` : ''}${h}</div>`;
  }
  let HITS = [], NAME = '';
  const again = () => `<div class="pf-b"><button type="button" data-p="new">📷 ${T('Another photo', 'വേറെ ഫോട്ടോ')}</button><button type="button" data-p="send">💬 ${T('Send the photo to a shop', 'ഫോട്ടോ ഷോപ്പിന് അയക്കാം')}</button></div>`;
  function show(R) {
    if (!R.item) return shell(`<div class="pf-n">${T('This does not look like something an electrical, plumbing or hardware shop sells. Take the object alone, close, in good light.', 'ഇത് ഇലക്ട്രിക്കൽ, പ്ലംബിംഗ്, ഹാർഡ്‌വെയർ ഷോപ്പിലെ സാധനമായി തോന്നുന്നില്ല. സാധനം മാത്രം, അടുത്ത്, നല്ല വെളിച്ചത്തിൽ എടുക്കുക.')}</div>` + again());
    HITS = items(R); const g = R.guesses[0], low = R.sure < 70, sub = [R.brand, R.code, R.size || (R.size_guess ? T('about ', 'ഏകദേശം ') + R.size_guess : '')].filter(Boolean).join(' · '); NAME = [R.brand, g.name, R.size].filter(Boolean).join(' ');
    shell(`<div class="pf-g"><small>${low ? T('Not sure. It may be', 'ഉറപ്പില്ല. ഇതാകാം') : T('This looks like', 'ഇത്')}</small><b>${esc(g.name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}${R.ml && ml() ? `<span>${esc(R.ml)}</span>` : ''}${low && R.tip ? `<span class="pf-tip">💡 ${esc(R.tip)}</span>` : ''}</div>
      ${window.lxWhereToBuy ? `<button type="button" class="pf-m" data-p="buy">📍 ${T('Where can I buy it?', 'ഇത് എവിടെ കിട്ടും?')}</button>` : ''}
      ${R.guesses.length > 1 ? `<div class="pf-h">${T('Or is it', 'അല്ലെങ്കിൽ ഇതാണോ')}</div><div class="pf-c">${R.guesses.slice(1).map((x, i) => `<button type="button" data-p="g${i + 1}">${esc(x.name)}</button>`).join('')}</div>` : ''}
      ${HITS.length ? `<div class="pf-h">${T('In ListOut: tap to add to the list', 'ListOut-ൽ: ലിസ്റ്റിൽ ചേർക്കാൻ തൊടുക')}</div>${HITS.map((x, i) => `<button type="button" class="pf-i" data-p="i${i}"><span><b>${esc(x.e.name)}${x.size ? ' • ' + esc(x.size) : ''}</b><small>${esc(x.e.group || '')}</small></span><i>＋</i></button>`).join('')}` : `<div class="pf-n">${T('No ListOut item has this name yet.', 'ഈ പേരിൽ ListOut-ൽ ഐറ്റം ഇല്ല.')}</div>`}
      <div class="pf-h">${T('Wrong? Type the name', 'തെറ്റാണോ? പേര് എഴുതുക')}</div><form class="pf-f"><input type="search" data-no-mic="1" value="${esc(g.name)}" aria-label="Name"><button type="submit">🔍</button></form>${again()}
      <div class="pf-s2">${T('The computer can be wrong. Check the size and brand on the object.', 'കമ്പ്യൂട്ടറിന് തെറ്റാം. സൈസും ബ്രാൻഡും സാധനത്തിൽ നോക്കി ഉറപ്പാക്കുക.')}${R.left != null && R.left <= 5 ? ` ${T('Photo searches left this month:', 'ഈ മാസം ബാക്കി ഫോട്ടോ സെർച്ച്:')} ${R.left}` : ''}</div>`);
    box.querySelector('.pf-f').onsubmit = ev => { ev.preventDefault(); const v = box.querySelector('.pf-f input').value.trim(); if (v) show({ item: true, guesses: [{ name: v, kind: '' }], brand: '', code: '', size: '', sure: 100 }); };
    show.R = R;
  }
  async function start(f) {
    const n = ++run; try { IMG = await small(f); } catch (e) { return toast(e.message); }
    shell(`<div class="pf-n">⏳ ${T('Looking at the photo…', 'ഫോട്ടോ നോക്കുന്നു…')}</div>`);
    try { const R = await call('/see', { img: IMG.split(',')[1], app: 'listout' }, 45000); if (box && n === run) show(R); }
    catch (e) { if (box && n === run) shell(`<div class="pf-n">${esc(e.message)}</div>` + again()); }
  }
  function pick() { IMG = ''; run++; shell(`<div class="pf-n">${T('Take the object alone, close, in good light. Show any writing on it.', 'സാധനം മാത്രം, അടുത്ത്, നല്ല വെളിച്ചത്തിൽ. അതിലെ എഴുത്ത് കാണണം.')}</div><button type="button" class="pf-m" data-p="cam">📷 ${T('Take a photo', 'ഫോട്ടോ എടുക്കുക')}</button><div class="pf-b"><button type="button" data-p="gal">🖼 ${T('From gallery', 'ഗാലറിയിൽ നിന്ന്')}</button></div><div class="pf-s2">${T('The photo is read by a computer service only to find the item. It is not kept.', 'സാധനം കണ്ടുപിടിക്കാൻ മാത്രമാണ് ഫോട്ടോ കമ്പ്യൂട്ടർ സർവീസിലേക്ക് പോകുന്നത്. അവിടെ സൂക്ഷിക്കില്ല.')}</div>`); }
  function file(cam) { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; if (cam) i.capture = 'environment'; i.style.display = 'none'; i.onchange = () => { const f = i.files[0]; i.remove(); if (f) start(f); }; document.body.appendChild(i); i.click(); }
  async function send() {
    const t = T('Hello, do you have this item? Please tell the price.', 'നമസ്കാരം, ഈ സാധനം ഉണ്ടോ? വില പറയാമോ?') + '\n' + T('Sent from ListOut', 'ListOut-ൽ നിന്ന്'), f = new File([await (await fetch(IMG)).blob()], 'item.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: t }); } catch (e) { } return; }
    const a = document.createElement('a'); a.href = IMG; a.download = 'item.jpg'; a.click(); toast(T('Photo saved. Send it on WhatsApp.', 'ഫോട്ടോ സേവ് ചെയ്തു. വാട്സപ്പിൽ അയക്കുക.'));
  }
  function click(ev) {
    if (ev.target === box) return close(); const b = ev.target.closest('[data-p]'); if (!b) return; const p = b.dataset.p;
    if (p === 'x') close(); else if (p === 'new') pick(); else if (p === 'cam') file(true); else if (p === 'gal') file(false); else if (p === 'send') send();
    else if (p === 'buy') { const q = NAME; close(); lxWhereToBuy(q); }
    else if (p[0] === 'g') { const R = show.R, k = +p.slice(1), L = R.guesses.slice(); L.unshift(L.splice(k, 1)[0]); show({ ...R, guesses: L, sure: 100, ml: '' }); }
    else if (p[0] === 'i') { const x = HITS[+p.slice(1)]; if (x) { close(); v47QuickAdd(x.e, x.size); } }
  }
  window.lxPhotoFind = pick;
  const st = document.createElement('style');
  st.textContent = `#pf{position:fixed;inset:0;z-index:8900;background:rgba(15,23,42,.55);display:flex;justify-content:center;align-items:flex-end}#pf .pf-s{background:#f8fafc;color:#0f172a;width:100%;max-width:560px;max-height:94%;overflow:auto;box-sizing:border-box;border-radius:20px 20px 0 0;padding:14px 14px calc(24px + env(safe-area-inset-bottom,0px));font:15px/1.45 system-ui,-apple-system,sans-serif}
#pf .pf-t{display:flex;justify-content:space-between;align-items:center;font-size:18px}#pf .pf-t button{border:0;background:none;font-size:20px;padding:8px 10px;color:#334155}#pf img{display:block;max-width:100%;max-height:210px;margin:6px auto 10px;border-radius:14px}
#pf .pf-g{background:#fff;border:1.5px solid #e2e8f0;border-radius:14px;padding:11px 13px}#pf .pf-g small{color:#475569;font-size:13px;display:block}#pf .pf-g b{font-size:20px;line-height:1.25;display:block}#pf .pf-g span{display:block;color:#334155;font-size:14px;margin-top:3px}#pf .pf-g .pf-tip{color:#9a3412}
#pf .pf-m{width:100%;margin-top:10px;border:0;border-radius:14px;background:#c2410c;color:#fff;font:800 16.5px system-ui;padding:14px}#pf .pf-h{font-weight:800;margin:14px 0 6px;font-size:14px}#pf .pf-c,#pf .pf-b{display:flex;flex-wrap:wrap;gap:8px}#pf .pf-c button,#pf .pf-b button{border:1.5px solid #cbd5e1;background:#fff;color:#0f172a;border-radius:12px;padding:10px 12px;font:700 14px system-ui}
#pf .pf-b{margin-top:14px}#pf .pf-b button{flex:1 1 40%}#pf .pf-i{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:#fff;border:1.5px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-bottom:7px;color:#0f172a;font:15px system-ui}#pf .pf-i span{flex:1;min-width:0}#pf .pf-i small{display:block;color:#475569;font-size:12.5px}#pf .pf-i i{font-style:normal;font-weight:900;font-size:20px;color:#c2410c}
#pf .pf-f{display:flex;gap:8px}#pf .pf-f input{flex:1;min-width:0;padding:11px 12px;border:1.5px solid #cbd5e1;border-radius:12px;font-size:16px;background:#fff;color:#0f172a}#pf .pf-f button{border:0;border-radius:12px;background:#16213d;color:#fff;font-size:18px;width:52px}#pf .pf-n{color:#334155;padding:8px 2px}#pf .pf-s2{color:#475569;font-size:13px;margin-top:12px}`;
  document.head.appendChild(st);
  // the button beside the microphone, only when the Worker has /see (asked once a day; every hour while it has not)
  function btn() { const s = document.querySelector('#v47-search .v47-sbox'); if (!s || document.getElementById('pf-btn')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'pf-btn'; b.className = 'v47-mic'; b.title = T('Find by photo', 'ഫോട്ടോ വെച്ച് കണ്ടുപിടിക്കാം'); b.setAttribute('aria-label', b.title); b.textContent = '📷'; b.onclick = pick; s.insertBefore(b, document.getElementById('v47-paste')); }
  async function check() {
    if (!url()) return; let m = null; try { m = JSON.parse(localStorage.getItem('lo_see') || 'null'); } catch (e) { }
    if (m && m.on) btn(); if (m && Date.now() - m.at < (m.on ? 864e5 : 36e5)) return;
    let on = 0; try { await call('/see/status', {}, 12000); on = 1; } catch (e) { if (e.st !== 404) return; }
    try { localStorage.setItem('lo_see', JSON.stringify({ on, at: Date.now() })); } catch (e) { } const b = document.getElementById('pf-btn'); if (on) btn(); else if (b) b.remove();
  }
  window.lxPhotoCheck = check; setTimeout(() => check().catch(() => { }), 6000);
})();
