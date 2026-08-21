import { getFunnyPhoto, isShareCrawler } from "../lib/photo.js";

async function servePreviewImage(id) {
  const photo = await getFunnyPhoto(id);
  if (!photo?.image_url) {
    return new Response("Photo not found", { status: 404 });
  }

  const transformed = await fetch(photo.image_url, {
    cf: {
      image: {
        fit: "contain",
        width: 1200,
        height: 630,
        background: "#000000",
        quality: 90,
        format: "jpeg",
      },
    },
  });

  if (transformed.ok && !String(transformed.headers.get("content-type") || "").includes("text/html")) {
    const headers = new Headers(transformed.headers);
    headers.set("Cache-Control", "public, max-age=86400");
    headers.set("Content-Type", headers.get("Content-Type") || "image/jpeg");
    return new Response(transformed.body, { status: 200, headers });
  }

  const fallback = await fetch(photo.image_url);
  const type = fallback.headers.get("Content-Type") || "image/jpeg";
  if (!fallback.ok || type.includes("text/html")) {
    return new Response("Could not load photo", { status: 502 });
  }
  return new Response(fallback.body, {
    status: 200,
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400",
    },
  });
}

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
    if (request.method === "HEAD") {
      const photo = await getFunnyPhoto(params.id);
      if (!photo?.image_url) return new Response(null, { status: 404 });
      return new Response(null, {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "public, max-age=86400",
        },
      });
    }
    return servePreviewImage(params.id);
  }
  const ua = request.headers.get("user-agent") || "";

  if (!isShareCrawler(ua)) {
    if (env.ASSETS) {
      return env.ASSETS.fetch(new URL("/index.html", request.url));
    }
    return context.next();
  }

  const origin = new URL(request.url).origin;
  const pageUrl = `${origin}/FunnyPhotos/${encodeURIComponent(params.id)}`;
  const photo = await getFunnyPhoto(params.id);
  const title = photo?.title || "Funny Photo — The Drew Grimaldi Podcast";
  const description = photo?.caption || "A photo from The Drew Grimaldi Podcast.";
  const image = photo?.image_url
    ? `${origin}/FunnyPhotos/${encodeURIComponent(params.id)}?card=1`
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
