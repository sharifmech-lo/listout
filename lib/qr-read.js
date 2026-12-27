/* QR reading for every phone (owner, 28 Dec 2026, 3:04 am: on some devices the QR scanner does not work with the right camera).
   Two faults this avoids: (1) some phones say they have a QR reader (BarcodeDetector) but it never finds anything – so our own reader (jsQR) always
   looks too; (2) on phones with many lenses the browser may open the wide or macro one – so the main back camera is chosen, and can be changed.
   LOQR.camera(video, id) → stream · LOQR.frame(video) → text or '' · LOQR.photo(file) → text or '' · LOQR.lenses() → back cameras */
(function () {
  const base = (document.currentScript && document.currentScript.src || 'lib/qr-read.js').replace(/[^/]*$/, ''), KEY = 'lo_qr_cam';
  const mem = { get() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }, set(v) { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch (e) { } } };
  let js = null; const ours = () => window.jsQR ? Promise.resolve(window.jsQR) : js || (js = new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + 'jsQR.js'; s.onload = () => ok(window.jsQR); s.onerror = () => { js = null; no(new Error('jsQR')); }; document.head.appendChild(s); }));
  // the phone's own reader: fast, and reads barcodes too. Put aside after 3 errors or silences
  let det, bad = 0;
  async function phone(src) {
    if (det === undefined) { det = null; try { if ('BarcodeDetector' in window) { const f = await window.BarcodeDetector.getSupportedFormats(); if (f.length) det = new window.BarcodeDetector({ formats: f }); } } catch (e) { det = null; } }
    if (!det || bad > 2) return '';
    try { const r = await Promise.race([det.detect(src), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 1500))]); const h = r && r.find(x => x.rawValue); bad = 0; return h ? h.rawValue : ''; } catch (e) { bad++; return ''; }
  }
  const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  // part: the share of the shorter side looked at, from the middle (0 = the whole picture)
  function look(J, src, W, H, part, max) {
    const s = part ? Math.min(W, H) * part : 0, w = s || W, h = s || H, k = Math.min(1, max / Math.max(w, h));
    cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k)); g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h, 0, 0, cv.width, cv.height);
    const r = J(g.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'attemptBoth' }); return r && r.data || '';
  }
  let n = 0; const WAYS = [[1, 640], [0, 960], [0.6, 640]];
  async function frame(v) {
    const W = v.videoWidth, H = v.videoHeight; if (!W || v.readyState < 2) return '';
    const a = await phone(v); if (a) return a;
    let J; try { J = await ours(); } catch (e) { return ''; }
    const [p, m] = WAYS[n++ % WAYS.length]; try { return look(J, v, W, H, p, m); } catch (e) { return ''; }
  }
  async function photo(file) {
    const u = URL.createObjectURL(file), im = new Image(); im.src = u;
    try {
      await im.decode(); const W = im.naturalWidth, H = im.naturalHeight, a = await phone(im); if (a) return a;
      const J = await ours(); for (const [p, m] of [[0, 900], [0, 1600], [1, 900], [0.6, 900], [0, 500], [0.35, 900], [0, 2600]]) { const t = look(J, im, W, H, p, m); if (t) return t; await new Promise(r => setTimeout(r)); }
      return '';
    } finally { URL.revokeObjectURL(u); }
  }
  async function lenses() {
    let L = []; try { L = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { }
    const B = L.filter(d => !/front|selfie|user|facetime/i.test(d.label)); return B.length ? B : L;
  }
  const ask = id => navigator.mediaDevices.getUserMedia({ audio: false, video: Object.assign({ width: { ideal: 1280 }, height: { ideal: 720 } }, id ? { deviceId: { exact: id } } : { facingMode: { ideal: 'environment' } }) });
  const end = st => { try { st && st.getTracks().forEach(t => t.stop()); } catch (e) { } };
  const idOf = st => { try { return st.getVideoTracks()[0].getSettings().deviceId || ''; } catch (e) { return ''; } };
  async function camera(video, id) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('none'), { name: 'NotFoundError' });
    const want = id || mem.get(); let st = null;
    if (want) try { st = await ask(want); } catch (e) { if (e && e.name === 'NotAllowedError') throw e; if (!id) mem.set(''); }
    if (!st) {
      st = await ask();
      // Android names its lenses "camera2 0, facing back": the lowest number is the main one, with focus
      const M = (await lenses()).map(d => ({ id: d.deviceId, m: /camera2?\s*(\d+),\s*facing back/i.exec(d.label) })).filter(x => x.m).sort((a, b) => a.m[1] - b.m[1])[0];
      if (M && M.id && idOf(st) && M.id !== idOf(st)) { end(st); try { st = await ask(M.id); } catch (e) { st = await ask(); } }
    }
    if (id) mem.set(id);
    try { const t = st.getVideoTracks()[0], c = t.getCapabilities ? t.getCapabilities() : {}; if ((c.focusMode || []).includes('continuous')) await t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) { }
    video.setAttribute('playsinline', ''); video.muted = true; video.srcObject = st; try { await video.play(); } catch (e) { end(st); throw e; } return st;
  }
  // the next back lens after the one in use ('' when there is only one)
  async function next(st) { const L = await lenses(); if (L.length < 2) return ''; const i = L.findIndex(d => d.deviceId === idOf(st)); return L[(i + 1) % L.length].deviceId; }
  window.LOQR = { camera, frame, photo, lenses, next, end, ready: () => ours().catch(() => null) };
})();
