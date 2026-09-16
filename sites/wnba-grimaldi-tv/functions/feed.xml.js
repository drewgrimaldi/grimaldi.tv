export async function onRequest(context) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Accept-Language': 'en-US,en;q=0.9',
    'Referer': 'https://www.espn.com/wnba/',
    'Origin': 'https://www.espn.com'
  };

  let articles = [];
  const urls = [
    'https://site.web.api.espn.com/apis/site/v2/sports/basketball/wnba/news',
    'https://site.api.espn.com/apis/site/v2/sports/basketball/wnba/news'
  ];

  for (const url of urls) {
    try {
      const response = await fetch(url, { headers });
      if (response.ok) {
        const data = await response.json();
        if (data.articles && data.articles.length > 0) {
          articles = data.articles;
          break;
        }
      }
    } catch (e) {}
  }

  const now = new Date().toUTCString();

  const escapeXml = (str) => {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  let rssItems = '';
  if (articles.length > 0) {
    rssItems = articles.map(art => {
      const title = escapeXml(art.headline || 'WNBA News');
      const link = escapeXml(art.links?.web?.href || 'https://wnba.grimaldi.tv/');
      const pubDate = art.published ? new Date(art.published).toUTCString() : now;
      const guid = escapeXml(art.links?.web?.href || 'wnba-' + (art.id || Math.random()));
      const byline = escapeXml(art.byline || 'ESPN / Grimaldi TV Sports');
      const imageUrl = art.images && art.images[0] ? art.images[0].url : '';
      const mediaTag = imageUrl ? '<media:content url="' + escapeXml(imageUrl) + '" medium="image" />' : '';
      const enclosureTag = imageUrl ? '<enclosure url="' + escapeXml(imageUrl) + '" type="image/jpeg" length="0" />' : '';
      const categories = (art.categories || [])
        .map(c => '<category>' + escapeXml(c.description || c.type || 'WNBA') + '</category>')
        .join('\n      ');

      return '    <item>\n' +
        '      <title>' + title + '</title>\n' +
        '      <link>' + link + '</link>\n' +
        '      <guid isPermaLink="true">' + guid + '</guid>\n' +
        '      <pubDate>' + pubDate + '</pubDate>\n' +
        '      <dc:creator>' + byline + '</dc:creator>\n' +
        '      <description><![CDATA[' + (art.description || art.headline) + ']]></description>\n' +
        '      ' + (categories || '<category>WNBA</category>') + '\n' +
        (mediaTag ? '      ' + mediaTag + '\n' : '') +
        (enclosureTag ? '      ' + enclosureTag + '\n' : '') +
        '    </item>';
    }).join('\n');
  } else {
    rssItems = '    <item>\n' +
      '      <title>WNBA News Feed is Live</title>\n' +
      '      <link>https://wnba.grimaldi.tv/</link>\n' +
      '      <guid>wnba-welcome</guid>\n' +
      '      <pubDate>' + now + '</pubDate>\n' +
      '      <dc:creator>Grimaldi TV Sports</dc:creator>\n' +
      '      <description><![CDATA[Follow live WNBA news, scores, and stories at wnba.grimaldi.tv.]]></description>\n' +
      '      <category>WNBA</category>\n' +
      '    </item>';
  }

  const rssXml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
'<rss version="2.0" \n' +
'  xmlns:atom="http://www.w3.org/2005/Atom" \n' +
'  xmlns:media="http://search.yahoo.com/mrss/" \n' +
'  xmlns:dc="http://purl.org/dc/elements/1.1/">\n' +
'  <channel>\n' +
'    <title>WNBA News &amp; Scores | wnba.grimaldi.tv</title>\n' +
'    <link>https://wnba.grimaldi.tv/</link>\n' +
'    <description>Real-time WNBA stories, scores, and updates aggregated from ESPN and Grimaldi TV Sports Network.</description>\n' +
'    <language>en-us</language>\n' +
'    <lastBuildDate>' + now + '</lastBuildDate>\n' +
'    <atom:link href="https://wnba.grimaldi.tv/rss.xml" rel="self" type="application/rss+xml" />\n' +
'    <image>\n' +
'      <url>https://wnba.grimaldi.tv/grimaldi-logo-flag.jpg</url>\n' +
'      <title>wnba.grimaldi.tv</title>\n' +
'      <link>https://wnba.grimaldi.tv/</link>\n' +
'    </image>\n' +
rssItems + '\n' +
'  </channel>\n' +
'</rss>';

  return new Response(rssXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=180, s-maxage=180',
      'Access-Control-Allow-Origin': '*'
    }
  });
};
