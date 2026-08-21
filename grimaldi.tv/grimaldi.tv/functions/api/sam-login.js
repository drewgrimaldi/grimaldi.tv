export async function onRequestPost({ request }) {
  const headers = { "Content-Type": "application/json" };
  try {
    const json = await request.json();
    const username = (json.username || "").toString().trim();
    const password = (json.password || "").toString();
    if (!username || !password) {
      return new Response(JSON.stringify({ ok: false, error: "Enter your username/email and password." }), {
        status: 400,
        headers
      });
    }

    const res = await fetch("https://ai.grimaldi.tv/login", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password }).toString(),
      redirect: "manual"
    });

    if (res.status === 302 || res.status === 303 || res.status === 301) {
      return new Response(JSON.stringify({ ok: true, username }), { status: 200, headers });
    }

    if (res.status === 401 || res.status === 403) {
      return new Response(JSON.stringify({ ok: false, error: "Incorrect username or password." }), {
        status: 401,
        headers
      });
    }

    const text = await res.text();
    if (/incorrect username or password/i.test(text)) {
      return new Response(JSON.stringify({ ok: false, error: "Incorrect username or password." }), {
        status: 401,
        headers
      });
    }

    return new Response(JSON.stringify({ ok: false, error: "Login failed against sam_bettors." }), {
      status: 500,
      headers
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "Could not reach sam_bettors." }), {
      status: 500,
      headers
    });
  }
}
