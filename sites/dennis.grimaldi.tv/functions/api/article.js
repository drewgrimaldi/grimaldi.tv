// Cloudflare Pages Function: /api/article
// Live Full-Story Scraper & Content Resolver

export async function onRequest(context) {
  try {
    const requestUrl = new URL(context.request.url);
    let targetUrl = requestUrl.searchParams.get('url');

    if (!targetUrl) {
      return new Response(JSON.stringify({ error: 'Missing url parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    targetUrl = decodeURIComponent(targetUrl).replace(/&amp;/g, '&');

    let html = '';
    let finalUrl = targetUrl;

    try {
      const res = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        },
        redirect: 'follow'
      });

      if (res.ok) {
        finalUrl = res.url || targetUrl;
        html = await res.text();
      }
    } catch (e) {}

    // If direct fetch blocked or failed, try public proxy fallback
    if (!html || html.length < 500) {
      try {
        const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`;
        const pRes = await fetch(proxyUrl);
        if (pRes.ok) {
          html = await pRes.text();
        }
      } catch (e) {}
    }

    let author = '';
    let jsonLdBody = '';

    if (html) {
      // 1. JSON-LD Schema
      const jsonLdMatches = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
      for (const jm of jsonLdMatches) {
        try {
          const rawJson = jm.replace(/<script[^>]+type=["']application\/ld\+json["'][^>]*>|<\/script>/gi, '').trim();
          const parsed = JSON.parse(rawJson);
          const list = Array.isArray(parsed) ? parsed : (parsed['@graph'] || [parsed]);
          for (const item of list) {
            if (item.articleBody && item.articleBody.length > jsonLdBody.length) {
              jsonLdBody = item.articleBody;
            }
            if (!author && item.author) {
              author = Array.isArray(item.author) ? item.author.map(a => a.name || a).join(', ') : (item.author.name || item.author);
            }
          }
        } catch (e) {}
      }

      // 2. Meta Tags
      if (!author) {
        const authorMeta = html.match(/<meta[^>]+(?:name|property)=["'](?:author|article:author|dc.creator|sailthru.author|byl)["'][^>]+content=["']([^"']+)["']/i) ||
                           html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:author|article:author|dc.creator|sailthru.author|byl)["']/i);
        if (authorMeta) author = authorMeta[1];
      }
    }

    // 3. Extract Paragraphs
    let paragraphs = [];

    if (jsonLdBody && jsonLdBody.length > 300) {
      const parts = jsonLdBody.split(/\n\s*\n|\r\n\s*\r\n/);
      paragraphs = parts
        .map(p => p.trim())
        .filter(p => p.length > 35)
        .map(p => `<p>${decodeEntities(p)}</p>`);
    }

    if (paragraphs.length < 3 && html) {
      const pTags = html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) || [];
      const extracted = pTags
        .map(p => {
          let t = p
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<style[\s\S]*?<\/style>/gi, '')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          return t;
        })
        .filter(t => {
          if (t.length < 35) return false;
          const low = t.toLowerCase();
          if (low.includes('cookie') || low.includes('javascript') || 
              low.includes('all rights reserved') || low.includes('privacy policy') || 
              low.includes('terms of service') || low.includes('donate today') ||
              low.includes('switch to light theme')) {
            return false;
          }
          return true;
        })
        .map(t => `<p>${decodeEntities(t)}</p>`);

      if (extracted.length > 0) {
        paragraphs = extracted;
      }
    }

    const cleanAuthor = author ? (author.toLowerCase().startsWith('by ') ? author : `By ${author}`) : '';

    return new Response(JSON.stringify({
      success: paragraphs.length > 0,
      author: cleanAuthor,
      paragraphsCount: paragraphs.length,
      fullText: paragraphs.join(''),
      cleanLink: finalUrl
    }), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
        'Access-Control-Allow-Origin': '*'
      }
    });

  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8212;/g, '—')
    .replace(/&#8211;/g, '–');
}
