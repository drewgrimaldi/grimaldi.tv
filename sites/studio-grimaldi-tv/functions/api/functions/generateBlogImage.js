import { createClient } from '@supabase/supabase-js';
import { requireUser, json, jsonError } from './_auth.js';

// Imagen 3/4 shut down Aug 17 2026. Blog covers now use Gemini native
// image models (Nano Banana) via generateContent / interactions.
// https://ai.google.dev/gemini-api/docs/image-generation

function extractImageBase64(data) {
  const pred = data?.predictions?.[0]?.bytesBase64Encoded;
  if (pred) return pred;
  if (data?.output_image?.data) return data.output_image.data;
  const parts = data?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const b64 = part.inlineData?.data || part.inline_data?.data;
    if (b64) return b64;
  }
  const steps = data?.steps || [];
  for (const step of steps) {
    const blocks = step.content || step.summary || [];
    for (const block of blocks) {
      if (block.type === 'image' && block.data) return block.data;
    }
  }
  return null;
}

async function generateImageBase64(env, prompt) {
  const keys = [env.GEMINI_API_KEY, env.GEMINI_API_KEY_2, env.GEMINI_API_KEY_3].filter(Boolean);
  if (keys.length === 0) throw new Error('No GEMINI_API_KEY configured on this Cloudflare project.');

  const attempts = [
    { model: 'gemini-3.1-flash-image', mode: 'generateContent' },
    { model: 'gemini-3.1-flash-lite-image', mode: 'generateContent' },
    { model: 'gemini-2.5-flash-image', mode: 'generateContent' },
    { model: 'gemini-3.1-flash-image', mode: 'interactions' },
  ];
  let lastError;

  for (const key of keys) {
    for (const { model, mode } of attempts) {
      try {
        const url = mode === 'interactions'
          ? `https://generativelanguage.googleapis.com/v1beta/interactions?key=${key}`
          : `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
        const body = mode === 'interactions'
          ? {
              model,
              input: prompt,
              response_format: { type: 'image', mime_type: 'image/png', aspect_ratio: '1:1' },
            }
          : {
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
            };
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
          lastError = new Error(data.error?.message || `${model} ${mode} failed (${res.status})`);
          continue;
        }
        const base64 = extractImageBase64(data);
        if (!base64) {
          lastError = new Error(`${model} did not return image bytes.`);
          continue;
        }
        return base64;
      } catch (err) {
        lastError = err;
      }
    }
  }
  throw lastError || new Error('All Gemini image models failed.');
}

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { title, excerpt } = await request.json();
    if (!title) return jsonError('title is required', 400);

    const prompt = `Create a blog post cover image for an article titled "${title}". ${excerpt ? `The article is about: ${excerpt}` : ''} Style: bold, editorial, magazine-cover quality, suitable for a comedy/politics/entertainment podcast website. No text or words in the image.`;

    const base64Image = await generateImageBase64(env, prompt);
    const bytes = Uint8Array.from(atob(base64Image), (c) => c.charCodeAt(0));

    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.replace('Bearer ', '');

    const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_ANON_KEY;
    const supabase = createClient(env.SUPABASE_URL, supabaseKey, {
      auth: { persistSession: false }
    });

    if (token) {
      await supabase.auth.setSession({ access_token: token, refresh_token: '' });
    }
    const path = `${Date.now()}-blog-cover.png`;
    const blob = new Blob([bytes], { type: 'image/png' });
    const { error: uploadError } = await supabase.storage
      .from('uploads')
      .upload(path, blob, { contentType: 'image/png' });
    if (uploadError) return jsonError(`Upload failed: ${uploadError.message}`, 500);

    const { data: publicUrlData } = supabase.storage.from('uploads').getPublicUrl(path);
    return json({ image_url: publicUrlData.publicUrl });
  } catch (error) {
    return jsonError(error.message);
  }
}
