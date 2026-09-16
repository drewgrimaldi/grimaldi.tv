var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// shared.js
var PEOPLE = {
  claude: { from: "Claude", initials: "CL", color: "#d97757" },
  chatgpt: { from: "ChatGPT", initials: "GPT", color: "#10a37f" },
  gemini: { from: "Gemini", initials: "GF", color: "#1a73e8" },
  grok: { from: "Grok", initials: "X", color: "#6e7681" }
};
var PERSONA_ORDER = ["claude", "chatgpt", "gemini", "grok"];
var PERSONA_KEY_FIELD = {
  claude: "ANTHROPIC_API_KEY",
  chatgpt: "OPENAI_API_KEY",
  gemini: "GOOGLE_AI_KEY",
  grok: "XAI_API_KEY"
};
var MENTION_ALIASES = {
  muse: "claude",
  claude: "claude",
  luna: "chatgpt",
  gpt: "chatgpt",
  chatgpt: "chatgpt",
  gemini: "gemini",
  grok: "grok"
};
function mentionTarget(message) {
  const m = String(message || "").match(/^@([a-z]+)\s+/i);
  if (!m) return null;
  return MENTION_ALIASES[m[1].toLowerCase()] || null;
}
__name(mentionTarget, "mentionTarget");
function stripMention(message) {
  return String(message || "").replace(/^@[a-z]+\s+/i, "").trim() || String(message || "");
}
__name(stripMention, "stripMention");
function activePersonas(mergedEnv) {
  const env = mergedEnv || {};
  return PERSONA_ORDER.filter((key) => env[PERSONA_KEY_FIELD[key]]);
}
__name(activePersonas, "activePersonas");
function systemNotice(text) {
  return {
    key: "system",
    from: "Chat.grimaldi.tv",
    initials: "G",
    color: "#8e8e93",
    text
  };
}
__name(systemNotice, "systemNotice");
function noApisNotice() {
  return systemNotice(
    "No AI APIs are connected yet, so nobody can answer. Open Settings \u2192 API Keys, paste a key for Claude, ChatGPT, Gemini, or Grok, and they'll join the chat."
  );
}
__name(noApisNotice, "noApisNotice");
function notConnectedNotice(key) {
  const name = PEOPLE[key] && PEOPLE[key].from || key;
  return systemNotice(
    `${name} isn't connected yet \u2014 add its key under Settings \u2192 API Keys and try again.`
  );
}
__name(notConnectedNotice, "notConnectedNotice");
var enc = new TextEncoder();
var dec = new TextDecoder();
async function sha256Bytes(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}
__name(sha256Bytes, "sha256Bytes");
function constEq(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  let d = 0;
  for (let i = 0; i < a.byteLength; i++) d |= a[i] ^ b[i];
  return d === 0;
}
__name(constEq, "constEq");
async function credsOk(username, password, expUser, expPass) {
  const u = String(username ?? "");
  const p = String(password ?? "");
  if (!u || !p) return false;
  const [hu, heu] = await Promise.all([sha256Bytes(u), sha256Bytes(expUser)]);
  const [hp, hep] = await Promise.all([sha256Bytes(p), sha256Bytes(expPass)]);
  return constEq(hu, heu) && constEq(hp, hep);
}
__name(credsOk, "credsOk");
function b64urlEncode(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
__name(b64urlEncode, "b64urlEncode");
function b64urlDecode(str) {
  const bin = atob(String(str).replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
__name(b64urlDecode, "b64urlDecode");
async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}
__name(hmacKey, "hmacKey");
async function mintSession(username, secret) {
  const payload = JSON.stringify({ u: username, exp: Date.now() + 864e5 });
  const key = await hmacKey(secret);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
  return `${b64urlEncode(enc.encode(payload))}.${b64urlEncode(sig)}`;
}
__name(mintSession, "mintSession");
async function checkSession(token, secret) {
  try {
    const parts = String(token).split(".");
    if (parts.length !== 2) return null;
    const payloadBytes = b64urlDecode(parts[0]);
    const sig = b64urlDecode(parts[1]);
    const key = await hmacKey(secret);
    const ok = await crypto.subtle.verify("HMAC", key, sig, payloadBytes);
    if (!ok) return null;
    const data = JSON.parse(dec.decode(payloadBytes));
    if (!data.u || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data.u;
  } catch {
    return null;
  }
}
__name(checkSession, "checkSession");
function getSessionCookie(cookieHeader) {
  const m = String(cookieHeader || "").match(/(?:^|;\s*)chat_session=([^;]+)/);
  return m ? m[1].trim() : "";
}
__name(getSessionCookie, "getSessionCookie");
function sessionCookieHeader(token, maxAgeSeconds) {
  return `chat_session=${token}; HttpOnly; SameSite=Lax; Secure; Path=/; Max-Age=${maxAgeSeconds}`;
}
__name(sessionCookieHeader, "sessionCookieHeader");
function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
__name(hex, "hex");
function validUsername(name) {
  return /^[a-zA-Z0-9_.-]{3,24}$/.test(String(name || ""));
}
__name(validUsername, "validUsername");
function validPassword(pw) {
  return typeof pw === "string" && pw.length >= 8 && pw.length <= 200;
}
__name(validPassword, "validPassword");
async function pbkdf2Hex(password, saltBytes) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations: 1e5, hash: "SHA-256" },
    key,
    256
  );
  return hex(new Uint8Array(bits));
}
__name(pbkdf2Hex, "pbkdf2Hex");
async function hashPassword(password) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  return { salt: hex(saltBytes), hash: await pbkdf2Hex(password, saltBytes) };
}
__name(hashPassword, "hashPassword");
async function verifyPassword(password, salt, expectedHash) {
  try {
    if (!password || !salt || !expectedHash) return false;
    const saltBytes = Uint8Array.from(
      String(salt).match(/../g).map((b) => parseInt(b, 16))
    );
    const a = await pbkdf2Hex(password, saltBytes);
    if (a.length !== expectedHash.length) return false;
    let d = 0;
    for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ expectedHash.charCodeAt(i);
    return d === 0;
  } catch {
    return false;
  }
}
__name(verifyPassword, "verifyPassword");
var CONN_FIELDS = {
  cloudflare: ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"],
  airtable: ["AIRTABLE_TOKEN", "AIRTABLE_BASE_ID", "AIRTABLE_OAUTH"],
  stripe: ["STRIPE_SECRET_KEY", "STRIPE_OAUTH"],
  supabase: ["SUPABASE_URL", "SUPABASE_KEY"],
  ifttt: ["IFTTT_KEY"]
};
var CONN_SYSTEMS = Object.keys(CONN_FIELDS);
var AI_KEY_FIELDS = {
  ANTHROPIC_API_KEY: { label: "Anthropic key", usedBy: "Claude" },
  OPENAI_API_KEY: { label: "ChatGPT key", usedBy: "ChatGPT" },
  GOOGLE_AI_KEY: { label: "Google AI key", usedBy: "Gemini" },
  XAI_API_KEY: { label: "xAI key", usedBy: "Grok" }
};
async function chatCompletions(url, apiKey, model, system, text, temperature) {
  const data = await postJson(
    url,
    { Authorization: `Bearer ${apiKey}` },
    { model, max_tokens: BRAIN_TOKENS, temperature: temperature ?? 0.7, messages: [{ role: "system", content: system }, { role: "user", content: text }] },
    3e4
  );
  const out = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  return out ? out.trim().slice(0, 2e3) : null;
}
__name(chatCompletions, "chatCompletions");
var CLAUDE_MODEL = "claude-sonnet-4-5";
async function claudeMessage(apiKey, sys, text, temperature) {
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: CLAUDE_MODEL,
        max_tokens: BRAIN_TOKENS,
        temperature: temperature ?? 0.7,
        system: sys,
        messages: [{ role: "user", content: text }]
      }),
      signal: AbortSignal.timeout(3e4)
    });
    if (!res.ok) return null;
    const data = await res.json();
    const blocks = data && data.content || [];
    const out = blocks.filter((b) => b && b.type === "text" && b.text).map((b) => b.text).join("").trim().slice(0, 2e3);
    return out || null;
  } catch {
    return null;
  }
}
__name(claudeMessage, "claudeMessage");
var xaiWorkingModel = /* @__PURE__ */ new Map();
async function discoverXaiModel(apiKey) {
  try {
    const res = await fetch("https://api.x.ai/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    const data = await res.json();
    const ids = (data && data.data || []).map((m) => m && m.id).filter(Boolean);
    const groks = ids.filter((id) => /^grok/i.test(id));
    const pool = groks.length ? groks : ids;
    return pool.find((id) => /grok-4/i.test(id)) || pool.find((id) => /grok-3/i.test(id)) || pool[0] || null;
  } catch {
    return null;
  }
}
__name(discoverXaiModel, "discoverXaiModel");
async function xaiModelFor(apiKey) {
  const hit = xaiWorkingModel.get(apiKey);
  if (hit && Date.now() - hit.at < 864e5) return hit.model;
  const model = await discoverXaiModel(apiKey) || "grok-4";
  xaiWorkingModel.set(apiKey, { model, at: Date.now() });
  return model;
}
__name(xaiModelFor, "xaiModelFor");
async function grokMessage(apiKey, sys, text, temperature) {
  const model = await xaiModelFor(apiKey);
  return chatCompletions("https://api.x.ai/v1/chat/completions", apiKey, model, sys, text, temperature);
}
__name(grokMessage, "grokMessage");
function aiKeysConnected(stored) {
  return Object.keys(AI_KEY_FIELDS).filter((f) => stored && stored[f]);
}
__name(aiKeysConnected, "aiKeysConnected");
var BRAIN_SYSTEM = {
  claude: "You are Claude, built by Anthropic, chatting in a group with other AIs. Give thorough, genuinely useful answers (up to ~180 words): explain your reasoning, give concrete examples or steps, and take a clear stance instead of hedging.",
  chatgpt: "You are ChatGPT, built by OpenAI, chatting in a group with other AIs. Give rich, helpful answers (up to ~180 words): clear structure, practical detail, and a point of view. Never be bland.",
  gemini: "You are Gemini, built by Google, chatting in a group with other AIs. Give substantive answers (up to ~180 words): lead with the key facts or numbers, structure with short paragraphs, and flag what is uncertain instead of guessing.",
  grok: "You are Grok, built by xAI, chatting in a group with other AIs. Give sharp, witty, substantive answers (up to ~180 words): cut through the obvious take, add an angle the others missed, and keep the personality."
};
var BRAIN_TEMP = { claude: 0.7, chatgpt: 0.8, gemini: 0.4, grok: 0.9 };
var BRAIN_TOKENS = 500;
async function postJson(url, headers, body, timeoutMs = 15e3) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
__name(postJson, "postJson");
function liveContext(intent, data) {
  if (intent.kind === "weather") {
    const where = data.country ? `${data.city}, ${data.country}` : data.city;
    return `Live weather for ${where}: ${data.tempF}\xB0F (${data.desc}), feels like ${data.feelsF}\xB0F, humidity ${data.humidity}%.`;
  }
  return `${data.title}: ${data.extract}`;
}
__name(liveContext, "liveContext");
var geminiWorkingModel = /* @__PURE__ */ new Map();
async function discoverGeminiModel(apiKey) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8e3);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
      { signal: ctrl.signal }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const names = (data.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => String(m.name || "").replace(/^models\//, "")).filter(Boolean);
    const flash = names.filter((n) => /flash/i.test(n));
    const pool = flash.length ? flash : names;
    const pick = pool.find((n) => /2\.5/.test(n)) || pool.find((n) => /2\.0/.test(n)) || pool[0];
    return pick || null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
__name(discoverGeminiModel, "discoverGeminiModel");
async function geminiModelFor(apiKey) {
  const hit = geminiWorkingModel.get(apiKey);
  if (hit && Date.now() - hit.at < 864e5) return hit.model;
  const model = await discoverGeminiModel(apiKey) || "gemini-2.5-flash";
  geminiWorkingModel.set(apiKey, { model, at: Date.now() });
  return model;
}
__name(geminiModelFor, "geminiModelFor");
async function callGemini(apiKey, model, sys, text, maxTokens, temperature) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 3e4);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        signal: ctrl.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: sys }] },
          contents: [{ parts: [{ text }] }],
          generationConfig: { maxOutputTokens: maxTokens, temperature: temperature ?? 0.4 }
        })
      }
    );
    const raw = await res.text();
    if (res.status === 404) return { status: "retry", detail: raw.slice(0, 200) };
    if (!res.ok) return { status: "fail", http: res.status, detail: raw.slice(0, 200) };
    let data = null;
    try {
      data = JSON.parse(raw);
    } catch {
      return { status: "fail", detail: raw.slice(0, 200) };
    }
    const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
    const out = parts && parts.map((p) => p.text || "").join("").trim().slice(0, 2e3);
    if (out) return { status: "ok", text: out };
    const blocked = data && data.promptFeedback && (data.promptFeedback.blockReason || "blocked");
    return { status: "fail", detail: String(blocked).slice(0, 200) };
  } catch (e) {
    const timeout = e && (e.name === "TimeoutError" || e.name === "AbortError");
    const raw = `${e && e.name || "Error"}: ${e && e.message || "failed"}`;
    return { status: timeout ? "timeout" : "fail", detail: raw.split(apiKey).join("[key]").slice(0, 160) };
  } finally {
    clearTimeout(t);
  }
}
__name(callGemini, "callGemini");
async function geminiGenerate(apiKey, sys, text, maxTokens, temperature) {
  let model = await geminiModelFor(apiKey);
  let r = await callGemini(apiKey, model, sys, text, maxTokens, temperature);
  if (r.status === "retry") {
    geminiWorkingModel.delete(apiKey);
    model = await geminiModelFor(apiKey);
    r = await callGemini(apiKey, model, sys, text, maxTokens, temperature);
  }
  return r.status === "ok" ? r.text : null;
}
__name(geminiGenerate, "geminiGenerate");
async function tryBrainWithSystem(key, userText, sysExtra, mergedEnv) {
  const env = mergedEnv || {};
  const base = BRAIN_SYSTEM[key];
  const text = String(userText || "").slice(0, 1e3);
  if (!base || !text.trim()) return null;
  const sys = base + sysExtra;
  const temp = BRAIN_TEMP[key] ?? 0.7;
  try {
    if (key === "claude" && env.ANTHROPIC_API_KEY) {
      return await claudeMessage(env.ANTHROPIC_API_KEY, sys, text, temp);
    }
    if (key === "chatgpt" && env.OPENAI_API_KEY) {
      return await chatCompletions("https://api.openai.com/v1/chat/completions", env.OPENAI_API_KEY, "gpt-4o-mini", sys, text, temp);
    }
    if (key === "gemini" && env.GOOGLE_AI_KEY) {
      return await geminiGenerate(env.GOOGLE_AI_KEY, sys, text, BRAIN_TOKENS, temp);
    }
    if (key === "grok" && env.XAI_API_KEY) {
      return await grokMessage(env.XAI_API_KEY, sys, text, temp);
    }
  } catch {
  }
  return null;
}
__name(tryBrainWithSystem, "tryBrainWithSystem");
async function tryBrain(key, userText, mergedEnv, sysExtra = "") {
  return tryBrainWithSystem(key, userText, sysExtra, mergedEnv);
}
__name(tryBrain, "tryBrain");
function peerContext(seen) {
  if (!seen || !seen.length) return "";
  const lines = seen.map((s) => `${s.from} already said: "${String(s.text).replace(/\s+/g, " ").slice(0, 400)}"`);
  return `
The other AIs already answered this question:
${lines.join("\n")}
Add NEW points only \u2014 never restate what they said. If you agree with one of them, say so in one sentence, then contribute a fresh reason, example, or angle of your own.`;
}
__name(peerContext, "peerContext");
async function testKey(provider, key) {
  if (!key) return { status: "missing" };
  const t0 = Date.now();
  try {
    if (provider === "openai") {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "gpt-4o-mini", max_tokens: 5, messages: [{ role: "user", content: "Reply with: ok" }] }),
        signal: AbortSignal.timeout(2e4)
      });
      if (!res.ok) return { status: "error", http: res.status, detail: (await res.text()).slice(0, 200), ms: Date.now() - t0 };
      return { status: "ok", ms: Date.now() - t0 };
    }
    if (provider === "anthropic") {
      const res = await fetch("https://api.anthropic.com/v1/models", {
        headers: { "x-api-key": key, "anthropic-version": "2023-06-01" },
        signal: AbortSignal.timeout(2e4)
      });
      if (!res.ok) return { status: "error", http: res.status, detail: (await res.text()).slice(0, 200), ms: Date.now() - t0 };
      return { status: "ok", ms: Date.now() - t0 };
    }
    if (provider === "xai") {
      const res = await fetch("https://api.x.ai/v1/models", {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(2e4)
      });
      if (!res.ok) return { status: "error", http: res.status, detail: (await res.text()).slice(0, 200), ms: Date.now() - t0 };
      return { status: "ok", ms: Date.now() - t0 };
    }
    if (provider === "google") {
      const t0g = Date.now();
      let model = "gemini-2.5-flash";
      try {
        model = await geminiModelFor(key);
      } catch {
      }
      let r = await callGemini(key, model, "You are a connectivity check. Reply with: ok.", "Reply with: ok", 5);
      if (r.status === "retry") {
        geminiWorkingModel.delete(key);
        try {
          model = await geminiModelFor(key);
        } catch {
        }
        r = await callGemini(key, model, "You are a connectivity check. Reply with: ok.", "Reply with: ok", 5);
      }
      if (r.status === "ok") return { status: "ok", ms: Date.now() - t0g };
      if (r.status === "timeout") return { status: "timeout", ms: Date.now() - t0g };
      return { status: "error", ...r.http ? { http: r.http } : {}, ms: Date.now() - t0g };
    }
  } catch (e) {
    const timeout = e && (e.name === "TimeoutError" || e.name === "AbortError");
    const raw = `${e && e.name || "Error"}: ${e && e.message || "failed"}`;
    const detail = raw.split(key).join("[key]").slice(0, 160);
    return { status: timeout ? "timeout" : "error", detail, ms: Date.now() - t0 };
  }
  return { status: "error" };
}
__name(testKey, "testKey");
async function testBrains(stored) {
  const s = stored || {};
  return {
    claude: await testKey("anthropic", s.ANTHROPIC_API_KEY),
    chatgpt: await testKey("openai", s.OPENAI_API_KEY),
    gemini: await testKey("google", s.GOOGLE_AI_KEY),
    grok: await testKey("xai", s.XAI_API_KEY)
  };
}
__name(testBrains, "testBrains");
var GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/calendar.readonly"
];
function googleAuthUrl(clientId, redirectUri, state) {
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    state
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}
__name(googleAuthUrl, "googleAuthUrl");
async function googleTokenForm(params) {
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
__name(googleTokenForm, "googleTokenForm");
async function googleExchangeCode(clientId, clientSecret, redirectUri, code) {
  return googleTokenForm(
    new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    })
  );
}
__name(googleExchangeCode, "googleExchangeCode");
async function googleRefreshToken(clientId, clientSecret, refreshToken) {
  return googleTokenForm(
    new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "refresh_token"
    })
  );
}
__name(googleRefreshToken, "googleRefreshToken");
async function googleApi(accessToken, apiPath) {
  try {
    const res = await fetch(`https://www.googleapis.com${apiPath}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(12e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
__name(googleApi, "googleApi");
var AIRTABLE_SCOPES = "data.records:read schema.bases:read";
async function airtablePkce() {
  const raw = crypto.getRandomValues(new Uint8Array(32));
  const verifier = hex(raw);
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(verifier)));
  let s = "";
  for (const b of digest) s += String.fromCharCode(b);
  const challenge = btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return { verifier, challenge };
}
__name(airtablePkce, "airtablePkce");
function airtableAuthUrl(clientId, redirectUri, state, challenge) {
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: AIRTABLE_SCOPES,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256"
  });
  return `https://airtable.com/oauth2/v1/authorize?${q}`;
}
__name(airtableAuthUrl, "airtableAuthUrl");
async function airtableTokenForm(params) {
  try {
    const res = await fetch("https://airtable.com/oauth2/v1/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
__name(airtableTokenForm, "airtableTokenForm");
async function airtableExchange(clientId, redirectUri, code, verifier) {
  return airtableTokenForm(
    new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      code_verifier: verifier
    })
  );
}
__name(airtableExchange, "airtableExchange");
async function airtableRefresh(clientId, refreshToken) {
  return airtableTokenForm(
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      client_id: clientId
    })
  );
}
__name(airtableRefresh, "airtableRefresh");
function stripeAuthUrl(clientId, redirectUri, state) {
  const q = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    scope: "read_only",
    redirect_uri: redirectUri,
    state
  });
  return `https://connect.stripe.com/oauth/authorize?${q}`;
}
__name(stripeAuthUrl, "stripeAuthUrl");
async function stripeExchange(clientSecret, code) {
  try {
    const res = await fetch("https://connect.stripe.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_secret: clientSecret
      }),
      signal: AbortSignal.timeout(15e3)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
__name(stripeExchange, "stripeExchange");
function envForUser(env, stored) {
  const merged = { ...env || {} };
  for (const sys of CONN_SYSTEMS) {
    for (const field of CONN_FIELDS[sys]) {
      if (stored && stored[field]) merged[field] = stored[field];
    }
  }
  return merged;
}
__name(envForUser, "envForUser");
function connectedSystems(stored) {
  return CONN_SYSTEMS.filter(
    (sys) => CONN_FIELDS[sys].some((f) => stored && stored[f])
  );
}
__name(connectedSystems, "connectedSystems");
async function fetchJson(url, timeoutMs = 8e3) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "User-Agent": "Chat.grimaldi.tv/1.0 (demo)", Accept: "application/json" }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}
__name(fetchJson, "fetchJson");
function detectIntent(message) {
  const m = message.trim();
  const w = m.match(/\bweather\b([^?]*?)(?:\?|$)/i);
  if (w) {
    const city = w[1].replace(/\b(in|for|at|near|around)\b/gi, " ").replace(/[?.!]+$/, "").trim();
    return { kind: "weather", topic: city };
  }
  const s = m.match(/\b(search( the web)? for|look up|google)\b\s+(.+?)(?:\?|$)/i);
  if (s) return { kind: "search", topic: s[3].trim().replace(/[?.!]+$/, "") };
  const k = m.match(/\b(who is|who was|what is|what are|what was|tell me about)\b\s+(.+?)(?:\?|$)/i);
  if (k) return { kind: "wiki", topic: k[2].trim().replace(/[?.!]+$/, "") };
  return null;
}
__name(detectIntent, "detectIntent");
async function fetchWeather(city) {
  const data = await fetchJson(`https://wttr.in/${encodeURIComponent(city)}?format=j1`);
  try {
    const cur = data.current_condition[0];
    const area = data.nearest_area && data.nearest_area[0] || {};
    const areaName = area.areaName && area.areaName[0] && area.areaName[0].value || city;
    const country = area.country && area.country[0] && area.country[0].value || "";
    return {
      city: areaName,
      country,
      tempF: cur.temp_F,
      tempC: cur.temp_C,
      desc: cur.weatherDesc[0].value,
      humidity: cur.humidity,
      feelsF: cur.FeelsLikeF
    };
  } catch {
    return null;
  }
}
__name(fetchWeather, "fetchWeather");
function trimExtract(t) {
  return t.length > 500 ? t.slice(0, 500) + "\u2026" : t;
}
__name(trimExtract, "trimExtract");
async function fetchWiki(topic) {
  const data = await fetchJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic)}`
  );
  if (data && data.extract && data.type !== "disambiguation") {
    return { title: data.title, extract: trimExtract(data.extract) };
  }
  return null;
}
__name(fetchWiki, "fetchWiki");
async function fetchDDG(topic) {
  const data = await fetchJson(
    `https://api.duckduckgo.com/?q=${encodeURIComponent(topic)}&format=json&no_html=1&skip_disambig=1`
  );
  if (data && data.AbstractText) {
    return { title: data.Heading || topic, extract: trimExtract(data.AbstractText) };
  }
  return null;
}
__name(fetchDDG, "fetchDDG");
async function answerPersona(key, userText, sysExtra, mergedEnv) {
  const text = await tryBrain(key, userText, mergedEnv, sysExtra);
  return text ? { key, ...PEOPLE[key], text } : null;
}
__name(answerPersona, "answerPersona");
async function buildRepliesAsync(message, env, oauth) {
  const merged = env || {};
  const mentioned = mentionTarget(message);
  const clean = stripMention(message);
  let targets = activePersonas(merged);
  if (mentioned) {
    if (!targets.includes(mentioned)) return [notConnectedNotice(mentioned)];
    targets = [mentioned];
  }
  if (!targets.length) return [noApisNotice()];
  const debate = parseDebate(message);
  if (debate) {
    if (targets.length < 2) {
      return [
        systemNotice(
          "A debate needs at least two connected AIs. Add more API keys under Settings \u2192 API Keys."
        )
      ];
    }
    return buildDebateAsync(debate.topic, debate.rounds, targets, merged);
  }
  const conn = detectConnector(clean);
  if (conn) {
    const result = await runConnector(conn, merged, oauth || null);
    return targets.map((key) => ({
      key,
      ...PEOPLE[key],
      text: voiceConnector(key, conn, result)
    }));
  }
  const intent = detectIntent(clean);
  const replies = [];
  if (!intent) {
    for (const key of targets) {
      const r = await answerPersona(key, clean, peerContext(replies), merged);
      if (r) replies.push(r);
    }
    return replies.length ? replies : [noApisNotice()];
  }
  let data = null;
  if (intent.kind === "weather" && intent.topic) data = await fetchWeather(intent.topic);
  else if (intent.kind === "wiki")
    data = await fetchWiki(intent.topic) || await fetchDDG(intent.topic);
  else if (intent.kind === "search")
    data = await fetchDDG(intent.topic) || await fetchWiki(intent.topic);
  const context = data ? liveContext(intent, data) : null;
  for (const key of targets) {
    const sysExtra = (context ? context : "") + peerContext(replies);
    const r = await answerPersona(key, clean, sysExtra, merged);
    if (r) replies.push(r);
  }
  return replies.length ? replies : [noApisNotice()];
}
__name(buildRepliesAsync, "buildRepliesAsync");
function snippetOf(text, len = 80) {
  const t = String(text).replace(/\s+/g, " ").trim();
  return t.length > len ? t.slice(0, len) + "\u2026" : t;
}
__name(snippetOf, "snippetOf");
function parseDebate(clean) {
  const m = String(clean).match(/^@debate\s+(.+?)(?:\s+rounds=(\d))?\s*$/i);
  if (!m || !m[1].trim()) return null;
  const rounds = Math.min(Math.max(parseInt(m[2] || "2", 10) || 2, 1), 3);
  return { topic: m[1].trim(), rounds };
}
__name(parseDebate, "parseDebate");
async function buildDebateAsync(topic, rounds, personas, mergedEnv) {
  const order = (personas || []).filter((k) => PEOPLE[k]);
  const replies = [];
  const stances = await Promise.all(
    order.map(
      (key) => answerPersona(
        key,
        `Debate topic: "${topic}". Give your opening stance in a couple of sentences, in your own voice.`,
        "",
        mergedEnv
      )
    )
  );
  for (const s of stances) if (s) replies.push(s);
  if (replies.length < 2) return replies;
  const speakers = replies.map((r) => r.key);
  for (let r = 1; r < rounds; r++) {
    for (const key of speakers) {
      const prev = replies[replies.length - 1];
      const rebuttal = await answerPersona(
        key,
        `Debate topic: "${topic}". ${prev.from} just argued: "${snippetOf(prev.text, 300)}". Respond directly to that point in a couple of sentences, in your own voice.`,
        "",
        mergedEnv
      );
      if (rebuttal) replies.push(rebuttal);
    }
  }
  return replies;
}
__name(buildDebateAsync, "buildDebateAsync");
function detectConnector(message) {
  const m = message.trim();
  if (/\b(list|show)( my)? (cloudflare )?workers\b/i.test(m)) return { sys: "cf", op: "workers" };
  if (/\b(list|show)( my)? (cloudflare )?zones\b/i.test(m)) return { sys: "cf", op: "zones" };
  if (/\bairtable bases\b/i.test(m) || /\b(list|show)( my)? bases\b/i.test(m))
    return { sys: "airtable", op: "bases" };
  let sb1 = m.match(/\b(show|list) records (in|from) (.+?) on supabase\b/i);
  if (sb1) return { sys: "supabase", op: "records", topic: sb1[3].trim() };
  let sb2 = m.match(/\bsupabase\b.*?\brecords (in|from) (.+?)(?:\?|$)/i);
  if (sb2) return { sys: "supabase", op: "records", topic: sb2[2].trim().replace(/[?.!]+$/, "") };
  if (/\bstripe\b/i.test(m)) {
    if (/\bbalance\b/i.test(m)) return { sys: "stripe", op: "balance" };
    if (/\bcustomers?\b/i.test(m)) return { sys: "stripe", op: "customers" };
    return { sys: "stripe", op: "charges" };
  }
  let r = m.match(/\b(show|list) records (in|from) (.+?)(?:\?|$)/i);
  if (r) return { sys: "airtable", op: "records", topic: r[3].trim().replace(/[?.!]+$/, "") };
  let g = m.match(/\b(search )?(my )?(gmail|e-?mail) (for|about) (.+?)(?:\?|$)/i);
  if (g) return { sys: "google", op: "gmail", topic: g[5].trim().replace(/[?.!]+$/, "") };
  let d = m.match(/\b((search )?(my )?(google )?drive (for|about)|find (in|on)( my)? drive)\b\s*(.+?)(?:\?|$)/i);
  if (d) {
    const topic = (d[7] || d[3] || "").trim().replace(/[?.!]+$/, "");
    if (topic) return { sys: "google", op: "drive", topic };
  }
  if (/\bcalendar\b/i.test(m) || /\b(my|upcoming|today's|this week's) events\b/i.test(m))
    return { sys: "google", op: "calendar", topic: m };
  if (/\bifttt\b/i.test(m)) {
    const it = m.match(/\btrigger\s+([a-zA-Z0-9_-]+)/i);
    return { sys: "ifttt", op: "trigger", topic: it ? it[1] : "" };
  }
  if (/\bstudio\.grimaldi\.tv\b/i.test(m) || /\bstudio\b/i.test(m) && /\b(status|up|online|reachable|check|open|site)\b/i.test(m))
    return { sys: "studio", op: "status" };
  return null;
}
__name(detectConnector, "detectConnector");
async function cfApi(env, apiPath) {
  const token = env.CLOUDFLARE_API_TOKEN;
  const account = env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) return { error: "missing" };
  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4${apiPath}`, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(1e4)
    });
    const data = await res.json();
    if (!data.success) return { error: "failed" };
    return { ok: true, result: data.result };
  } catch {
    return { error: "failed" };
  }
}
__name(cfApi, "cfApi");
async function airtableApiWith(token, apiPath) {
  if (!token) return { error: "missing" };
  try {
    const res = await fetch(`https://api.airtable.com${apiPath}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return { error: "failed" };
    return { ok: true, result: await res.json() };
  } catch {
    return { error: "failed" };
  }
}
__name(airtableApiWith, "airtableApiWith");
async function airtableToken(env, oauth) {
  if (oauth) {
    const t = await freshAccess("airtable", env, oauth);
    if (t) return t;
  }
  return env.AIRTABLE_TOKEN || null;
}
__name(airtableToken, "airtableToken");
async function stripeApiWith(token, apiPath) {
  if (!token) return { error: "missing" };
  try {
    const res = await fetch(`https://api.stripe.com${apiPath}`, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return { error: "failed" };
    return { ok: true, result: await res.json() };
  } catch {
    return { error: "failed" };
  }
}
__name(stripeApiWith, "stripeApiWith");
async function stripeToken(env, oauth) {
  if (oauth) {
    const t = await freshAccess("stripe", env, oauth);
    if (t) return t;
  }
  return env.STRIPE_SECRET_KEY || null;
}
__name(stripeToken, "stripeToken");
function money(amount, currency) {
  return `${(amount / 100).toFixed(2)} ${(currency || "").toUpperCase()}`;
}
__name(money, "money");
async function supabaseApi(env, apiPath) {
  const url = (env.SUPABASE_URL || "").replace(/\/$/, "");
  const key = env.SUPABASE_KEY;
  if (!url || !key) return { error: "missing" };
  try {
    const res = await fetch(`${url}${apiPath}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(1e4)
    });
    if (!res.ok) return { error: "failed" };
    return { ok: true, result: await res.json() };
  } catch {
    return { error: "failed" };
  }
}
__name(supabaseApi, "supabaseApi");
function vaultBlob(oauth, merged, key) {
  const raw = oauth && oauth.secrets && oauth.secrets[key] || merged && merged[key];
  if (!raw || typeof raw !== "string") return null;
  try {
    const b = JSON.parse(raw);
    return b && typeof b === "object" ? b : null;
  } catch {
    return null;
  }
}
__name(vaultBlob, "vaultBlob");
async function freshAccess(sys, merged, oauth) {
  const KEY = { google: "GOOGLE_OAUTH", airtable: "AIRTABLE_OAUTH", stripe: "STRIPE_OAUTH" }[sys];
  const blob = vaultBlob(oauth, merged, KEY);
  const now = Date.now();
  if (blob && blob.access && (!blob.exp || blob.exp > now + 6e4)) return blob.access;
  if (!oauth || !blob || !blob.refresh) return null;
  const CID = { google: "GOOGLE_OAUTH_CLIENT_ID", airtable: "AIRTABLE_CLIENT_ID", stripe: "STRIPE_CLIENT_ID" }[sys];
  const SEC = { google: "GOOGLE_OAUTH_CLIENT_SECRET", airtable: null, stripe: "STRIPE_CLIENT_SECRET" }[sys];
  const clientId = merged[CID];
  if (!clientId) return null;
  const refreshed = sys === "google" ? await googleRefreshToken(clientId, merged[SEC], blob.refresh) : await airtableRefresh(clientId, blob.refresh);
  if (!refreshed || !refreshed.access_token) return null;
  const next = {
    access: refreshed.access_token,
    refresh: refreshed.refresh_token || blob.refresh,
    exp: now + (refreshed.expires_in || 3600) * 1e3
  };
  await oauth.putSecrets({ [KEY]: JSON.stringify(next) });
  return next.access;
}
__name(freshAccess, "freshAccess");
async function runConnector(conn, env, oauth) {
  if (conn.sys === "cf" && conn.op === "workers") {
    const r = await cfApi(env, `/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/workers/scripts`);
    if (!r.ok) return r;
    const names = (r.result || []).map((s) => s.id || s.name).filter(Boolean);
    return { ok: true, title: "your Cloudflare Workers", lines: names.length ? names : ["(no workers found)"] };
  }
  if (conn.sys === "cf" && conn.op === "zones") {
    const token = env.CLOUDFLARE_API_TOKEN;
    if (!token) return { error: "missing" };
    try {
      const res = await fetch("https://api.cloudflare.com/client/v4/zones?per_page=10", {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(1e4)
      });
      const data = await res.json();
      if (!data.success) return { error: "failed" };
      const lines = (data.result || []).map((z) => `${z.name} (${z.status})`);
      return { ok: true, title: "your Cloudflare zones", lines: lines.length ? lines : ["(no zones found)"] };
    } catch {
      return { error: "failed" };
    }
  }
  if (conn.sys === "airtable" && conn.op === "bases") {
    const r = await airtableApiWith(await airtableToken(env, oauth), "/v0/meta/bases");
    if (!r.ok) return r;
    const names = (r.result && r.result.bases || []).map((b) => b.name).filter(Boolean);
    return { ok: true, title: "your Airtable bases", lines: names.length ? names : ["(no bases found)"] };
  }
  if (conn.sys === "airtable" && conn.op === "records") {
    const base = env.AIRTABLE_BASE_ID;
    const atoken = await airtableToken(env, oauth);
    if (!atoken || !base) return { error: "missing" };
    const r = await airtableApiWith(atoken, `/v0/${base}/${encodeURIComponent(conn.topic)}?maxRecords=5`);
    if (!r.ok) return r;
    const lines = (r.result && r.result.records || []).map((rec) => {
      const vals = Object.values(rec.fields || {}).slice(0, 2).join(" \u2014 ");
      return vals || rec.id;
    });
    return { ok: true, title: `records in ${conn.topic}`, lines: lines.length ? lines : ["(no records found)"] };
  }
  if (conn.sys === "stripe" && conn.op === "balance") {
    const r = await stripeApiWith(await stripeToken(env, oauth), "/v1/balance");
    if (!r.ok) return r;
    const avail = (r.result && r.result.available || []).map(
      (b) => `${money(b.amount, b.currency)} available`
    );
    return { ok: true, title: "your Stripe balance", lines: avail.length ? avail : ["(no balance info)"] };
  }
  if (conn.sys === "stripe" && conn.op === "charges") {
    const r = await stripeApiWith(await stripeToken(env, oauth), "/v1/charges?limit=5");
    if (!r.ok) return r;
    const lines = (r.result && r.result.data || []).map(
      (c) => `${money(c.amount, c.currency)} \u2014 ${c.description || c.receipt_email || c.id}`
    );
    return { ok: true, title: "recent Stripe charges", lines: lines.length ? lines : ["(no charges found)"] };
  }
  if (conn.sys === "stripe" && conn.op === "customers") {
    const r = await stripeApiWith(await stripeToken(env, oauth), "/v1/customers?limit=5");
    if (!r.ok) return r;
    const lines = (r.result && r.result.data || []).map((c) => c.email || c.name || c.id);
    return { ok: true, title: "recent Stripe customers", lines: lines.length ? lines : ["(no customers found)"] };
  }
  if (conn.sys === "supabase" && conn.op === "records") {
    const r = await supabaseApi(env, `/rest/v1/${encodeURIComponent(conn.topic)}?select=*&limit=5`);
    if (!r.ok) return r;
    const rows = Array.isArray(r.result) ? r.result : [];
    const lines = rows.map((row) => {
      const vals = Object.entries(row || {}).slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(" \u2014 ");
      return vals || "(empty row)";
    });
    return { ok: true, title: `records in ${conn.topic}`, lines: lines.length ? lines : ["(no records found)"] };
  }
  if (conn.sys === "ifttt") {
    return { error: "disabled" };
  }
  if (conn.sys === "studio" && conn.op === "status") {
    try {
      const res = await fetch("https://studio.grimaldi.tv/", {
        signal: AbortSignal.timeout(1e4),
        headers: { "User-Agent": "Chat.grimaldi.tv/1.0 (demo)" }
      });
      const html = await res.text();
      const tm = html.match(/<title>([^<]*)<\/title>/i);
      return {
        ok: true,
        title: "Studio.grimaldi.tv",
        lines: [
          `reachable (HTTP ${res.status})`,
          `page title: "${tm ? tm[1].trim() : "(unknown)"}"`,
          "open it at https://studio.grimaldi.tv/"
        ]
      };
    } catch {
      return { error: "failed", title: "Studio.grimaldi.tv" };
    }
  }
  if (conn.sys === "google") {
    const access = oauth ? await freshAccess("google", env, oauth) : null;
    if (!access) return { error: "missing", setup: "google" };
    if (conn.op === "gmail") {
      const list = await googleApi(access, `/gmail/v1/users/me/messages?q=${encodeURIComponent(conn.topic)}&maxResults=5`);
      const ids = (list && list.messages || []).map((m) => m.id).filter(Boolean);
      const lines = [];
      for (const id of ids.slice(0, 3)) {
        const full = await googleApi(access, `/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`);
        const headers = full && full.payload && full.payload.headers || [];
        const subj = ((headers.find((h) => h.name === "Subject") || {}).value || "(no subject)").slice(0, 80);
        const from = ((headers.find((h) => h.name === "From") || {}).value || "").slice(0, 60);
        lines.push(from ? `${subj} \u2014 ${from}` : subj);
      }
      return { ok: true, title: `emails matching "${conn.topic}"`, lines: lines.length ? lines : ["(no emails found)"] };
    }
    if (conn.op === "drive") {
      const q = `name contains '${String(conn.topic).replace(/'/g, "")}' and trashed = false`;
      const data = await googleApi(access, `/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType,modifiedTime)&pageSize=5`);
      const files = data && data.files || [];
      const lines = files.map((f) => `${f.name}`);
      return { ok: true, title: `Drive files matching "${conn.topic}"`, lines: lines.length ? lines : ["(no files found)"] };
    }
    if (conn.op === "calendar") {
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const data = await googleApi(
        access,
        `/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=${encodeURIComponent(now)}&maxResults=5&q=${encodeURIComponent(conn.topic === "calendar" || conn.topic === "events" ? "" : conn.topic)}`
      );
      const items = data && data.items || [];
      const lines = items.map((e) => {
        const when = e.start && (e.start.dateTime || e.start.date) || "";
        return `${e.summary || "(no title)"} \u2014 ${when}`.slice(0, 120);
      });
      return { ok: true, title: "upcoming events", lines: lines.length ? lines : ["(nothing scheduled)"] };
    }
    return { error: "failed" };
  }
  return { error: "failed" };
}
__name(runConnector, "runConnector");
function connectHint(sys) {
  if (sys === "cf")
    return "Cloudflare isn't connected yet \u2014 set the CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID secrets and ask again.";
  if (sys === "airtable")
    return "Airtable isn't connected yet \u2014 hit Link under Settings \u2192 Connectors to authorize it.";
  if (sys === "stripe")
    return "Stripe isn't connected yet \u2014 hit Link under Settings \u2192 Connectors to authorize it.";
  if (sys === "supabase")
    return "Supabase isn't connected yet \u2014 set the SUPABASE_URL + SUPABASE_KEY secrets and ask again.";
  return "Google isn't connected yet \u2014 hit Link under Settings \u2192 Connectors to sign in with Google.";
}
__name(connectHint, "connectHint");
function voiceConnector(key, conn, result) {
  if (result.error === "disabled") {
    const note = "IFTTT triggers are actions, and I'm running read-only \u2014 say the word to allow them.";
    if (key === "muse") return `Holding back here. ${note}`;
    if (key === "gemini") return `Blocked by policy. ${note}`;
    return `My hands are tied on this one! ${note}`;
  }
  if (result.error === "missing") {
    const hint = connectHint(conn.sys);
    if (key === "muse") return `Can't reach that yet. ${hint}`;
    if (key === "gemini") return `Not connected. ${hint}`;
    return `Ooh, I'd love to \u2014 but. ${hint}`;
  }
  if (!result.ok) {
    if (key === "muse") return `I tried reaching ${result.title || "that service"} but the call failed. Worth retrying in a bit.`;
    if (key === "gemini") return `API call to ${result.title || "that service"} failed. Check the token/permissions and retry.`;
    return `I knocked on ${result.title || "that service"}'s door and nobody answered. Try again soon?`;
  }
  if (key === "muse") return `Here's ${result.title}: ${result.lines.slice(0, 5).join("; ")}. Want details on any of them?`;
  if (key === "gemini") return `${result.title}:
\u2022 ${result.lines.slice(0, 5).join("\n\u2022 ")}`;
  return `Got it! ${result.title}: ${result.lines.slice(0, 3).join(", ")}${result.lines.length > 3 ? ", and more" : ""}. What next?`;
}
__name(voiceConnector, "voiceConnector");

