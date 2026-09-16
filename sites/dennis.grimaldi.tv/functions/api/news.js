// Cloudflare Pages Function: /api/news
// Authentic RSS Aggregator for Democrat News with Author Attribution & Direct Links

const SOURCES = [
  // Michigan & Detroit Local Journalism
  { name: "Bridge Michigan", url: "https://www.bridgemi.com/rss.xml", category: "detroit-news", defaultImg: "images/hero_capitol.jpg" },
  { name: "Michigan Advance", url: "https://michiganadvance.com/feed/", category: "detroit-news", defaultImg: "images/hero_capitol.jpg" },
  { name: "Detroit Free Press", url: "https://news.google.com/rss/search?q=site:freep.com", category: "detroit-news", defaultImg: "images/hero_capitol.jpg" },
  { name: "Detroit Free Press Sports", url: "https://news.google.com/rss/search?q=site:freep.com+sports", category: "detroit-sports", defaultImg: "images/hero_capitol.jpg" },

  // Progressive & Liberal Politics
  { name: "Mother Jones", url: "https://www.motherjones.com/feed/", category: "commentary", defaultImg: "images/hero_capitol.jpg" },
  { name: "Politico Politics", url: "https://rss.politico.com/politics-news.xml", category: "democrat", defaultImg: "images/hero_capitol.jpg" },
  { name: "Politico Congress", url: "https://rss.politico.com/congress.xml", category: "democrat", defaultImg: "images/hero_capitol.jpg" },
  { name: "NPR Politics", url: "https://feeds.npr.org/1014/rss.xml", category: "democrat", defaultImg: "images/hero_capitol.jpg" },
  { name: "The Intercept", url: "https://theintercept.com/feed/?rss", category: "commentary", defaultImg: "images/clean_energy.jpg" },
  { name: "Common Dreams", url: "https://www.commondreams.org/rss.xml", category: "policy", defaultImg: "images/clean_energy.jpg" },
  { name: "The Guardian US", url: "https://www.theguardian.com/us-news/rss", category: "democrat", defaultImg: "images/hero_capitol.jpg" },
  { name: "Slate Politics", url: "https://slate.com/feeds/news-and-politics.rss", category: "policy", defaultImg: "images/clean_energy.jpg" },

  // World News
  { name: "NPR World", url: "https://feeds.npr.org/1001/rss.xml", category: "world", defaultImg: "images/world_summit.jpg" },
  { name: "BBC World News", url: "http://feeds.bbci.co.uk/news/world/rss.xml", category: "world", defaultImg: "images/world_summit.jpg" },
  { name: "The Guardian World", url: "https://www.theguardian.com/world/rss", category: "world", defaultImg: "images/world_summit.jpg" },

  // MSU Spartans & Athletics
  { name: "MSU Spartans & Campus", url: "https://news.google.com/rss/search?q=Michigan+State+University", category: "msu", defaultImg: "images/hero_capitol.jpg" },
  { name: "MSU Spartans Athletics", url: "https://news.google.com/rss/search?q=MSU+Spartans+football+basketball", category: "msu", defaultImg: "images/hero_capitol.jpg" },

  // Detroit Sports
  { name: "Detroit Lions", url: "https://news.google.com/rss/search?q=Detroit+Lions+freep", category: "detroit-sports", defaultImg: "images/hero_capitol.jpg" },
  { name: "Detroit Tigers", url: "https://news.google.com/rss/search?q=Detroit+Tigers+freep", category: "detroit-sports", defaultImg: "images/hero_capitol.jpg" },
  { name: "Detroit Red Wings", url: "https://news.google.com/rss/search?q=Detroit+Red+Wings+freep", category: "detroit-sports", defaultImg: "images/hero_capitol.jpg" },
  { name: "Detroit Pistons", url: "https://news.google.com/rss/search?q=Detroit+Pistons+freep", category: "detroit-sports", defaultImg: "images/hero_capitol.jpg" }
];

