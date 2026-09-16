import { isAuthed, json } from "../lib/auth.js";

export async function onRequestGet({ request, env }) {
  if (await isAuthed(request, env)) return json({ ok: true });
  return json({ ok: false }, 401);
}
