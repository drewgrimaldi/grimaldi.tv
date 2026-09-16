export const COOKIE = "pulse_session";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 14;

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra,
    },
  });
}

export function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return "";
}

function bytes(str) {
  return new TextEncoder().encode(str);
}

export async function sha256Hex(str) {
  const digest = await crypto.subtle.digest("SHA-256", bytes(str));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function timingSafeEqual(a, b) {
  const left = bytes(String(a || ""));
  const right = bytes(String(b || ""));
  const len = Math.max(left.length, right.length, 1);
  const x = new Uint8Array(len);
  const y = new Uint8Array(len);
  x.set(left);
  y.set(right);
  let diff = left.length ^ right.length;
  for (let i = 0; i < len; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export function expectedUser(env) {
  return String(env.PULSE_USERNAME || "drewgrimaldi").trim().toLowerCase();
}

export function expectedPassword(env) {
  return String(env.PULSE_PASSWORD || "").trim();
}

export async function sessionToken(env) {
  const secret = expectedPassword(env);
  const user = expectedUser(env);
  const day = Math.floor(Date.now() / 86400000);
  return sha256Hex(`pulse|${user}|${secret}|${day}`);
}

export async function isAuthed(request, env) {
  const secret = expectedPassword(env);
  if (!secret) return false;
  const cookie = readCookie(request, COOKIE);
  if (!cookie) return false;
  const today = await sessionToken(env);
  const yesterday = await sha256Hex(
    `pulse|${expectedUser(env)}|${secret}|${Math.floor(Date.now() / 86400000) - 1}`,
  );
  return (await timingSafeEqual(cookie, today)) || (await timingSafeEqual(cookie, yesterday));
}
