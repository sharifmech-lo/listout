/* ListOut Scan inside ListOut (owner, 26 Dec 2026, 7:31 am): Tools → Scan opens the scanner (scan/) over the app. The same pages show in the separate
   ListOut Scan app on this address, because both keep them in the same place on the phone. Back or ‹ closes it. */
(function () {
 const T = (en, m) => { try { return (localStorage.getItem('lo_lang') || 'en') === 'ml' ? m : en; } catch (e) { return en; } };
 function close() { const o = document.getElementById('lx-scan'); if (o) { o.remove(); document.body.style.overflow = ''; } }
 window.lxScan = qr => {
  if (document.getElementById('lx-scan')) return;
  const o = document.createElement('div'); o.id = 'lx-scan'; o.className = 'notranslate no-print lx-notr';
  o.style.cssText = 'position:fixed;inset:0;z-index:99990;background:#f97316;padding-top:env(safe-area-inset-top,0px);display:flex';
  const f = document.createElement('iframe'); f.title = 'ListOut Scan'; f.allow = 'camera; web-share; clipboard-write'; f.src = 'scan/#in' + (qr === 'qr' ? '-qr' : ''); f.style.cssText = 'border:0;flex:1;width:100%;height:100%;display:block';
  o.appendChild(f); document.body.appendChild(o); document.body.style.overflow = 'hidden';
  if (!(history.state && history.state.lxScan)) history.pushState({ lxScan: 1 }, '');
 };
 // Back closes only the scanner: ListOut's own Back (lxBack) must not also leave Tools
 if (typeof lxBack === 'function') { const old = lxBack; lxBack = function () { if (document.getElementById('lx-scan')) { close(); return false; } return old.apply(this, arguments); }; }
 addEventListener('popstate', close);
 addEventListener('message', e => { if (e.origin === location.origin && e.data === 'lo-scan-close') { if (history.state && history.state.lxScan) history.back(); else close(); } });
 function entry() {
  const p = document.getElementById('wk-pane-tools'), tl = document.getElementById('lx-tut-list'), h0 = tl && tl.previousElementSibling;
  if (!p || document.getElementById('lx-scan-tools')) return;
  const h = document.createElement('div'); h.id = 'lx-scan-tools'; h.className = 'notranslate lx-notr';   // lx-notr: keeps the Malayalam written here
  h.innerHTML = `<div class="tp-hdr">📄 ${T('Scan to PDF', 'സ്കാൻ ചെയ്ത് PDF')}</div><div class="tp-line"><div style="font-size:12.5px;color:#64748b;margin-bottom:8px">${T('Take many photos of a list, bill or plan and make one PDF. Join PDFs, or turn a PDF into pictures.', 'ലിസ്റ്റിന്റെയോ ബില്ലിന്റെയോ പ്ലാനിന്റെയോ പല ഫോട്ടോകൾ ചേർത്ത് ഒറ്റ PDF ആക്കാം. PDF-കൾ ചേർക്കാം, PDF ചിത്രങ്ങളാക്കാം.')}</div><button type="button" class="btn btn-primary btn-block" onclick="lxScan()">📷 ${T('Open scanner', 'സ്കാനർ തുറക്കുക')}</button><button type="button" class="btn btn-outline btn-block" style="margin-top:8px" onclick="lxScan('qr')">🔳 ${T('Scan a QR code', 'QR കോഡ് സ്കാൻ ചെയ്യുക')}</button></div>`;
  h0 && h0.parentElement === p ? p.insertBefore(h, h0) : p.prepend(h);
 }
 document.readyState === 'loading' ? addEventListener('DOMContentLoaded', entry) : entry(); setTimeout(entry, 2000);
})();
