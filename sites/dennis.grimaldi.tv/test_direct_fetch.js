const FEEDS = [
  { name: "The Atlantic", url: "https://www.theatlantic.com/feed/all/", category: "commentary" },
  { name: "Politico", url: "https://rss.politico.com/politics-news.xml", category: "democrat" },
  { name: "NPR Politics", url: "https://feeds.npr.org/1014/rss.xml", category: "democrat" },
  { name: "NPR Top News", url: "https://feeds.npr.org/1001/rss.xml", category: "world" },
  { name: "BBC World", url: "http://feeds.bbci.co.uk/news/world/rss.xml", category: "world" },
  { name: "The Guardian US", url: "https://www.theguardian.com/us-news/rss", category: "democrat" },
  { name: "The Guardian World", url: "https://www.theguardian.com/world/rss", category: "world" },
  { name: "Daily Kos", url: "https://www.dailykos.com/blogs/main.rss", category: "commentary" },
  { name: "Mother Jones", url: "https://www.motherjones.com/feed/", category: "policy" },
  { name: "Slate Politics", url: "https://slate.com/feeds/news-and-politics.rss", category: "policy" }
];

function parseXmlFeed(xmlText, source) {
  const items = [];
  const itemRegex = /<item[\s\S]*?<\/item>/gi;
  let match;
  while ((match = itemRegex.exec(xmlText)) !== null) {
    const itemXml = match[0];

    const titleMatch = itemXml.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const linkMatch = itemXml.match(/<link>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
    const pubDateMatch = itemXml.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i) || itemXml.match(/<dc:date>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/dc:date>/i);
    const descMatch = itemXml.match(/<description>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || itemXml.match(/<content:encoded>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/i);
    const imgMatch = itemXml.match(/<media:content[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<img[^>]+src=["']([^"']+)["']/i);

    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
    const link = linkMatch ? linkMatch[1].trim() : '';
    const pubDate = pubDateMatch ? pubDateMatch[1].trim() : '';
    const rawDesc = descMatch ? descMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
    const image = imgMatch ? imgMatch[1] : source.defaultImg;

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

async function testDirectFetch() {
  for (const feed of FEEDS) {
    try {
      const res = await fetch(feed.url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });
      const text = await res.text();
      const items = parseXmlFeed(text, feed);
      console.log(`Feed [${feed.name}]: fetched ${items.length} items. Top: "${items[0]?.title}"`);
    } catch (e) {
      console.error(`Feed [${feed.name}] failed:`, e.message);
    }
  }
}

testDirectFetch();
