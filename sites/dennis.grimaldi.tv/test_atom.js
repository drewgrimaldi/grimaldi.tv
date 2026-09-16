const FEEDS = [
  { name: "The Atlantic", url: "https://www.theatlantic.com/feed/all/", category: "commentary" },
  { name: "Politico", url: "https://rss.politico.com/politics-news.xml", category: "democrat" },
  { name: "NPR Politics", url: "https://feeds.npr.org/1014/rss.xml", category: "democrat" },
  { name: "AP News", url: "https://news.google.com/rss/search?q=site:apnews.com+when:7d", category: "world" },
  { name: "BBC World", url: "http://feeds.bbci.co.uk/news/world/rss.xml", category: "world" },
  { name: "MS Now / MSNBC", url: "https://news.google.com/rss/search?q=site:msnbc.com+when:7d", category: "democrat" }
];

function parseFeed(xmlText, source) {
  const items = [];
  // Match both <item> and <entry>
  const entryRegex = /<(?:item|entry)[\s\S]*?<\/(?:item|entry)>/gi;
  let match;
  while ((match = entryRegex.exec(xmlText)) !== null) {
    const itemXml = match[0];

    const titleMatch = itemXml.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const linkMatch = itemXml.match(/<link[^>]*href=["']([^"']+)["']/i) || itemXml.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
    const pubDateMatch = itemXml.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i) || itemXml.match(/<published>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/published>/i) || itemXml.match(/<updated>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/updated>/i) || itemXml.match(/<dc:date>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/dc:date>/i);
    const descMatch = itemXml.match(/<summary[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/summary>/i) || itemXml.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || itemXml.match(/<content[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content>/i);
    const imgMatch = itemXml.match(/<media:content[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<img[^>]+src=["']([^"']+)["']/i);

    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim() : '';
    const link = linkMatch ? (linkMatch[1] || linkMatch[2] || '').trim() : '';
    const pubDate = pubDateMatch ? pubDateMatch[1].trim() : '';
    const rawDesc = descMatch ? descMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
    const image = imgMatch ? imgMatch[1] : null;

    if (title && link) {
      items.push({
        title,
        link,
        pubDate,
        snippet: rawDesc.slice(0, 240) + '...',
        source: source.name,
        category: source.category,
        image
      });
    }
  }
  return items;
}

async function testAll() {
  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      const text = await res.text();
      const items = parseFeed(text, feed);
      console.log(`Feed [${feed.name}]: parsed ${items.length} items. Top: "${items[0]?.title}"`);
    } catch (e) {
      console.error(`Feed [${feed.name}] failed:`, e.message);
    }
  }
}

testAll();
