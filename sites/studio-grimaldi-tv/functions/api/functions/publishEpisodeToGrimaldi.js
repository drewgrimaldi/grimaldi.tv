import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { episode } = await request.json();
    if (!episode?.title) return jsonError('title is required', 400);

    const episodeData = {
      title: episode.title,
      episode_number: episode.episode_number || '',
      description: episode.description || '',
      cover_image_url: episode.cover_image_url || '',
      publish_date: episode.publish_date ? new Date(episode.publish_date).toISOString() : new Date().toISOString(),
      cloudflare_url: episode.cloudflare_url || '',
      duration: episode.duration ? String(episode.duration) : '',
      guest: episode.guest || '',
      tags: [],
      featured: false,
      status: 'published',
    };

    const response = await fetch(`${env.GRIMALDI_SUPABASE_URL}/rest/v1/episodes`, {
      method: 'POST',
      headers: {
        apikey: env.GRIMALDI_SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${env.GRIMALDI_SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(episodeData),
    });

    const result = await response.json();
    if (!response.ok) return jsonError(result.message || 'Failed to publish', response.status);

    return json({ success: true, episode: result[0] });
  } catch (error) {
    return jsonError(error.message);
  }
}
