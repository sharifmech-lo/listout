/* 🎤 Voice search for LO Connect and ListOut Vendors (owner, 25 Dec 2026: "voice search in every Connect and every Vendors,
   the same way as ListOut"). A 🎤 sits in every search box. Item searches hear Malayalam and English mixed (the phone's own
   voice) and turn it into item words with ListOut's voice reader (പിവിസി പൈപ്പ് ഒരു ഇഞ്ച് → pvc pipe 1"); the app's own search
   then filters the shop's or vendor's own items, so only what they deal in is found. Name / phone / place searches are put in as heard.
   25 Dec 2026 (owner: "not working on some devices"): when the phone's own voice is missing, blocked, or hears nothing, the box records and uses
   ListOut's own voice service, as the voice list does; that phone then goes straight to it. Only if that fails too is the keyboard's 🎤 suggested. */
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
  // ---- ListOut's own voice service: works on every phone that can record
  const VURL = 'https://listout-voice.sharifmech.workers.dev', FBA = 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js', APP = /\/vendors\//.test(location.pathname) ? 'vendor' : 'shop';
  const canRec = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  const own = v => { try { if (v != null) v ? localStorage.setItem('lovs_own', String(Date.now())) : localStorage.removeItem('lovs_own'); return Date.now() - (+localStorage.getItem('lovs_own') || 0) < 14 * 864e5; } catch (e) { return false; } };
  async function token() { const A = await import(FBA); let u = null; try { u = A.getAuth().currentUser; } catch (e) { } if (!u) throw new Error('Sign in to use voice'); return u.getIdToken(); }
  let CR = null;
  async function cloud(el, btn) {
    if (CR) { CR(true); return; }
    if (!canRec()) return keyMic(el, 'Voice is not available in this browser');
    if (isItem(el)) reader().catch(() => { });
    let sm; try { sm = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return keyMic(el, 'The microphone is blocked for this app. Allow it in the phone settings'); }
    btn && btn.classList.add('on'); cur = el;
    const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'].find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || '';
    const mr = new MediaRecorder(sm, Object.assign({ audioBitsPerSecond: 32000 }, mime ? { mimeType: mime } : {})), ch = [], t0 = Date.now(); let ok = true, ac = null, iv = null, loud = 0, last = 0;
    const o = pill(); o.innerHTML = `<div class="h"><div class="d"></div><div class="t">Listening (Malayalam + English)…</div><button class="l">Cancel</button><button class="x">Done</button></div><div class="s">${isItem(el) ? 'e.g. പിവിസി പൈപ്പ് ഒരു ഇഞ്ച് · elbow 3/4 supreme' : 'Say the name'}</div>`;
    const stop = k => { if (!CR) return; CR = null; ok = k; clearInterval(iv); try { ac && ac.close(); } catch (e) { } try { mr.state !== 'inactive' && mr.stop(); } catch (e) { } sm.getTracks().forEach(t => t.stop()); if (!k) hide(); };
    CR = stop; o.querySelector('.x').onclick = () => stop(true); o.querySelector('.l').onclick = () => stop(false);
    let an = null, buf = null; try { ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(sm).connect(an); buf = new Uint8Array(an.fftSize); ac.resume && ac.resume(); } catch (e) { an = null; }
    iv = setInterval(() => { const now = Date.now(); if (an) { an.getByteTimeDomainData(buf); let p = 0; for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i] - 128)); if (p > 14) { loud++; last = now; } } if ((loud > 2 && now - last > 1600) || now - t0 > 10000) stop(true); }, 100);   // stops by itself after the words
    mr.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    mr.onstop = async () => {
      if (!ok) return; const type = (mr.mimeType || mime || 'audio/webm').split(';')[0].trim().toLowerCase(), blob = new Blob(ch, { type }), dur = Math.max(1, Math.round((Date.now() - t0) / 1000));
      const p = pill(); p.innerHTML = '<div class="h"><div class="t">⏳ Reading what you said…</div><button class="l">Cancel</button></div>';
      let off = false, slow = false; const ab = new AbortController(), tm = setTimeout(() => { slow = true; ab.abort(); }, 15000);   // the wait has an end, and can be cancelled (26 Dec 2026)
      p.querySelector('.l').onclick = () => { off = true; ab.abort(); hide(); };
      try {
        if (blob.size < 500) throw new Error('Nothing heard'); const fd = new FormData(); fd.append('file', blob, 'voice.' + (/mp4|aac/.test(type) ? 'm4a' : 'webm')); fd.append('dur', String(Math.min(30, dur))); fd.append('app', APP);
        const ask = async f => { const r = await fetch(VURL + '/voice', { method: 'POST', headers: { Authorization: 'Bearer ' + await token() }, body: f, signal: ab.signal }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.msg || 'Voice service error ' + r.status); return j; };
        // "longer than 30 seconds" said of a short recording: sent again as a plain sound file (2 Jan 2027)
        let j; try { j = await ask(fd); } catch (e) { if (!window.LOV || !LOV.long || !LOV.tooLong(e)) throw e; j = await LOV.long(blob, (b, d) => { const f = new FormData(); f.append('file', b, 'voice.wav'); f.append('dur', String(d)); f.append('app', APP); return ask(f); }); }
        const said = String(j.text || '').trim().replace(/[.。]+$/, ''); if (!said) throw new Error('Nothing heard. Speak a little louder'); const t = await words(el, said); if (off) return; hide(); if (t) put(el, t);
      } catch (e) { if (off) return; if (slow) e = new Error('The voice service is slow now'); keyMic(el, String(/failed to fetch|load failed|networkerror/i.test(e.message || '') ? 'No internet for voice' : e.message || 'Voice did not work').replace(/\.\s*$/, '')); } finally { clearTimeout(tm); }
    };
    mr.start(300);
  }
  function start(el, btn) {
    if (CR) { CR(true); return; }
    if (rec) { const same = cur === el; stop(); if (same) return; }
    if (!SR || (own() && canRec())) return cloud(el, btn);
    const other = why => { hide(); if (canRec()) { own(1); cloud(el, btn); } else keyMic(el, why); };
    if (isItem(el)) reader().catch(() => { });
    cur = el; let said = '', heard = false, lang = langOf(el), done = false;
    const o = pill();
    const draw = interim => { o.innerHTML = `<div class="h"><div class="d"></div><div class="t">Listening (${lang === 'ml' ? 'Malayalam + English' : 'English'})…</div><button class="l">${lang === 'ml' ? 'EN' : 'മല'}</button><button class="x">Done</button></div><div class="s">${(said + ' ' + (interim || '')).trim().replace(/[<>&]/g, '') || (isItem(el) ? 'e.g. പിവിസി പൈപ്പ് ഒരു ഇഞ്ച് · elbow 3/4 supreme' : 'Say the name')}</div>`;
      o.querySelector('.x').onclick = () => { finish(); };
      o.querySelector('.l').onclick = () => { lang = lang === 'ml' ? 'en' : 'ml'; setLang(el, lang); stop(); go(); }; };
    // opened but nothing came back: ask to say it again, with ListOut's own voice (a second time on this phone it goes there by itself)
    const blank = () => { if (!canRec()) return keyMic(el, 'Nothing heard'); let n = 0; try { n = +(localStorage.getItem('lovs_blank') || 0) + 1; localStorage.setItem('lovs_blank', n); } catch (e) { } if (n >= 2) own(1); const p = pill(); p.innerHTML = '<div class="h"><div class="t">Nothing heard. Say it again?</div><button class="l">Close</button><button class="x">🎤 Speak</button></div>'; p.querySelector('.l').onclick = hide; p.querySelector('.x').onclick = () => { hide(); cloud(el, btn); }; };
    const finish = async () => { if (done) return; done = true; stop(); hide(); if (said) try { localStorage.removeItem('lovs_blank'); } catch (e) { } const t = await words(el, said); if (t) put(el, t); };
    const go = () => {
      const r = new SR(); rec = r; r.lang = lang === 'ml' ? 'ml-IN' : 'en-IN'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
      r.onaudiostart = () => { heard = true; };
      r.onresult = ev => { if (rec !== r) return; let fin = '', mid = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) fin += ' ' + x[0].transcript; else mid += ' ' + x[0].transcript; } if (fin.trim()) { said = (said + ' ' + fin).trim(); r._f = 1; } draw(mid); };
      r.onerror = ev => { if (rec !== r) return; if (ev.error === 'no-speech' || ev.error === 'aborted') return; rec = null; done = true; other(ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'The microphone is blocked for this app' : ev.error === 'language-not-supported' ? 'This voice language is not on the phone' : 'Voice did not start'); };
      r.onend = () => { if (rec !== r) return; rec = null; if (!heard && !said) { done = true; other('The microphone did not open'); return; } if (!said) { done = true; blank(); return; } finish(); };
      try { r.start(); } catch (e) { rec = null; done = true; other('Voice did not start'); }
      draw('');
    };
    btn && btn.classList.add('on'); go();
  }

  window.LOVS = { scan, attach, toQuery: words };
  const boot = () => { scan(document); new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches && n.matches('input[type="search"],' + EXTRA)) attach(n); else if (n.querySelector) scan(n); } }).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