export async function onRequest(context) {
  try {
    const fetchPromises = SOURCES.map(source => fetchFeedServerSide(source));
    const results = await Promise.allSettled(fetchPromises);

    let allArticles = [];
    results.forEach(res => {
      if (res.status === 'fulfilled' && Array.isArray(res.value)) {
        allArticles.push(...res.value);
      }
    });

    const uniqueMap = new Map();
    allArticles.forEach(item => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (key.length > 5 && !uniqueMap.has(key)) {
        uniqueMap.set(key, item);
      }
    });

    const finalArticles = Array.from(uniqueMap.values()).sort((a, b) => new Date(b.rawDate || 0) - new Date(a.rawDate || 0));

    return new Response(JSON.stringify(finalArticles), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=30, s-maxage=30',
        'Access-Control-Allow-Origin': '*'
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}

async function fetchFeedServerSide(source) {
  try {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (!res.ok) return [];

    const xmlText = await res.text();
    return parseXmlItems(xmlText, source);
  } catch (e) {
    return [];
  }
}

function parseXmlItems(xmlText, source) {
  const items = [];
  const entryRegex = /<(?:item|entry)[\s\S]*?<\/(?:item|entry)>/gi;
  let match;
  let idx = 0;

  while ((match = entryRegex.exec(xmlText)) !== null && idx < 50) {
    const itemXml = match[0];

    const titleMatch = itemXml.match(/<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
    const linkMatch = itemXml.match(/<link[^>]*href=["']([^"']+)["']/i) || itemXml.match(/<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i);
    const pubDateMatch = itemXml.match(/<pubDate>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/pubDate>/i) || itemXml.match(/<published>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/published>/i) || itemXml.match(/<updated>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/updated>/i);
    const authorMatch = itemXml.match(/<dc:creator[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/dc:creator>/i) ||
                        itemXml.match(/<author[^>]*>(?:<name[^>]*>)?(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?(?:<\/name>)?<\/author>/i) ||
                        itemXml.match(/<itunes:author[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/itunes:author>/i);
    const contentEncodedMatch = itemXml.match(/<content:encoded[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content:encoded>/i);
    const contentMatch = itemXml.match(/<content[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/content>/i);
    const descMatch = itemXml.match(/<description[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/description>/i) || itemXml.match(/<summary[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/summary>/i);
    const imgMatch = itemXml.match(/<media:content[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<enclosure[^>]+url=["']([^"']+)["']/i) || itemXml.match(/<img[^>]+src=["']([^"']+)["']/i);

    let rawTitle = titleMatch ? decodeEntities(titleMatch[1].replace(/<[^>]+>/g, '').trim()) : '';
    let link = linkMatch ? (linkMatch[1] || linkMatch[2] || '').trim() : '';
    let pubDate = pubDateMatch ? pubDateMatch[1].trim() : new Date().toISOString();
    let rawAuthor = authorMatch ? decodeEntities(authorMatch[1].replace(/<[^>]+>/g, '').trim()) : '';
    let rawContent = (contentEncodedMatch && contentEncodedMatch[1]) || (contentMatch && contentMatch[1]) || (descMatch && descMatch[1]) || '';
    let image = imgMatch ? imgMatch[1] : source.defaultImg;

    rawTitle = rawTitle.replace(/\s*-\s*[A-Za-z0-9\s]+$/, '');

    if (rawTitle && link) {
      idx++;
      const fullText = buildFullStoryText(rawContent, rawTitle, source.name);
      const author = formatAuthorByline(rawAuthor, source.name);

      items.push({
        id: `srv-${source.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${idx}`,
        title: rawTitle,
        author: author,
        fullText: fullText,
        link: link,
        pubDate: formatDate(pubDate),
        rawDate: pubDate,
        source: source.name,
        category: source.category,
        categoryLabel: getCategoryLabel(source.category),
        image: image
      });
    }
  }

  return items;
}

function decodeEntities(str) {
  if (!str) return '';
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8212;/g, '—')
    .replace(/&#8211;/g, '–')
    .replace(/&nbsp;/g, ' ');
}

function formatAuthorByline(rawAuthor, sourceName) {
  if (!rawAuthor) return `By ${sourceName} Staff`;
  let author = rawAuthor.replace(/<[^>]+>/g, '').trim();
  if (!author || author.toLowerCase() === 'none' || author.toLowerCase() === 'admin') {
    return `By ${sourceName} Staff`;
  }
  if (!author.toLowerCase().startsWith('by ')) {
    author = `By ${author}`;
  }
  return author;
}

function buildFullStoryText(rawContent, title, sourceName) {
  let clean = decodeEntities(rawContent)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<img[^>]+(feedburner|feedsportal|doubleclick|pixel)[^>]*>/gi, '')
    .replace(/<a\s+href="https:\/\/news\.google\.com\/rss\/articles\/[^"]*"[^>]*>.*?<\/a>/gi, '')
    .trim();

  // If rich paragraphs already exist, keep them intact
  if (clean.includes('<p>') || clean.includes('<p ')) {
    const paras = clean.match(/<p[^>]*>[\s\S]*?<\/p>/gi) || [];
    const validParas = paras
      .map(p => p.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(t => t.length > 25 && !t.includes('The post') && !t.includes('appeared first on') && !t.includes('Sign up for'));
    
    if (validParas.length > 0) {
      return validParas.map(t => `<p>${t}</p>`).join('');
    }
  }

  // Otherwise convert text into clean, authentic paragraphs
  const plainText = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (plainText.length > 60) {
    const sentences = plainText.match(/[^.!?]+[.!?]+/g) || [plainText];
    const chunks = [];
    for (let i = 0; i < sentences.length; i += 2) {
      chunks.push(`<p>${sentences.slice(i, i + 2).join(' ').trim()}</p>`);
    }
    return chunks.join('');
  }

  return `<p>${plainText || title}</p>`;
}

function getCategoryLabel(cat) {
  switch (cat) {
    case 'democrat': return 'Democratic & US Politics';
    case 'world': return 'World News';
    case 'policy': return 'Progressive Policy';
    case 'commentary': return 'Liberal Commentary';
    case 'msu': return 'MSU Spartans & Campus';
    case 'detroit-sports': return 'Detroit Sports';
    case 'detroit-news': return 'Detroit Area News';
    default: return 'Live News';
  }
}

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Recently Updated";
    const now = new Date();
    const diffHours = Math.floor((now - d) / (1000 * 60 * 60));

    if (diffHours < 1) return "Just Now";
    if (diffHours === 1) return "1 hour ago";
    if (diffHours < 24) return `${diffHours} hours ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return "Recently Updated";
  }
}
