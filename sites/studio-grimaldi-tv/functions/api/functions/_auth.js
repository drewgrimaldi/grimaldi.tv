import { createClient } from '@supabase/supabase-js';

// Verifies the Supabase access token sent by base44Client.js's functions
// proxy. Returns { user } on success, or { reason } with a short
// human-readable explanation on failure.
export async function requireUser(request, env) {
  try {
    const authHeader = request.headers.get('Authorization') || '';
    const token = authHeader.replace('Bearer ', '');
    if (!token) return { reason: 'Not signed in.' };
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      return { reason: 'Server misconfiguration — contact the site owner.' };
    }

    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY);
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return { reason: 'Session expired — please sign in again.' };
    return { user };
  } catch (err) {
    return { reason: 'Unexpected error verifying your session.' };
  }
}

export function jsonError(message, status = 500) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
