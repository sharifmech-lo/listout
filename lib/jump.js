/* ListOut apps: one round arrow that shows only while you scroll a long page or window (16 Dec 2026).
   Scrolling down shows ⬇ (tap: straight to the very bottom); scrolling up shows ⬆ (tap: back to the top).
   It hides again a moment after scrolling stops, and never shows while typing. */
(function () {
  if (window.__loJump) return; window.__loJump = 1;
  const st = document.createElement('style');
  st.textContent = '#lo-jump{position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translate(-50%,12px);z-index:99990;width:44px;height:44px;min-height:0;padding:0;border:0;border-radius:999px;'
    + 'background:rgba(15,23,42,.82);color:#fff;font-size:20px;line-height:44px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;cursor:pointer}'
    + '#lo-jump.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}@media print{#lo-jump{display:none}}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'lo-jump'; b.setAttribute('aria-label', 'Jump');
  const add = () => document.body && !b.isConnected && document.body.appendChild(b);
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
  let el = null, dir = 'd', hideT = 0, quiet = 0;
  const last = new WeakMap();
  const root = () => document.scrollingElement || document.documentElement;
  const metrics = e => e === root() ? { top: window.scrollY, max: e.scrollHeight - window.innerHeight } : { top: e.scrollTop, max: e.scrollHeight - e.clientHeight };
  function hide() { b.classList.remove('on'); }
  document.addEventListener('scroll', ev => {
    if (Date.now() < quiet) return;
    const e = ev.target === document ? root() : ev.target;
    if (!e || !e.scrollHeight) return;
    const m = metrics(e);
    if (m.max < 500) return;                       // short pages need no arrow
    const a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { hide(); return; }
    const p = last.has(e) ? last.get(e) : 0; last.set(e, m.top);
    if (m.top === p) return;
    el = e; dir = m.top > p ? 'd' : 'u';
    if ((dir === 'd' && m.max - m.top < 40) || (dir === 'u' && m.top < 40)) { hide(); return; }   // already at that end
    b.textContent = dir === 'd' ? '⬇' : '⬆';
    b.title = dir === 'd' ? 'To the bottom' : 'To the top';
    add(); b.classList.add('on');
    clearTimeout(hideT); hideT = setTimeout(hide, 1600);
  }, { capture: true, passive: true });
  b.addEventListener('click', () => {
    if (!el) return; quiet = Date.now() + 1500; const to = dir === 'd' ? el.scrollHeight : 0;
    if (el === root()) window.scrollTo({ top: to, behavior: 'smooth' }); else el.scrollTo({ top: to, behavior: 'smooth' });
    hide();
  });
})();
