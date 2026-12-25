/* 🏪 Shop brought by an electrician (owner, 26 Dec 2026, 3:46 am: 500 points to the one who brings a shop first).
   LO Connect opened as connect/?ref=<the electrician's ListOut id>: kept on a phone that has no shop yet. When the owner makes the
   shop's account, sref/{shop code} = { by, n: shop name, at } is written once – so only the first person counts. The admin approves. */
(function () {
 const G = () => { try { return JSON.parse(localStorage.getItem('lc_ref') || 'null'); } catch (e) { return null; } };
 try { const by = new URLSearchParams(location.search).get('ref') || ''; if (/^[A-Za-z0-9]{20,40}$/.test(by) && !G() && !(LC_SHOP() || {}).code) localStorage.setItem('lc_ref', JSON.stringify({ by, at: Date.now() })); } catch (e) { }
 window.lcRefFromList = async id => {   // a shop that comes through the QR on a list: the list's sender brought it
  try { if (G() || (LC_SHOP() || {}).code) return; const { F, db } = await LC_AUTHMODS(), d = await F.getDoc(F.doc(db, 'links', String(id).toUpperCase())), by = d.exists() && d.data().t === 'e' ? d.data().by : '';
   if (/^[A-Za-z0-9]{20,40}$/.test(by || '')) { localStorage.setItem('lc_ref', JSON.stringify({ by, at: Date.now() })); watch(); } } catch (e) { }
 };
 let busy = 0, T = 0;
 window.lcShopRef = async function () {
  const r = G(), shop = LC_SHOP() || {}, acc = LC_ACC(); if (busy || !r || r.done || !shop.code || !acc || !acc.main) return; busy = 1;
  try {
   const { F, db, uid, auth } = await LC_AUTHMODS(), made = Date.parse(((auth.currentUser || {}).metadata || {}).creationTime || '') || 0;
   if (made >= r.at - 6e5 && r.by !== uid) {   // a shop that was there before does not count
    const d = F.doc(db, 'sref', shop.code), s = await F.getDoc(d);
    if (!s.exists()) await F.setDoc(d, { by: r.by, n: String(shop.name || '').slice(0, 60), at: F.serverTimestamp() });
   }
   r.done = 1; localStorage.setItem('lc_ref', JSON.stringify(r));
  } catch (e) { } finally { busy = 0; }
 };
 function watch() { if (T) return; T = setInterval(() => { const r = G(); if (!r || r.done) { clearInterval(T); T = 0; return; } lcShopRef(); }, 15000); }
 if (G() && !G().done) watch();
 try { const p = JSON.parse(localStorage.getItem('lc_pending_e') || 'null'); if (p && p.id) lcRefFromList(p.id); } catch (e) { }   // the card may have opened before this file was read
})();
