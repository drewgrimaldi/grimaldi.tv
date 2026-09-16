/**
 * GET /api/rss-stories?feed=espn
 * Full article HTML for the sport-site story tabs.
 * ESPN: now.core.api first (includes the story body). If ESPN blocks, ZenRows.
 */

const FEEDS = {
  espn: {
    type: "espn-news",
    nowUrl: "https://now.core.api.espn.com/v1/sports/news?limit=12&sport=baseball&league=mlb",
    url: "https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/news?limit=12",
    category: "ESPN MLB",
    feedKey: "espn"
  },
  "trade-rumors": {
    type: "rss",
    url: "https://www.mlbtraderumors.com/feed",
    category: "Trade Rumors",
    feedKey: "trade-rumors"
  },
  yahoo: {
    type: "rss",
    url: "https://sports.yahoo.com/mlb/rss.xml",
    category: "Yahoo Sports MLB",
    feedKey: "yahoo"
  },
  "espn-nfl": {
    type: "espn-news",
    nowUrl: "https://now.core.api.espn.com/v1/sports/news?limit=12&sport=football&league=nfl",
    url: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/news?limit=12",
    category: "NFL",
    feedKey: "espn-nfl"
  },
  "espn-ncaaf": {
    type: "espn-news",
    nowUrl: "https://now.core.api.espn.com/v1/sports/news?limit=12&sport=football&league=college-football",
    url: "https://site.api.espn.com/apis/site/v2/sports/football/college-football/news?limit=12",
    category: "NCAAF",
    feedKey: "espn-ncaaf"
  },
  pft: {
    type: "rss",
    url: "https://profootballtalk.nbcsports.com/feed/",
    category: "NFL",
    feedKey: "pft"
  },
  "sec-bigten": {
    type: "espn-news",
    nowUrl: "https://now.core.api.espn.com/v1/sports/news?limit=12&sport=football&league=college-football",
    url: "https://site.api.espn.com/apis/site/v2/sports/football/college-football/news?limit=12",
    category: "NCAAF",
    feedKey: "sec-bigten"
  },
  "espn-ufc": {
    type: "espn-news",
    nowUrl: "https://now.core.api.espn.com/v1/sports/news?limit=15&sport=mma&league=ufc",
    url: "https://site.api.espn.com/apis/site/v2/sports/mma/ufc/news?limit=15",
    category: "Live Breaking",
    feedKey: "espn-ufc"
  }
};

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
    "Cache-Control": "public, max-age=180"
  };
}

