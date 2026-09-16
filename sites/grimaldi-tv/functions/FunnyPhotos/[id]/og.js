import { getFunnyPhoto } from "../../lib/photo.js";

export async function onRequestGet({ params }) {
  const photo = await getFunnyPhoto(params.id);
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
