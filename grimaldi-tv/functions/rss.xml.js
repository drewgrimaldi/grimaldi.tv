import { getPublishedBlogPosts } from "./lib/blog.js";
import { rfc822, rssItem, rssResponse, wrapFeed } from "./lib/rss.js";

export async function onRequest(context) {
  const { request } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const origin = new URL(request.url).origin;
  const selfUrl = `${origin}/rss.xml`;
  const posts = await getPublishedBlogPosts(25);
  const itemsXml = posts
    .filter((post) => post?.slug)
    .map((post) => {
      const link = `${origin}/Blog/${encodeURIComponent(post.slug)}`;
      return rssItem({
        title: post.title || "Untitled",
        link,
        guid: link,
        description: post.excerpt || post.title || "",
        pubDate: rfc822(post.published_date || post.created_date),
        imageUrl: post.thumbnail_url || "",
        category: post.category || "",
      });
    })
    .join("\n");

  const xml = wrapFeed({
    title: "The Drew Grimaldi Podcast — Blog",
    link: `${origin}/Blog`,
    description: "Commentary and analysis from Drew Grimaldi.",
    selfUrl,
    itemsXml,
  });

  return rssResponse(xml, request);
}
