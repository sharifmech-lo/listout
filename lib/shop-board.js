/* The LO Connected Shop board for the counter: 6 x 4 inch (owner, 30 Dec 2026, 4:23 pm). Only "scan", the shop's name and its QR:
   nobody is named on it, because the page that opens finds out who scanned. Used by LO Connect (one shop) and LO Admin (many shops).
   LOBoard.pdf([{name, place, code, link}], 'l' lying 6x4 | 'p' upright 4x6, progress) -> Blob, one board on a page of exactly that size.
   Needs lib/qrcode.js. */
(function () {
  const base = (document.currentScript && document.currentScript.src || location.href).replace(/lib\/[^/]*$/, ''), IN = 25.4;
  const SIZES = { l: [6 * IN, 4 * IN], p: [4 * IN, 6 * IN] }, NAVY = '#1c2b4a', YEL = '#f7cb45', OR = '#e06437', F = 'Inter,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans Malayalam",sans-serif';
  let LG = null; const logo = () => LG || (LG = new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => { LG = null; rej(new Error('logo')); }; i.src = base + 'connect/icons/icon-512.png'; }));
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
  async function draw(cv, s, size, dpi) {
    const [mw, mh] = SIZES[size] || SIZES.l, u = (dpi || 400) / IN; cv.width = Math.round(mw * u); cv.height = Math.round(mh * u);
    const x = cv.getContext('2d'), im = await logo().catch(() => null), W = cv.width, H = cv.height;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const lines = (o, cx, y, col, lh, wt) => { x.fillStyle = col; x.font = `${wt || 800} ${o.s}px ${F}`; for (const l of o.L) { y += o.s * (lh || 1.12); x.fillText(l, cx, y); } return y; };
    const head = (cx, y, w, big) => { x.fillStyle = YEL; let a = fit(x, 'LO Connected', w, big, 5 * u, 1, 900); y = lines(a, cx, y, YEL, 1, 900); y += a.s * 1.02; x.fillStyle = YEL; x.fillText('Shop', cx, y); return y; };
    const code = (cx, y) => { x.fillStyle = '#5b6472'; x.font = `600 ${2.9 * u}px ${F}`; x.fillText('Shop code  ' + s.code, cx, y); };
    if (size === 'p') {
      const top = 47 * u; x.fillStyle = NAVY; x.fillRect(0, 0, W, top); x.fillStyle = OR; x.fillRect(0, top, W, 1.6 * u);
      if (im) x.drawImage(im, 9 * u, 6 * u, 20 * u, 20 * u);
      x.fillStyle = YEL; const a = fit(x, 'LO Connected', 58 * u, 10.5 * u, 5 * u, 1, 900); x.textAlign = 'left'; x.fillText(a.L[0], 33.5 * u, 14.6 * u); x.fillText('Shop', 33.5 * u, 14.6 * u + a.s * 1.05); x.textAlign = 'center';
      const n = fit(x, s.name || '', W - 14 * u, 7.2 * u, 4.2 * u, 2, 800), hh = n.L.length * n.s * 1.12; lines(n, W / 2, 27.6 * u + (15.5 * u - hh) / 2, '#fff');
      qr(x, s.link, (W - 78 * u) / 2, 53.5 * u, 78 * u); const b = 135.2 * u, bw = 56 * u; x.fillStyle = OR; rr(x, (W - bw) / 2, b, bw, 9.6 * u, 4.8 * u); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${5.4 * u}px ${F}`; x.fillText('Scan to connect', W / 2, b + 6.7 * u); code(W / 2, 149.2 * u);
    } else {
      const L = 66 * u, cx = L / 2; x.fillStyle = NAVY; x.fillRect(0, 0, L, H); x.fillStyle = OR; x.fillRect(L, 0, 1.6 * u, H);
      if (im) x.drawImage(im, cx - 11 * u, 7 * u, 22 * u, 22 * u); let y = head(cx, 32 * u, L - 11 * u, 9.4 * u);
      x.fillStyle = OR; x.fillRect(cx - 9 * u, y + 4.2 * u, 18 * u, .9 * u);
      const y0 = y + 6 * u, n = fit(x, s.name || '', L - 11 * u, 8.4 * u, 4 * u, 3, 800), p = s.place ? fit(x, s.place, L - 11 * u, 4 * u, 2.6 * u, 1, 600) : null, hh = n.L.length * n.s * 1.12 + (p ? p.s * 1.95 : 0);
      y = lines(n, cx, y0 + Math.max(0, (H - 6 * u - y0 - hh) / 2), '#fff'); if (p) lines(p, cx, y, '#cfd6e4', 1.95, 600);
      const rx = L + 1.6 * u + (W - L - 1.6 * u) / 2; qr(x, s.link, rx - 37.5 * u, 6 * u, 75 * u);
      x.fillStyle = OR; rr(x, rx - 27 * u, 83.4 * u, 54 * u, 9 * u, 4.5 * u); x.fill(); x.fillStyle = '#fff'; x.font = `800 ${5.1 * u}px ${F}`; x.fillText('Scan to connect', rx, 89.7 * u); code(rx, 97 * u);
    }
    return cv;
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
  async function pdf(shops, size, step) {
    await logo(); const cv = document.createElement('canvas'), pages = [];   // no board goes out without its logo or its QR
    for (let i = 0; i < shops.length; i++) {
      await draw(cv, shops[i], size, shops.length > 40 ? 300 : 400);
      const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .93)); if (!b) throw new Error('board ' + (i + 1));
      pages.push({ mm: SIZES[size] || SIZES.l, w: cv.width, h: cv.height, b: new Uint8Array(await b.arrayBuffer()) }); if (step) step(i + 1, shops.length); await new Promise(r => setTimeout(r));
    }
    cv.width = cv.height = 1; return pdfOf(pages);
  }
  window.LOBoard = { draw, pdf, SIZES };
})();
