async function testGoogleNewsCors() {
  const sources = [
    { name: "The Atlantic", url: "https://news.google.com/rss/search?q=site:theatlantic.com+when:7d" },
    { name: "Politico", url: "https://news.google.com/rss/search?q=site:politico.com+when:7d" },
    { name: "AP News", url: "https://news.google.com/rss/search?q=site:apnews.com+when:7d" },
    { name: "BBC News", url: "https://news.google.com/rss/search?q=site:bbc.com/news+when:7d" },
    { name: "MSNBC", url: "https://news.google.com/rss/search?q=site:msnbc.com+when:7d" }
  ];

  for (const s of sources) {
    try {
      const res = await fetch(s.url);
      const text = await res.text();
      const items = text.match(/<item[\s\S]*?<\/item>/gi) || [];
      console.log(`[${s.name}]: Status ${res.status}, items: ${items.length}`);
    } catch (e) {
      console.error(`[${s.name}] failed:`, e.message);
    }
  }
}

testGoogleNewsCors();
