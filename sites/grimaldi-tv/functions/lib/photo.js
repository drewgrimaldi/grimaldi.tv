const SUPABASE_URL = "https://qfldfzjqufynrpnjsgex.supabase.co";
const SUPABASE_ANON = "sb_publishable_c-tljO1Nskf685RK4nWiJg_bbj06fuh";

const PHOTO_HEADERS = {
  apikey: SUPABASE_ANON,
  Authorization: `Bearer ${SUPABASE_ANON}`,
};

export async function getFunnyPhoto(id) {
  if (!id) return null;
  const url = `${SUPABASE_URL}/rest/v1/funny_photos?id=eq.${encodeURIComponent(id)}&select=id,title,caption,image_url`;
  const res = await fetch(url, { headers: PHOTO_HEADERS });
  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

export async function getFunnyPhotos(limit = 25) {
  const n = Math.max(1, Math.min(50, Number(limit) || 25));
  const url = `${SUPABASE_URL}/rest/v1/funny_photos?select=id,title,caption,image_url,publish_date,created_date&order=created_date.desc&limit=${n}`;
  const res = await fetch(url, { headers: PHOTO_HEADERS });
  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

export function isShareCrawler(ua) {
  return /facebookexternalhit|Facebot|Twitterbot|LinkedInBot|Slackbot|WhatsApp|TelegramBot|Discordbot|Pinterest|redditbot|Iframely|vkShare|Googlebot|bingbot|Applebot|preview/i.test(
    String(ua || "")
  );
}
