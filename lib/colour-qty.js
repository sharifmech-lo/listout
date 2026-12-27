/* Colour-wise quantity (owner, 28 Dec 2026): wires and insulation tape are ONE item with a break-up by colour.
   Every list, PDF and print shows the colour itself AND its name with the quantity ("■ Red 5"), so that a black-and-white
   print still tells the colour. Used by ListOut and LO Connect. */
(function () {
  const HEX = { Red: '#dc2626', Yellow: '#facc15', Blue: '#2563eb', Black: '#111827', Green: '#16a34a', Grey: '#9ca3af', Gray: '#9ca3af', White: '#ffffff', Purple: '#7e22ce', Violet: '#7c3aed', Brown: '#78350f', Orange: '#f97316', Pink: '#ec4899', Ivory: '#fffbe6' };
  const TWO = { 'Yellow-Green': ['#facc15', '#16a34a'], 'Green-Yellow': ['#facc15', '#16a34a'] };
  const ALL = ['Red', 'Yellow', 'Blue', 'Black', 'Green', 'Grey', 'White', 'Purple', 'Yellow-Green', 'Brown', 'Orange'], TAPE = ['Red', 'Yellow', 'Blue', 'Black', 'Green', 'White'];
  const key = c => { const t = String(c || '').trim(); return Object.keys(HEX).concat(Object.keys(TWO)).find(k => k.toLowerCase() === t.toLowerCase()) || t; };
  const pair = c => { const k = key(c); if (TWO[k]) return TWO[k]; if (HEX[k]) return [HEX[k]]; const w = k.toLowerCase().replace(/[^a-z]/g, ''); try { if (w && w.length > 2 && CSS.supports('color', w)) { const g = document.createElement('canvas').getContext('2d'); g.fillStyle = w; return [g.fillStyle]; } } catch (e) { } return null; };
  const css = c => { const p = pair(c); return !p ? '#e2e8f0' : p.length === 2 ? `linear-gradient(135deg,${p[0]} 50%,${p[1]} 50%)` : p[0]; };
  const isWire = t => { t = String(t || ''); if (/\b(teflon|thread\s*seal|ptfe|masking|double\s*sided|foam|duct|tie|ties|gland|lug|clip|clamp|tray|ferrule|earth\s+wire|rope)\b/i.test(t)) return false; return /\b(wires?|cables?|flexible|cords?)\b/i.test(t) || /\b(insulation|electrical)\s*tapes?\b/i.test(t); };
  const isTape = t => /\btapes?\b/i.test(String(t || ''));
  const n = v => { const x = Number(v); return isFinite(x) ? Math.round(x * 1000) / 1000 : 0; };
  // "Wire 1 sq mm (Colours: Red 5, Yellow 2)" → { name: "Wire 1 sq mm", cols: [["Red", 5], ["Yellow", 2]] }; one colour "… [Red]" too
  function split(name, qty) {
    name = String(name || ''); let m = name.match(/\s*\((?:Colou?rs?:\s*)([^)]*)\)/i);
    if (m) { const cols = m[1].split(/[,;•]/).map(p => { const t = p.trim().match(/^(.*?)\s+(\d+(?:\.\d+)?)$/); return t && [key(t[1]), n(t[2])]; }).filter(Boolean); if (cols.length) return { name: (name.slice(0, m.index) + name.slice(m.index + m[0].length)).replace(/\s{2,}/g, ' ').trim(), cols }; }
    m = name.match(/\s*\[([^\]]+)\]\s*$/);
    if (m && isWire(name) && (HEX[key(m[1])] || TWO[key(m[1])])) return { name: name.slice(0, m.index).trim(), cols: [[key(m[1]), n(qty)]] };
    m = name.match(/^(.*(?:sq\s*mm|insulation tape).*?)\s+(Yellow-Green|Red|Yellow|Blue|Black|Green|Grey|White|Purple|Brown|Orange)$/i);   // the report writes one colour without brackets: "… Wire 1sqmm Blue"
    if (m && isWire(name)) return { name: m[1].trim(), cols: [[key(m[2]), n(qty)]] };
    return { name, cols: [] };
  }
  const sum = cols => n(cols.reduce((a, [, q]) => a + n(q), 0));
  const esc = s => String(s).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
  const sw = (c, z) => `<i class="lxc-sw" style="width:${z || 13}px;height:${z || 13}px;background:${css(c)};display:inline-block;border:1px solid #475569;border-radius:3px;vertical-align:-2px;-webkit-print-color-adjust:exact;print-color-adjust:exact"></i>`;
  const inline = cols => cols.map(([c, q]) => `<span style="white-space:nowrap;font-weight:700">${sw(c, 11)} ${esc(c)} ${esc(n(q))}</span>`).join('&nbsp;&nbsp; ');
  const html = cols => cols.length ? `<span class="lxc-chips">${cols.map(([c, q]) => `<span class="lxc-chip">${sw(c)}<span>${esc(c)}</span> <b>${esc(n(q))}</b></span>`).join('')}</span>` : '';
  // rows of chips that fit in maxW; g = a canvas context (also measures for the PDFs: Arial = Helvetica widths)
  let mg; const meas = () => mg || (mg = document.createElement('canvas').getContext('2d'));
  function lay(cols, fs, maxW) {
    if (!cols.length) return { rows: [], fs }; const g = meas(); g.font = `700 ${fs * 10}px Arial, Helvetica, sans-serif`; const w = t => g.measureText(t).width / 10;
    const rows = [[]], lab = 'Colours:'; let x = w(lab) + fs * 0.5; rows[0].push({ t: lab, x: 0 });
    cols.forEach(([c, q]) => { const t = `${c} ${n(q)}`, cw = fs * 1.3 + w(t); if (x + cw > maxW && rows[rows.length - 1].some(r => r.c)) { rows.push([]); x = 0; } rows[rows.length - 1].push({ c, t, x }); x += cw + fs * 0.95; });
    return { rows, fs };
  }
  // y = the base line of the first row; lh = row height
  function draw(g, L, x, y, lh) {
    const fs = L.fs, z = fs * 0.95; g.save(); g.textAlign = 'left';
    L.rows.forEach((R, i) => R.forEach(r => { const by = y + i * lh; if (r.c) { const p = pair(r.c), sx = x + r.x, sy = by - z * 0.86; g.fillStyle = p ? p[0] : '#e2e8f0'; g.fillRect(sx, sy, z, z); if (p && p[1]) { g.fillStyle = p[1]; g.beginPath(); g.moveTo(sx + z, sy); g.lineTo(sx + z, sy + z); g.lineTo(sx, sy + z); g.fill(); } g.strokeStyle = '#334155'; g.lineWidth = Math.max(1, fs / 16); g.strokeRect(sx, sy, z, z); }
      g.fillStyle = r.c ? '#000' : '#444'; g.font = `700 ${fs}px Arial, Helvetica, sans-serif`; g.fillText(r.t, x + r.x + (r.c ? fs * 1.3 : 0), by); })); g.restore();
  }
  const rgb = h => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
  function pdfOps(L, x, y, lh, tx) {   // y up, as in the PDF; tx = the app's own text escaper
    const o = [], fs = L.fs, z = fs * 0.95, f = v => v.toFixed(2);
    L.rows.forEach((R, i) => R.forEach(r => { const by = y - i * lh; if (r.c) { const p = pair(r.c) || ['#e2e8f0'], sx = x + r.x, sy = by - z * 0.14; o.push(`${rgb(p[0])} rg ${f(sx)} ${f(sy)} ${f(z)} ${f(z)} re f`); if (p[1]) o.push(`${rgb(p[1])} rg ${f(sx + z)} ${f(sy + z)} m ${f(sx + z)} ${f(sy)} l ${f(sx)} ${f(sy)} l f`); o.push(`0.2 0.25 0.33 RG 0.5 w ${f(sx)} ${f(sy)} ${f(z)} ${f(z)} re S`); }
      o.push(`${r.c ? '0 0 0' : '0.27 0.27 0.27'} rg BT /F2 ${fs} Tf ${f(x + r.x + (r.c ? fs * 1.3 : 0))} ${f(by)} Td (${tx(r.t)}) Tj ET`); }));
    return o;
  }
  function jsPdf(d, L, x, y, lh) {   // jsPDF in mm: L made with fs in mm
    const fs = L.fs, z = fs * 0.95; d.setFont('helvetica', 'bold');
    L.rows.forEach((R, i) => R.forEach(r => { const by = y + i * lh; if (r.c) { const p = pair(r.c) || ['#e2e8f0'], sx = x + r.x, sy = by - z * 0.86; d.setFillColor(p[0]); d.setDrawColor(51, 65, 85); d.setLineWidth(0.15); d.rect(sx, sy, z, z, 'F'); if (p[1]) { d.setFillColor(p[1]); d.triangle(sx + z, sy, sx + z, sy + z, sx, sy + z, 'F'); } d.rect(sx, sy, z, z, 'S'); } d.text(r.t, x + r.x + (r.c ? fs * 1.3 : 0), by); }));
    d.setFont('helvetica', 'normal'); d.setLineWidth(0.2);
  }
  // a small picture of the coil / tape roll in its own colour
  let uid = 0;
  function pic(c, tape, size) {
    const p = pair(c) || ['#cbd5e1'], id = 'lxcg' + (++uid), fill = p[1] ? `url(#${id})` : p[0], dark = /^#(111827|78350f|7e22ce)/.test(p[0]), ln = dark ? 'rgba(255,255,255,.34)' : 'rgba(0,0,0,.26)', ed = 'rgba(15,23,42,.6)';
    const def = p[1] ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="50%" stop-color="${p[0]}"/><stop offset="50%" stop-color="${p[1]}"/></linearGradient></defs>` : '';
    const ring = (r, w, s) => `<circle cx="24" cy="24" r="${r}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
    return `<svg class="lxc-pic" viewBox="0 0 48 48" width="${size || 40}" height="${size || 40}" aria-hidden="true">${def}` + (tape
      ? `<path d="M41 30 q5 5 4 13 l-7 0 q1 -5 -3 -8 z" fill="${fill}" stroke="${ed}" stroke-width="1"/>${ring(15.5, 11, ed)}${ring(15.5, 9.4, fill)}${ring(18, .8, ln)}${ring(14.5, .8, ln)}${ring(9.6, 2.6, '#c8a26a')}`
      : `<path d="M38 37 q6 1 7 7" fill="none" stroke="${ed}" stroke-width="4"/><path d="M38 37 q6 1 7 7" fill="none" stroke="${fill}" stroke-width="2.6"/>${ring(15.5, 13.4, ed)}${ring(15.5, 11.8, fill)}${ring(19, .9, ln)}${ring(16.6, .9, ln)}${ring(14.2, .9, ln)}${ring(11.8, .9, ln)}<g fill="#f8fafc" stroke="${ed}" stroke-width=".7"><rect x="21.6" y="1.8" width="4.8" height="13.6" rx="1"/><rect x="21.6" y="32.6" width="4.8" height="13.6" rx="1"/></g>`) + '</svg>';
  }
  // cells: picture (tap = one more), name, − number +
  const grid = (cols, q, tape) => `<div class="lxc-grid">${cols.map(c => `<div class="lxc-cell${q[c] ? ' on' : ''}" data-lxc="${esc(c)}"><button type="button" class="lxc-tap" data-lxs="1" aria-label="${esc(c)} +1">${pic(c, tape, 46)}<span class="lxc-n">${esc(c)}</span></button><div class="lxc-st"><button type="button" data-lxs="-1" aria-label="${esc(c)} −1">−</button><input type="number" inputmode="decimal" step="any" placeholder="0" value="${q[c] ? esc(q[c]) : ''}" aria-label="${esc(c)}"><button type="button" data-lxs="1" aria-label="${esc(c)} +1">+</button></div></div>`).join('')}</div>`;
  function wire(box, on, neg) {
    const set = (cell, v) => { cell.classList.toggle('on', !!v); on(cell.dataset.lxc, v); };
    box.addEventListener('click', e => { const b = e.target.closest('[data-lxs]'), cell = b && b.closest('[data-lxc]'); if (!cell || !box.contains(cell)) return; e.preventDefault(); e.stopPropagation(); const i = cell.querySelector('input'); let v = n(n(i.value) + Number(b.dataset.lxs)); if (!neg) v = Math.max(0, v); i.value = v || ''; set(cell, v); });
    box.addEventListener('input', e => { const cell = e.target.closest('[data-lxc]'); if (!cell) return; e.stopPropagation(); let v = n(e.target.value); if (!neg) v = Math.max(0, v); set(cell, v); });
  }
  // in ListOut's own colour tiles (a label with a picture and a number box): a tap on the picture adds one
  document.addEventListener('click', e => { const pc = e.target.closest && e.target.closest('label .lxc-pic'), i = pc && pc.closest('label').querySelector('input[type=number]'); if (!i) return; e.preventDefault(); i.value = n(n(i.value) + 1); i.dispatchEvent(new Event('input', { bubbles: true })); }, true);
  const st = document.createElement('style'); st.textContent = `.lxc-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}.lxc-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid #cbd5e1;border-radius:99px;padding:2px 9px 2px 6px;background:#fff;color:#0f172a;font-size:12.5px;font-weight:600;line-height:1.35}.lxc-chip b{font-weight:800}.lxc-sw{display:inline-block;border:1px solid #475569;border-radius:4px;flex:none;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.lxc-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}.lxc-cell{border:1.5px solid #d5dbe5;border-radius:12px;background:#fff;padding:6px 4px;text-align:center;min-width:0}.lxc-cell.on{border-color:#16a34a;background:#f0fdf4;box-shadow:inset 0 0 0 1px #16a34a}.lxc-tap{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;-webkit-tap-highlight-color:transparent}.lxc-tap:active .lxc-pic{transform:scale(.92)}.lxc-tap:focus-visible{outline:2px solid #2563eb;border-radius:8px}.lxc-n{font-size:12.5px;font-weight:700;color:#0f172a}.lxc-st{display:flex;align-items:center;gap:3px;margin-top:4px}.lxc-st button{all:unset;cursor:pointer;flex:0 0 28px;height:34px;border-radius:8px;background:#eef2f7;color:#0f172a;font-size:19px;font-weight:700;text-align:center;line-height:34px}.lxc-st input{flex:1;min-width:0;width:100%;height:34px;padding:2px!important;text-align:center;font-weight:800;margin:0;border-radius:8px;-moz-appearance:textfield;appearance:textfield}.lxc-st input::-webkit-inner-spin-button,.lxc-st input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}#list-tbody .lxc-chips{gap:4px}#list-tbody .lxc-chip{font-size:11.5px;padding:1px 7px 1px 4px;gap:3px}
.lxc-v{display:block;width:100%;text-align:center;line-height:0;margin-bottom:2px}.v47p-t .v47p-tl:has(.lxc-v){flex-direction:column}label .lxc-pic{cursor:pointer}
.lxc-in{cursor:pointer;display:block}`; document.head.appendChild(st);
  window.LXCQ = { ALL, TAPE, key, css, isWire, isTape, split, sum, sw, inline, html, lay, draw, pdfOps, jsPdf, pic, grid, wire, n };
})();
