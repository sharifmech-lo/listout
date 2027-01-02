/* 📲 Install button (23 Dec 2026, owner): on the first screen and the home screen of every app – iPhone, Android phone, tablet, computer –
   until the app is on the home screen. <script src="lib/install.js" data-app="ListOut" data-at="after:header|in:#login-modal .modal-box"> */
(function () {
  const me = document.currentScript, APP = me.dataset.app || 'ListOut', AT = (me.dataset.at || 'after:header').split('|');
  if (window.claude || !/^https?:$/.test(location.protocol) || window.top !== window) return;
  const KEY = 'lo_inst_' + APP.replace(/\W/g, ''), UA = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ipad = ios && !/iphone|ipod/i.test(UA), and = /android/i.test(UA) || (navigator.userAgentData && navigator.userAgentData.platform === 'Android') || (!ios && /X11; Linux/.test(UA) && navigator.maxTouchPoints > 1), sam = /SamsungBrowser/i.test(UA), cri = ios && /CriOS/i.test(UA), inapp = ios && /FBAN|FBAV|Instagram|Snapchat|GSA\/|Line\//i.test(UA);
  const alone = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  let mine = false; try { if (/[?&]app=1\b/.test(location.search)) sessionStorage.setItem(KEY, '1'); mine = sessionStorage.getItem(KEY) === '1'; } catch (e) { }
  let EV = null, done = false;
  // which of the apps are on this phone, for the chooser page get/ (owner, 2 Jan 2027, 11:24 am): said by the app itself, the browser or the installing
  const HK = KEY.replace('lo_inst_', 'lo_has_'), say = v => { try { if (localStorage.getItem(HK) !== v) localStorage.setItem(HK, v); } catch (e) { } };
  if (alone() && (mine || APP === 'ListOut')) say('1');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); EV = e; window.lxInstallEv = e; if (!alone()) say('0'); draw(); });
  addEventListener('appinstalled', () => { done = true; EV = null; say('1'); try { localStorage.setItem(KEY, 'off'); } catch (e) { } clear(); });
  const hidden = () => { let v = ''; try { v = localStorage.getItem(KEY) || ''; } catch (e) { } if (done || (HAS && !alone())) return true;
    if (alone()) return mine || APP === 'ListOut' || v === 'off';   // LO Connect opened inside the ListOut window is not installed yet: the button stays, ✕ takes it away for good
    if (v === 'off') return !EV;                                     // installed before: in the browser it shows again only when the browser says it is not installed any more
    return +v > Date.now(); };
  const st = document.createElement('style');
  st.textContent = `.lo-inst{display:flex;align-items:center;gap:10px;margin:10px auto;max-width:680px;width:calc(100% - 24px);box-sizing:border-box;background:#13204a;color:#fff;border-radius:14px;padding:9px 9px 9px 14px;font:600 13.5px/1.35 Inter,system-ui,sans-serif;text-align:left}
.modal-box .lo-inst,.gate-box .lo-inst,.card .lo-inst,#gate .lo-inst{width:100%;margin:0 0 12px}.lo-inst>div{flex:1;min-width:0}.lo-inst b{display:block;font-size:14.5px}.lo-inst button{flex:none;border:0;cursor:pointer;font:800 15px Inter,system-ui,sans-serif}
.lo-inst .go{background:#f97316;color:#fff;border-radius:11px;padding:11px 18px;min-height:44px}.lo-inst .no{background:none;color:#cbd5e1;padding:8px 6px;font-size:16px}@media print{.lo-inst{display:none}}
#lo-inst-m{position:fixed;inset:0;z-index:2147483000;background:rgba(15,20,48,.65);display:flex;align-items:flex-end;justify-content:center;font-family:Inter,system-ui,sans-serif}#lo-inst-m>div{background:#fff;color:#13204a;width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:20px 18px 26px;box-sizing:border-box;max-height:90vh;overflow:auto}
#lo-inst-m ol{list-style:none;margin:12px 0 0;padding:0}#lo-inst-m li{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid #e5e9f3;font-size:15.5px;line-height:1.35}#lo-inst-m li i{flex:none;width:44px;height:44px;border-radius:12px;background:#eef2fb;display:grid;place-items:center;font-style:normal;font-size:22px;font-weight:800}#lo-inst-m li small{display:block;color:#5a6788;font-size:13px}
#lo-inst-m .b{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:13px;padding:13px;font:800 15.5px Inter,system-ui,sans-serif;margin-top:12px;background:#f97316;color:#fff;cursor:pointer}#lo-inst-m .b.g{background:#eef2fb;color:#13204a}`;
  const share = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1d6ff2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 11H5v10h14V11h-2"/></svg>';
  // English unless Malayalam was chosen (owner, 28 Dec 2026)
  const ML = () => { try { return (localStorage.getItem('loscan.lang') && /\/scan\//.test(location.pathname) ? localStorage.getItem('loscan.lang') : localStorage.getItem('lo_lang')) === 'ml'; } catch (e) { return false; } };
  const li = (i, en, ml) => `<li><i>${i}</i><span>${en}${ML() ? `<small>${ml}</small>` : ''}</span></li>`;
  function sheet(stay) {
    const o = document.createElement('div'); o.id = 'lo-inst-m'; o.className = 'notranslate lx-notr lc-notr';
    // iPhone Chrome: the page's own Share button is in the address bar, top right. "Share Chrome" in the ••• menu sends the App Store link and has no Add to Home Screen (owner's photo, 30 Dec 2026)
    // opened from WhatsApp on an iPhone (owner's photo, 1 Jan 2027): WhatsApp's own browser looks like Safari but has no Add to Home Screen – the 🧭 at the bottom right opens real Safari
    const wa = ios && !inapp && !cri && !alone() ? li('🧭', 'Opened from WhatsApp? First tap the <b>compass 🧭</b> at the bottom right – the page opens in Safari', 'WhatsApp-ൽ നിന്നാണോ തുറന്നത്? ആദ്യം താഴെ വലത്തുള്ള <b>കോമ്പസ് 🧭</b> തൊടുക – പേജ് Safari-യിൽ തുറക്കും') : '';
    const steps = wa + (inapp ? li('🧭', 'Open this page in <b>Safari</b> first (••• → Open in browser)', 'ആദ്യം ഈ പേജ് Safari-യിൽ തുറക്കുക (••• → Open in browser)') : '') + (cri ? li(share, 'Tap the <b>Share button at the top right, in the address bar</b> – not “Share Chrome” in the ••• menu', 'മുകളിൽ വലത്ത്, അഡ്രസ്സ് ബാറിലുള്ള Share ബട്ടൺ അമർത്തുക. ••• മെനുവിലെ “Share Chrome” അല്ല') + li('＋', 'Scroll down and tap <b>Add to Home Screen</b>', 'താഴേക്ക് നീക്കി Add to Home Screen അമർത്തുക') + li('✓', 'Tap <b>Add</b>', 'Add അമർത്തുക')
      : ios ? li(share, `Tap the <b>Share button</b> ${ipad ? 'at the top right' : 'at the bottom'} of the browser${ipad ? '' : ' (not there? Tap <b>•••</b> first, then Share)'}`, `ബ്രൗസറിന്റെ ${ipad ? 'മുകളിലെ' : 'താഴത്തെ'} Share ബട്ടൺ അമർത്തുക${ipad ? '' : ' (കാണുന്നില്ലെങ്കിൽ ആദ്യം ••• അമർത്തുക, പിന്നെ Share)'}`) + li('＋', 'Scroll down and tap <b>Add to Home Screen</b>', 'താഴേക്ക് നീക്കി Add to Home Screen അമർത്തുക') + li('✓', 'Tap <b>Add</b>', 'Add അമർത്തുക')
      : and && sam ? li('≡', 'Tap the <b>≡</b> menu at the bottom right', 'താഴെ വലത്തുള്ള ≡ അമർത്തുക') + li('＋', 'Tap <b>Add page to</b> → <b>Home screen</b>', 'Add page to → Home screen അമർത്തുക') + li('✓', 'Tap <b>Add</b>', 'Add അമർത്തുക')
      : and ? li('⋮', 'Tap the <b>⋮</b> menu at the top right', 'മുകളിൽ വലത്തുള്ള ⋮ അമർത്തുക') + li('＋', 'Tap <b>Install app</b> or <b>Add to Home screen</b>', 'Install app അല്ലെങ്കിൽ Add to Home screen അമർത്തുക') + li('✓', 'Tap <b>Install</b>', 'Install അമർത്തുക')
      : li('⤓', 'Click the <b>Install</b> icon at the right end of the address bar', 'അഡ്രസ്സ് ബാറിന്റെ വലത്തെ അറ്റത്തുള്ള Install ഐക്കൺ അമർത്തുക'))
      + (ios && /shop=/.test(Q) ? li('▦', 'Open the app from its icon and <b>scan the shop’s QR once more</b> in it', 'ഐക്കണിൽ നിന്ന് ആപ്പ് തുറന്ന്, അതിൽ ഷോപ്പിന്റെ QR ഒന്നുകൂടി സ്കാൻ ചെയ്യുക') : '');
    o.innerHTML = `<div><b style="font-size:19px">📲 Install ${APP}</b><ol>${steps}</ol>${and && !stay ? '<button class="b" data-c="1">Open in Chrome to install</button>' : ''}${cri || inapp ? `<a class="b" style="text-decoration:none" href="x-safari-${location.origin + location.pathname}?${Q || 'inst=1'}">🧭 ${ML() ? 'Safari-യിൽ തുറക്കുക (എളുപ്പം)' : 'Open in Safari (easier)'}</a>` : ''}<button class="b g" data-x="1">OK</button></div>`;
    o.addEventListener('click', e => { if (e.target === o || e.target.dataset.x) o.remove(); if (e.target.dataset.c) { o.remove(); chrome(); } }); document.body.appendChild(o);
  }
  // the browser itself says whether this app is on the phone / tablet already (Android Chrome)
  let HAS = false; const look = async () => { try { const L = navigator.getInstalledRelatedApps ? await navigator.getInstalledRelatedApps() : []; HAS = L.length > 0; if (HAS) say('1'); if (HAS && !alone()) clear(); } catch (e) { } }; look();
  function has() {
    const o = document.createElement('div'); o.id = 'lo-inst-m'; o.className = 'notranslate lx-notr lc-notr';
    o.innerHTML = `<div><b style="font-size:19px">✅ ${APP} is already installed</b><ol>${li('⌂', 'Open it from its icon: home screen, or swipe up to see all apps', 'ഹോം സ്ക്രീനിലോ എല്ലാ ആപ്പുകളുടെ ലിസ്റ്റിലോ ഉള്ള ഐക്കണിൽ നിന്ന് തുറക്കുക')}</ol><button class="b g" data-x="1">OK</button></div>`;
    o.addEventListener('click', e => { if (e.target === o || e.target.dataset.x) o.remove(); }); document.body.appendChild(o);
  }
  let Q = '';   // what the shop's QR said (shop, who): goes along when the page is opened again in Chrome
  function chrome() { location.href = 'intent://' + location.host + location.pathname + (Q ? '?' + Q : '') + '#Intent;scheme=https;package=com.android.chrome;end'; }
  async function go() {
    if (EV) { const e = EV; EV = null; window.lxInstallEv = null; try { e.prompt(); const r = await e.userChoice; if (r && r.outcome === 'accepted') { done = true; clear(); } } catch (x) { sheet(true); } return; }
    await look(); if (HAS && !alone()) { has(); return; }
    if (and && alone()) { chrome(); return; }                         // opened inside another app's window: only the browser itself can install
    sheet(!and || (/Chrome\//.test(UA) && !/; wv\)/.test(UA)));
  }
  function clear() { document.querySelectorAll('.lo-inst').forEach(x => x.remove()); }
  function draw() {
    if (hidden()) return clear(); if (!st.isConnected) document.head.appendChild(st);
    AT.forEach((a, k) => { const c = a.indexOf(':'), how = a.slice(0, c), t = document.querySelector(a.slice(c + 1)); if (!t || document.querySelector('.lo-inst[data-k="' + k + '"]')) return;
      const d = document.createElement('div'); d.className = 'lo-inst notranslate no-print'; d.dataset.k = k;
      d.classList.add('lx-notr', 'lc-notr'); d.innerHTML = `<div><b>📲 ${APP}</b>${ML() ? 'ഹോം സ്ക്രീനിൽ ഇടാം' : 'Add to Home screen'}</div><button type="button" class="go">Install</button><button type="button" class="no" aria-label="Close">✕</button>`;
      d.querySelector('.go').onclick = go; d.querySelector('.no').onclick = () => { try { localStorage.setItem(KEY, alone() ? 'off' : String(Date.now() + 864e5)); } catch (e) { } clear(); };
      how === 'after' ? t.after(d) : how === 'before' ? t.before(d) : t.prepend(d); });
  }
  /* The shop's QR was scanned (owner, 29 Dec 2026, 6:35 pm): the app is installed first, no form and no sign-in page before it.
     …?inst=1&shop=CODE opens it by itself; loInstallFirst('shop=CODE&who=pro') from a page. A browser lets nobody install without one tap. */
  function first(q) {
    if (alone() || document.getElementById('lo-inst-1')) return; Q = 'inst=1' + (q ? '&' + q : ''); if (!st.isConnected) document.head.appendChild(st);
    const o = document.createElement('div'); o.id = 'lo-inst-1'; o.className = 'notranslate lx-notr lc-notr no-print'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Install ' + APP);
    o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:#13204a;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px 20px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif;overflow:auto';
    const ic = document.querySelector('link[rel="apple-touch-icon"]'), B = 'display:block;width:100%;max-width:360px;border:0;border-radius:16px;padding:18px;font:800 20px Inter,system-ui,sans-serif;cursor:pointer;';
    const paint = m => { o.innerHTML = `${ic ? `<img src="${ic.href}" alt="" width="104" height="104" style="border-radius:24px;background:#fff">` : ''}<div style="font-size:28px;font-weight:800;margin-top:16px">${APP}</div>`
      + (m === 'done' ? '<div style="font-size:19px;font-weight:700;margin:12px 0 22px;line-height:1.45">✅ Installed<br>ഇൻസ്റ്റാൾ ആയി</div><div style="font-size:16px;line-height:1.5;color:#dbe4ff;max-width:340px;margin-bottom:22px">Open it from its icon on the home screen.<br>ഹോം സ്ക്രീനിലെ ഐക്കണിൽ തൊട്ട് തുറക്കുക.</div>'
        : m === 'has' ? '<div style="font-size:19px;font-weight:700;margin:12px 0 22px;line-height:1.45">✅ Already on this phone<br>ഈ ഫോണിൽ ആപ്പ് ഉണ്ട്</div><div style="font-size:16px;line-height:1.5;color:#dbe4ff;max-width:340px;margin-bottom:22px">Open it from its icon.<br>ഐക്കണിൽ തൊട്ട് തുറക്കുക.</div>'
        : `<div style="font-size:17px;margin:8px 0 24px;color:#dbe4ff;line-height:1.5">Install the app. It is free.<br>ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക. ഫ്രീയാണ്.</div><button type="button" data-g="1" style="${B}background:#f97316;color:#fff">📲 Install · ഇൻസ്റ്റാൾ</button>`)
      + `<button type="button" data-n="1" style="background:none;border:0;color:#cbd5e1;font:600 15px Inter,system-ui,sans-serif;margin-top:18px;padding:12px;min-height:44px;cursor:pointer;text-decoration:underline">${m ? 'Continue here · ഇവിടെ തുടരുക' : 'Not now, continue here · ഇപ്പോൾ വേണ്ട'}</button>`; };
    paint(''); look().then(() => { if (HAS) paint('has'); }); addEventListener('appinstalled', () => paint('done'));
    o.addEventListener('click', async e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.n) { o.remove(); return; }
      t.disabled = true; for (let i = 0; i < 12 && !EV && !ios; i++) await new Promise(r => setTimeout(r, 250));   // the browser may need a moment before it can install
      t.disabled = false; go(); });
    document.body.appendChild(o);
  }
  window.loInstallFirst = first;
  const boot = () => { const u = new URLSearchParams(location.search); if (u.get('inst') === '1') { const q = ['shop', 'who'].filter(k => /^\w{2,12}$/.test(u.get(k) || '')).map(k => k + '=' + u.get(k)).join('&'); first(q); ['inst', 'shop', 'who'].forEach(k => u.delete(k)); try { history.replaceState(history.state, '', location.pathname + (u.toString() ? '?' + u : '') + location.hash); } catch (e) { } }
     draw(); setInterval(draw, 1500); };             // sign-in screens are drawn again and again
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})();
