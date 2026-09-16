import { McpAgent } from "agents/mcp";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export type Env = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  AIRTABLE_PAT?: string;
  AIRTABLE_API_KEY?: string;
  AIRTABLE_BASE_ID?: string;
  MCP_AUTH_KEY?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  CF_ACCOUNT_ID?: string;
  CLOUDFLARE_API_TOKEN?: string;
  CLOUDFLARE_STREAM_TOKEN?: string;
  CF_API_TOKEN?: string;
};

const REPLICA_URL = "https://ai.grimaldi.tv/api/bets-replica.json";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-api-key, mcp-session-id, MCP-Protocol-Version",
  "Access-Control-Expose-Headers": "mcp-session-id"
};

type BetRow = Record<string, unknown>;

function text(s: string, isError = false) {
  return { content: [{ type: "text" as const, text: s }], ...(isError ? { isError: true } : {}) };
}

async function loadBets(): Promise<BetRow[]> {
  const res = await fetch(REPLICA_URL);
  if (!res.ok) throw new Error(`bets replica HTTP ${res.status}`);
  const json: any = await res.json();
  const records = Array.isArray(json) ? json : json.records || json.rows || [];
  return records.map((r: any) => (r && r.fields ? { id: r.id, ...r.fields } : r));
}

const PAGES_ALIASES: Record<string, string> = {
  "wnba": "wnba-grimaldi-tv",
  "wnba.grimaldi.tv": "wnba-grimaldi-tv",
  "grimaldi": "grimaldi-tv",
  "grimaldi.tv": "grimaldi-tv",
  "football": "football-grimaldi-tv",
  "football.grimaldi.tv": "football-grimaldi-tv",
  "mlb": "mlb-grimaldi-tv",
  "mlb.grimaldi.tv": "mlb-grimaldi-tv",
  "basketball": "basketball-grimaldi-tv",
  "basketball.grimaldi.tv": "basketball-grimaldi-tv",
  "ufc": "ufc-grimaldi-tv",
  "ufc.grimaldi.tv": "ufc-grimaldi-tv",
  "tennis": "tennis-grimaldi-tv",
  "tennis.grimaldi.tv": "tennis-grimaldi-tv",
  "studio": "studio-grimalditv",
  "studio.grimaldi.tv": "studio-grimalditv",
  "guest": "guest-grimaldi-tv",
  "guest.grimaldi.tv": "guest-grimaldi-tv",
  "live": "live-grimaldi-tv",
  "live.grimaldi.tv": "live-grimaldi-tv",
  "pulse": "pulse-grimaldi-tv",
  "pulse.grimaldi.tv": "pulse-grimaldi-tv"
};

const PAGES_FOLDERS: Record<string, { folder: string; deploy: string }> = {
  "wnba-grimaldi-tv": { folder: "wnba-grimaldi-tv", deploy: "wrangler pages deploy . --project-name wnba-grimaldi-tv" },
  "grimaldi-tv": { folder: "grimaldi-tv", deploy: "wrangler pages deploy . --project-name grimaldi-tv" },
  "football-grimaldi-tv": { folder: "football-grimaldi-tv", deploy: "wrangler pages deploy . --project-name football-grimaldi-tv" },
  "mlb-grimaldi-tv": { folder: "mlb-grimaldi-tv", deploy: "wrangler pages deploy . --project-name mlb-grimaldi-tv" },
  "basketball-grimaldi-tv": { folder: "basketball-grimaldi-tv", deploy: "wrangler pages deploy . --project-name basketball-grimaldi-tv" },
  "ufc-grimaldi-tv": { folder: "ufc-grimaldi-tv", deploy: "wrangler pages deploy . --project-name ufc-grimaldi-tv" },
  "tennis-grimaldi-tv": { folder: "tennis-grimaldi-tv", deploy: "wrangler pages deploy . --project-name tennis-grimaldi-tv" },
  "studio-grimalditv": { folder: "studio-grimaldi-tv", deploy: "wrangler pages deploy dist --project-name studio-grimalditv" },
  "guest-grimaldi-tv": { folder: "guest-grimaldi-tv", deploy: "wrangler pages deploy dist --project-name guest-grimaldi-tv" },
  "live-grimaldi-tv": { folder: "live-grimaldi-tv", deploy: "wrangler pages deploy . --project-name live-grimaldi-tv" },
  "pulse-grimaldi-tv": { folder: "pulse-grimaldi-tv", deploy: "wrangler pages deploy dist --project-name pulse-grimaldi-tv" }
};

function accountId(env: Env): string {
  return env.CLOUDFLARE_ACCOUNT_ID || env.CF_ACCOUNT_ID || "";
}

