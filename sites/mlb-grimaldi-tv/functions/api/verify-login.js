export async function onRequestPost({ request }) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Content-Type": "application/json"
  };

  try {
    const body = await request.text();
    const res = await fetch("https://ai.grimaldi.tv/api/verify-login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body
    });
    const text = await res.text();
    return new Response(text, { status: res.status, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "Could not reach sam_bettors." }), {
      status: 503,
      headers: corsHeaders
    });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    }
  });
}
