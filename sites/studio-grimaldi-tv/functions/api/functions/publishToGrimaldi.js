import { requireUser, json, jsonError } from './_auth.js';

// UPDATED: the old function POSTed to grimaldi.tv/api/apps/{base44AppId}/entities/Episode
// — that API no longer exists now that grimaldi.tv runs on Supabase. This hits
// grimaldi.tv's Supabase REST API (PostgREST) directly instead, using a
// service-role key scoped to the grimaldi.tv project.
//
// !! Confirm column names against grimaldi.tv/supabase/schema.sql's `episodes`
// table before relying on this — written from the Base44 field list, not a
// live check of the migrated schema.
export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { stream } = await request.json();
    if (!stream?.title) return jsonError('Stream title is required', 400);

    const episodeData = {
      title: stream.title,
      episode_number: stream.episode_number || '1',
      description: stream.description || '',
      cover_image_url: stream.thumbnail_url || '',
      publish_date: stream.scheduled_start || new Date().toISOString(),
      cloudflare_url: stream.cloudflare_stream_id || '',
      duration: String(stream.duration_minutes || 0),
      tags: stream.category ? [stream.category] : [],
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
    if (!response.ok) return jsonError(result.message || 'Failed to publish to grimaldi.tv', response.status);

    return json({ success: true, episode: result[0] });
  } catch (error) {
    return jsonError(error.message);
  }
}
