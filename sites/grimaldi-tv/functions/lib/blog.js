const SUPABASE_URL = "https://aothechsdfvjrxvrbrhm.supabase.co";
const SUPABASE_ANON = "sb_publishable_Ej-Ba1GUrVGy8b0THGXCnQ_OMiBzBQh";

const BLOG_HEADERS = {
  apikey: SUPABASE_ANON,
  Authorization: `Bearer ${SUPABASE_ANON}`,
};

export async function getBlogPost(slug) {
  if (!slug) return null;
  const url = `${SUPABASE_URL}/rest/v1/blog_posts?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=slug,title,excerpt,thumbnail_url`;
  const res = await fetch(url, { headers: BLOG_HEADERS });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

export async function getPublishedBlogPosts(limit = 25) {
  const n = Math.max(1, Math.min(50, Number(limit) || 25));
  const url = `${SUPABASE_URL}/rest/v1/blog_posts?status=eq.published&select=id,title,slug,excerpt,thumbnail_url,category,published_date,created_date&order=published_date.desc&limit=${n}`;
  const res = await fetch(url, { headers: BLOG_HEADERS });
  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

export async function serveLetterboxedImage(imageUrl) {
  if (!imageUrl) return new Response("Image not found", { status: 404 });

  const transformed = await fetch(imageUrl, {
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

  const fallback = await fetch(imageUrl);
  const type = fallback.headers.get("Content-Type") || "image/jpeg";
  if (!fallback.ok || type.includes("text/html")) {
    return new Response("Could not load image", { status: 502 });
  }
  return new Response(fallback.body, {
    status: 200,
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
