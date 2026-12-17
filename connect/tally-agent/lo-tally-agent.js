// LO Connect ⇄ Tally – a small helper that runs on the shop's Tally PC (Windows, Node.js 18 or newer; no other installs).
// LO Connect (opened in a browser on the same PC) talks to it on http://127.0.0.1:9101, and it talks to Tally on its
// XML port (Tally: F1 Help → Settings → Connectivity → "TallyPrime acts as Server", port 9000).
//   GET  /status          – is Tally running, which company
//   GET  /items           – stock items with selling rate, cost, GST, HSN, unit and closing stock (Tally's own XML)
//   POST /sales-order     – a confirmed LO Connect order becomes a Sales Order in Tally (the bill and its number are made in Tally)
//   GET  /folder, /folder/file, POST /folder/out – the "LO Link" folder for any other software (17 Dec 2026)
// Only LO Connect's own pages may call it, and only from this PC. Nothing is sent anywhere else.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const CFG = Object.assign({
  port: 9101,
  tally: 'http://127.0.0.1:9000',
  company: '',                 // empty = the company open in Tally
  voucherType: 'Sales Order',
  salesLedger: 'Sales',
  partyGroup: 'Sundry Debtors',
  cashParty: 'Cash',           // used when an order has no customer name
  folder: 'C:\\LO Link',      // 17 Dec 2026: "From software" (item lists in) and "To software" (orders out)
  origins: ['https://sharifmech-lo.github.io', 'https://listout.co', 'http://localhost:8765', 'http://127.0.0.1:8765']
}, (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); } catch (e) { return {}; } })());

const x = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const n2 = v => (Math.round((Number(v) || 0) * 100) / 100).toFixed(2);
const company = () => CFG.company ? `<SVCURRENTCOMPANY>${x(CFG.company)}</SVCURRENTCOMPANY>` : '';

async function tally(body) {
  const r = await fetch(CFG.tally, { method: 'POST', headers: { 'Content-Type': 'text/xml;charset=utf-8' }, body, signal: AbortSignal.timeout(60000) });
  const t = await r.text(); if (!r.ok) throw new Error('Tally answered ' + r.status); return t;
}
const tag = (t, n) => { const m = t.match(new RegExp('<' + n + '>([^<]*)</' + n + '>', 'i')); return m ? m[1].trim() : ''; };

async function status() {
  try {
    const r = await fetch(CFG.tally, { signal: AbortSignal.timeout(4000) }); const t = await r.text();
    const cx = await tally(`<ENVELOPE><HEADER><VERSION>1</VERSION><TALLYREQUEST>Export</TALLYREQUEST><TYPE>Collection</TYPE><ID>LO Company</ID></HEADER><BODY><DESC><STATICVARIABLES><SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT></STATICVARIABLES><TDL><TDLMESSAGE><COLLECTION NAME="LO Company" ISMODIFY="No"><TYPE>Company</TYPE><FETCH>Name</FETCH></COLLECTION></TDLMESSAGE></TDL></DESC></BODY></ENVELOPE>`).catch(() => '');
    const names = [...cx.matchAll(/<COMPANY\b[^>]*NAME="([^"]*)"/gi)].map(m => m[1]);
    return { ok: /running|tally/i.test(t), tally: t.replace(/<[^>]+>/g, '').trim().slice(0, 80), companies: names, company: CFG.company || names[0] || '', agent: 1 };
  } catch (e) { return { ok: false, error: 'Tally is not reachable on ' + CFG.tally + ' – open Tally and switch on "acts as Server" (port 9000).' }; }
}

function itemsXml() {
  return `<ENVELOPE><HEADER><VERSION>1</VERSION><TALLYREQUEST>Export</TALLYREQUEST><TYPE>Collection</TYPE><ID>LO Stock Items</ID></HEADER><BODY><DESC><STATICVARIABLES><SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>${company()}</STATICVARIABLES><TDL><TDLMESSAGE><COLLECTION NAME="LO Stock Items" ISMODIFY="No"><TYPE>StockItem</TYPE><FETCH>Name, Parent, BaseUnits, ClosingBalance, StandardPriceList, StandardCostList, GSTDetails, LanguageName, PartNo</FETCH></COLLECTION></TDLMESSAGE></TDL></DESC></BODY></ENVELOPE>`;
}