function cfToken(env: Env, kind: "stream" | "api"): string {
  if (kind === "stream") {
    return env.CLOUDFLARE_STREAM_TOKEN || env.CLOUDFLARE_API_TOKEN || env.CF_API_TOKEN || "";
  }
  return env.CLOUDFLARE_API_TOKEN || env.CF_API_TOKEN || env.CLOUDFLARE_STREAM_TOKEN || "";
}

function missingSecret(kind: "stream" | "api"): string {
  return kind === "stream"
    ? "CLOUDFLARE_STREAM_TOKEN is not set on Worker drew-mcp. Run: npx wrangler secret put CLOUDFLARE_STREAM_TOKEN"
    : "CLOUDFLARE_API_TOKEN is not set on Worker drew-mcp. Run: npx wrangler secret put CLOUDFLARE_API_TOKEN";
}

async function cfJson(
  path: string,
  env: Env,
  kind: "stream" | "api",
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; json: any }> {
  const acct = accountId(env);
  const token = cfToken(env, kind);
  if (!acct) return { ok: false, status: 0, json: { success: false, errors: [{ message: "CLOUDFLARE_ACCOUNT_ID is missing" }] } };
  if (!token) return { ok: false, status: 0, json: { success: false, errors: [{ message: missingSecret(kind) }] } };
  const url = path.startsWith("http") ? path : `https://api.cloudflare.com/client/v4/accounts/${acct}${path}`;
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const res = await fetch(url, { ...init, headers });
  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = { success: false, errors: [{ message: `Cloudflare HTTP ${res.status}` }] };
  }
  return { ok: res.ok && json?.success !== false, status: res.status, json };
}

function compactStream(v: any) {
  return {
    uid: v.uid,
    playback_id: v.uid,
    name: v.meta?.name || v.meta?.filename || null,
    readyToStream: v.readyToStream,
    status: v.status?.state || v.status || null,
    duration: v.duration,
    created: v.created,
    size: v.size,
    thumbnail: v.thumbnail,
    preview: v.preview,
    playback: v.playback || null
  };
}

function compactDeployment(d: any) {
  return {
    id: d.id,
    short_id: d.short_id,
    url: d.url,
    environment: d.environment,
    created_on: d.created_on,
    latest_stage: d.latest_stage
      ? { name: d.latest_stage.name, status: d.latest_stage.status }
      : null,
    trigger: d.deployment_trigger?.type || null,
    aliases: d.aliases || []
  };
}

function resolvePagesProject(input: string): string {
  const key = input.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  return PAGES_ALIASES[key] || input.trim();
}

export class DrewMCP extends McpAgent<Env> {
  server = new McpServer({ name: "drew-grimaldi-universal", version: "1.1.0" });

