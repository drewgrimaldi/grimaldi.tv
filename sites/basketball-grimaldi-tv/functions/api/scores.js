export async function onRequest() {
  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    Accept: "application/json, text/plain, */*",
    "Accept-Language": "en-US,en;q=0.9",
    Referer: "https://www.espn.com/nba/",
    Origin: "https://www.espn.com"
  };

  const nbaUrl = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";
  const ncaabUrl = "https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard";

  try {
    const [nbaRes, ncaabRes] = await Promise.allSettled([
      fetch(nbaUrl, { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch(ncaabUrl, { headers }).then((r) => (r.ok ? r.json() : null))
    ]);

    const events = [];

    if (nbaRes.status === "fulfilled" && nbaRes.value && Array.isArray(nbaRes.value.events)) {
      events.push(...nbaRes.value.events.map((ev) => ({ ...ev, league: "NBA" })));
    }

    if (ncaabRes.status === "fulfilled" && ncaabRes.value && Array.isArray(ncaabRes.value.events)) {
      events.push(...ncaabRes.value.events.map((ev) => ({ ...ev, league: "NCAAB" })));
    }

    return new Response(JSON.stringify({ ok: true, count: events.length, events }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=60, s-maxage=60",
        "Access-Control-Allow-Origin": "*"
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Scoreboard temporarily unavailable", events: [] }), {
      status: 200,
      headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
    });
  }
}
