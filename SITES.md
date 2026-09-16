# grimaldi.tv + parlaykings.net — current Cloudflare state

Replacement snapshot of everything live on Cloudflare (pulled 2026-09-16).
`workers/` holds the 8 Workers scripts, `sites/` the 15 Pages projects.

## Workers ( wrangler `ai` account )

| Repo dir | Worker | Serves | Source |
|---|---|---|---|
| workers/parlaykings | `ai` | ai.grimaldi.tv, parlaykings.net, www.parlaykings.net, parlaykings.app, www.parlaykings.app | Full source (ParlayKings6). Live: c13de2ed |
| workers/ai1 | `ai1` | ai1.grimaldi.tv | Local source + exact deployed bundle |
| workers/ai2 | `ai2` | ai2.grimaldi.tv | Exact deployed bundle only (no local source) |
| workers/chat-grimaldi-tv | `chat-grimaldi-tv` | chat.grimaldi.tv | Exact deployed bundle only (no local source) |
| workers/drew-mcp | `drew-mcp` | workers.dev only | Local TS source + exact deployed bundle |
| workers/football-parlaykings-net | `football-parlaykings-net` | football.parlaykings.net | Exact deployed bundle only (no local source) |
| workers/stream-setup-worker | `stream-setup-worker` | workers.dev only | Local source + exact deployed bundle |
| workers/vault-grimaldi-tv | `vault-grimaldi-tv` | vault.grimaldi.tv | Local source + exact deployed bundle |

`deployed-<name>-<date>.js` = byte-exact code served by Cloudflare at pull
time. `<name>.settings.json` = live bindings/compat settings (secret VALUES
are never included — only binding names). Where a local source folder exists
it is copied whole; the deployed bundle is authoritative when they differ
(wrangler re-bundles on upload, so expect small byte diffs vs local source).

## Sites (Pages, direct upload — no git integration)

| Repo dir | Pages project | Domain | Source |
|---|---|---|---|
| sites/live-grimaldi-tv | live-grimaldi-tv | live.grimaldi.tv | Local folder |
| sites/football-grimaldi-tv | football-grimaldi-tv | football.grimaldi.tv | Local folder |
| sites/wnba-grimaldi-tv | wnba-grimaldi-tv | wnba.grimaldi.tv | Local folder |
| sites/mlb-grimaldi-tv | mlb-grimaldi-tv | mlb.grimaldi.tv | Local folder |
| sites/basketball-grimaldi-tv | basketball-grimaldi-tv | basketball.grimaldi.tv | Local folder |
| sites/tennis-grimaldi-tv | tennis-grimaldi-tv | tennis.grimaldi.tv | Local folder |
| sites/ufc-grimaldi-tv | ufc-grimaldi-tv | ufc.grimaldi.tv | Local folder |
| sites/grimaldi-tv | grimaldi-tv | grimaldi.tv | Local folder |
| sites/videos-grimaldi-tv | videos-grimaldi-tv | videos.grimaldi.tv | Live HTTP mirror (no local source, Pages has no download) |
| sites/guest-grimaldi-tv | guest-grimaldi-tv | guest.grimaldi.tv | Local folder |
| sites/pulse-grimaldi-tv | pulse-grimaldi-tv | pulse.grimaldi.tv | Local folder |
| sites/trivia-grimaldi-tv | trivia-grimaldi-tv | trivia.grimaldi.tv | Local folder |
| sites/studio-grimaldi-tv | studio-grimalditv | studio.grimaldi.tv | Local folder |
| sites/dennis.grimaldi.tv | dennis-grimaldi-tv | dennis.grimaldi.tv | Local folder |
| sites/luella-grimaldi-tv | luella-grimaldi-tv | luella.grimaldi.tv | Local folder |

Local sources may lag the live deployment (Pages gives no way to download
what is actually serving). Dot-named duplicates (grimaldi.tv/,
trivia.grimaldi.tv, wnba.grimaldi.tv) and the 81MB version-pile under
grimaldi.tv/ were left out as stale build accumulation — still on local disk.
