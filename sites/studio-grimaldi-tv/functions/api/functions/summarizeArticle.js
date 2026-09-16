import { requireUser, json, jsonError } from './_auth.js';

// Base44's InvokeLLM handled this with one call and no setup. Now it's a
// two-step manual process: fetch the article ourselves, then ask Gemini to
// read it and produce a structured blog post.
//
// Uses the same 3-key fallback chain pattern as Uncle SAM (ai.grimaldi.tv) —
// GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3 — so if one key is rate
// limited, it tries the next.
async function callGemini(env, prompt) {
  const keys = [env.GEMINI_API_KEY, env.GEMINI_API_KEY_2, env.GEMINI_API_KEY_3].filter(Boolean);
  if (keys.length === 0) throw new Error('No GEMINI_API_KEY configured on this Cloudflare project.');

  const models = ['gemini-3.5-flash', 'gemini-1.5-flash', 'gemini-3.1-flash-lite'];
  let lastError;

  for (const key of keys) {
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );
        const data = await res.json();
        if (!res.ok) {
          lastError = new Error(data.error?.message || `Gemini request failed for ${model} (${res.status})`);
          continue; // try next model / key
        }
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          lastError = new Error(`Gemini ${model} returned no content.`);
          continue;
        }
        return text;
      } catch (err) {
        lastError = err;
      }
    }
  }
  throw lastError || new Error('All Gemini keys and models failed.');
}

// Very rough HTML-to-text: strip tags, scripts, styles. Not a real article
// extractor (no readability/boilerplate removal) — Gemini is asked to do
// that part itself from the raw-ish text.
function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 15000); // keep prompt size reasonable
}

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { url } = await request.json();
    if (!url) return jsonError('url is required', 400);

    const articleRes = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36', 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
    });
    if (!articleRes.ok) return jsonError(`Could not fetch that URL (status ${articleRes.status})`, 400);
    const html = await articleRes.text();
    const articleText = stripHtml(html);

    const prompt = `You are writing a blog post for The Drew Grimaldi Podcast's website, based on the article text below. The article was fetched from: ${url}

Write a blog post that summarizes and reacts to this article in Drew's voice — direct, opinionated, conversational, comedy/politics/entertainment podcast host tone, written from a strong Republican and conservative point of view.

Respond with ONLY a JSON object (no markdown fences, no commentary) with these exact keys:
{
  "title": "a punchy blog post title, not just the article's title",
  "excerpt": "a 1-2 sentence teaser",
  "body": "the full post body as HTML (use <p>, <strong>, etc. — 3-5 paragraphs)",
  "category": "a single short category word like Politics, Comedy, Sports, Tech, etc."
}

Article text:
${articleText}`;

    const rawResponse = await callGemini(env, prompt);
    let parsed;
    try {
      parsed = JSON.parse(rawResponse);
    } catch {
      return jsonError('Gemini returned something that was not valid JSON. Try again.', 500);
    }

    return json({
      title: parsed.title || '',
      excerpt: parsed.excerpt || '',
      body: parsed.body || '',
      category: parsed.category || '',
    });
  } catch (error) {
    return jsonError(error.message);
  }
}
