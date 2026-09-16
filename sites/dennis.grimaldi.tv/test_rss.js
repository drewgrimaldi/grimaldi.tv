const FEEDS = [
  { name: "NPR Politics", url: "https://feeds.npr.org/1014/rss.xml", category: "democrat" },
  { name: "The Guardian US", url: "https://www.theguardian.com/us-news/rss", category: "democrat" },
  { name: "The Guardian World", url: "https://www.theguardian.com/world/rss", category: "world" },
  { name: "Daily Kos", url: "https://www.dailykos.com/blogs/main.rss", category: "commentary" },
  { name: "Mother Jones", url: "https://www.motherjones.com/feed/", category: "policy" },
  { name: "Slate Politics", url: "https://slate.com/feeds/news-and-politics.rss", category: "policy" }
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
      }
    } catch (e) {
      console.error(`Feed [${feed.name}] failed:`, e.message);
    }
  }
}

testFeeds();