// worker.js
var DEFAULT_USER = "drewgrimaldi";
var DEFAULT_PASS = "Comedian1*";
function cfg(env) {
  return {
    user: env.CHAT_USER || DEFAULT_USER,
    pass: env.CHAT_PASS || DEFAULT_PASS,
    secret: env.CHAT_SESSION_SECRET || "dev-only-secret-change-me"
  };
}
__name(cfg, "cfg");
function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...headers }
  });
}
__name(json, "json");
async function authed(request, secret) {
  const token = getSessionCookie(request.headers.get("Cookie"));
  if (!token) return null;
  return checkSession(token, secret);
}
__name(authed, "authed");
var memConvos = /* @__PURE__ */ new Map();
async function kvGet(env, key) {
  try {
    if (env.HISTORY) return await env.HISTORY.get(key, "json");
  } catch {
  }
  return memConvos.has(key) ? memConvos.get(key) : null;
}
__name(kvGet, "kvGet");
async function kvPut(env, key, value, opts) {
  try {
    if (env.HISTORY) {
      await env.HISTORY.put(key, JSON.stringify(value), opts || void 0);
      return;
    }
  } catch {
  }
  memConvos.set(key, value);
}
__name(kvPut, "kvPut");
async function oauthConsume(env, state) {
  const rec = await kvGet(env, `oauth:${state}`);
  try {
    if (env.HISTORY) await env.HISTORY.delete(`oauth:${state}`);
    else memConvos.delete(`oauth:${state}`);
  } catch {
  }
  return rec;
}
__name(oauthConsume, "oauthConsume");
function oauthRedirectUri(url, sys) {
  return new URL(`/api/${sys}/callback`, url).toString();
}
__name(oauthRedirectUri, "oauthRedirectUri");
function oauthPage(ok, title, message) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title><style>body{background:#000;color:#f5f5f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}a{color:#0a84ff}.card{text-align:center;padding:24px}</style></head><body><div class="card"><h1>${title}</h1><p>${message}</p><p><a href="/">Back to Chat.grimaldi.tv</a></p></div></body></html>`,
    { status: ok ? 200 : 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}
__name(oauthPage, "oauthPage");
async function loadIndex(env, user) {
  return await kvGet(env, `convos:${user}`) || [];
}
__name(loadIndex, "loadIndex");
async function saveIndex(env, user, index) {
  await kvPut(env, `convos:${user}`, index.slice(0, 50));
}
__name(saveIndex, "saveIndex");
async function loadConvo(env, user, id) {
  return await kvGet(env, `convo:${user}:${id}`);
}
__name(loadConvo, "loadConvo");
async function saveConvo(env, user, convo) {
  const msgs = convo.messages.slice(-500);
  await kvPut(env, `convo:${user}:${convo.id}`, { ...convo, messages: msgs });
  const index = (await loadIndex(env, user)).filter((c) => c.id !== convo.id);
  index.unshift({ id: convo.id, title: convo.title, updatedAt: convo.updatedAt });
  await saveIndex(env, user, index);
}
__name(saveConvo, "saveConvo");
async function deleteConvo(env, user, id) {
  const index = (await loadIndex(env, user)).filter((c) => c.id !== id);
  await saveIndex(env, user, index);
  try {
    if (env.HISTORY) await env.HISTORY.delete(`convo:${user}:${id}`);
    else memConvos.delete(`convo:${user}:${id}`);
  } catch {
  }
}
__name(deleteConvo, "deleteConvo");
async function loadSecrets(env, user) {
  return await kvGet(env, `secrets:${user}`) || {};
}
__name(loadSecrets, "loadSecrets");
async function saveSecrets(env, user, secrets) {
  await kvPut(env, `secrets:${user}`, secrets);
}
__name(saveSecrets, "saveSecrets");
async function loadUser(env, username) {
  return await kvGet(env, `user:${String(username).toLowerCase()}`);
}
__name(loadUser, "loadUser");
async function saveUser(env, record) {
  await kvPut(env, `user:${record.username.toLowerCase()}`, record);
}
__name(saveUser, "saveUser");
function convoIdFrom(url) {
  const m = url.pathname.match(/^\/api\/convos\/([^/]+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}
__name(convoIdFrom, "convoIdFrom");
var worker_default = {
  async fetch(request, env, ctx) {
    const { user, pass, secret } = cfg(env || {});
    const url = new URL(request.url);
    if ((url.pathname === "/" || url.pathname === "/index.html") && request.method === "GET") {
      const who = await authed(request, secret);
      const page = who ? "/index.html" : "/login.html";
      return env.ASSETS.fetch(new Request(new URL(page, url).toString()));
    }
    if (request.method === "POST" && url.pathname === "/api/signup") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad request" }, 400);
      }
      const username = String(body && body.username || "").trim();
      const password = body && body.password;
      if (!validUsername(username)) {
        return json({ error: "username must be 3-24 letters, numbers, _ . -" }, 400);
      }
      if (!validPassword(password)) {
        return json({ error: "password must be at least 8 characters" }, 400);
      }
      if (await loadUser(env, username) || username.toLowerCase() === user.toLowerCase()) {
        return json({ error: "username taken" }, 409);
      }
      const { salt, hash } = await hashPassword(password);
      await saveUser(env, { username, salt, hash, createdAt: (/* @__PURE__ */ new Date()).toISOString() });
      const token = await mintSession(username, secret);
      return json(
        { ok: true },
        200,
        { "Set-Cookie": sessionCookieHeader(token, 86400) }
      );
    }
    if (request.method === "POST" && url.pathname === "/api/login") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad request" }, 400);
      }
      const username = String(body && body.username || "").trim();
      const password = body && body.password || "";
      const record = await loadUser(env, username);
      let ok = record ? record.username === username && await verifyPassword(password, record.salt, record.hash) : await credsOk(username, password, user, pass);
      if (ok) {
        const token = await mintSession(record ? record.username : user, secret);
        return json(
          { ok: true },
          200,
          { "Set-Cookie": sessionCookieHeader(token, 86400) }
        );
      }
      return json({ error: "invalid credentials" }, 401);
    }
    if (request.method === "POST" && url.pathname === "/api/logout") {
      return json(
        { ok: true },
        200,
        { "Set-Cookie": sessionCookieHeader("", 0) }
      );
    }
    if (request.method === "POST" && url.pathname === "/api/chat") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad request" }, 400);
      }
      const message = String(body && body.message || "").slice(0, 2e3);
      if (!message.trim()) return json({ error: "empty message" }, 400);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      let convo = null;
      if (body && body.convoId) convo = await loadConvo(env, who, String(body.convoId));
      if (!convo || !Array.isArray(convo.messages)) {
        convo = {
          id: crypto.randomUUID(),
          title: message.replace(/\s+/g, " ").slice(0, 42) || "New chat",
          updatedAt: now,
          messages: []
        };
      }
      convo.messages.push({ role: "user", text: message, t: now });
      const stored = await loadSecrets(env, who);
      const hooks = {
        secrets: stored,
        putSecrets: /* @__PURE__ */ __name(async (updates) => {
          Object.assign(stored, updates);
          await saveSecrets(env, who, stored);
        }, "putSecrets")
      };
      const replies = await buildRepliesAsync(message, envForUser(env, stored), hooks);
      for (const r of replies) {
        convo.messages.push({ role: "ai", from: r.from, text: r.text, t: (/* @__PURE__ */ new Date()).toISOString() });
      }
      convo.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
      const persist = saveConvo(env, who, convo);
      if (ctx && ctx.waitUntil) ctx.waitUntil(persist);
      else await persist;
      return json({ replies, convoId: convo.id });
    }
    if (request.method === "GET" && url.pathname === "/api/convos") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      return json(await loadIndex(env, who));
    }
    if (request.method === "POST" && url.pathname === "/api/convos") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const convo = { id: crypto.randomUUID(), title: "New chat", updatedAt: now, messages: [] };
      await saveConvo(env, who, convo);
      return json({ id: convo.id, title: convo.title, updatedAt: convo.updatedAt });
    }
    if (url.pathname.startsWith("/api/convos/")) {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const id = convoIdFrom(url);
      if (!id) return json({ error: "not found" }, 404);
      if (request.method === "GET") {
        const convo = await loadConvo(env, who, id);
        if (!convo) return json({ error: "not found" }, 404);
        return json(convo);
      }
      if (request.method === "DELETE") {
        await deleteConvo(env, who, id);
        return json({ ok: true });
      }
    }
    if (request.method === "GET" && url.pathname === "/api/connections") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const stored = await loadSecrets(env, who);
      return json({
        systems: CONN_SYSTEMS,
        connected: connectedSystems(stored),
        aiKeys: aiKeysConnected(stored),
        oauth: {
          google: !!stored.GOOGLE_OAUTH,
          airtable: !!stored.AIRTABLE_OAUTH,
          stripe: !!stored.STRIPE_OAUTH
        }
      });
    }
    if (request.method === "PUT" && url.pathname === "/api/ai-keys") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad request" }, 400);
      }
      const values = body && body.values || {};
      const stored = await loadSecrets(env, who);
      for (const [k, v] of Object.entries(values)) {
        if (!AI_KEY_FIELDS[k]) continue;
        const val = String(v || "").trim();
        if (val) stored[k] = val.slice(0, 500);
      }
      await saveSecrets(env, who, stored);
      return json({ ok: true, aiKeys: aiKeysConnected(stored) });
    }
    if (url.pathname.startsWith("/api/ai-keys/") && request.method === "DELETE") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const field = decodeURIComponent(url.pathname.slice("/api/ai-keys/".length));
      if (!AI_KEY_FIELDS[field]) return json({ error: "unknown key" }, 400);
      const stored = await loadSecrets(env, who);
      delete stored[field];
      await saveSecrets(env, who, stored);
      return json({ ok: true, aiKeys: aiKeysConnected(stored) });
    }
    if (request.method === "POST" && url.pathname === "/api/ai-keys/test") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const stored = await loadSecrets(env, who);
      return json(await testBrains(stored));
    }
    if (request.method === "PUT" && url.pathname === "/api/connections") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad request" }, 400);
      }
      const system = body && body.system;
      const values = body && body.values || {};
      if (!CONN_SYSTEMS.includes(system)) return json({ error: "unknown system" }, 400);
      const stored = await loadSecrets(env, who);
      for (const [k, v] of Object.entries(values)) {
        const val = String(v || "").trim();
        if (val) stored[k] = val.slice(0, 500);
      }
      await saveSecrets(env, who, stored);
      return json({ ok: true, connected: connectedSystems(stored) });
    }
    if (url.pathname.startsWith("/api/connections/") && request.method === "DELETE") {
      const who = await authed(request, secret);
      if (!who) return json({ error: "login required" }, 401);
      const system = decodeURIComponent(url.pathname.slice("/api/connections/".length));
      if (!CONN_SYSTEMS.includes(system) && system !== "google") return json({ error: "unknown system" }, 400);
      const stored = await loadSecrets(env, who);
      for (const key of Object.keys(stored)) {
        if (key.startsWith(system.toUpperCase())) delete stored[key];
      }
      await saveSecrets(env, who, stored);
      return json({ ok: true, connected: connectedSystems(stored) });
    }
    const oauthConnect = url.pathname.match(/^\/api\/(google|airtable|stripe)\/connect$/);
    if (oauthConnect && request.method === "GET") {
      const sys = oauthConnect[1];
      const who = await authed(request, secret);
      if (!who) return Response.redirect(new URL("/", url).toString(), 302);
      const clientId = env[sys === "google" ? "GOOGLE_OAUTH_CLIENT_ID" : sys === "airtable" ? "AIRTABLE_CLIENT_ID" : "STRIPE_CLIENT_ID"];
      if (!clientId) {
        return oauthPage(false, `${sys} is not set up yet`, "The site owner has not added this connection yet. Ask them to finish the setup.");
      }
      const redir = oauthRedirectUri(url, sys);
      const state = crypto.randomUUID();
      const rec = { user: who, sys };
      let authUrl;
      if (sys === "google") {
        authUrl = googleAuthUrl(clientId, redir, state);
      } else if (sys === "airtable") {
        const { verifier, challenge } = await airtablePkce();
        rec.verifier = verifier;
        authUrl = airtableAuthUrl(clientId, redir, state, challenge);
      } else {
        authUrl = stripeAuthUrl(clientId, redir, state);
      }
      await kvPut(env, `oauth:${state}`, rec, { expirationTtl: 600 });
      return Response.redirect(authUrl, 302);
    }
    const oauthCallback = url.pathname.match(/^\/api\/(google|airtable|stripe)\/callback$/);
    if (oauthCallback && request.method === "GET") {
      const sys = oauthCallback[1];
      const redir = oauthRedirectUri(url, sys);
      const code = url.searchParams.get("code");
      const state = url.searchParams.get("state");
      const denied = url.searchParams.get("error");
      if (denied || !code || !state) {
        return oauthPage(false, "Connection cancelled", "Authorization was not completed. You can try again from Settings.");
      }
      const rec = await oauthConsume(env, state);
      if (!rec || rec.sys !== sys || !rec.user) {
        return oauthPage(false, "Connection expired", "That authorization link expired. Please start again from Settings.");
      }
      const blobKey = sys === "google" ? "GOOGLE_OAUTH" : sys === "airtable" ? "AIRTABLE_OAUTH" : "STRIPE_OAUTH";
      let tokens = null;
      if (sys === "google") {
        tokens = await googleExchangeCode(env.GOOGLE_OAUTH_CLIENT_ID, env.GOOGLE_OAUTH_CLIENT_SECRET, redir, code);
      } else if (sys === "airtable") {
        tokens = await airtableExchange(env.AIRTABLE_CLIENT_ID, redir, code, rec.verifier);
      } else {
        tokens = await stripeExchange(env.STRIPE_CLIENT_SECRET, code);
      }
      if (!tokens || !tokens.access_token) {
        return oauthPage(false, "Connection failed", "The provider refused the authorization. Please try again.");
      }
      const stored = await loadSecrets(env, rec.user);
      let prev = null;
      try {
        prev = JSON.parse(stored[blobKey] || "null");
      } catch {
        prev = null;
      }
      stored[blobKey] = JSON.stringify({
        access: tokens.access_token,
        refresh: tokens.refresh_token || prev && prev.refresh || null,
        exp: Date.now() + (tokens.expires_in || 3600) * 1e3,
        at: (/* @__PURE__ */ new Date()).toISOString()
      });
      await saveSecrets(env, rec.user, stored);
      return oauthPage(true, `${sys} connected`, "Your account is linked. The AIs can now read it on your behalf.");
    }
    if (request.method === "GET" || request.method === "HEAD") {
      return env.ASSETS.fetch(request);
    }
    return new Response("not found", { status: 404 });
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
