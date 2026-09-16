# ParlayKings + Grimaldi.tv sites

Current source of the ParlayKings Cloudflare Worker (SAM — Sports Analysis
Machine) plus the Grimaldi.tv Pages sites, as deployed. See [SITES.md](SITES.md)
for the full manifest (folder → Cloudflare project → domain → source).

- `workers/parlaykings/` — full worker source, mirrored from the ParlayKings6
  working copy. Cloudflare worker name: `ai`. Live version: c13de2ed.
  Serves ai.grimaldi.tv, parlaykings.net, www.parlaykings.net,
  parlaykings.app, www.parlaykings.app. Deploy from the working copy with
  `wrangler deploy`.
- `sites/` — 12 sites: grimaldi.tv plus football, mlb, basketball, ufc,
  wnba, tennis, dennis, trivia, live, videos, vault (.grimaldi.tv). From
  local folders, except videos- which is a live mirror (Pages offers no
  download) and vault- which pairs its worker source with its static files.

No secrets live here: `*.bak`, `node_modules/`, `.wrangler/`, `.env*`,
`.dev.vars`, and OS noise are excluded.
