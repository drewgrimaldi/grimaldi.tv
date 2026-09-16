import { getBlogPost, serveLetterboxedImage } from "../lib/blog.js";
import { isShareCrawler } from "../lib/photo.js";

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function onRequest(context) {
  const { request, params, env } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("card") === "1") {
    const post = await getBlogPost(params.slug);
    if (!post?.thumbnail_url) return new Response(request.method === "HEAD" ? null : "Not found", { status: 404 });
    if (request.method === "HEAD") {
      return new Response(null, {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }
    return serveLetterboxedImage(post.thumbnail_url);
  }

  const ua = request.headers.get("user-agent") || "";
  if (!isShareCrawler(ua)) {
    if (env.ASSETS) {
      return env.ASSETS.fetch(new URL("/index.html", request.url));
    }
    return context.next();
  }

  const origin = new URL(request.url).origin;
  const pageUrl = `${origin}/Blog/${encodeURIComponent(params.slug)}`;
  const post = await getBlogPost(params.slug);
  const title = post?.title || "Blog — The Drew Grimaldi Podcast";
  const description = post?.excerpt || "A post from The Drew Grimaldi Podcast.";
  const image = post?.thumbnail_url
    ? `${origin}/Blog/${encodeURIComponent(params.slug)}?card=1`
    : `${origin}/liberal-tears-mug-banner.jpg`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <link rel="canonical" href="${escapeHtml(pageUrl)}" />
  <meta name="description" content="${escapeHtml(description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="GRIMALDI.TV" />
  <meta property="og:url" content="${escapeHtml(pageUrl)}" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:image" content="${escapeHtml(image)}" />
  <meta property="og:image:secure_url" content="${escapeHtml(image)}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${escapeHtml(title)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="${escapeHtml(image)}" />
  <meta name="twitter:image:alt" content="${escapeHtml(title)}" />
  <link rel="image_src" href="${escapeHtml(image)}" />
</head>
<body>
  <p>${escapeHtml(title)}</p>
  <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" />
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
