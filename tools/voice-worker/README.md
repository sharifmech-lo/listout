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

## Reading house plans: `/plan` (26 Dec 2026)

ListOut finds the walls on the phone; this address reads what is written on the plan: lengths, scale bar, room names, doors and windows. It uses the same `ANTHROPIC_KEY` and `VOICE_KV`. Deploy: paste the new `worker.js` and Deploy; no new secret.

| Variable | Default | Meaning |
| --- | --- | --- |
| `PLAN_MODEL` | same as `MODEL` | the model that reads plans |
| `FREE_PLAN` / `TRIAL_PLAN` / `PRO_PLAN` | 5 / 5 / 40 | plans a month for one person (trial: in all) |
| `MONTH_PLAN` | 500 | plans a month for everybody together |

Test plans and scripts: `tools/plans` (14 drawn plans with known lengths; they are made up, not real houses).

## Find an item by its photo: `/see` (31 Dec 2026)

ListOut sends one small photo; the answer says what the object is, and a brand, code or size only when it can be read on it. No new secret: paste the new `worker.js` and Deploy. The 📷 button in ListOut's search box shows by itself once `/see/status` answers. `FREE_SEE` / `TRIAL_SEE` / `PRO_SEE` = 20 / 20 / 200 photos a month, `MONTH_SEE` = 3000 for everybody together, `SEE_MODEL` = same as `MODEL`.
