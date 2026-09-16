# ParlayKings deploy notes

Worker `ai` → https://ai.drewgrimaldi.workers.dev
Custom domains: ai.grimaldi.tv, parlaykings.net, www.parlaykings.net,
parlaykings.app, www.parlaykings.app.

## Live versions
- c13de2ed (2026-09-16) — tennis coin flips stand, capped at 3 a day; in-code
  CHANGELOG entry included. Bayesian band calibration on (down-only).
- 920f514f (2026-09-15) — calibration re-enable redeploy.
- 64c269b2 (2026-09-15) — calibration re-enable.

## Working copy
ParlayKings6 (local). Deploy: `wrangler deploy` from that folder, then
confirm with `wrangler deployments status` (expect 100% on the new version).
Full test suite: `npm test` (13 files, 260 passing).
