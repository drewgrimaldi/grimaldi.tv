const PROXIES = [
  "https://api.allorigins.win/raw?url=",
  "https://corsproxy.io/?"
];

async function testProxy() {
  const bbcUrl = "http://feeds.bbci.co.uk/news/world/rss.xml";
  const msnbcUrl = "https://news.google.com/rss/search?q=site:msnbc.com+when:7d";

  for (const proxy of PROXIES) {
    try {
      console.log(`Testing BBC via ${proxy}...`);
      const res = await fetch(proxy + encodeURIComponent(bbcUrl));
      const text = await res.text();
      console.log(`BBC response length:`, text.length, `Contains <item>:`, text.includes("<item>"));

      console.log(`Testing MSNBC via ${proxy}...`);
      const res2 = await fetch(proxy + encodeURIComponent(msnbcUrl));
      const text2 = await res2.text();
      console.log(`MSNBC response length:`, text2.length, `Contains <item>:`, text2.includes("<item>"));
    } catch (e) {
      console.error(`Proxy ${proxy} failed:`, e.message);
    }
  }
}

testProxy();
