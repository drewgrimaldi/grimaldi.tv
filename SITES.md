# Deploy manifest (pulled 2026-09-16)

## Worker
| Repo dir | Worker | Serves | Source |
|---|---|---|---|
| workers/parlaykings | `ai` | ai.grimaldi.tv, parlaykings.net, www.parlaykings.net, parlaykings.app, www.parlaykings.app | Full source (ParlayKings6). Live: d8dc8873 |

`deployed-ai-20260915.js` = byte-exact code served by Cloudflare at pull
time. `ai.settings.json` = live bindings/compat settings (binding names
only, never secret values).

## Sites (Pages, direct upload — no git integration)
| Repo dir | Pages project | Domain | Source |
|---|---|---|---|
| sites/grimaldi-tv | grimaldi-tv | grimaldi.tv | Local folder |
| sites/football-grimaldi-tv | football-grimaldi-tv | football.grimaldi.tv | Local folder |
| sites/mlb-grimaldi-tv | mlb-grimaldi-tv | mlb.grimaldi.tv | Local folder |
| sites/basketball-grimaldi-tv | basketball-grimaldi-tv | basketball.grimaldi.tv | Local folder |
| sites/ufc-grimaldi-tv | ufc-grimaldi-tv | ufc.grimaldi.tv | Local folder |
| sites/wnba-grimaldi-tv | wnba-grimaldi-tv | wnba.grimaldi.tv | Local folder |
| sites/tennis-grimaldi-tv | tennis-grimaldi-tv | tennis.grimaldi.tv | Local folder |
| sites/dennis.grimaldi.tv | dennis-grimaldi-tv | dennis.grimaldi.tv | Local folder |
| sites/trivia-grimaldi-tv | trivia-grimaldi-tv | trivia.grimaldi.tv | Local folder |
| sites/live-grimaldi-tv | live-grimaldi-tv | live.grimaldi.tv | Local folder |
| sites/videos-grimaldi-tv | videos-grimaldi-tv | videos.grimaldi.tv | Live HTTP mirror (no local source) |
| sites/vault-grimaldi-tv | — (Worker `vault-grimaldi-tv`) | vault.grimaldi.tv | Local worker source + static files |

Local sources may lag the live deployment (Pages gives no way to download
what is actually serving). Left out by request: guest, pulse, studio,
luella, chat/drew-mcp/football-parlaykings-net/stream-setup/ai1/ai2 workers,
stale build piles, and dot-named duplicates — all still on local disk.

## ParlayKings live versions
- c13de2ed (2026-09-16) — tennis coin flips stand, capped at 3 a day.
  Bayesian band calibration on (down-only).
- 920f514f (2026-09-15) — calibration re-enable redeploy.
- 64c269b2 (2026-09-15) — calibration re-enable.
| sites/bible-grimaldi-tv | bible-grimaldi-tv | bible.grimaldi.tv | Local folder |
