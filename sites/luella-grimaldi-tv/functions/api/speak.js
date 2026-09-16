const XAI_VOICES = new Set(["ara", "eve", "luna", "aurora", "iris", "celeste"]);
const AURA2_VOICES = new Set(["luna", "aurora", "asteria", "hera", "athena", "helena", "iris", "juno"]);
const AURA1_VOICES = new Set(["luna", "asteria", "hera", "athena", "stella"]);

const TO_AURA = {
  ara: "aurora",
  eve: "asteria",
  luna: "luna",
  aurora: "aurora",
  iris: "iris",
  hera: "hera"
};

function cleanText(raw) {
  return String(raw || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1800);
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

async function speakXai(env, text, voiceId) {
  if (!env.XAI_API_KEY) return null;
  const voice = XAI_VOICES.has(voiceId) ? voiceId : "ara";
  const res = await fetch("https://api.x.ai/v1/tts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.XAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      text,
      voice_id: voice,
      language: "en",
      speed: 0.94,
      text_normalization: true,
      output_format: {
        codec: "mp3",
        sample_rate: 44100,
        bit_rate: 192000
      }
    })
  });
  if (!res.ok) {
    console.log(JSON.stringify({ event: "xai_tts_failed", status: res.status }));
    return null;
  }
  return res;
}

async function speakAura(env, text, voiceId) {
  if (!env.AI) return null;
  const wanted = TO_AURA[voiceId] || voiceId;
  const attempts = [
    { model: "@cf/deepgram/aura-2-en", speaker: AURA2_VOICES.has(wanted) ? wanted : "aurora" },
    { model: "@cf/deepgram/aura-1", speaker: AURA1_VOICES.has(wanted) ? wanted : "asteria" }
  ];
  for (const attempt of attempts) {
    try {
      const resp = await env.AI.run(
        attempt.model,
        { text, speaker: attempt.speaker, encoding: "mp3" },
        { returnRawResponse: true }
      );
      if (resp && resp.ok) return resp;
    } catch (err) {
      console.log(JSON.stringify({ event: "aura_try_failed", model: attempt.model, message: String(err && err.message || err) }));
    }
  }
  return null;
}

export async function onRequestPost(context) {
  const env = context.env || {};
  let payload;
  try {
    payload = await context.request.json();
  } catch {
    return json(400, { error: "Send JSON with text." });
  }

  const text = cleanText(payload.text);
  if (!text) return json(400, { error: "Nothing to read." });

  const voiceId = "ara";

  const xai = await speakXai(env, text, voiceId);
  if (xai) {
    return new Response(xai.body, {
      status: 200,
      headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store", "X-Story-Voice": "xai" }
    });
  }

  const aura = await speakAura(env, text, voiceId);
  if (aura) {
    const headers = new Headers(aura.headers);
    headers.set("Content-Type", headers.get("Content-Type") || "audio/mpeg");
    headers.set("Cache-Control", "no-store");
    headers.set("X-Story-Voice", "aura");
    return new Response(aura.body, { status: 200, headers });
  }

  return json(503, { error: "Storyteller voice is not available." });
}
