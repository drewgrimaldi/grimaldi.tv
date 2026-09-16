import { createNote, isMcpAuthorized, listFolders, listNotes, parseXStatusId } from "../lib/notes.js";
import { summarizeXVideo } from "../lib/x-summary.js";
import { requireUser, json, jsonError } from "./functions/_auth.js";

function cors() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Content-Type": "application/json"
  };
}

async function allow(request, env) {
  if (isMcpAuthorized(request, env)) return { ok: true };
  const { user, reason } = await requireUser(request, env);
  if (user) return { ok: true };
  return { ok: false, reason: reason || "Unauthorized" };
}

export async function onRequestOptions() {
  return new Response(null, { headers: cors() });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const gate = await allow(request, env);
  if (!gate.ok) return jsonError(gate.reason, 401);
  try {
    const url = new URL(request.url);
    const folder = url.searchParams.get("folder") || undefined;
    const limit = url.searchParams.get("limit");
    if (url.searchParams.get("folders") === "1") {
      return json({ ok: true, folders: await listFolders(env) });
    }
    const notes = await listNotes(env, { folder, limit });
    return json({ ok: true, count: notes.length, notes });
  } catch (err) {
    return jsonError(err.message);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const gate = await allow(request, env);
  if (!gate.ok) return jsonError(gate.reason, 401);
  try {
    const body = await request.json().catch(() => ({}));
    const xUrl = body.url || (Array.isArray(body.urls) ? body.urls[0] : "") || "";
    if (parseXStatusId(xUrl) && !body.skip_summary) {
      const summed = await summarizeXVideo(env, xUrl, body.notes || "");
      const note = await createNote(env, {
        urls: [summed.links],
        notes: summed.notes,
        folder: body.folder || summed.folder,
        tags: body.tags || summed.tags
      });
      return json({ ok: true, note }, 201);
    }
    const note = await createNote(env, body);
    return json({ ok: true, note }, 201);
  } catch (err) {
    return jsonError(err.message, 400);
  }
}
