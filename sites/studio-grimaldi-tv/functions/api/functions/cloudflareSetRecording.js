import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { stream_id, enable } = await request.json();
    if (!stream_id) return jsonError('stream_id required', 400);

    const body = enable
      ? { recording: { mode: 'automatic', timeoutSeconds: 10 } }
      : { recording: { mode: 'off' } };

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/stream/live_inputs/${stream_id}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${env.CLOUDFLARE_STREAM_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();
    if (!response.ok) return jsonError(JSON.stringify(data.errors), response.status);

    return json({ success: true, recording: data.result?.recording });
  } catch (error) {
    return jsonError(error.message);
  }
}
