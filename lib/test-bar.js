/* 🧪 while a tester's work is running (started in /listout/test/), every app shows a small button: time worked, and "Problem" (owner, 27 Dec 2026).
   Nothing is shown or saved for anybody else.
   28 Dec 2026 (owner): 30 seconds without a touch in the app = the time stops by itself, with the reason on the screen; a tap goes on.
   A pause made by itself is a break with a third value 1: [from, to, 1]. It is worked out from the last touch, so it is right also after the phone was locked. */
(() => {
 if (window.top !== window) return; const me = document.currentScript && document.currentScript.src || '', base = new URL('../test/', me || location.href).href;
 const APP = /\/connect\//.test(location.pathname) ? 'connect' : /\/vendors\//.test(location.pathname) ? 'vendors' : /\/field\//.test(location.pathname) ? 'field' : /\/scan\//.test(location.pathname) ? 'scan' : /\/proman\//.test(location.pathname) ? 'proman' : /\/test\//.test(location.pathname) ? 'test' : 'listout';
 const get = () => { try { return JSON.parse(localStorage.getItem('lo_tst_on') || 'null'); } catch (e) { return null; } }; let b = null;
 const eff = w => { let m = Date.now() - w.s; (w.br || []).forEach(x => { m -= (x[1] || Date.now()) - x[0]; }); return Math.max(0, m); };
 // ---------- the pause that comes by itself
 const IDLE = 30000, NOT = ['proman', 'erp'];   // these two do not load this file: nothing is seen there, so no pause
 let ov = null, wr = 0; const ml = () => localStorage.getItem('lo_lang') === 'ml', T = (e, l) => ml() ? l : e, put = w => { try { localStorage.setItem('lo_tst_on', JSON.stringify(w)); } catch (e) { } };
 // testing switched off on this phone (owner, 28 Dec 2026): the app is the usual app, no button, no pause screen; the time stands still until the tester goes back to work
 const OFF = 'lo_tst_off', off = () => { try { return !!localStorage.getItem(OFF); } catch (e) { return false; } };
 window.loTst = {
  off() { const w = get(); if (w && w.s && !open(w)) { (w.br = w.br || []).push([Date.now(), 0]); put(w); } try { localStorage.setItem(OFF, '1'); } catch (e) { } shut(); draw(); },
  on() { try { localStorage.removeItem(OFF); } catch (e) { } const w = get(); if (w && w.s) { const x = (w.br || []).find(q => !q[1]); if (x) { x[1] = Date.now(); put(w); } } wr = 0; mark(); draw(); }, isOff: off };
 let mn = null; const shut = () => { if (mn) { mn.remove(); mn = null; } };
 const say = t => { const e = document.createElement('div'); e.className = 'lx-notr notranslate'; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:16px;right:16px;bottom:96px;z-index:2147483000;background:#0f172a;color:#fff;border-radius:12px;padding:12px 16px;text-align:center;font:16px/1.4 system-ui,sans-serif'; e.textContent = t; document.body.appendChild(e); setTimeout(() => e.remove(), 6000); };
 const goOff = () => { window.loTst.off(); say(APP === 'listout' ? T('Testing is off. To go back: Tools → ListOut Test.', 'ടെസ്റ്റിംഗ് നിർത്തി. തിരികെ പോകാൻ: ടൂളുകൾ → ListOut Test.') : T('Testing is off. To go back, open ListOut Test.', 'ടെസ്റ്റിംഗ് നിർത്തി. തിരികെ പോകാൻ ListOut Test തുറക്കുക.')); };
 const report = () => { try { localStorage.setItem('lo_tst_from', JSON.stringify({ app: APP, at: Date.now() })); } catch (e) { } window.open(base + '#p', 'lotest'); };
 function menu() {
  shut(); mn = document.createElement('div'); mn.id = 'lo-tst-menu'; mn.className = 'lx-notr notranslate'; mn.setAttribute('role', 'dialog'); mn.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px';
  const B = 'display:block;width:100%;min-height:52px;border-radius:14px;font:700 17px system-ui,sans-serif;margin:10px 0 0;cursor:pointer;padding:8px 12px;';
  mn.innerHTML = `<div style="background:#fff;color:#0f172a;border-radius:20px;padding:18px;width:100%;max-width:460px;font:16px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.4);box-sizing:border-box"><div style="font-size:20px;font-weight:800">🧪 ${T('Testing', 'ടെസ്റ്റിംഗ്')}</div><button type="button" data-a="p" style="${B}border:0;background:#ea580c;color:#fff">⚠️ ${T('Report a problem', 'പ്രശ്നം അറിയിക്കുക')}</button><button type="button" data-a="t" style="${B}border:0;background:#6d28d9;color:#fff">🧪 ${T('Go to ListOut Test', 'ListOut Test-ലേക്ക് പോകുക')}</button><button type="button" data-a="o" style="${B}border:1.5px solid #cbd5e1;background:#fff;color:#0f172a">⇄ ${T('Use the app without testing', 'ടെസ്റ്റിംഗ് ഇല്ലാതെ ആപ്പ് ഉപയോഗിക്കുക')}</button><div style="font-size:14px;color:#64748b;margin-top:6px">${T('This button goes away and the time stands still.', 'ഈ ബട്ടൺ പോകും, ജോലി സമയം അവിടെ നിൽക്കും.')}</div><button type="button" data-a="x" style="${B}border:1.5px solid #cbd5e1;background:#fff;color:#0f172a">${T('Close', 'അടയ്ക്കുക')}</button></div>`;
  mn.onclick = e => { e.stopPropagation(); const q = e.target.closest('[data-a]'), a = q ? q.dataset.a : e.target === mn ? 'x' : ''; if (!a) return; shut(); if (a === 'p') report(); else if (a === 't') window.open(base, 'lotest'); else if (a === 'o') goOff(); }; document.body.appendChild(mn);
 }
 const auto = w => (w && w.br || []).find(x => !x[1] && x[2]), open = w => (w && w.br || []).some(x => !x[1]);
 const last = w => Math.max(w.s, +localStorage.getItem('lo_tst_act') || 0, ...(w.br || []).map(x => x[1] || 0));
 const busy = () => !!(window.loTstBusy && window.loTstBusy()) || !!document.getElementById('lx-vl-rec') || [...document.querySelectorAll('video,audio')].some(v => !v.paused && !v.muted);
 const mark = () => { const n = Date.now(); if (n - wr > 1000) { wr = n; try { localStorage.setItem('lo_tst_act', String(n)); } catch (e) { } } };
 function check() { const w = get(); if (!w || !w.s || open(w) || NOT.includes(w.app)) return; if (!document.hidden && busy()) return mark(); const l = last(w); if (Date.now() - l > IDLE) { (w.br = w.br || []).push([l + IDLE, 0, 1]); put(w); } }
 function resume() { const w = get(), a = auto(w); if (a) { a[1] = Date.now(); put(w); } wr = 0; mark(); draw(); window.dispatchEvent(new Event('lo-tst')); }
 function touch(e) { if (!e.isTrusted || !get()) return; if (ov) return; check(); if (auto(get())) return draw(); mark(); }
 ['pointerdown', 'pointermove', 'touchmove', 'keydown', 'input', 'wheel'].forEach(k => addEventListener(k, touch, { capture: true, passive: true }));
 function cover(a) {
  if (!a || (window.loTstBusy && window.loTstBusy())) { if (ov) { ov.remove(); ov = null; } return; }
  const n = Math.floor((Date.now() - a[0]) / 6e4), tx = n ? T(`Stopped for ${n} min. This time is not counted.`, `${n} മിനിറ്റായി നിർത്തിയിട്ട്. ഈ സമയം ജോലിയിൽ കൂട്ടില്ല.`) : T('This time is not counted.', 'ഈ സമയം ജോലിയിൽ കൂട്ടില്ല.');
  if (!ov) { ov = document.createElement('div'); ov.id = 'lo-tst-pause'; ov.className = 'lx-notr notranslate'; ov.setAttribute('role', 'alertdialog'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px';
   const B = 'display:block;width:100%;min-height:52px;border-radius:14px;font:700 17px system-ui,sans-serif;margin:10px 0 0;cursor:pointer;';
   ov.innerHTML = `<div style="background:#fff;color:#0f172a;border-radius:20px;padding:18px;width:100%;max-width:460px;font:16px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.4);box-sizing:border-box"><div style="font-size:20px;font-weight:800">⏸ ${T('Time is paused', 'സമയം നിർത്തി (Pause)')}</div><div style="margin:6px 0">${T('Reason: nothing was done in the app for 30 seconds.', 'കാരണം: 30 സെക്കൻഡായി ആപ്പിൽ ഒന്നും ചെയ്തില്ല.')}</div><div data-n style="color:#9a3412;font-weight:700"></div><button type="button" data-g style="${B}border:0;background:#6d28d9;color:#fff">▶ ${T('Go on with the work', 'ജോലി തുടരുക')}</button><button type="button" data-f style="${B}border:1.5px solid #cbd5e1;background:#fff;color:#0f172a">${T('My work is over: finish', 'ജോലി കഴിഞ്ഞു: അവസാനിപ്പിക്കുക')}</button>${APP === 'test' ? '' : `<button type="button" data-o style="${B}border:1.5px solid #cbd5e1;background:#fff;color:#0f172a">⇄ ${T('Use the app without testing', 'ടെസ്റ്റിംഗ് ഇല്ലാതെ ആപ്പ് ഉപയോഗിക്കുക')}</button>`}</div>`;
   ov.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-g]')) resume(); else if (e.target.closest('[data-o]')) goOff(); else if (e.target.closest('[data-f]')) { if (APP === 'test') { ov.remove(); ov = null; location.hash = '#f'; } else window.open(base + '#f', 'lotest'); } }; document.body.appendChild(ov); }
  const e = ov.querySelector('[data-n]'); if (e.textContent !== tx) e.textContent = tx;
 }
 // the button never lies on something that can be tapped or typed in: it looks for a free place, first where the tester put it (photo from a tester, 28 Dec 2026)
 let want = null, hold = false;
 const free = (x, y, W, H) => { for (const px of [.06, .35, .65, .94]) for (const py of [.1, .5, .9]) { const e = document.elementFromPoint(x + W * px, y + H * py); if (e && e.closest('button,a,input,select,textarea,label,summary,[onclick],[role=button],[contenteditable=true]')) return false; } return true; };
 function dodge() {
  if (!b || hold || !b.isConnected || document.hidden) return; const W = b.offsetWidth, H = b.offsetHeight, X = [8, innerWidth - W - 8], w = want || { x: 0, y: innerHeight * .42 }, y0 = Math.min(innerHeight - H - 8, Math.max(8, w.y)); let best = null;
  b.style.pointerEvents = 'none'; for (let d = 0; d < innerHeight && !best; d += 14) for (const y of d ? [y0 - d, y0 + d] : [y0]) { if (y < 8 || y > innerHeight - H - 8) continue; const s = [w.x, 1 - w.x].find(k => free(X[k], y, W, H)); if (s != null) { best = { x: X[s], y }; break; } }
  b.style.pointerEvents = ''; if (!best) best = { x: X[w.x], y: y0 }; const l = Math.round(best.x) + 'px', t = Math.round(best.y) + 'px'; if (b.style.left !== l) b.style.left = l; if (b.style.top !== t) b.style.top = t;
 }
 let dt = 0; const soon = () => { clearTimeout(dt); dt = setTimeout(dodge, 180); };
 function draw() {
  check(); const w = get(), a0 = auto(w); if (a0 && APP !== 'test' && !off() && Date.now() - a0[0] > 18e5) { try { localStorage.setItem(OFF, '1'); } catch (e) { } }   // forgotten for 30 minutes: the app is left alone
  if (!w || !w.s || (off() && APP !== 'test')) { if (b) { b.remove(); b = null; } cover(null); return; } cover(auto(w)); if (APP === 'test') return;
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'lx-notr notranslate'; b.id = 'lo-testbar'; b.setAttribute('aria-haspopup', 'dialog'); b.style.cssText = 'position:fixed;left:8px;top:42%;z-index:2147482000;border:2px solid #fff;border-radius:999px;background:#6d28d9;color:#fff;font:700 13px/1.25 system-ui,sans-serif;padding:8px 11px;min-height:44px;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;touch-action:none;width:auto;margin:0';
   let y0 = 0, t0 = 0, mv = 0; b.onpointerdown = e => { y0 = e.clientY; t0 = b.offsetTop; mv = 0; hold = true; b.setPointerCapture(e.pointerId); };
   b.onpointermove = e => { if (!b.hasPointerCapture(e.pointerId)) return; const d = e.clientY - y0; if (Math.abs(d) > 6) mv = 1; if (mv) b.style.top = Math.min(innerHeight - 60, Math.max(8, t0 + d)) + 'px'; };
   b.onpointerup = b.onpointercancel = e => { hold = false; if (mv) { want = { x: e.clientX > innerWidth / 2 ? 1 : 0, y: b.offsetTop }; soon(); } };
   b.onclick = () => { if (mv) { mv = 0; return; } menu(); };
   document.body.appendChild(b); }
  const m = Math.floor(eff(w) / 6e4), br = (w.br || []).some(x => !x[1]), t = '🧪 ' + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + (auto(w) ? T(' · paused', ' · നിർത്തി') : br ? T(' · break', ' · ബ്രേക്ക്') : ' ⋮'); if (b.textContent !== t) b.textContent = t; dodge();
 }
 const go = () => { draw(); setInterval(draw, 2000); addEventListener('storage', draw); document.addEventListener('visibilitychange', draw); if (APP !== 'test') { ['click', 'scroll', 'resize'].forEach(k => addEventListener(k, soon, { capture: true, passive: true })); } };
 document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