function sanitizeHtml(html) {
  if (!html) return "";
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<form[\s\S]*?<\/form>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

function stripTags(html) {
  return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function decodeXml(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

function tagValue(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeXml(m[1]).trim() : "";
}

function formatDate(raw) {
  const d = raw ? new Date(raw) : new Date();
  if (Number.isNaN(d.getTime())) return "Today";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function looksBlocked(status, text) {
  if (status === 401 || status === 403 || status === 429 || status === 503) return true;
  const sample = String(text || "").slice(0, 400).toLowerCase();
  return sample.includes("aws waf") || sample.includes("gokuprops") || sample.includes("access denied") || sample.includes("captcha");
}

async function fetchViaZenRows(env, url) {
  const key = env && (env.ZENROWS_API_KEY || env.ZENROWS_KEY);
  if (!key) return null;
  const params = new URLSearchParams({
    url,
    apikey: key,
    js_render: "false",
    antibot: "true"
  });
  const res = await fetch(`https://api.zenrows.com/v1/?${params.toString()}`, {
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok) {
    console.error(`ZenRows ${res.status} for ${url}`);
    return null;
  }
  let raw = await res.text();
  const preMatch = raw.match(/<pre[^>]*>([\s\S]*)<\/pre>/i);
  if (preMatch) raw = preMatch[1];
  raw = raw.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
  return raw;
}

async function fetchText(env, url, { json = false } = {}) {
  let res = await fetch(url, {
    headers: {
      "User-Agent": UA,
      Accept: json ? "application/json" : "application/rss+xml, application/xml, application/json, text/html;q=0.9, */*;q=0.8"
    }
  });
  let raw = await res.text();
  if (looksBlocked(res.status, raw) || (json && raw.trim().startsWith("<"))) {
    const zen = await fetchViaZenRows(env, url);
    if (zen) {
      raw = zen;
      res = { ok: true, status: 200 };
    }
  }
  if (!res.ok && !raw) throw new Error(`HTTP ${res.status} for ${url}`);
  if (json) {
    try {
      return JSON.parse(raw);
    } catch (err) {
      throw new Error(`JSON parse failed for ${url}: ${err.message}`);
    }
  }
  return raw;
}

function mapEspnHeadline(h, feed) {
  const href = h.links?.web?.href || "";
  const img = h.images?.[0]?.url || "";
  const published = h.published || h.lastModified;
  const description = h.description || h.headline || "";
  const html = sanitizeHtml(h.story) || `<p>${description}</p>`;
  const withLink = href
    ? `${html}<p class="story-source-link"><a href="${href}" target="_blank" rel="noopener noreferrer">Read on ESPN →</a></p>`
    : html;
  return {
    id: `espn-${feed.feedKey}-${h.id || Math.random().toString(36).slice(2)}`,
    title: h.headline || h.title || "Untitled",
    category: feed.category,
    feedKey: feed.feedKey,
    date: formatDate(published),
    timestamp: published ? new Date(published).getTime() : Date.now(),
    readTime: Math.max(2, Math.round(stripTags(html).split(/\s+/).length / 220)) + " min read",
    author: h.source || h.byline || "ESPN",
    source: h.source || feed.category,
    summary: stripTags(description).slice(0, 220),
    image: img,
    link: href,
    content: withLink
  };
}

async function hydrateEspnStory(env, art, feed) {
  let body = art.story || "";
  const id = art.id;
  if (id && stripTags(body).length < 400) {
    try {
      const detail = await fetchText(env, `https://content.core.api.espn.com/v1/sports/news/${id}`, { json: true });
      const full = detail.headlines?.[0] || {};
      body = full.story || full.description || body;
      art = { ...art, ...full, story: body, headline: art.headline || art.title || full.headline };
    } catch (err) {
      console.error("ESPN story fetch failed", id, err.message);
    }
  }
  return mapEspnHeadline({ ...art, story: body, headline: art.headline || art.title }, feed);
}

async function fetchEspnStories(env, feed) {
  let articles = [];
  if (feed.nowUrl) {
    try {
      const now = await fetchText(env, `${feed.nowUrl}&cb=${Date.now()}`, { json: true });
      articles = now.headlines || [];
    } catch (err) {
      console.error("ESPN now.core failed, trying site.api / ZenRows:", err.message);
    }
  }

  if (!articles.length) {
    const list = await fetchText(env, `${feed.url}${feed.url.includes("?") ? "&" : "?"}cb=${Date.now()}`, { json: true });
    articles = list.articles || list.headlines || [];
  }

  articles = articles.slice(0, 12);
  const stories = [];
  for (let i = 0; i < articles.length; i += 3) {
    const batch = articles.slice(i, i + 3);
    stories.push(...await Promise.all(batch.map((art) => hydrateEspnStory(env, art, feed))));
  }
  return stories;
}

function parseRssItems(xml) {
  const chunks = xml.split(/<item[\s>]/i).slice(1);
  return chunks.slice(0, 12).map((raw) => {
    const block = raw.split(/<\/item>/i)[0] || raw;
    const title = stripTags(tagValue(block, "title")) || "Untitled";
    const link = stripTags(tagValue(block, "link")) || (block.match(/<link>([^<]+)<\/link>/i) || [])[1] || "";
    const pubDate = tagValue(block, "pubDate") || tagValue(block, "dc:date");
    const encoded = tagValue(block, "content:encoded");
    const description = tagValue(block, "description");
    const thumb = (block.match(/<media:thumbnail[^>]+url=["']([^"']+)/i) || [])[1]
      || (block.match(/<media:content[^>]+url=["']([^"']+)/i) || [])[1]
      || (block.match(/<enclosure[^>]+url=["']([^"']+)/i) || [])[1]
      || "";
    return { title, link, pubDate, body: encoded || description || "", thumb };
  });
}

async function fetchRssStories(env, feed) {
  const xml = await fetchText(env, feed.url);
  return parseRssItems(xml).map((item, idx) => {
    const html = sanitizeHtml(item.body) || `<p>${item.title}</p>`;
    const href = item.link;
    const withLink = href
      ? `${html}<p class="story-source-link"><a href="${href}" target="_blank" rel="noopener noreferrer">Read original article →</a></p>`
      : html;
    return {
      id: `rss-${feed.feedKey}-${idx}`,
      title: item.title,
      category: feed.category,
      feedKey: feed.feedKey,
      date: formatDate(item.pubDate),
      timestamp: item.pubDate ? new Date(item.pubDate).getTime() : Date.now(),
      readTime: Math.max(2, Math.round(stripTags(html).split(/\s+/).length / 220)) + " min read",
      author: feed.category,
      summary: stripTags(html).slice(0, 220),
      image: item.thumb,
      link: href,
      content: withLink
    };
  });
}

async function loadFeed(env, key) {
  if (key === "all" || key === "all-football") {
    const keys = key === "all-football" ? ["espn-nfl", "espn-ncaaf", "pft"] : ["espn", "trade-rumors"];
    const groups = await Promise.all(keys.map(async (k) => {
      try {
        return await loadFeed(env, k);
      } catch (err) {
        console.error("feed failed", k, err.message);
        return [];
      }
    }));
    const seen = new Map();
    groups.flat().forEach((s) => {
      const key = String(s.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (!key || key === "untitled") return;
      const prev = seen.get(key);
      if (!prev) seen.set(key, s);
      else if (prev.category === "NFL" && s.category === "NCAAF") seen.set(key, s);
    });
    return [...seen.values()].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }
  const feed = FEEDS[key];
  if (!feed) return [];
  if (feed.type === "espn-news") return fetchEspnStories(env, feed);
  return fetchRssStories(env, feed);
}

export async function onRequest(context) {
  if (context.request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders() });
  }

  const url = new URL(context.request.url);
  const feed = (url.searchParams.get("feed") || "espn").toLowerCase();

  try {
    const stories = await loadFeed(context.env || {}, feed);
    return new Response(JSON.stringify({
      ok: true,
      feed,
      count: stories.length,
      stories
    }), { headers: corsHeaders() });
  } catch (err) {
    console.error("rss-stories failed", err);
    return new Response(JSON.stringify({
      ok: false,
      feed,
      error: err.message,
      stories: []
    }), { status: 200, headers: corsHeaders() });
  }
}
