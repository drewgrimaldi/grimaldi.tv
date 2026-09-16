export function escapeXml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function rfc822(dateValue) {
  const d = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toUTCString();
  return d.toUTCString();
}

export function rssResponse(xml, request) {
  const body = request?.method === "HEAD" ? null : xml;
  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export function wrapFeed({ title, link, description, selfUrl, itemsXml }) {
  const lastBuild = new Date().toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <description>${escapeXml(description)}</description>
    <language>en-us</language>
    <ttl>5</ttl>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${escapeXml(selfUrl)}" rel="self" type="application/rss+xml"/>
${itemsXml}
  </channel>
</rss>`;
}

export function rssItem({ title, link, guid, description, pubDate, imageUrl, category }) {
  const safeDesc = String(description || "").replace(/]]>/g, "]]&gt;");
  const enclosure = imageUrl
    ? `    <enclosure url="${escapeXml(imageUrl)}" type="image/jpeg" length="0"/>
    <media:content url="${escapeXml(imageUrl)}" medium="image"/>`
    : "";
  const cat = category ? `    <category>${escapeXml(category)}</category>\n` : "";
  return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(guid || link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
${cat}      <description><![CDATA[${safeDesc}]]></description>
${enclosure}
    </item>`;
}
