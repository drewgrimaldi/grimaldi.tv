import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${env.CLOUDFLARE_ACCOUNT_ID}/stream/live_inputs?status=active`,
      { headers: { Authorization: `Bearer ${env.CLOUDFLARE_STREAM_API_TOKEN}` } }
    );

    const data = await response.json();
    if (!data.success) return jsonError('Failed to fetch streams', 400);

    const streams = data.result.map((stream) => ({
      stream_id: stream.uid,
      name: stream.meta.name,
      description: stream.meta.description,
      created_at: stream.created,
      status: stream.status,
    }));

    return json({ streams });
  } catch (error) {
    return jsonError(error.message);
  }
}