/* Folder (17 Dec 2026): for SincA, Busy, Marg, Vyapar or any software – and for Tally too.
   <folder>\From software : the shop saves its item / price / stock list here (Excel, CSV or Tally XML); LO Connect takes the newest.
   <folder>\To software   : each quotation / order sent from LO Connect is written here as CSV (and Tally XML), ready to import. */
const IN = () => path.join(CFG.folder, 'From software'), OUT = () => path.join(CFG.folder, 'To software');
function folderReady() { try { fs.mkdirSync(IN(), { recursive: true }); fs.mkdirSync(OUT(), { recursive: true }); return true; } catch (e) { return false; } }
function newest() {
  if (!folderReady()) return null;
  const L = fs.readdirSync(IN()).filter(f => /\.(xlsx|xls|csv|xml)$/i.test(f) && !/^~\$/.test(f))
    .map(f => { const st = fs.statSync(path.join(IN(), f)); return { name: f, mtime: st.mtimeMs, size: st.size }; }).sort((a, b) => b.mtime - a.mtime);
  return L[0] || null;
}
const safeName = s => String(s || 'LO Connect').replace(/[^\w .-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'LO Connect';
function writeOut(o) {
  if (!folderReady()) throw new Error('Cannot make the folder ' + CFG.folder);
  const base = safeName(o.name), done = [];
  if (o.csv) { fs.writeFileSync(path.join(OUT(), base + '.csv'), '\ufeff' + String(o.csv), 'utf8'); done.push(base + '.csv'); }
  if (o.xml) { fs.writeFileSync(path.join(OUT(), base + '.xml'), String(o.xml), 'utf8'); done.push(base + '.xml'); }
  if (!done.length) throw new Error('Nothing to write');
  return { ok: true, folder: OUT(), files: done };
}

// a party ledger for the customer (made once, under Sundry Debtors), then the Sales Order with every line
async function salesOrder(o) {
  if (!o || !Array.isArray(o.items) || !o.items.length) throw new Error('No items');
  const bad = o.items.filter(i => !i.name || !(Number(i.qty) > 0)); if (bad.length) throw new Error('A line has no Tally item or no quantity');
  const party = String(o.party || '').trim() || CFG.cashParty;
  if (party !== CFG.cashParty) {
    await tally(`<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>All Masters</REPORTNAME><STATICVARIABLES>${company()}</STATICVARIABLES></REQUESTDESC><REQUESTDATA><TALLYMESSAGE xmlns:UDF="TallyUDF"><LEDGER NAME="${x(party)}" ACTION="Create"><NAME.LIST><NAME>${x(party)}</NAME></NAME.LIST><PARENT>${x(CFG.partyGroup)}</PARENT>${o.phone ? `<LEDGERPHONE>${x(o.phone)}</LEDGERPHONE>` : ''}${o.place ? `<ADDRESS.LIST><ADDRESS>${x(o.place)}</ADDRESS></ADDRESS.LIST>` : ''}</LEDGER></TALLYMESSAGE></REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`).catch(() => '');   // already there: Tally says so and nothing changes
  }
  const d = String(o.date || new Date().toISOString().slice(0, 10)).replace(/-/g, '').slice(0, 8);
  let total = 0;
  const lines = o.items.map(i => { const q = Number(i.qty), r = Number(i.rate) || 0, dp = Number(i.disc) || 0, a = Math.round(q * r * (1 - dp / 100) * 100) / 100; total += a; const u = i.unit ? ' ' + x(i.unit) : '';
    return `<ALLINVENTORYENTRIES.LIST><STOCKITEMNAME>${x(i.name)}</STOCKITEMNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><RATE>${n2(r)}${u ? '/' + x(i.unit) : ''}</RATE>${dp ? `<DISCOUNT>${n2(dp)}</DISCOUNT>` : ''}<AMOUNT>${n2(a)}</AMOUNT><ACTUALQTY> ${q}${u}</ACTUALQTY><BILLEDQTY> ${q}${u}</BILLEDQTY>
      <BATCHALLOCATIONS.LIST><ORDERNO>${x(o.no || '')}</ORDERNO><AMOUNT>${n2(a)}</AMOUNT><ACTUALQTY> ${q}${u}</ACTUALQTY><BILLEDQTY> ${q}${u}</BILLEDQTY>${o.due ? `<ORDERDUEDATE>${x(String(o.due).replace(/-/g, ''))}</ORDERDUEDATE>` : ''}</BATCHALLOCATIONS.LIST>
      <ACCOUNTINGALLOCATIONS.LIST><LEDGERNAME>${x(CFG.salesLedger)}</LEDGERNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><AMOUNT>${n2(a)}</AMOUNT></ACCOUNTINGALLOCATIONS.LIST></ALLINVENTORYENTRIES.LIST>`; }).join('');
  const xml = `<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME><STATICVARIABLES>${company()}</STATICVARIABLES></REQUESTDESC><REQUESTDATA><TALLYMESSAGE xmlns:UDF="TallyUDF">
    <VOUCHER VCHTYPE="${x(CFG.voucherType)}" ACTION="Create" OBJVIEW="Invoice Voucher View"><DATE>${d}</DATE><VOUCHERTYPENAME>${x(CFG.voucherType)}</VOUCHERTYPENAME><VOUCHERNUMBER>${x(o.no || '')}</VOUCHERNUMBER><REFERENCE>${x(o.no || '')}</REFERENCE>
    <PARTYLEDGERNAME>${x(party)}</PARTYLEDGERNAME><PERSISTEDVIEW>Invoice Voucher View</PERSISTEDVIEW><ISINVOICE>Yes</ISINVOICE>
    <NARRATION>${x(['LO Connect', o.no, o.from && 'through ' + o.from, o.site && 'site ' + o.site].filter(Boolean).join(' · '))}</NARRATION>
    <LEDGERENTRIES.LIST><LEDGERNAME>${x(party)}</LEDGERNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><AMOUNT>-${n2(total)}</AMOUNT></LEDGERENTRIES.LIST>${lines}</VOUCHER></TALLYMESSAGE></REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`;
  const r = await tally(xml);
  const created = Number(tag(r, 'CREATED')) || 0, errs = Number(tag(r, 'ERRORS')) || 0;
  if (!created || errs) throw new Error((tag(r, 'LINEERROR') || r.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, 300) || 'Tally did not take it');
  return { ok: true, id: tag(r, 'LASTVCHID'), no: o.no || '', party, total: Number(n2(total)) };
}

const send = (res, code, body, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8' }); res.end(type ? body : JSON.stringify(body)); };
http.createServer(async (req, res) => {
  const o = req.headers.origin || '';
  if (o && !CFG.origins.includes(o)) return send(res, 403, { error: 'Not allowed from ' + o });
  if (o) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Private-Network', 'true');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'GET, POST'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.writeHead(204); return res.end(); }
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/status') { const st = await status(); const f = newest(); st.folder = CFG.folder; st.folderOk = folderReady(); st.file = f; st.v = 2; return send(res, 200, st); }
    if (u.pathname === '/folder') return send(res, 200, { ok: folderReady(), folder: CFG.folder, file: newest() });
    if (u.pathname === '/folder/file') { const f = newest(); if (!f) return send(res, 404, { error: 'No Excel, CSV or XML file in ' + IN() }); res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(f.name), 'X-File-Time': String(f.mtime), 'Access-Control-Expose-Headers': 'X-File-Name, X-File-Time' }); return fs.createReadStream(path.join(IN(), f.name)).pipe(res); }
    if (u.pathname === '/folder/out' && req.method === 'POST') {
      let b = ''; for await (const c of req) { b += c; if (b.length > 5e6) throw new Error('Too big'); }
      const r = writeOut(JSON.parse(b || '{}')); console.log(new Date().toLocaleTimeString(), 'Written to', r.folder, r.files.join(', ')); return send(res, 200, r);
    }
    if (u.pathname === '/items') return send(res, 200, await tally(itemsXml()), 'text/xml; charset=utf-8');
    if (u.pathname === '/sales-order' && req.method === 'POST') {
      let b = ''; for await (const c of req) { b += c; if (b.length > 2e6) throw new Error('Too big'); }
      const r = await salesOrder(JSON.parse(b || '{}')); console.log(new Date().toLocaleTimeString(), 'Sales Order', r.no, '→ Tally', r.party, r.total); return send(res, 200, r);
    }
    send(res, 404, { error: 'Not found' });
  } catch (e) { send(res, 500, { error: String(e && e.message || e) }); }
}).listen(CFG.port, '127.0.0.1', () => { folderReady(); console.log(`LO Connect Link is running on http://127.0.0.1:${CFG.port}\n  Tally: ${CFG.tally}\n  Folder: ${IN()}  →  LO Connect\n          ${OUT()}  ←  LO Connect\nKeep this window open.`); });
