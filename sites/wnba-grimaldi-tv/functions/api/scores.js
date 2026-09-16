export async function onRequest(context) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://www.espn.com/wnba/',
    'Origin': 'https://www.espn.com'
  };

  const urls = [
    'https://site.web.api.espn.com/apis/site/v2/sports/basketball/wnba/scoreboard',
    'https://site.api.espn.com/apis/site/v2/sports/basketball/wnba/scoreboard'
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, { headers });
      if (response.ok) {
        const data = await response.json();
        return new Response(JSON.stringify(data), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=60, s-maxage=60',
            'Access-Control-Allow-Origin': '*'
          }
        });
      }
    } catch (e) {}
  }

  return new Response(JSON.stringify({ error: 'Scoreboard temporarily unavailable', events: [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
  });
};
