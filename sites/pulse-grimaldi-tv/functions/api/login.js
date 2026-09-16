import {
  COOKIE,
  COOKIE_MAX_AGE,
  expectedPassword,
  expectedUser,
  json,
  sessionToken,
  timingSafeEqual,
} from "../lib/auth.js";

export async function onRequestPost({ request, env }) {
  const password = expectedPassword(env);
  if (!password) return json({ error: "Login is not set yet." }, 503);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Bad JSON" }, 400);
  }
  const username = String(body.username || "").trim().toLowerCase();
  const given = String(body.password || "");
  const userOk = await timingSafeEqual(username, expectedUser(env));
  const passOk = await timingSafeEqual(given, password);
  if (!userOk || !passOk) return json({ error: "Wrong username or password." }, 401);
  const token = await sessionToken(env);
  return json(
    { ok: true },
    200,
    {
      "set-cookie": `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${COOKIE_MAX_AGE}`,
    },
  );
}
