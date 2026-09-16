const X_STATUS_RE = /(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/(?:i\/(?:web\/)?status|[^/\s]+\/status)\/(\d+)/i;

export function parseXStatusId(url) {
  const m = String(url || "").match(X_STATUS_RE);
  return m ? m[1] : null;
}

export function normalizeXUrl(url) {
  const id = parseXStatusId(url);
  if (!id) return null;
  const handleMatch = String(url).match(/(?:x\.com|twitter\.com)\/([^/\s]+)\/status\/\d+/i);
  const handle = handleMatch && handleMatch[1] && handleMatch[1] !== "i" ? handleMatch[1] : "i";
  return `https://x.com/${handle}/status/${id}`;
}

export function extractXUrls(text) {
  const found = String(text || "").match(/https?:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/[^\s)]+/gi) || [];
  const out = [];
  const seen = new Set();
  for (const raw of found) {
    const url = normalizeXUrl(raw.replace(/[),.;]+$/, ""));
    if (url && !seen.has(url)) {
      seen.add(url);
      out.push(url);
    }
  }
  return out;
}

export function isMcpAuthorized(request, env) {
  const expected = String(env.STUDIO_MCP_TOKEN || "").trim();
  if (!expected) return false;
  const header = request.headers.get("Authorization") || "";
  const bearer = header.replace(/^Bearer\s+/i, "").trim();
  const query = String(new URL(request.url).searchParams.get("token") || "").trim();
  return (bearer && bearer === expected) || (query && query === expected);
}

export function restHeaders(env) {
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  const url = env.SUPABASE_URL;
  if (!key || !url) return null;
  return {
    url,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    }
  };
}

function todayFolder() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
}

export async function listNotes(env, { folder, limit } = {}) {
  const rest = restHeaders(env);
  if (!rest) throw new Error("Supabase is not configured on studio.");
  const params = new URLSearchParams({
    select: "*",
    order: "created_date.desc",
    limit: String(Math.min(Number(limit) || 80, 200))
  });
  if (folder) params.set("folder", `eq.${folder}`);
  const res = await fetch(`${rest.url}/rest/v1/podcast_notes?${params}`, { headers: rest.headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || `List failed (${res.status})`);
  return Array.isArray(data) ? data : [];
}

export async function listFolders(env) {
  const notes = await listNotes(env, { limit: 200 });
  const folders = [...new Set(notes.map((n) => n.folder || n.show_date || "(No Date)"))];
  return folders;
}

export async function createNote(env, input = {}) {
  const rest = restHeaders(env);
  if (!rest) throw new Error("Supabase is not configured on studio.");

  const urls = [];
  if (Array.isArray(input.urls)) {
    for (const u of input.urls) {
      const n = normalizeXUrl(u) || String(u || "").trim();
      if (n) urls.push(n);
    }
  }
  if (input.url) {
    const n = normalizeXUrl(input.url) || String(input.url).trim();
    if (n) urls.push(n);
  }
  for (const extra of extractXUrls(input.notes || "")) {
    if (!urls.includes(extra)) urls.push(extra);
  }
  if (input.links) {
    for (const line of String(input.links).split(/[\n,\s]+/)) {
      const n = normalizeXUrl(line) || (line.startsWith("http") ? line.trim() : "");
      if (n && !urls.includes(n)) urls.push(n);
    }
  }

  const xUrls = urls.filter((u) => parseXStatusId(u));
  const isX = xUrls.length > 0;
  const folder = String(input.folder || (isX ? "X Videos" : todayFolder())).trim();
  const tags = String(input.tags || (isX ? "x,video" : "")).trim();
  const notes = String(input.notes || (xUrls.length === 1 ? "X video" : `${xUrls.length} X videos`)).trim();

  if (!notes && urls.length === 0) throw new Error("Need a note or a link.");

  const payload = {
    folder,
    notes,
    links: urls.join("\n"),
    tags,
    show_date: folder,
    text: notes
  };

  const res = await fetch(`${rest.url}/rest/v1/podcast_notes`, {
    method: "POST",
    headers: rest.headers,
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || data.error || `Create failed (${res.status})`);
  const row = Array.isArray(data) ? data[0] : data;
  return { ...row, page: "https://studio.grimaldi.tv/Notes" };
}
