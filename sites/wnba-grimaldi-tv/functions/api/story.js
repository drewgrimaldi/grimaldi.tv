export async function onRequest(context) {
  const urlObj = new URL(context.request.url);
  let id = urlObj.searchParams.get('id');

  if (!id) {
    return new Response(JSON.stringify({ ok: false, error: 'Article ID is required' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }

  // Clean ID if full URL passed
  id = id.replace(/[^0-9]/g, '');

  try {
    const espnUrl = 'https://content.core.api.espn.com/v1/sports/news/' + id;
    const res = await fetch(espnUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept': 'application/json'
      }
    });

    if (res.ok) {
      const data = await res.json();
      const item = data.headlines && data.headlines[0];
      if (item) {
        let cleanHtml = (item.story || item.description || '')
          .replace(/<alsosee>[\s\S]*?<\/alsosee>/gi, '')
          .replace(/<alsosee\s*\/?>/gi, '')
          .replace(/<p><\/p>/gi, '')
          .trim();

        return new Response(JSON.stringify({
          ok: true,
          id: item.id,
          headline: item.headline || item.title,
          byline: item.byline || 'ESPN / Grimaldi TV Sports',
          published: item.published,
          storyHtml: cleanHtml,
          description: item.description,
          image: item.images && item.images[0] ? item.images[0].url : ''
        }), {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': 'public, max-age=600, s-maxage=600',
            'Access-Control-Allow-Origin': '*'
          }
        });
      }
    }

    return new Response(JSON.stringify({ ok: false, error: 'Story details not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });

  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
