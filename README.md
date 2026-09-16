# ParlayKings (parlaykings.net)

Current source of the ParlayKings Cloudflare Worker (SAM — Sports Analysis
Machine), as deployed. Cloudflare worker name: `ai`. Live version: c13de2ed.

Serves: ai.grimaldi.tv, parlaykings.net, www.parlaykings.net,
parlaykings.app, www.parlaykings.app.

- `workers/parlaykings/` — full worker source, mirrored from the ParlayKings6
  working copy. Deploy from there with `wrangler deploy`.
- `workers/parlaykings/deployed-ai-20260915.js` — byte-exact code served by
  Cloudflare at pull time. `ai.settings.json` — live bindings/compat
  settings (binding names only, never secret values).
- `SITES.md` — deploy notes and version history pointer.

No secrets live here: `*.bak`, `node_modules/`, `.wrangler/`, `.env*`,
and OS noise are excluded.
