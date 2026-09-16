var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
var MANIFEST_KEY = "manifest";
var COOKIE = "vault_admin";
var COOKIE_MAX_AGE = 60 * 60 * 24 * 14;
function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra
    }
  });
}
__name(json, "json");
function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  const parts = raw.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return "";
}
__name(readCookie, "readCookie");
function bytes(str) {
  return new TextEncoder().encode(str);
}
__name(bytes, "bytes");
async function sha256Hex(str) {
  const digest = await crypto.subtle.digest("SHA-256", bytes(str));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(sha256Hex, "sha256Hex");
async function timingSafeEqual(a, b) {
  const left = bytes(a);
  const right = bytes(b);
  const len = Math.max(left.length, right.length, 1);
  const x = new Uint8Array(len);
  const y = new Uint8Array(len);
  x.set(left);
  y.set(right);
  let diff = left.length ^ right.length;
  for (let i = 0; i < len; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
__name(timingSafeEqual, "timingSafeEqual");
async function sessionToken(secret) {
  const day = Math.floor(Date.now() / 864e5);
  return sha256Hex(`vault|${secret}|${day}`);
}
__name(sessionToken, "sessionToken");
async function isAdmin(request, env) {
  const secret = String(env.VAULT_ADMIN_KEY || "").trim();
  if (!secret) return false;
  const cookie = readCookie(request, COOKIE);
  if (!cookie) return false;
  const today = await sessionToken(secret);
  const yesterday = await sha256Hex(`vault|${secret}|${Math.floor(Date.now() / 864e5) - 1}`);
  return await timingSafeEqual(cookie, today) || await timingSafeEqual(cookie, yesterday);
}
__name(isAdmin, "isAdmin");
async function loadManifest(env) {
  const raw = await env.VAULT.get(MANIFEST_KEY);
  if (!raw) return { clips: [] };
  try {
    const parsed = JSON.parse(raw);
    return { clips: Array.isArray(parsed.clips) ? parsed.clips : [] };
  } catch {
    return { clips: [] };
  }
}
__name(loadManifest, "loadManifest");
async function saveManifest(env, manifest) {
  await env.VAULT.put(MANIFEST_KEY, JSON.stringify(manifest));
}
__name(saveManifest, "saveManifest");
function publicClip(clip, customer) {
  const uid = clip.uid || clip.id;
  return {
    id: clip.id,
    title: clip.title,
    description: clip.description || "",
    episode: clip.episode || "",
    date: clip.date || "",
    duration: clip.duration || 0,
    uid,
    createdAt: clip.createdAt,
    thumbnail: `https://${customer}.cloudflarestream.com/${uid}/thumbnails/thumbnail.jpg?time=2s&height=720`,
    embed: `https://${customer}.cloudflarestream.com/${uid}/iframe?poster=https://${customer}.cloudflarestream.com/${uid}/thumbnails/thumbnail.jpg`
  };
}
__name(publicClip, "publicClip");
async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const customer = env.STREAM_CUSTOMER || "customer-5ri6gyeyivgck997";
  if (path === "/api/clips" && request.method === "GET") {
    const manifest = await loadManifest(env);
    const clips = [...manifest.clips].sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.createdAt).localeCompare(String(a.createdAt))).map((clip) => publicClip(clip, customer));
    return json({ clips });
  }
  if (path === "/api/unlock" && request.method === "POST") {
    const secret = String(env.VAULT_ADMIN_KEY || "").trim();
    if (!secret) return json({ error: "Admin unlock is not set yet." }, 503);
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Bad JSON" }, 400);
    }
    const password = String(body.password || "").trim();
    if (!await timingSafeEqual(password, secret)) {
      return json({ error: "Wrong unlock." }, 401);
    }
    const token = await sessionToken(secret);
    return json(
      { ok: true },
      200,
      { "set-cookie": `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}` }
    );
  }
  if (!await isAdmin(request, env)) {
    return json({ error: "Unlock required." }, 401);
  }
  if (path === "/api/upload-url" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Bad JSON" }, 400);
    }
    const title = String(body.title || "").trim();
    if (!title) return json({ error: "Title is required." }, 400);
    const date = String(body.date || "").trim();
    const episode = String(body.episode || "").trim();
    const description = String(body.description || "").trim();
    const direct = await env.STREAM.createDirectUpload({
      maxDurationSeconds: 600,
      expiry: new Date(Date.now() + 60 * 60 * 1e3).toISOString(),
      creator: "vault.grimaldi.tv",
      meta: {
        vault: "1",
        title,
        date,
        episode,
        description
      },
      thumbnailTimestampPct: 0.08
    });
    return json({
      uploadURL: direct.uploadURL,
      uid: direct.id,
      title,
      date,
      episode,
      description
    });
  }
  if (path === "/api/clips" && request.method === "POST") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "Bad JSON" }, 400);
    }
    const uid = String(body.uid || "").trim();
    const title = String(body.title || "").trim();
    if (!uid || !title) return json({ error: "uid and title are required." }, 400);
    const clip = {
      id: uid,
      uid,
      title,
      description: String(body.description || "").trim(),
      episode: String(body.episode || "").trim(),
      date: String(body.date || "").trim(),
      duration: Number(body.duration) || 0,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    const manifest = await loadManifest(env);
    manifest.clips = manifest.clips.filter((row) => row.uid !== uid && row.id !== uid);
    manifest.clips.unshift(clip);
    await saveManifest(env, manifest);
    return json({ ok: true, clip: publicClip(clip, customer) });
  }
  if (path.startsWith("/api/clips/") && request.method === "DELETE") {
    const uid = decodeURIComponent(path.slice("/api/clips/".length));
    const manifest = await loadManifest(env);
    manifest.clips = manifest.clips.filter((row) => row.uid !== uid && row.id !== uid);
    await saveManifest(env, manifest);
    try {
      await env.STREAM.video(uid).delete();
    } catch {
    }
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
__name(handleApi, "handleApi");
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return env.ASSETS.fetch(new Request(new URL("/index.html", url.origin)));
    }
    if (url.pathname === "/admin" || url.pathname === "/admin/" || url.pathname === "/admin.html") {
      return env.ASSETS.fetch(new Request(new URL("/admin.html", url.origin)));
    }
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          headers: {
            "access-control-allow-origin": url.origin,
            "access-control-allow-methods": "GET,POST,DELETE,OPTIONS",
            "access-control-allow-headers": "content-type"
          }
        });
      }
      try {
        return await handleApi(request, env);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Server error";
        return json({ error: message }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
