const FEEDS = [
  { name: "The Atlantic", url: "https://www.theatlantic.com/feed/all/", category: "commentary" },
  { name: "Politico", url: "https://rss.politico.com/politics-news.xml", category: "democrat" },
  { name: "NPR Top News", url: "https://feeds.npr.org/1001/rss.xml", category: "world" },
  { name: "AP News", url: "https://news.google.com/rss/search?q=site:apnews.com+when:7d", category: "world" },
  { name: "BBC World", url: "http://feeds.bbci.co.uk/news/world/rss.xml", category: "world" },
  { name: "MSNBC / MS Now", url: "https://news.google.com/rss/search?q=site:msnbc.com+when:7d", category: "democrat" }
];

async function testFeeds() {
  for (const feed of FEEDS) {
    try {
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`;
      const res = await fetch(apiUrl);
      const data = await res.json();
      console.log(`Feed [${feed.name}] status:`, data.status);
      if (data.status === 'ok' && data.items) {
        console.log(`  Fetched ${data.items.length} live articles. Top story:`, data.items[0]?.title);
      } else {
        console.log(`  Failed:`, data.message);
      }
    } catch (e) {
      console.error(`Feed [${feed.name}] failed:`, e.message);
    }
  }
}

testFeeds();
