import { getFunnyPhotos } from "./lib/photo.js";
import { rfc822, rssItem, rssResponse, wrapFeed } from "./lib/rss.js";

export async function onRequest(context) {
  const { request } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const origin = new URL(request.url).origin;
  const selfUrl = `${origin}/funny-photos.xml`;
  const photos = await getFunnyPhotos(25);
  const itemsXml = photos
    .filter((photo) => photo?.id)
    .map((photo) => {
      const link = `${origin}/FunnyPhotos/${encodeURIComponent(photo.id)}`;
      const title = String(photo.title || photo.caption || "").trim() || "Funny Photo";
      return rssItem({
        title,
        link,
        guid: link,
        description: photo.caption || title,
        pubDate: rfc822(photo.created_date || photo.publish_date),
        imageUrl: photo.image_url || "",
      });
    })
    .join("\n");

  const xml = wrapFeed({
    title: "The Drew Grimaldi Podcast — Funny Photos",
    link: `${origin}/FunnyPhotos`,
    description: "New funny photos posted on Grimaldi.tv.",
    selfUrl,
    itemsXml,
  });

  return rssResponse(xml, request);
}
