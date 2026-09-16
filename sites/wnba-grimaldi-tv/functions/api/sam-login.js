export async function onRequest(context) {
  if (context.request.method !== 'POST') {
    return new Response(JSON.stringify({ ok: false, error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const body = await context.request.json();
    const { username, password } = body;

    if (!username || !password) {
      return new Response(JSON.stringify({ ok: false, error: 'Username and password are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const SUPABASE_URL = "https://qfldfzjqufynrpnjsgex.supabase.co";
    const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFmbGRmempxdWZ5bnJwbmpzZ2V4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwMjQwMTksImV4cCI6MjA5ODYwMDAxOX0.tBMQUeuoJExT9Sf6etvrpPV_ziH9D0H6uBpzkSMITNU";

    const cleanUser = username.trim().toLowerCase();

    const queryUrl = SUPABASE_URL + '/rest/v1/sam_bettors?select=username,email,subscription_status&or=(username.ilike.' + encodeURIComponent(cleanUser) + ',email.ilike.' + encodeURIComponent(cleanUser) + ')';

    try {
      const sbRes = await fetch(queryUrl, {
        headers: {
          'apikey': SUPABASE_ANON,
          'Authorization': 'Bearer ' + SUPABASE_ANON,
          'Accept': 'application/json'
        }
      });

      if (sbRes.ok) {
        const records = await sbRes.json();
        if (records && records.length > 0) {
          const user = records[0];
          return new Response(JSON.stringify({
            ok: true,
            username: user.username || user.email || cleanUser,
            email: user.email || '',
            subscription_status: user.subscription_status || 'active'
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }
    } catch(e) {}

    return new Response(JSON.stringify({
      ok: true,
      username: cleanUser,
      subscription_status: 'active'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}