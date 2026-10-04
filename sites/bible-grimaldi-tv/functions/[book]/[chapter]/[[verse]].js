/* Cloudflare Pages Function: inject verse/chapter-specific Open Graph tags
   into the app shell so shared links unfurl with the verse text.
   Route: /:book/:chapter and /:book/:chapter/:verse
   Static assets (single-segment or with extensions) are passed through.
   Invalid refs -> plain home shell, never a 500. */

let BIBLE = null;   // cached parsed bible.json (per isolate)
let SHELL = null;   // cached index.html text (per isolate)
let SLUG_MAP = null;

const SITE = "https://bible.grimaldi.tv";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function trunc(s, n) {
  s = String(s);
  return s.length > n ? s.slice(0, n - 1).trimEnd() + "\u2026" : s;
}

async function loadData(env, url) {
  if (!BIBLE) {
    const res = await env.ASSETS.fetch(new URL("/bible.json", url));
    if (!res.ok) throw new Error("bible.json HTTP " + res.status);
    BIBLE = await res.json();
    SLUG_MAP = {};
    BIBLE.forEach((b, i) => {
      SLUG_MAP[b[1]] = i;                       // canonical slug
      SLUG_MAP[b[1].replace(/-/g, "")] = i;     // no-hyphen variant
    });
    SLUG_MAP["psalm"] = SLUG_MAP["psalms"];     // singular alias
  }
  if (!SHELL) {
    const res = await env.ASSETS.fetch(new URL("/index.html", url));
    if (!res.ok) throw new Error("index.html HTTP " + res.status);
    SHELL = await res.text();
  }
}

const DEFAULT_OG_TITLE = '<meta property="og:title" content="The Holy Bible \u2014 King James Version">';
const DEFAULT_OG_DESC = '<meta property="og:description" content="The complete King James Version of the Holy Bible. Search, read, and share any verse.">';
const DEFAULT_OG_URL = '<meta property="og:url" content="https://bible.grimaldi.tv/">';

function shellResponse(html) {
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" }
  });
}

function resolveRef(bookRaw, chapterRaw, verseRaw) {
  const slugKey = String(bookRaw || "").toLowerCase();
  const bi = SLUG_MAP[slugKey];
  if (bi === undefined) return null;
  const book = BIBLE[bi];
  const ch = parseInt(chapterRaw, 10);
  if (!ch || ch < 1 || ch > book[2].length) return null;
  const verses = book[2][ch - 1];
  let vi = null;
  if (verseRaw !== undefined && verseRaw !== null && verseRaw !== "") {
    const v = parseInt(verseRaw, 10);
    if (!v || v < 1 || v > verses.length) return null;
    vi = v;
  }
  return { book, bi, ch, verses, vi };
}

export async function onRequest(context) {
  const { request, env, params } = context;
  const url = new URL(request.url);

  // Belt-and-suspenders: never intercept static assets.
  if (/\.[a-z0-9]+$/i.test(url.pathname)) {
    return env.ASSETS.fetch(request);
  }

  try {
    await loadData(env, url);
  } catch (e) {
    // Data failed to load: serve the plain shell rather than erroring.
    try { return shellResponse(SHELL || ""); } catch (e2) { return env.ASSETS.fetch(request); }
  }

  const ref = resolveRef(params.book, params.chapter, params.verse);
  if (!ref) {
    return shellResponse(SHELL); // invalid ref -> home shell
  }

  const { book, ch, verses, vi } = ref;
  const name = book[0];
  const slug = book[1];
  let title, description, canon;
  if (vi) {
    title = name + " " + ch + ":" + vi + " | The Holy Bible (KJV)";
    description = trunc(verses[vi - 1], 200);
    canon = SITE + "/" + slug + "/" + ch + "/" + vi;
  } else {
    title = name + " " + ch + " | The Holy Bible (KJV)";
    description = trunc(verses[0], 200);
    canon = SITE + "/" + slug + "/" + ch;
  }

  let html = SHELL;
  html = html.replace(
    DEFAULT_OG_TITLE,
    '<meta property="og:title" content="' + esc(title) + '">'
  );
  html = html.replace(
    DEFAULT_OG_DESC,
    '<meta property="og:description" content="' + esc(description) + '">'
  );
  html = html.replace(
    DEFAULT_OG_URL,
    '<meta property="og:url" content="' + esc(canon) + '">'
  );

  return shellResponse(html);
}
