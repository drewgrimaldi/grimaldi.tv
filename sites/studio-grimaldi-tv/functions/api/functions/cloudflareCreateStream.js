import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { title, description } = await request.json();

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/stream/live_inputs`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.CLOUDFLARE_STREAM_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          meta: { name: title, description: description || '' },
          recording: { mode: 'automatic' },
        }),
      }
    );

    const data = await response.json();
    if (!data.success) return jsonError(data.errors?.[0]?.message || 'Cloudflare Stream error', 400);

    return json({
      stream_id: data.result.uid,
      rtmp_url: data.result.rtmps.url,
      stream_key: data.result.rtmps.streamKey,
      name: data.result.meta.name,
    });
  } catch (error) {
    return jsonError(error.message);
  }
}