  async init() {
    this.server.tool(
      "bets_query",
      "Query SAM bets from the live Ai Grimaldi Bets replica. Filter by league, result, model version, confidence.",
      {
        league: z.string().optional().describe("Filter: NFL, WNBA, Soccer, MLB, NCAAF, etc"),
        result: z.string().optional().describe("Win, Loss, Push, Pending"),
        model_version: z.string().optional().describe("SAM XAI 2.1, SAM 1.5.8, etc"),
        confidence_min: z.number().min(0).max(100).optional(),
        limit: z.number().default(25)
      },
      async ({ league, result, model_version, confidence_min, limit }) => {
        try {
          let rows = await loadBets();
          if (league) {
            const needle = league.toLowerCase();
            rows = rows.filter((r) => String(r.League || "").toLowerCase().includes(needle));
          }
          if (result) {
            const needle = result.toLowerCase();
            rows = rows.filter((r) => String(r.Result || "").toLowerCase() === needle);
          }
          if (model_version) {
            const needle = model_version.toLowerCase();
            rows = rows.filter((r) => String(r["Model Version"] || "").toLowerCase().includes(needle));
          }
          if (typeof confidence_min === "number") {
            rows = rows.filter((r) => Number(r["Confidence %"] || 0) >= confidence_min);
          }
          rows.sort((a, b) => String(b["Event Date"] || "").localeCompare(String(a["Event Date"] || "")));
          const sliced = rows.slice(0, limit || 25);
          return text(JSON.stringify({ count: sliced.length, totalMatched: rows.length, records: sliced }, null, 2));
        } catch (err: any) {
          return text(err.message || String(err), true);
        }
      }
    );

    this.server.tool(
      "bets_leaderboard",
      "Win/loss record grouped by league and model version for the last N days",
      { days: z.number().default(30) },
      async ({ days }) => {
        try {
          const since = new Date();
          since.setDate(since.getDate() - (days || 30));
          const sinceKey = since.toISOString().slice(0, 10);
          const rows = (await loadBets()).filter((r) => String(r["Event Date"] || "") >= sinceKey);
          const agg: Record<string, { wins: number; losses: number; pushes: number; pending: number }> = {};
          for (const r of rows) {
            const key = `${r.League || "Unknown"} | ${r["Model Version"] || "Unknown"}`;
            if (!agg[key]) agg[key] = { wins: 0, losses: 0, pushes: 0, pending: 0 };
            const result = String(r.Result || "");
            if (result === "Win") agg[key].wins++;
            else if (result === "Loss") agg[key].losses++;
            else if (result === "Push") agg[key].pushes++;
            else agg[key].pending++;
          }
          return text(JSON.stringify(agg, null, 2));
        } catch (err: any) {
          return text(err.message || String(err), true);
        }
      }
    );

    this.server.tool(
      "bets_insert",
      "SAM already logs picks to Airtable from ai.grimaldi.tv. This tool does not write a second copy.",
      {
        bet_label: z.string(),
        league: z.string(),
        picked_winner: z.string(),
        confidence: z.number(),
        event_date: z.string(),
        model_version: z.string()
      },
      async () =>
        text(
          "Do not insert bets here. SAM logs to Airtable Ai Grimaldi Bets when a pick runs (typed or Run today). Query with bets_query."
        )
    );

    this.server.tool(
      "outreach_get_queue",
      "Get guest outreach queue from Airtable Guests table.",
      {
        status: z.string().optional(),
        focus_area: z.string().optional()
      },
      async ({ status, focus_area }) => {
        const pat = this.env.AIRTABLE_PAT || this.env.AIRTABLE_API_KEY || "";
        const baseId = this.env.AIRTABLE_BASE_ID;
        if (!pat || !baseId) return text("AIRTABLE_PAT is not set on Worker drew-mcp.", true);
        let filter = "";
        if (status) filter = `{Status} = '${status.replace(/'/g, "\\'")}'`;
        if (focus_area) {
          const part = `SEARCH('${focus_area.replace(/'/g, "\\'")}', {Focus Area})`;
          filter = filter ? `AND(${filter}, ${part})` : part;
        }
        const params = new URLSearchParams({ maxRecords: "30" });
        if (filter) params.set("filterByFormula", filter);
        const res = await fetch(`https://api.airtable.com/v0/${baseId}/Guests?${params}`, {
          headers: { Authorization: `Bearer ${pat}` }
        });
        const json: any = await res.json();
        if (!res.ok) return text(JSON.stringify(json), true);
        return text(JSON.stringify((json.records || []).map((r: any) => ({ id: r.id, ...r.fields })), null, 2));
      }
    );

    this.server.tool(
      "stream_list",
      "List Cloudflare Stream videos",
      { limit: z.number().default(20) },
      async ({ limit }) => {
        const { ok, json } = await cfJson(`/stream?per_page=${limit || 20}`, this.env, "stream");
        if (!ok && json?.errors?.[0]?.message) return text(json.errors[0].message, true);
        const videos = Array.isArray(json.result) ? json.result.map(compactStream) : json.result || json;
        return text(JSON.stringify(videos, null, 2), !ok);
      }
    );

    this.server.tool(
      "cf_stream_list",
      "List Cloudflare Stream videos on the grimaldi.tv account. Returns uid (playback id), name, readyToStream, thumbnail, and playback URLs.",
      { limit: z.number().default(20) },
      async ({ limit }) => {
        const { ok, json } = await cfJson(`/stream?per_page=${limit || 20}`, this.env, "stream");
        if (!ok && json?.errors?.[0]?.message) return text(json.errors[0].message, true);
        const videos = Array.isArray(json.result) ? json.result.map(compactStream) : json.result || json;
        return text(JSON.stringify({ count: Array.isArray(videos) ? videos.length : 0, videos }, null, 2), !ok);
      }
    );

    this.server.tool(
      "cf_stream_upload",
      "Upload a video to Cloudflare Stream. Pass source_url to copy from a public/R2 link. Omit source_url to get a one-time uploadURL (POST a file under 200MB to that URL). Returns uid / playback_id.",
      {
        source_url: z.string().url().optional().describe("Public HTTPS URL of the video (R2, S3, CDN). Stream fetches it."),
        name: z.string().optional().describe("Display name in the Stream library"),
        max_duration_seconds: z.number().int().min(1).max(21600).default(3600).describe("Required for direct upload URL reservation. Default 3600.")
      },
      async ({ source_url, name, max_duration_seconds }) => {
        if (source_url) {
          const body: Record<string, unknown> = { url: source_url };
          if (name) body.meta = { name };
          const { ok, json } = await cfJson("/stream/copy", this.env, "stream", {
            method: "POST",
            body: JSON.stringify(body)
          });
          if (!ok) return text(JSON.stringify(json, null, 2), true);
          return text(JSON.stringify({ uploaded: true, ...compactStream(json.result) }, null, 2));
        }
        const body: Record<string, unknown> = { maxDurationSeconds: max_duration_seconds || 3600 };
        if (name) body.meta = { name };
        const { ok, json } = await cfJson("/stream/direct_upload", this.env, "stream", {
          method: "POST",
          body: JSON.stringify(body)
        });
        if (!ok) return text(JSON.stringify(json, null, 2), true);
        const result = json.result || {};
        return text(
          JSON.stringify(
            {
              mode: "direct_upload",
              uid: result.uid,
              playback_id: result.uid,
              uploadURL: result.uploadURL,
              instructions: "POST the video file as multipart form field 'file' to uploadURL (max 200MB). Then call cf_stream_list or GET the uid for playback URLs."
            },
            null,
            2
          )
        );
      }
    );

    this.server.tool(
      "cf_pages_deploy",
      "Cloudflare Pages remote control for Grimaldi sites (wnba.grimaldi.tv, grimaldi.tv, etc.). list = all projects. status = recent deployments. rebuild = trigger a Git production build (Direct Upload sites cannot receive laptop files from this Worker; returns the official wrangler command). retry/rollback a deployment_id.",
      {
        project: z
          .string()
          .optional()
          .describe("Pages project or alias: wnba, grimaldi.tv, football, mlb, basketball, ufc, tennis, studio, guest, live, pulse"),
        action: z
          .enum(["list", "status", "rebuild", "retry", "rollback"])
          .default("status")
          .describe("list projects, status of one project, rebuild Git production, retry or rollback a deployment"),
        deployment_id: z.string().optional().describe("Required for retry and rollback"),
        branch: z.string().optional().describe("Git branch for rebuild. Defaults to the project production branch.")
      },
      async ({ project, action, deployment_id, branch }) => {
        const act = action || "status";
        if (act === "list") {
          const { ok, json } = await cfJson("/pages/projects?per_page=50", this.env, "api");
          if (!ok) return text(JSON.stringify(json, null, 2), true);
          const projects = (json.result || []).map((p: any) => ({
            name: p.name,
            subdomain: p.subdomain,
            domains: (p.domains || []).map((d: any) => d?.name || d),
            source: p.source?.type || "direct_upload",
            created_on: p.created_on,
            latest_deployment: p.latest_deployment ? compactDeployment(p.latest_deployment) : null
          }));
          return text(JSON.stringify({ count: projects.length, projects }, null, 2));
        }

        if (!project) return text("project is required unless action=list. Try wnba, grimaldi.tv, football, mlb.", true);

        const projectName = resolvePagesProject(project);
        const folder = PAGES_FOLDERS[projectName];
        const { ok: projOk, json: projJson } = await cfJson(`/pages/projects/${encodeURIComponent(projectName)}`, this.env, "api");
        if (!projOk) return text(JSON.stringify(projJson, null, 2), true);
        const sourceType = projJson.result?.source?.type || "direct_upload";
        const gitConnected = sourceType === "github" || sourceType === "gitlab";

        if (act === "status") {
          const { ok, json } = await cfJson(
            `/pages/projects/${encodeURIComponent(projectName)}/deployments?per_page=8`,
            this.env,
            "api"
          );
          if (!ok) return text(JSON.stringify(json, null, 2), true);
          return text(
            JSON.stringify(
              {
                project: projectName,
                source: sourceType,
                production_branch: projJson.result?.source?.config?.production_branch || null,
                canonical_folder: folder
                  ? `C:\\Users\\drewg\\OneDrive\\Desktop\\AIProject\\${folder.folder}`
                  : null,
                local_deploy: folder?.deploy || null,
                deployments: (json.result || []).map(compactDeployment)
              },
              null,
              2
            )
          );
        }

        if (act === "retry" || act === "rollback") {
          if (!deployment_id) return text(`deployment_id is required for ${act}. Use action=status first.`, true);
          const { ok, json } = await cfJson(
            `/pages/projects/${encodeURIComponent(projectName)}/deployments/${encodeURIComponent(deployment_id)}/${act}`,
            this.env,
            "api",
            { method: "POST" }
          );
          if (!ok) return text(JSON.stringify(json, null, 2), true);
          return text(JSON.stringify({ action: act, project: projectName, deployment: compactDeployment(json.result) }, null, 2));
        }

        if (act === "rebuild") {
          if (!gitConnected) {
            const { json: depJson } = await cfJson(
              `/pages/projects/${encodeURIComponent(projectName)}/deployments?per_page=5`,
              this.env,
              "api"
            );
            return text(
              JSON.stringify(
                {
                  pushed: false,
                  reason:
                    "This Pages project is Direct Upload, not Git-connected. The Worker cannot see files on your laptop or in AntiGravity. To ship a new build, run the official command from the official folder.",
                  project: projectName,
                  official_folder: folder
                    ? `C:\\Users\\drewg\\OneDrive\\Desktop\\AIProject\\${folder.folder}`
                    : `C:\\Users\\drewg\\OneDrive\\Desktop\\AIProject\\${projectName}`,
                  command: folder?.deploy || `wrangler pages deploy . --project-name ${projectName}`,
                  latest_deployments: (depJson.result || []).map(compactDeployment)
                },
                null,
                2
              ),
              true
            );
          }
          const init: RequestInit = { method: "POST" };
          if (branch) {
            const form = new FormData();
            form.set("branch", branch);
            init.body = form;
          }
          const { ok, json } = await cfJson(
            `/pages/projects/${encodeURIComponent(projectName)}/deployments`,
            this.env,
            "api",
            init
          );
          if (!ok) return text(JSON.stringify(json, null, 2), true);
          return text(
            JSON.stringify({ rebuilt: true, project: projectName, deployment: compactDeployment(json.result) }, null, 2)
          );
        }

        return text(`Unknown action ${act}`, true);
      }
    );

    this.server.tool(
      "cf_worker_logs",
      "Read recent Workers Observability logs. Defaults to Worker drew-mcp. Pass script=ai for live SAM (ai.grimaldi.tv).",
      {
        script: z.string().default("drew-mcp").describe("Worker name: drew-mcp, ai, vault-grimaldi-tv, etc."),
        minutes: z.number().int().min(1).max(10080).default(60).describe("Lookback window in minutes. Default 60."),
        limit: z.number().int().min(1).max(100).default(25),
        search: z.string().optional().describe("Filter log message text (case-sensitive includes)")
      },
      async ({ script, minutes, limit, search }) => {
        const to = Date.now();
        const from = to - (minutes || 60) * 60 * 1000;
        const filters: any[] = [
          {
            key: "$metadata.service",
            operation: "eq",
            type: "string",
            value: script || "drew-mcp"
          }
        ];
        if (search) {
          filters.push({
            key: "$metadata.message",
            operation: "includes",
            type: "string",
            value: search
          });
        }
        const body = {
          queryId: "drew-mcp-worker-logs",
          dry: true,
          view: "events",
          limit: limit || 25,
          timeframe: { from, to },
          parameters: {
            datasets: ["cloudflare-workers"],
            filterCombination: "and",
            filters
          }
        };
        const { ok, json } = await cfJson("/workers/observability/telemetry/query", this.env, "api", {
          method: "POST",
          body: JSON.stringify(body)
        });
        if (!ok) return text(JSON.stringify(json, null, 2), true);
        const events =
          json.result?.events?.events ||
          json.result?.events ||
          json.result?.invocations ||
          json.result ||
          json;
        return text(
          JSON.stringify(
            {
              script: script || "drew-mcp",
              from: new Date(from).toISOString(),
              to: new Date(to).toISOString(),
              events
            },
            null,
            2
          )
        );
      }
    );
  }
}

function authorized(request: Request, env: Env) {
  if (!env.MCP_AUTH_KEY) return true;
  const auth = request.headers.get("x-api-key") || new URL(request.url).searchParams.get("api_key") || "";
  const a = new TextEncoder().encode(auth);
  const b = new TextEncoder().encode(env.MCP_AUTH_KEY);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/health") {
      return new Response(JSON.stringify({ ok: true, mcp: "/mcp", name: "drew-mcp", version: "1.1.0" }), {
        headers: { "Content-Type": "application/json", ...CORS }
      });
    }

    if (url.pathname === "/mcp" || url.pathname.startsWith("/mcp/")) {
      if (!authorized(request, env)) {
        return new Response("Unauthorized - set x-api-key header", { status: 401, headers: CORS });
      }
      return DrewMCP.serve("/mcp", { binding: "DrewMCP" }).fetch(request, env, ctx);
    }

    return new Response("Not found", { status: 404, headers: CORS });
  }
};
