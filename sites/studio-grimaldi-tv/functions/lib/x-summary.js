import { parseXStatusId } from "./notes.js";

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 GrimaldiStudio/1.0"
    }
  });
  if (!res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function asArray(v) {
  if (!v) return [];
  return Array.isArray(v) ? v : [v];
}

export async function fetchXPost(statusId) {
  const endpoints = [
    `https://api.fxtwitter.com/status/${statusId}`,
    `https://api.vxtwitter.com/status/${statusId}`
  ];
  for (const endpoint of endpoints) {
    const data = await fetchJson(endpoint);
    if (!data) continue;
    const tweet = data.tweet || data;
    if (!tweet || tweet.code === 404) continue;

    const author = tweet.author || {};
    const handle = author.screen_name || tweet.user_screen_name || author.name || "";
    const name = author.name || tweet.user_name || handle;
    const text = tweet.text || tweet.full_text || "";

    const videos = [];
    const thumbs = [];
    const media = tweet.media || {};
    for (const v of asArray(media.videos || tweet.video || [])) {
      const url = v.url || v.original || v.variants?.[0]?.url;
      const thumb = v.thumbnail_url || v.thumbnail || v.preview_image_url;
      if (url) videos.push(url);
      if (thumb) thumbs.push(thumb);
    }
    for (const p of asArray(media.photos || tweet.photos || [])) {
      const u = p.url || p;
      if (typeof u === "string") thumbs.push(u);
    }
    for (const m of asArray(tweet.media_extended || tweet.mediaURLs || [])) {
      if (typeof m === "string") {
        if (/\.(mp4|m3u8)(\?|$)/i.test(m)) videos.push(m);
        else thumbs.push(m);
        continue;
      }
      if (m.type === "video" || m.type === "gif") {
        if (m.url) videos.push(m.url);
        if (m.thumbnail_url) thumbs.push(m.thumbnail_url);
      } else if (m.url) {
        thumbs.push(m.url);
      }
    }
    if (tweet.media_video_url) videos.push(tweet.media_video_url);
    if (tweet.media_image_url) thumbs.push(tweet.media_image_url);

    return {
      id: String(tweet.id || statusId),
      url: tweet.url || `https://x.com/i/status/${statusId}`,
      handle,
      name,
      text,
      videos: [...new Set(videos.filter(Boolean))],
      thumbs: [...new Set(thumbs.filter(Boolean))].slice(0, 3),
      hasVideo: videos.length > 0 || /video/i.test(JSON.stringify(media).slice(0, 500))
    };
  }
  return {
    id: statusId,
    url: `https://x.com/i/status/${statusId}`,
    handle: "",
    name: "",
    text: "",
    videos: [],
    thumbs: [],
    hasVideo: false
  };
}

async function bytesToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

async function fetchInlinePart(url, maxBytes) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 GrimaldiStudio/1.0" }
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    if (!buf.length || buf.length > maxBytes) return null;
    const mime = (res.headers.get("content-type") || "").split(";")[0].trim()
      || (url.includes(".mp4") ? "video/mp4" : "image/jpeg");
    return {
      inlineData: {
        mimeType: mime.startsWith("video/") || mime.startsWith("image/") ? mime : "image/jpeg",
        data: await bytesToBase64(buf)
      }
    };
  } catch {
    return null;
  }
}

async function callGeminiParts(env, parts) {
  const keys = [env.GEMINI_API_KEY, env.GEMINI_API_KEY_2, env.GEMINI_API_KEY_3].filter(Boolean);
  if (!keys.length) throw new Error("No GEMINI_API_KEY on studio.");
  const models = ["gemini-3.5-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
  let lastError;
  for (const key of keys) {
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ role: "user", parts }],
              generationConfig: { temperature: 0.3, maxOutputTokens: 512 }
            })
          }
        );
        const data = await res.json();
        if (!res.ok) {
          lastError = new Error(data.error?.message || `${model} ${res.status}`);
          continue;
        }
        const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
        if (text) return text.replace(/^```[\s\S]*?\n/, "").replace(/```$/, "").trim();
        lastError = new Error(`${model} returned no text`);
      } catch (err) {
        lastError = err;
      }
    }
  }
  throw lastError || new Error("Gemini could not summarize that X post.");
}

export async function summarizeXVideo(env, rawUrl, extraNotes = "") {
  const id = parseXStatusId(rawUrl);
  if (!id) throw new Error("Need an X status URL.");
  const post = await fetchXPost(id);

  const parts = [];
  const prompt = `You write show-prep notes for The Drew Grimaldi Podcast.

Summarize this X post's VIDEO for the host. 3-6 short sentences:
- who posted it (@handle / name)
- what happens or is said in the clip
- any claim, joke, or news hook worth bringing up on air

Be direct and factual. Do not mention AI, Gemini, or that this is a summary tool.
If you can see/hear the video, describe the clip itself — not only the caption.
If there is no video, say so in one line and summarize the post.

Poster: ${post.name || "unknown"} @${post.handle || "unknown"}
Caption: ${post.text || "(no caption)"}
Has video file: ${post.videos.length ? "yes" : "unknown"}
${extraNotes ? `Host note: ${extraNotes}` : ""}`;

  parts.push({ text: prompt });

  for (const thumb of post.thumbs.slice(0, 2)) {
    const img = await fetchInlinePart(thumb, 2_500_000);
    if (img) parts.push(img);
  }
  if (post.videos[0]) {
    const vid = await fetchInlinePart(post.videos[0], 8_000_000);
    if (vid) parts.push(vid);
  }

  const summary = await callGeminiParts(env, parts);
  const talkingPoint = extraNotes
    ? `${extraNotes.trim()}\n\n${summary}`
    : summary;

  return {
    notes: talkingPoint,
    links: post.url || `https://x.com/i/status/${id}`,
    tags: "x,video",
    folder: "X Videos",
    post
  };
}
