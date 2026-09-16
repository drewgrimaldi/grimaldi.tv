export async function onRequestPost({ request }) {
  const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };
  try {
    const body = await request.text();
    const res = await fetch("https://ai.grimaldi.tv/api/verify-login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body
    });
    const text = await res.text();
    return new Response(text, { status: res.status, headers });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "Could not reach sam_bettors." }), {
      status: 500,
      headers
    });
  }
}
