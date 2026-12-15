LO Connect ⇄ Tally  (LO Tally helper)
=====================================

What it does
- Brings every Tally stock item into LO Connect: name, selling rate, cost, GST, HSN, unit and closing stock.
- A confirmed order in LO Connect goes into Tally as a Sales Order (party ledger made under Sundry Debtors if new).
  The bill, its number and GST are then made in Tally, as usual (Sales Order → Sales invoice).
- It works only on this PC. Nothing is sent to the internet.

Set it up once, on the PC where Tally runs
1. Install Node.js (LTS) from nodejs.org.
2. In Tally: F1 (Help) → Settings → Connectivity → "TallyPrime acts as" = Server (or Both), port 9000.
   In Tally.ERP 9: F12 → Advanced Configuration → "Tally.ERP 9 is acting as" = Server, port 9000.
3. Unzip this folder (for example to C:\LO Tally) and double-click "Start LO Tally.bat". Keep its window open.
   To start it with Windows, put a shortcut to it in the Startup folder (Win+R → shell:startup).
4. Open LO Connect in Chrome or Edge on the same PC:
   - Prices → "⟳ Bring items, rates and stock from Tally (this PC)". If the browser asks to allow access to
     devices on this network, choose Allow.
   - In a list: Tools → "➜ Tally" makes the Sales Order in Tally.

config.json (change only if needed)
- company: the Tally company name, when more than one company is open.
- voucherType: "Sales Order" (the voucher type in Tally), salesLedger: "Sales", partyGroup: "Sundry Debtors",
  cashParty: "Cash" (used when an order has no customer name), tally: Tally's address and port.

മലയാളം
- Tally ഉള്ള PC-യിൽ ഒരിക്കൽ: Node.js ഇൻസ്റ്റാൾ ചെയ്യുക, Tally-യിൽ "acts as Server" (port 9000) ഓൺ ആക്കുക,
  "Start LO Tally.bat" തുറന്ന് ആ വിൻഡോ തുറന്നുവെക്കുക.
- LO Connect (അതേ PC-യിൽ): വില → "⟳ Tally-ൽ നിന്ന് ഐറ്റം, റേറ്റ്, സ്റ്റോക്ക് എടുക്കുക".
  ലിസ്റ്റിൽ: ടൂളുകൾ → "➜ Tally-ലേക്ക്" – ഓർഡർ Tally-യിൽ Sales Order ആയി എത്തും. ബില്ലും നമ്പറും GST-യും Tally-യിൽ തന്നെ.
