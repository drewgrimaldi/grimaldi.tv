# grimaldi.tv

Current state of the Grimaldi.tv + ParlayKings web properties on Cloudflare,
as pulled 2026-09-16. See [SITES.md](SITES.md) for the full manifest
(repo dir → Cloudflare project → domain → source).

- `workers/` — the 8 Workers scripts. `workers/parlaykings` is the full
  ParlayKings source (SAM / parlaykings.net, Cloudflare worker `ai`); the
  rest pair local sources (where they exist) with byte-exact deployed bundles.
- `sites/` — the 15 Pages sites, from local folders (videos- is a live mirror).

No secrets live here: `*.settings.json` files carry binding names only,
and `*.bak`, `node_modules/`, `.wrangler/`, and OS noise are excluded.
