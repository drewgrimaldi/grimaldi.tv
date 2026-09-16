async function checkAtlanticGoogle() {
  const url = "https://news.google.com/rss/search?q=site:theatlantic.com+when:7d";
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const text = await res.text();
  console.log("Status:", res.status, "Length:", text.length);
  const items = text.match(/<item[\s\S]*?<\/item>/gi) || [];
  console.log(`Fetched ${items.length} stories from The Atlantic via Google News RSS!`);
  if (items.length > 0) {
    const titleMatch = items[0].match(/<title>(.*?)<\/title>/i);
    console.log("Top Atlantic story:", titleMatch ? titleMatch[1] : "");
  }
}
checkAtlanticGoogle();
