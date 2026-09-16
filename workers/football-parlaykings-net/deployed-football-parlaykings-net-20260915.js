var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.js
var FEEDS = {
  "espn-nfl": {
    source: "ESPN NFL",
    url: "https://www.espn.com/espn/rss/nfl/news",
    api: "https://site.api.espn.com/apis/site/v2/sports/football/nfl/news?limit=25"
  },
  "espn-ncaaf": {
    source: "ESPN CFB",
    url: "https://www.espn.com/espn/rss/ncf/news",
    api: "https://site.api.espn.com/apis/site/v2/sports/football/college-football/news?limit=25"
  },
  pft: {
    source: "ProFootballTalk",
    url: "https://profootballtalk.nbcsports.com/feed/"
  }
};
var CACHE_TTL = 300;
var SAMPLE_PICKS = [
  {
    id: "sample-1",
    matchup: "Chiefs vs. Bills",
    pickedWinner: "Kansas City Chiefs",
    confidence: 58,
    result: "Pending",
    placedDate: "",
    eventDate: "",
    league: "NFL",
    notes: "Sample pick \u2014 connect GRIMALDI_SHEET_CSV to sync the live Google Sheet."
  },
  {
    id: "sample-2",
    matchup: "Georgia vs. Alabama",
    pickedWinner: "Georgia Bulldogs",
    confidence: 57,
    result: "Pending",
    placedDate: "",
    eventDate: "",
    league: "NCAAF",
    notes: "Sample pick \u2014 connect GRIMALDI_SHEET_CSV to sync the live Google Sheet."
  }
];
var index_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/stories" || url.pathname === "/api/stories/") {
      return handleStories(request, url);
    }
    if (url.pathname === "/api/picks" || url.pathname === "/api/picks/") {
      return handlePicks(request, env, url);
    }
    if (url.pathname === "/api/story" || url.pathname === "/api/story/") {
      return handleStory(request, url);
    }
    return env.ASSETS.fetch(request);
  }
};
async function handleStories(request, url) {
  const feed = (url.searchParams.get("feed") || "all").toLowerCase();
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), request);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  const keys = feed === "all" ? Object.keys(FEEDS) : [feed].filter((k) => FEEDS[k]);
  const settled = await Promise.allSettled(keys.map((k) => fetchFeed(k)));
  const stories = settled.filter((r) => r.status === "fulfilled").flatMap((r) => r.value).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)).slice(0, 60);
  const res = Response.json(
    { ok: true, feed, count: stories.length, stories },
    { headers: { "Cache-Control": `public, max-age=${CACHE_TTL}` } }
  );
  try {
    await cache.put(cacheKey, res.clone());
  } catch (_) {
  }
  return res;
}
__name(handleStories, "handleStories");
async function fetchFeed(key) {
  const { source, url, api } = FEEDS[key];
  if (api) {
    try {
      return await fetchEspnApi(api, key, source);
    } catch (_) {
    }
  }
  const res = await fetch(url, {
    headers: { "User-Agent": "ParlayKingsFootball/1.0 (+https://football.parlaykings.net/)" }
  });
  if (!res.ok) throw new Error(`${key}: ${res.status}`);
  const xml = await res.text();
  return parseRss(xml, key, source);
}
__name(fetchFeed, "fetchFeed");
async function fetchEspnApi(apiUrl, feedKey, source) {
  const res = await fetch(apiUrl, {
    headers: { "User-Agent": "ParlayKingsFootball/1.0 (+https://football.parlaykings.net/)" }
  });
  if (!res.ok) throw new Error(`espn api: ${res.status}`);
  const data = await res.json();
  const articles = data.articles || data.news || [];
  if (!articles.length) throw new Error("espn api: empty");
  return articles.slice(0, 25).map((a, i) => {
    const title = a.headline || a.title || "Untitled";
    const link = a.links?.web?.href || a.links?.mobile?.href || a.link || "";
    const rawStory = a.story || a.body || "";
    const paragraphs = splitParagraphs(rawStory).slice(0, 40);
    const flat = stripHtml(rawStory).slice(0, 8e3);
    const desc = stripHtml(a.description || "");
    const excerpt = truncate(paragraphs[0] || flat || desc, 220);
    const pubRaw = a.published || a.lastModified || a.date || "";
    const ts = pubRaw ? Date.parse(pubRaw) : NaN;
    const image = Array.isArray(a.images) && a.images[0]?.url || a.image || "";
    return {
      id: `${feedKey}-api-${a.id || i}`,
      title,
      link,
      excerpt,
      paragraphs,
      source,
      feed: feedKey,
      published: pubRaw && !Number.isNaN(new Date(pubRaw).getTime()) ? formatDate(pubRaw) : "",
      timestamp: Number.isFinite(ts) ? ts : 0,
      image
    };
  });
}
__name(fetchEspnApi, "fetchEspnApi");
function parseRss(xml, feedKey, source) {
  const items = xml.match(/<item[\s>][\s\S]*?<\/item>/g) || [];
  return items.slice(0, 25).map((item, i) => {
    const title = clean(getTag(item, "title"));
    const link = clean(getTag(item, "link"));
    const rawCandidates = [getTag(item, "content:encoded"), getTag(item, "description")].filter((t) => {
      const s = stripHtml(t);
      return s && s.toLowerCase() !== "null";
    });
    rawCandidates.sort((a, b) => stripHtml(b).length - stripHtml(a).length);
    const rawBest = rawCandidates[0] || "";
    const body = stripHtml(rawBest).slice(0, 8e3);
    const excerpt = truncate(body, 220);
    const paragraphs = splitParagraphs(rawBest).slice(0, 40);
    const pubRaw = clean(getTag(item, "pubDate"));
    const ts = pubRaw ? Date.parse(pubRaw) : NaN;
    const media = item.match(/<media:content[^>]*url="([^"]+)"/)?.[1] || item.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] || "";
    return {
      id: `${feedKey}-${i}-${hash(title)}`,
      title: title || "Untitled",
      link,
      excerpt,
      paragraphs,
      source,
      feed: feedKey,
      published: pubRaw ? formatDate(pubRaw) : "",
      timestamp: Number.isFinite(ts) ? ts : 0,
      image: media
    };
  });
}
__name(parseRss, "parseRss");
function getTag(xml, tag) {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`));
  if (!m) return "";
  let v = m[1].trim();
  if (v.startsWith("<![CDATA[") && v.endsWith("]]>")) v = v.slice(9, -3);
  return v.trim();
}
__name(getTag, "getTag");
function stripHtml(s) {
  return s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
}
__name(stripHtml, "stripHtml");
function splitParagraphs(html) {
  if (!html) return [];
  const blocks = html.match(/<(p|h2)[^>]*>[\s\S]*?<\/(p|h2)>/gi) || [];
  const paras = blocks.map((b) => stripHtml(b)).map((t) => t.replace(/\[…\s*more\]|Continue reading.*/i, "").trim()).filter((t) => t.length > 40 && !/^(read:|related:|photo:|watch:)/i.test(t));
  if (paras.length) return paras;
  const flat = stripHtml(html);
  if (flat.length > 220) {
    const mid = Math.floor(flat.length / 2);
    const cut = flat.lastIndexOf(". ", mid);
    if (cut > 100) return [flat.slice(0, cut + 1), flat.slice(cut + 2)];
    return [flat];
  }
  return flat ? [flat] : [];
}
__name(splitParagraphs, "splitParagraphs");
var STORY_HOSTS = /* @__PURE__ */ new Set([
  "www.espn.com",
  "espn.com",
  "profootballtalk.nbcsports.com",
  "www.nbcsports.com"
]);
async function handleStory(request, url) {
  const target = (url.searchParams.get("url") || "").trim();
  let host = "";
  try {
    host = new URL(target).hostname.toLowerCase();
  } catch (_) {
    return Response.json({ ok: false, error: "Bad url." }, { status: 400 });
  }
  if (!STORY_HOSTS.has(host)) {
    return Response.json({ ok: false, error: "Host not allowed." }, { status: 400 });
  }
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), request);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  try {
    const res = await fetch(target, {
      headers: { "User-Agent": "ParlayKingsFootball/1.0 (+https://football.parlaykings.net/)" },
      signal: AbortSignal.timeout(12e3)
    });
    if (!res.ok) throw new Error(`article: ${res.status}`);
    const len = Number(res.headers.get("content-length") || 0);
    if (len > 3e6) throw new Error("article too large");
    const html = await res.text();
    let paragraphs = [];
    const ld = html.match(/"articleBody"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (ld) {
      const text = ld[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\u0026/g, "&");
      paragraphs = text.split(/\n+/).map((t) => t.trim()).filter((t) => t.length > 40);
    }
    if (!paragraphs.length) {
      paragraphs = extractStoryRegion(html, host).slice(0, 60);
    }
    const title = (html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] || "").trim();
    const out = Response.json(
      { ok: true, title, paragraphs: paragraphs.slice(0, 60) },
      { headers: { "Cache-Control": "public, max-age=3600" } }
    );
    try {
      await cache.put(cacheKey, out.clone());
    } catch (_) {
    }
    return out;
  } catch (err) {
    return Response.json({ ok: false, error: "Full story unavailable." }, { status: 502 });
  }
}
__name(handleStory, "handleStory");
function extractStoryRegion(html, host) {
  let region = html.match(/<article[\s>][\s\S]*?<\/article>/i)?.[0] || "";
  if (host.includes("espn.com")) {
    const start = html.search(/<div[^>]+class="[^"]*article-body[^"]*"/i);
    if (start >= 0) {
      let slice = html.slice(start, start + 2e5);
      const end = slice.search(/article-footer|also-read|related-stories|most-read/i);
      if (end > 1e3) slice = slice.slice(0, end);
      region = slice;
    }
  }
  const paras = splitParagraphs(region || html);
  if (paras.length) return paras;
  return [];
}
__name(extractStoryRegion, "extractStoryRegion");
function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "\u2026" : s;
}
__name(truncate, "truncate");
function clean(s) {
  return stripHtml(s);
}
__name(clean, "clean");
function formatDate(pubRaw) {
  const d = new Date(pubRaw);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York"
  });
}
__name(formatDate, "formatDate");
function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0;
  return h.toString(36);
}
__name(hash, "hash");
async function handlePicks(request, env, url) {
  const csvUrl = (env.GRIMALDI_SHEET_CSV || "").trim();
  if (!csvUrl) {
    return Response.json({
      ok: true,
      source: "sample",
      count: SAMPLE_PICKS.length,
      updated: "",
      locked: false,
      picks: SAMPLE_PICKS
    });
  }
  const cache = caches.default;
  const cacheKey = new Request(url.toString(), request);
  const cached = await cache.match(cacheKey);
  if (cached) return cached;
  try {
    const res = await fetch(csvUrl, {
      headers: { "User-Agent": "ParlayKingsFootball/1.0 (+https://football.parlaykings.net/)" }
    });
    if (!res.ok) throw new Error(`sheet: ${res.status}`);
    const csv = await res.text();
    const picks = normalizeSheet(parseCsv(csv));
    const out = Response.json(
      {
        ok: true,
        source: "google-sheet",
        count: picks.length,
        updated: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
        locked: false,
        picks
      },
      { headers: { "Cache-Control": `public, max-age=${CACHE_TTL}` } }
    );
    try {
      await cache.put(cacheKey, out.clone());
    } catch (_) {
    }
    return out;
  } catch (err) {
    return Response.json(
      {
        ok: true,
        source: "sample",
        count: SAMPLE_PICKS.length,
        updated: "",
        locked: false,
        picks: SAMPLE_PICKS,
        warning: "Sheet unreachable; serving sample picks."
      },
      { status: 200 }
    );
  }
}
__name(handlePicks, "handlePicks");
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((v) => v.trim() !== "")) rows.push(row);
      row = [];
    } else {
      cell += c;
    }
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    if (row.some((v) => v.trim() !== "")) rows.push(row);
  }
  return rows;
}
__name(parseCsv, "parseCsv");
var HEADER_ALIASES = {
  matchup: ["matchup", "game", "match", "event", "fixture"],
  pickedWinner: ["pickedwinner", "pick", "selection", "winner", "prediction", "bet"],
  confidence: ["confidence", "conf", "probability", "winprob", "edge", "units", "stake"],
  result: ["result", "outcome", "status", "graded", "grade"],
  placedDate: ["placeddate", "dateplaced", "logged", "created", "timestamp"],
  eventDate: ["eventdate", "gamedate", "date", "kickoff", "start"],
  league: ["league", "sport", "competition", "division"],
  notes: ["notes", "note", "writeup", "analysis", "reasoning", "comment", "details"],
  odds: ["odds", "line", "price", "spread", "market"]
};
function normalizeSheet(rows) {
  if (rows.length < 2) return [];
  const headers = rows[0].map(
    (h) => h.trim().toLowerCase().replace(/[^a-z]/g, "")
  );
  const colIndex = {};
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    colIndex[field] = headers.findIndex((h) => aliases.includes(h));
  }
  return rows.slice(1).map((r, i) => {
    const get = /* @__PURE__ */ __name((f) => colIndex[f] >= 0 ? (r[colIndex[f]] || "").trim() : "", "get");
    const confRaw = get("confidence");
    const confNum = parseFloat(String(confRaw).replace("%", ""));
    const odds = get("odds");
    let notes = get("notes");
    if (odds && !/odds|line|spread/i.test(notes)) {
      notes = notes ? `${notes}

Market: ${odds}` : `Market: ${odds}`;
    }
    return {
      id: `sheet-${i}`,
      matchup: get("matchup") || "TBD",
      pickedWinner: get("pickedWinner") || "",
      confidence: Number.isFinite(confNum) ? confNum : confRaw,
      result: get("result") || "Pending",
      placedDate: get("placedDate"),
      eventDate: get("eventDate"),
      league: (get("league") || "NFL").toUpperCase().includes("NCAA") ? "NCAAF" : get("league") || "NFL",
      notes
    };
  });
}
__name(normalizeSheet, "normalizeSheet");
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
