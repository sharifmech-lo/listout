/* 🧪 while a tester's work is running (started in /listout/test/), every app shows a small button: time worked, and "Problem" (owner, 27 Dec 2026).
   Nothing is shown or saved for anybody else. */
(() => {
 if (window.top !== window) return; const me = document.currentScript && document.currentScript.src || '', base = new URL('../test/', me || location.href).href;
 const APP = /\/connect\//.test(location.pathname) ? 'connect' : /\/vendors\//.test(location.pathname) ? 'vendors' : /\/field\//.test(location.pathname) ? 'field' : /\/scan\//.test(location.pathname) ? 'scan' : 'listout';
 const get = () => { try { return JSON.parse(localStorage.getItem('lo_tst_on') || 'null'); } catch (e) { return null; } }; let b = null;
 const eff = w => { let m = Date.now() - w.s; (w.br || []).forEach(x => { m -= (x[1] || Date.now()) - x[0]; }); return Math.max(0, m); };
 function draw() {
  const w = get(); if (!w || !w.s) { if (b) { b.remove(); b = null; } return; }
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'lx-notr notranslate'; b.id = 'lo-testbar'; b.style.cssText = 'position:fixed;left:8px;top:42%;z-index:2147482000;border:2px solid #fff;border-radius:999px;background:#6d28d9;color:#fff;font:700 13px/1.25 system-ui,sans-serif;padding:8px 11px;min-height:44px;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer;touch-action:none;width:auto;margin:0';
   let y0 = 0, t0 = 0, mv = 0; b.onpointerdown = e => { y0 = e.clientY; t0 = b.offsetTop; mv = 0; b.setPointerCapture(e.pointerId); };
   b.onpointermove = e => { if (!b.hasPointerCapture(e.pointerId)) return; const d = e.clientY - y0; if (Math.abs(d) > 6) mv = 1; if (mv) b.style.top = Math.min(innerHeight - 60, Math.max(8, t0 + d)) + 'px'; };
   b.onclick = () => { if (mv) { mv = 0; return; } try { localStorage.setItem('lo_tst_from', JSON.stringify({ app: APP, at: Date.now() })); } catch (e) { } window.open(base + '#p', 'lotest'); };
   document.body.appendChild(b); }
  const m = Math.floor(eff(w) / 6e4), br = (w.br || []).some(x => !x[1]), ml = localStorage.getItem('lo_lang') !== 'en', t = '🧪 ' + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + (br ? (ml ? ' · ബ്രേക്ക്' : ' · break') : (ml ? ' · പ്രശ്നം പറയാം' : ' · Report')); if (b.textContent !== t) b.textContent = t;
 }
 const go = () => { draw(); setInterval(draw, 5000); addEventListener('storage', draw); document.addEventListener('visibilitychange', draw); };
 document.body ? go() : addEventListener('DOMContentLoaded', go);
})();
