/* 🎤 Voice search for LO Connect and ListOut Vendors (owner, 25 Dec 2026: "voice search in every Connect and every Vendors,
   the same way as ListOut"). A 🎤 sits in every search box. Item searches hear Malayalam and English mixed (the phone's own
   voice) and turn it into item words with ListOut's voice reader (പിവിസി പൈപ്പ് ഒരു ഇഞ്ച് → pvc pipe 1"); the app's own search
   then filters the shop's or vendor's own items, so only what they deal in is found. Name / phone / place searches are put in as heard.
   No voice service on the phone: the keyboard's 🎤 is suggested. */
(function () {
  if (window.LOVS) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[^/]*$/, '') || '../lib/';
  const EXTRA = '#en-q,#dl-q,#de-q,#ps-q';
  const ITEM = /item|product|size|price list|pipe|elbow|wire|cpvc|\bpvc\b|ഐറ്റ|പ്രൈസ്|സൈസ്|ഉൽപ്പന്ന|സാധന/i;
  const ITEM_IDS = /^(p-search|sk-q|sc-q|skf-q|skc-q|pl-q|en-q|dl-q|sk2-q|p-q|de-q|sr-q|ps-q|pp-q)$/;
  let LP = null, rec = null, cur = null;
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = BASE + src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.appendChild(s); });
  const reader = () => LP || (LP = (async () => { if (!window.LOV) await load('lo-voice.js'); if (!window.LOVDATA) await load('voice-cat.js'); if (!window.LOV.__set) { LOV.set(LOVDATA); LOV.__set = 1; } return LOV; })().catch(e => { LP = null; throw e; }));
  const isItem = el => ITEM_IDS.test(el.id || '') || ITEM.test((el.placeholder || '') + ' ' + (el.getAttribute('aria-label') || '')) || el.matches(EXTRA);
  const langOf = el => { try { return localStorage.getItem(isItem(el) ? 'lovs_item' : 'lovs_name') || (isItem(el) ? 'ml' : 'en'); } catch (e) { return isItem(el) ? 'ml' : 'en'; } };
  const setLang = (el, l) => { try { localStorage.setItem(isItem(el) ? 'lovs_item' : 'lovs_name', l); } catch (e) { } };

  const css = document.createElement('style');
  css.textContent = `.lovs-w{position:relative}.lovs-w>input{width:100%;padding-right:44px!important;box-sizing:border-box}
.lovs-b{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:50%;background:transparent;font-size:19px;line-height:36px;padding:0;cursor:pointer;z-index:2}
.lovs-b.on{background:#ef4444;animation:lovsp 1s infinite}@keyframes lovsp{50%{opacity:.6}}
#lovs-p{position:fixed;left:10px;right:10px;top:10px;z-index:99999;background:#0f172a;color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:600 15px/1.35 Inter,system-ui,sans-serif}
#lovs-p .h{display:flex;gap:8px;align-items:center}#lovs-p .d{width:12px;height:12px;border-radius:50%;background:#ef4444;animation:lovsp 1s infinite;flex:0 0 auto}
#lovs-p .t{flex:1}#lovs-p button{border:0;border-radius:10px;padding:7px 10px;font:800 13px system-ui;cursor:pointer}#lovs-p .l{background:#334155;color:#fff}#lovs-p .x{background:#fff;color:#0f172a}
#lovs-p .s{margin-top:6px;color:#cbd5e1;font-weight:500;min-height:1.3em}`;
  document.head.appendChild(css);

  function attach(el) {
    if (el.dataset.lovs || el.dataset.noMic != null) return;
    el.dataset.lovs = '1';
    const p = el.parentElement; if (!p) return;
    let w = p;
    if (!p.classList.contains('lovs-w')) {
      const cs = getComputedStyle(el);
      w = document.createElement('span'); w.className = 'lovs-w';
      w.style.display = cs.display === 'inline' || cs.display === 'inline-block' ? 'inline-block' : 'block';
      const pf = /flex/.test(getComputedStyle(p).display);
      w.style.flex = pf && cs.flexGrow === '0' ? '1 1 0%' : cs.flex; w.style.minWidth = '0';
      if (el.style.width && el.style.width !== '100%') { w.style.width = el.style.width; }
      if (el.style.margin) { w.style.margin = el.style.margin; el.style.margin = '0'; }
      if (el.style.marginTop) { w.style.marginTop = el.style.marginTop; el.style.marginTop = '0'; }
      p.insertBefore(w, el); w.appendChild(el);
    }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lovs-b'; b.textContent = '🎤'; b.title = 'Speak to search'; b.setAttribute('aria-label', 'Speak to search');
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); start(el, b); });
    w.appendChild(b);
  }
  function scan(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('input[type="search"],' + EXTRA).forEach(attach);
  }

  const pill = () => { let o = document.getElementById('lovs-p'); if (!o) { o = document.createElement('div'); o.id = 'lovs-p'; document.body.appendChild(o); } return o; };
  const hide = () => { const o = document.getElementById('lovs-p'); if (o) o.remove(); document.querySelectorAll('.lovs-b.on').forEach(x => x.classList.remove('on')); };
  const live = el => (el && el.isConnected) ? el : (el && el.id ? document.getElementById(el.id) : null);
  function put(el, text) {
    const t = live(el); if (!t) return;
    t.removeAttribute('readonly'); t.focus({ preventScroll: true });
    t.dispatchEvent(new Event('beforeinput', { bubbles: true }));   // counts as typed, so the anti-autofill guard keeps it
    t.value = text;
    ['input', 'keyup', 'change'].forEach(k => t.dispatchEvent(new Event(k, { bubbles: true })));
  }
  async function words(el, said) {
    said = String(said || '').trim(); if (!said || !isItem(el)) return said;
    try {
      const L = await reader(), q = L.query(said), x = (q.x || []).filter(w => /^[a-z0-9.\/"-]+$/i.test(w));
      const out = [...q.W, q.size, q.brand].concat(x).filter(Boolean).join(' ');
      return out || said;
    } catch (e) { return said; }
  }
  function stop() { const r = rec; rec = null; if (r) { try { r.stop(); } catch (e) { } } }
  function keyMic(el, why) {
    hide(); const t = live(el); if (t) { t.focus(); }
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const o = pill(); o.innerHTML = `<div class="h"><div class="t">🎙 ${why ? why + '. ' : ''}${ios ? 'Tap the 🎙 at the bottom right of the keyboard and speak.' : 'Tap the 🎤 on your keyboard and speak.'} Malayalam works too.</div><button class="x">OK</button></div>`;
    o.querySelector('.x').onclick = hide; setTimeout(hide, 8000);
  }
  function start(el, btn) {
    if (rec) { const same = cur === el; stop(); if (same) return; }
    if (!SR) return keyMic(el, 'Voice is not available in this browser');
    if (isItem(el)) reader().catch(() => { });
    cur = el; let said = '', heard = false, lang = langOf(el), done = false;
    const o = pill();
    const draw = interim => { o.innerHTML = `<div class="h"><div class="d"></div><div class="t">Listening (${lang === 'ml' ? 'Malayalam + English' : 'English'})…</div><button class="l">${lang === 'ml' ? 'EN' : 'മല'}</button><button class="x">Done</button></div><div class="s">${(said + ' ' + (interim || '')).trim().replace(/[<>&]/g, '') || (isItem(el) ? 'e.g. പിവിസി പൈപ്പ് ഒരു ഇഞ്ച് · elbow 3/4 supreme' : 'Say the name')}</div>`;
      o.querySelector('.x').onclick = () => { finish(); };
      o.querySelector('.l').onclick = () => { lang = lang === 'ml' ? 'en' : 'ml'; setLang(el, lang); stop(); go(); }; };
    const finish = async () => { if (done) return; done = true; stop(); hide(); const t = await words(el, said); if (t) put(el, t); };
    const go = () => {
      const r = new SR(); rec = r; r.lang = lang === 'ml' ? 'ml-IN' : 'en-IN'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      r.onaudiostart = () => { heard = true; };
      r.onresult = ev => { if (rec !== r) return; let fin = '', mid = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) fin += ' ' + x[0].transcript; else mid += ' ' + x[0].transcript; } if (fin.trim()) { said = (said + ' ' + fin).trim(); r._f = 1; } draw(mid); };
      r.onerror = ev => { if (rec !== r) return; if (ev.error === 'no-speech' || ev.error === 'aborted') return; rec = null; done = true; keyMic(el, ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'The microphone is blocked for this app' : ev.error === 'language-not-supported' ? 'This voice language is not on the phone' : 'Voice did not start'); };
      r.onend = () => { if (rec !== r) return; rec = null; if (!heard && !said) { done = true; keyMic(el, 'The microphone did not open'); return; } finish(); };
      try { r.start(); } catch (e) { rec = null; done = true; keyMic(el, 'Voice did not start'); }
      draw('');
    };
    btn && btn.classList.add('on'); go();
  }

  window.LOVS = { scan, attach, toQuery: words };
  const boot = () => { scan(document); new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('input[type="search"],' + EXTRA)) attach(n); else if (n.querySelector) scan(n); } }).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
