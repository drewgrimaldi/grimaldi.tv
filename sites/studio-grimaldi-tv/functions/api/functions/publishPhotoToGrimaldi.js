import { requireUser, json, jsonError } from './_auth.js';

export async function onRequestPost({ request, env }) {
  const { user, reason } = await requireUser(request, env);
  if (!user) return jsonError(reason || 'Unauthorized', 401);

  try {
    const { photo } = await request.json();
    if (!photo?.image_url) return jsonError('image_url is required', 400);

    const response = await fetch(`${env.GRIMALDI_SUPABASE_URL}/rest/v1/funny_photos`, {
      method: 'POST',
      headers: {
        apikey: env.GRIMALDI_SUPABASE_SERVICE_KEY,
        Authorization: `Bearer ${env.GRIMALDI_SUPABASE_SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        title: photo.title || '',
        image_url: photo.image_url,
        caption: photo.description || '',
        publish_date: new Date().toISOString().slice(0, 10),
      }),
    });

    const result = await response.json();
    if (!response.ok) return jsonError(result.message || 'Failed to publish', response.status);

    return json({ success: true, photo: result[0] });
  } catch (error) {
    return jsonError(error.message);
  }
}
