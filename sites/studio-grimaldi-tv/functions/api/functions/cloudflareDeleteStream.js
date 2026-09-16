import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { stream_id } = await request.json();
    if (!stream_id) return jsonError('stream_id is required', 400);

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/stream/live_inputs/${stream_id}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${env.CLOUDFLARE_STREAM_API_TOKEN}` } }
    );

    const data = await response.json();
    if (!data.success) return jsonError('Failed to delete stream', 400);

    return json({ success: true, message: 'Stream deleted' });
  } catch (error) {
    return jsonError(error.message);
  }
}
