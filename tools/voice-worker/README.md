# ListOut voice Worker

Cloudflare Worker for voice lists in ListOut, LO Connect and ListOut Vendors: speech to text (Sarvam), then items matched to the catalogue (Claude Haiku). Keys are Cloudflare secrets, never in this file.

## Deploy

1. Cloudflare → Workers & Pages → the voice Worker → Edit code. Paste `worker.js`, then Deploy.
2. Settings → Variables: secrets `SARVAM_KEY` and `ANTHROPIC_KEY`; KV binding `VOICE_KV`.
3. Put the Worker's URL in `LX_VOICE_URL` in ListOut (`index.html`).

## Voice limits (18 Dec 2026)

| Who | Voice |
| --- | --- |
| ListOut workers, sub-vendors | 20 minutes a month |
| Shops and vendors on trial | 10 minutes in all, within 30 days |
| Shops and vendors after the trial, no Pro | None – voice is Pro only |
| Pro | 300 minutes a month |

A warning shows at 80% used, with an Upgrade to Pro invite when the limit is reached. Change any number with plain variables (`FREE_MIN`, `TRIAL_MIN`, `PRO_MIN`, `TRIAL_DAYS`, `WARN_PCT`, …) without editing the code. Pro: KV key `pro:<uid>` = 1.
