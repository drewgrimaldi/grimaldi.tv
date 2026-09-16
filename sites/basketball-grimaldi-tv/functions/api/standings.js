export async function onRequest(context) {
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    Accept: "application/json"
  };

  const url = new URL(context.request.url);
  const league = String(url.searchParams.get("league") || "nba").toLowerCase();
  const path = league === "ncaab"
    ? "basketball/mens-college-basketball"
    : "basketball/nba";

  const urls = [
    `https://site.api.espn.com/apis/v2/sports/${path}/standings`,
    `https://site.web.api.espn.com/apis/v2/sports/${path}/standings`
  ];

  for (const standingsUrl of urls) {
    try {
      const res = await fetch(standingsUrl, { headers });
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
