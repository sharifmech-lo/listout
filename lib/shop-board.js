/* The LO Connected Shop board for the counter: upright, 4 inch wide and 6 inch high, with the ListOut, LO Connect and ListOut Vendors
   logos on top (owner, 30 Dec 2026, 4:23 and 4:28 pm). Only "scan", the shop's name and its QR:
   nobody is named on it, because the page that opens finds out who scanned. Used by LO Connect (one shop) and LO Admin (many shops).
   LOBoard.pdf([{name, place, code, link}], progress) -> Blob, one board on a page of exactly that size.
   Needs lib/qrcode.js. */
(function () {
  const base = (document.currentScript && document.currentScript.src || location.href).replace(/lib\/[^/]*$/, ''), IN = 25.4;
  const MM = [4 * IN, 6 * IN], NAVY = '#1c2b4a', YEL = '#f7cb45', OR = '#e06437', F = 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Malayalam",sans-serif';
  const APPS = [['icons/icon-512.png', 'ListOut', '®'], ['connect/icons/icon-512.png', 'LO Connect', '™'], ['vendors/icons/icon-512.png', 'ListOut Vendors', '™']];
  let LG = null; const logos = () => LG || (LG = Promise.all(APPS.map(a => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { LG = null; rej(new Error('logo')); }; i.src = base + a[0]; }))));
  // text in at most n lines, as large as fits
  function fit(x, t, w, max, min, n, wt) {
    const font = s => { x.font = `${wt} ${s}px ${F}`; };
    for (let s = max; ; s *= .94) {
      font(s); const L = []; let l = '';
      for (const k of String(t).trim().split(/\s+/)) { const y = l ? l + ' ' + k : k; if (l && x.measureText(y).width > w) { L.push(l); l = k; } else l = y; } L.push(l);
      if (L.length <= n && L.every(y => x.measureText(y).width <= w)) return { s, L };
      if (s <= min) { const M = L.slice(0, n); return { s, L: M.map((y, i) => { let z = y; const cut = i === n - 1 && L.length > n; while (z.length > 1 && x.measureText(z + (cut ? '…' : '')).width > w) z = z.slice(0, -1); return z + (cut || z !== y ? '…' : ''); }) }; }
    }
  }
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
  function qr(x, t, X, Y, S) { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(), c = Math.floor(S / n), o = Math.round((S - c * n) / 2); x.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(X + o + k * c, Y + o + r * c, c, c); }
  async function draw(cv, s, dpi) {
    const u = (dpi || 400) / IN, im = await logos(); cv.width = Math.round(MM[0] * u); cv.height = Math.round(MM[1] * u);
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, top = 59 * u, font = (w, z) => { x.font = `${w} ${z}px ${F}`; };
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = NAVY; x.fillRect(0, 0, W, top); x.fillStyle = OR; x.fillRect(0, top, W, 1.5 * u); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // the three apps on top
    const t = 15 * u; APPS.forEach(([, n, m], i) => { const X = cx + (i - 1) * 29 * u, Y = 6 * u; x.fillStyle = '#fff'; rr(x, X - t / 2 - .5 * u, Y - .5 * u, t + u, t + u, 3.9 * u); x.fill(); x.save(); rr(x, X - t / 2, Y, t, t, 3.4 * u); x.clip(); x.drawImage(im[i], X - t / 2, Y, t, t); x.restore();
      x.fillStyle = '#fff'; font(700, 2.95 * u); const w = x.measureText(n).width; x.fillText(n, X, 25.7 * u); font(700, 1.8 * u); x.textAlign = 'left'; x.fillText(m, X + w / 2 + .3 * u, 24.8 * u); x.textAlign = 'center'; });
    x.fillStyle = YEL; const a = fit(x, 'LO Connected Shop', W - 14 * u, 9.6 * u, 5 * u, 1, 900); x.fillText(a.L[0], cx, 37.4 * u);
    const p = s.place ? fit(x, s.place, W - 14 * u, 3.7 * u, 2.6 * u, 1, 600) : null, n1 = fit(x, s.name || '', W - 14 * u, (p ? 7 : 7.6) * u, 4 * u, 2, 800), n = n1.L.length > 1 ? fit(x, s.name, W - 14 * u, (p ? 5.2 : 6.4) * u, 3.8 * u, 2, 800) : n1, lh = n.s * 1.14, ph = p ? p.s * 1.75 : 0;
    let y = 40.2 * u + (17 * u - n.L.length * lh - ph) / 2; x.fillStyle = '#fff'; font(800, n.s); n.L.forEach(l => { y += lh; x.fillText(l, cx, y - n.s * .16); });
    if (p) { font(600, p.s); x.fillStyle = '#cfd6e4'; x.fillText(p.L[0], cx, y + ph - p.s * .25); }
    qr(x, s.link, cx - 35.5 * u, 64.5 * u, 71 * u);
    x.fillStyle = OR; rr(x, cx - 28 * u, 137.6 * u, 56 * u, 8.6 * u, 4.3 * u); x.fill(); x.fillStyle = '#fff'; font(800, 5.1 * u); x.fillText('Scan to connect', cx, 143.7 * u);
    x.fillStyle = '#5b6472'; font(600, 2.8 * u); x.fillText('Shop code  ' + s.code, cx, 149.8 * u); return cv;
  }
  function pdfOf(pages) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0; const add = v => { const b = typeof v === 'string' ? enc.encode(v) : v; parts.push(b); len += b.length; };
    const obj = (n, f) => { offs[n] = len; add(n + ' 0 obj\n'); f(); add('\nendobj\n'); }, N = pages.length; add('%PDF-1.4\n');
    obj(1, () => add('<< /Type /Catalog /Pages 2 0 R >>')); obj(2, () => add(`<< /Type /Pages /Count ${N} /Kids [${pages.map((p, i) => (3 + i * 3) + ' 0 R').join(' ')}] >>`));
    pages.forEach((p, i) => { const g = 3 + i * 3, W = (p.mm[0] * 72 / IN).toFixed(2), H = (p.mm[1] * 72 / IN).toFixed(2), c = `q ${W} 0 0 ${H} 0 0 cm /I Do Q`;
      obj(g, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /I ${g + 1} 0 R >> >> /Contents ${g + 2} 0 R >>`));
      obj(g + 1, () => { add(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.b.length} >>\nstream\n`); add(p.b); add('\nendstream'); });
      obj(g + 2, () => add(`<< /Length ${c.length} >>\nstream\n${c}\nendstream`)); });
    const at = len, n = 3 + N * 3; add(`xref\n0 ${n}\n0000000000 65535 f \n` + Array.from({ length: n - 1 }, (_, k) => String(offs[k + 1]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${n} /Root 1 0 R >>\nstartxref\n${at}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function pdf(shops, step) {
    await logos(); const cv = document.createElement('canvas'), pages = [];   // no board goes out without its logo or its QR
    for (let i = 0; i < shops.length; i++) {
      await draw(cv, shops[i], shops.length > 40 ? 300 : 400);
      const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .93)); if (!b) throw new Error('board ' + (i + 1));
      pages.push({ mm: MM, w: cv.width, h: cv.height, b: new Uint8Array(await b.arrayBuffer()) }); if (step) step(i + 1, shops.length); await new Promise(r => setTimeout(r));
    }
    cv.width = cv.height = 1; return pdfOf(pages);
  }
  window.LOBoard = { draw, pdf };
})();
