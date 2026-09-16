import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const response = await fetch(
      `${env.GRIMALDI_SUPABASE_URL}/rest/v1/funny_photos?select=*&order=created_date.desc&limit=200`,
      { headers: { apikey: env.GRIMALDI_SUPABASE_SERVICE_KEY, Authorization: `Bearer ${env.GRIMALDI_SUPABASE_SERVICE_KEY}` } }
    );

    const result = await response.json();
    if (!response.ok) return jsonError(result.message || 'Failed to fetch', response.status);

    return json({ photos: result });
  } catch (error) {
    return jsonError(error.message);
  }
}
