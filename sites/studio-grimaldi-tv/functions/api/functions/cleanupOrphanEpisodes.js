import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const headers = {
      apikey: env.GRIMALDI_SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${env.GRIMALDI_SUPABASE_SERVICE_KEY}`,
    };

    const fetchRes = await fetch(`${env.GRIMALDI_SUPABASE_URL}/rest/v1/episodes?select=*&limit=200`, { headers });
    const episodes = await fetchRes.json();
    if (!Array.isArray(episodes)) return jsonError('Failed to fetch episodes', 500);

    const toDelete = episodes.filter((e) => !e.youtube_url && !e.cloudflare_url);

    for (const episode of toDelete) {
      await fetch(`${env.GRIMALDI_SUPABASE_URL}/rest/v1/episodes?id=eq.${episode.id}`, {
        method: 'DELETE',
        headers,
      });
    }

    return json({ success: true, deleted: toDelete.length, episodes: toDelete.map((e) => e.title) });
  } catch (error) {
    return jsonError(error.message);
  }
}
