# ListOut Vendors: phone app

Upload this folder to the `sharifmech-lo/listout` repository as `vendors/` (GitHub Pages). The app is then at
https://sharifmech-lo.github.io/listout/vendors/

- **Android (Chrome):** open the link → *Install app* (button in the app, or Chrome menu → *Install app*). It gets the LV icon, opens full screen and works offline.
- **iPhone (Safari):** open the link → Share → *Add to Home Screen*.
- **Play Store:** enter the same link at https://www.pwabuilder.com → Android package (Trusted Web Activity) → upload the .aab to Google Play Console. Put the `assetlinks.json` it gives you in `/.well-known/` of the site.

Files: `index.html` (the app), `manifest.webmanifest`, `sw.js` (offline), `icons/`.
Data stays on each phone (back up from the menu) until the ListOut cloud is ready.
When you change `index.html`, raise the version in `sw.js` (`lo-vendors-v2` → `v3`).
