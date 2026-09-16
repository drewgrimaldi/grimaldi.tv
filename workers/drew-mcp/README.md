# Drew's Universal MCP - SAM + Airtable + Supabase + Cloudflare Stream

One Cloudflare Worker that exposes everything to Claude, Grok, AntiGravity, Gemini, and Meta AI (via Meta Model API).

## Tools exposed

**Supabase Bets** (from your Ai Grimaldi Bets replica sheet):
- `bets_query` - league, result, model_version, confidence_min
- `bets_insert` - auto-log from ai.grimaldi.tv
- `bets_leaderboard` - wins/losses by league/model

**Airtable Guest Outreach** (from Tier-1 Outreach Pack doc):
- `outreach_get_queue` - Seth Walder, Ben Baldwin, Ethan Strauss, Nate Silver, Austin Mock, Derek Thompson + status
- `outreach_log_email` - logs + Day 4 / Day 8 follow-ups

**Cloudflare Stream** (grimaldi.tv video library):
- `stream_list` / `cf_stream_list` — list videos (uid is the playback id)
- `cf_stream_upload` — copy from a public URL, or mint a one-time uploadURL

**Cloudflare Pages + Worker logs** (needs `CLOUDFLARE_API_TOKEN`):
- `cf_pages_deploy` — list/status/rebuild/retry/rollback wnba.grimaldi.tv, grimaldi.tv, and the other sport sites. Direct Upload projects cannot receive laptop files from this Worker; Git-connected projects can rebuild.
- `cf_worker_logs` — Workers Observability for `drew-mcp` (or `script=ai` for SAM)

## Quick deploy

```bash
npm install
cp .dev.vars.example .dev.vars
# edit .dev.vars with real keys

# Set secrets in Cloudflare (production)
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_SERVICE_KEY
npx wrangler secret put AIRTABLE_PAT
npx wrangler secret put AIRTABLE_BASE_ID
npx wrangler secret put CLOUDFLARE_STREAM_TOKEN
npx wrangler secret put CLOUDFLARE_API_TOKEN
npx wrangler secret put MCP_AUTH_KEY

npx wrangler deploy
# live: https://drew-mcp.drewgrimaldi.workers.dev/mcp
```

## Connect to assistants

**Claude / AntiGravity / Cursor / Windsurf** - same file `~/.config/claude/mcp.json` or `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "drew-sam": {
      "url": "https://drew-mcp.your-subdomain.workers.dev/mcp",
      "headers": { "x-api-key": "your MCP_AUTH_KEY" }
    }
  }
}
```

**Gemini CLI:**
```bash
gemini mcp add drew-sam --url https://drew-mcp.your-subdomain.workers.dev/mcp --header "x-api-key: YOUR_KEY"
```

**Grok:** Use via Cursor - Grok in Cursor reads the same mcp.json. Or use mcp-proxy.

**Meta AI (me):** Use Meta Model API preview - attach your MCP URL as a tool server. UI for custom MCP in meta.ai app coming soon.

## Security

- You had a `sb_secret_` key in a Google Doc. ROTATE IT in Supabase dashboard before deploying.
- Never commit .dev.vars
- MCP_AUTH_KEY protects your endpoint - all requests need x-api-key header.

## Test

Ask any assistant: "Query my bets for WNBA today" or "Get my Tier-1 outreach queue"
