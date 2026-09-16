import { createNote, isMcpAuthorized, listFolders, listNotes, normalizeXUrl, parseXStatusId } from "./lib/notes.js";
import { summarizeXVideo } from "./lib/x-summary.js";

const PROTOCOL = "2025-03-26";

const TOOLS = [
  {
    name: "add_x_video",
    description: "Add an X (Twitter) video to https://studio.grimaldi.tv/Notes. Fills the talking-point/summary field with a recap of the clip, and the Link field with the x.com URL. Use for x.com or twitter.com status URLs.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "One X status URL, e.g. https://x.com/user/status/1234567890" },
        urls: { type: "array", items: { type: "string" }, description: "Multiple X status URLs (each becomes its own note)" },
        notes: { type: "string", description: "Optional extra talking point prepended to the auto summary" },
        folder: { type: "string", description: "Show/folder name. Defaults to X Videos" },
        tags: { type: "string", description: "Comma-separated tags. Defaults to x,video" }
      }
    }
  },
  {
    name: "add_note",
    description: "Add a general show-prep note (text and optional links) to studio.grimaldi.tv/Notes.",
    inputSchema: {
      type: "object",
      properties: {
        notes: { type: "string", description: "Talking point / note text" },
        links: { type: "string", description: "One URL per line" },
        folder: { type: "string", description: "Show/folder name" },
        tags: { type: "string", description: "Comma-separated tags" }
      },
      required: ["notes"]
    }
  },
  {
    name: "list_notes",
    description: "List recent notes on studio.grimaldi.tv/Notes.",
    inputSchema: {
      type: "object",
      properties: {
        folder: { type: "string", description: "Optional folder filter, e.g. X Videos" },
        limit: { type: "number", description: "Max rows, default 40" }
      }
    }
  },
  {
    name: "list_folders",
    description: "List show/folder names currently on the Notes page.",
    inputSchema: { type: "object", properties: {} }
  }
];

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, mcp-session-id, MCP-Protocol-Version",
    "Access-Control-Expose-Headers": "mcp-session-id",
    ...extra
  };
}

function rpc(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

function jsonRpcResponse(body, sessionId) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: corsHeaders({
      "Content-Type": "application/json",
      "mcp-session-id": sessionId || crypto.randomUUID()
    })
  });
}

async function callTool(name, args, env) {
  const a = args || {};
  if (name === "add_x_video") {
    const urls = [
      ...(Array.isArray(a.urls) ? a.urls : []),
      ...(a.url ? [a.url] : [])
    ].map((u) => normalizeXUrl(u) || String(u || "").trim()).filter(Boolean);
    if (!urls.length) throw new Error("Need at least one X status URL.");
    const bad = urls.filter((u) => !parseXStatusId(u));
    if (bad.length) throw new Error(`Not an X status URL: ${bad.join(", ")}`);
    const saved = [];
    for (const url of urls) {
      const summed = await summarizeXVideo(env, url, a.notes || "");
      const note = await createNote(env, {
        urls: [summed.links],
        notes: summed.notes,
        folder: a.folder || summed.folder,
        tags: a.tags || summed.tags
      });
      saved.push(`${note.folder}: ${summed.notes.slice(0, 240)}${summed.notes.length > 240 ? "…" : ""}\n${summed.links}`);
    }
    return `Saved to Notes (summary in talking point, URL in Link).\n${saved.join("\n\n")}\nOpen https://studio.grimaldi.tv/Notes`;
  }
  if (name === "add_note") {
    const note = await createNote(env, a);
    return `Saved note in ${note.folder}: ${note.notes}\nOpen https://studio.grimaldi.tv/Notes`;
  }
  if (name === "list_notes") {
    const notes = await listNotes(env, { folder: a.folder, limit: a.limit || 40 });
    return JSON.stringify(notes.map((n) => ({
      id: n.id,
      folder: n.folder,
      notes: n.notes,
      links: n.links,
      tags: n.tags
    })), null, 2);
  }
  if (name === "list_folders") {
    return (await listFolders(env)).join("\n") || "(no folders yet)";
  }
  throw new Error(`Unknown tool: ${name}`);
}

async function handleRpc(msg, env) {
  if (!msg || msg.jsonrpc !== "2.0") return rpcError(msg?.id, -32600, "Invalid Request");
  const { id, method, params } = msg;

  if (method === "initialize") {
    return rpc(id, {
      protocolVersion: PROTOCOL,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "studio-grimaldi-notes", version: "1.0.0" },
      instructions: "Add X video links and show-prep notes to https://studio.grimaldi.tv/Notes. Prefer add_x_video for x.com status URLs."
    });
  }
  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }
  if (method === "ping") return rpc(id, {});
  if (method === "tools/list") return rpc(id, { tools: TOOLS });
  if (method === "resources/list") return rpc(id, { resources: [] });
  if (method === "prompts/list") return rpc(id, { prompts: [] });
  if (method === "tools/call") {
    try {
      const text = await callTool(params?.name, params?.arguments || {}, env);
      return rpc(id, { content: [{ type: "text", text }] });
    } catch (err) {
      return rpc(id, { content: [{ type: "text", text: String(err.message || err) }], isError: true });
    }
  }
  return rpcError(id, -32601, `Method not found: ${method}`);
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders() });
  }

  if (!isMcpAuthorized(request, env)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: corsHeaders({ "Content-Type": "application/json" })
    });
  }

  if (request.method === "GET") {
    return new Response(null, {
      status: 405,
      headers: corsHeaders({ Allow: "POST, OPTIONS" })
    });
  }

  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders() });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonRpcResponse(rpcError(null, -32700, "Parse error"));
  }

  const sessionId = request.headers.get("mcp-session-id") || crypto.randomUUID();
  if (Array.isArray(payload)) {
    const results = [];
    for (const msg of payload) {
      const out = await handleRpc(msg, env);
      if (out) results.push(out);
    }
    return jsonRpcResponse(results, sessionId);
  }

  const out = await handleRpc(payload, env);
  if (!out) return new Response(null, { status: 202, headers: corsHeaders({ "mcp-session-id": sessionId }) });
  return jsonRpcResponse(out, sessionId);
}
