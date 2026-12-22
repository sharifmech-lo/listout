# Writes lib/voice-cat.js: ListOut's item index and Malayalam words for the voice list in LO Connect.
# Run after the ListOut catalogue changes:  python3 -m http.server 8765  (in the repo), then  python3 tools/build_voice_cat.py
import json, os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox']); pg = b.new_page()
    pg.route('**/*', lambda r: r.continue_() if 'localhost' in r.request.url else r.abort())
    pg.goto('http://localhost:8765/index.html', wait_until='domcontentloaded'); pg.wait_for_timeout(3000)
    s = pg.evaluate("""() => { const items = v47BuildIndex().filter(e => e.kind === 'item' && e.name).map(e => { const o = { name: e.name, sizes: e.sizes || [], brands: e.brands || [], unit: e.unit || 'Nos' }; if (e.alias) o.alias = e.alias;
      if (e.optsFor) { o.optsBy = {}; e.sizes.forEach(z => { o.optsBy[z] = e.optsFor(z).slice(0, 1); }); o.optsBy['*'] = e.optsFor(e.sizes[2]).slice(0, 1); } else if (e.opts && e.opts.values) o.opts = { label: e.opts.label, values: e.opts.values.slice(0, 1), asName: !!e.opts.asName }; return o; });
      return JSON.stringify({ items, ml: V119_ML, num: V48_NUM, tr: { C: V119_C, V: V119_V, S: V119_S, CH: V119_CH } }); }""")
    b.close()
out = os.path.join(os.path.dirname(__file__), '..', 'lib', 'voice-cat.js')
open(out, 'w', encoding='utf-8').write('/* made by tools/build_voice_cat.py from ListOut\'s catalogue – do not edit by hand */\nwindow.LOVDATA=' + s + ';\n')
print(len(json.loads(s)['items']), 'items', os.path.getsize(out), 'bytes')
