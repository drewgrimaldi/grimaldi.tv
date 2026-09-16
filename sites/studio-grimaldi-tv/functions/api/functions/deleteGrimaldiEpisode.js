import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { episodeId } = await request.json();
    if (!episodeId) return jsonError('episodeId is required', 400);

    const response = await fetch(`${env.GRIMALDI_SUPABASE_URL}/rest/v1/episodes?id=eq.${episodeId}`, {
      method: 'DELETE',
      headers: {
        apikey: env.GRIMALDI_SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${env.GRIMALDI_SUPABASE_SERVICE_KEY}`,
      },
    });

    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      return jsonError(result.message || 'Failed to delete', response.status);
    }

    return json({ success: true });
  } catch (error) {
    return jsonError(error.message);
  }
}
