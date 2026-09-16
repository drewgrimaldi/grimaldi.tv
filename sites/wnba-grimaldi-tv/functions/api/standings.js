export async function onRequest() {
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    Accept: "application/json"
  };

  const urls = [
    "https://site.api.espn.com/apis/v2/sports/basketball/wnba/standings",
    "https://site.web.api.espn.com/apis/v2/sports/basketball/wnba/standings"
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { headers });
      if (res.ok) {
        const data = await res.json();
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=300, s-maxage=300",
            "Access-Control-Allow-Origin": "*"
          }
        });
      }
    } catch (e) {}
  }

  return new Response(JSON.stringify({ error: "Standings temporarily unavailable", children: [] }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    }
  });
}
