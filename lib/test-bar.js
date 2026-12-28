/* 🧪 The clock of the testing app, /listout/test/ (owner, 28 Dec 2026, 12:12 pm: two apps – the usual apps show nothing of the testing, everything is in ListOut Test).
   30 seconds without a touch, here or in the app that is open inside, = the time stops by itself, with the reason on the screen; a tap goes on.
   A pause made by itself is a break with a third value 1: [from, to, 1]. It is worked out from the last touch, so it is right also after the phone was locked. */
(() => {
 if (window.top !== window || !/\/test\//.test(location.pathname)) return;
 const get = () => { try { return JSON.parse(localStorage.getItem('lo_tst_on') || 'null'); } catch (e) { return null; } }; 
 const eff = w => { let m = Date.now() - w.s; (w.br || []).forEach(x => { m -= (x[1] || Date.now()) - x[0]; }); return Math.max(0, m); };
 // ---------- the pause that comes by itself
 const IDLE = 30000, NOT = ['proman', 'erp'];   // these two do not load this file: nothing is seen there, so no pause
 let ov = null, wr = 0; const ml = () => localStorage.getItem('lo_lang') === 'ml', T = (e, l) => ml() ? l : e, put = w => { try { localStorage.setItem('lo_tst_on', JSON.stringify(w)); } catch (e) { } };
 const auto = w => (w && w.br || []).find(x => !x[1] && x[2]), open = w => (w && w.br || []).some(x => !x[1]);
 const last = w => Math.max(w.s, +localStorage.getItem('lo_tst_act') || 0, ...(w.br || []).map(x => x[1] || 0));
 const docs = () => { const f = document.querySelector('#fr iframe'); let d = null; try { d = f && f.contentDocument; } catch (e) { } return d ? [document, d] : [document]; };
 const busy = () => !!(window.loTstBusy && window.loTstBusy()) || docs().some(d => !!d.getElementById('lx-vl-rec') || [...d.querySelectorAll('video,audio')].some(v => !v.paused && !v.muted));
 const mark = () => { const n = Date.now(); if (n - wr > 1000) { wr = n; try { localStorage.setItem('lo_tst_act', String(n)); } catch (e) { } } };
 function check() { const w = get(); if (!w || !w.s || open(w) || NOT.includes(w.app)) return; if (!document.hidden && busy()) return mark(); const l = last(w); if (Date.now() - l > IDLE) { (w.br = w.br || []).push([l + IDLE, 0, 1]); put(w); } }
 function resume() { const w = get(), a = auto(w); if (a) { a[1] = Date.now(); put(w); } wr = 0; mark(); draw(); window.dispatchEvent(new Event('lo-tst')); }
 function touch(e) { if (!e.isTrusted || !get()) return; if (ov) return; check(); if (auto(get())) return draw(); mark(); }
 window.loTstWatch = w => ['pointerdown', 'pointermove', 'touchmove', 'keydown', 'input', 'wheel'].forEach(k => w.addEventListener(k, touch, { capture: true, passive: true })); window.loTstWatch(window);
 function cover(a) {
  if (!a || (window.loTstBusy && window.loTstBusy())) { if (ov) { ov.remove(); ov = null; } return; }
  const n = Math.floor((Date.now() - a[0]) / 6e4), tx = n ? T(`Stopped for ${n} min. This time is not counted.`, `${n} മിനിറ്റായി നിർത്തിയിട്ട്. ഈ സമയം ജോലിയിൽ കൂട്ടില്ല.`) : T('This time is not counted.', 'ഈ സമയം ജോലിയിൽ കൂട്ടില്ല.');
  if (!ov) { ov = document.createElement('div'); ov.id = 'lo-tst-pause'; ov.className = 'lx-notr notranslate'; ov.setAttribute('role', 'alertdialog'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px';
   const B = 'display:block;width:100%;min-height:52px;border-radius:14px;font:700 17px system-ui,sans-serif;margin:10px 0 0;cursor:pointer;';
   ov.innerHTML = `<div style="background:#fff;color:#0f172a;border-radius:20px;padding:18px;width:100%;max-width:460px;font:16px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.4);box-sizing:border-box"><div style="font-size:20px;font-weight:800">⏸ ${T('Time is paused', 'സമയം നിർത്തി (Pause)')}</div><div style="margin:6px 0">${T('Reason: nothing was done in the app for 30 seconds.', 'കാരണം: 30 സെക്കൻഡായി ആപ്പിൽ ഒന്നും ചെയ്തില്ല.')}</div><div data-n style="color:#9a3412;font-weight:700"></div><button type="button" data-g style="${B}border:0;background:#6d28d9;color:#fff">▶ ${T('Go on with the work', 'ജോലി തുടരുക')}</button><button type="button" data-f style="${B}border:1.5px solid #cbd5e1;background:#fff;color:#0f172a">${T('My work is over: finish', 'ജോലി കഴിഞ്ഞു: അവസാനിപ്പിക്കുക')}</button></div>`;
   ov.onclick = e => { e.stopPropagation(); if (e.target.closest('[data-g]')) resume(); else if (e.target.closest('[data-f]')) { ov.remove(); ov = null; location.hash = '#f'; } }; document.body.appendChild(ov); }
  const e = ov.querySelector('[data-n]'); if (e.textContent !== tx) e.textContent = tx;
 }
 function draw() {
  check(); const w = get(); if (!w || !w.s) { cover(null); return; } cover(auto(w));
 }
 const go = () => { draw(); setInterval(draw, 2000); addEventListener('storage', draw); document.addEventListener('visibilitychange', draw); };
 document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
