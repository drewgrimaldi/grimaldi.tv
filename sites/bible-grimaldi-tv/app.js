"use strict";
/* The Holy Bible — King James Version reader.
   Data: bible.json -> [ [name, slug, chapters], ... ], chapters -> [ [verse,...], ... ] */

let BOOKS = [];
let slugToIdx = {};
let nameKeyToIdx = {};
let flatIndex = null; // lazy search index: [{b,c,v,t}]

const $ = (id) => document.getElementById(id);
const mainEl = () => document.querySelector("main");

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
          .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- indexing ---------- */
function buildIndexes() {
  BOOKS.forEach((b, i) => {
    const name = b[0], slug = b[1];
    slugToIdx[slug] = i;
    const keys = [
      slug,
      name.toLowerCase(),
      name.toLowerCase().replace(/\s+/g, ""),
      slug.replace(/-/g, "")
    ];
    keys.forEach(k => { if (!(k in nameKeyToIdx)) nameKeyToIdx[k] = i; });
  });
  nameKeyToIdx["psalm"] = slugToIdx["psalms"]; // allow singular
}

function bookKey(raw) {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

function resolveBook(raw) {
  const k = bookKey(raw);
  if (k in nameKeyToIdx) return nameKeyToIdx[k];
  const nospace = k.replace(/\s+/g, "");
  if (nospace in nameKeyToIdx) return nameKeyToIdx[nospace];
  return -1;
}

/* Parse "/john/3/16", "/psalm/23" -> {bi,ci,vi|null}. Invalid -> Genesis 1. */
function parsePath(pathname) {
  const fallback = { bi: 0, ci: 0, vi: null };
  const parts = String(pathname).split("/").filter(p => p.length > 0);
  if (parts.length < 2) return fallback;
  const slugKey = parts[0].toLowerCase();
  const bi = (slugKey in slugToIdx) ? slugToIdx[slugKey]
           : (slugKey in nameKeyToIdx) ? nameKeyToIdx[slugKey] : undefined;
  if (bi === undefined) return fallback;
  const ch = parseInt(parts[1], 10);
  if (!ch || ch < 1 || ch > BOOKS[bi][2].length) return fallback;
  let vi = null;
  if (parts.length >= 3) {
    const v = parseInt(parts[2], 10);
    if (v && v >= 1 && v <= BOOKS[bi][2][ch - 1].length) vi = v;
  }
  return { bi, ci: ch - 1, vi };
}

/* Parse "John 3:16", "1 John 1:1", "Psalm 23", "Song of Solomon 2:4" */
function parseRef(text) {
  const m = /^\s*(.+?)\s+(\d+)\s*(?::\s*(\d+))?\s*$/.exec(text);
  if (!m) return null;
  const bi = resolveBook(m[1]);
  if (bi < 0) return null;
  const ch = parseInt(m[2], 10);
  if (ch < 1 || ch > BOOKS[bi][2].length) return null;
  let vi = null;
  if (m[3] !== undefined) {
    const v = parseInt(m[3], 10);
    if (v < 1 || v > BOOKS[bi][2][ch - 1].length) return null;
    vi = v;
  }
  return { bi, ci: ch - 1, vi };
}

function pathFor(bi, ci, vi) {
  let p = "/" + BOOKS[bi][1] + "/" + (ci + 1);
  if (vi) p += "/" + vi;
  return p;
}

function navigate(path) {
  history.pushState(null, "", path);
  $("searchInput").value = "";
  render();
}

function refLabel(bi, ci, vi) {
  let s = BOOKS[bi][0] + " " + (ci + 1);
  if (vi) s += ":" + vi;
  return s;
}

/* ---------- rendering ---------- */
function currentTarget() {
  return parsePath(location.pathname);
}

function render() {
  const q = $("searchInput").value.trim();
  if (q.length > 0) { renderSearch(q); return; }
  const t = currentTarget();
  renderChapter(t.bi, t.ci, t.vi);
}

function renderChapter(bi, ci, vi) {
  const book = BOOKS[bi];
  const verses = book[2][ci];
  $("refTitle").textContent = refLabel(bi, ci, null);
  document.title = refLabel(bi, ci, vi) + " | The Holy Bible (KJV)";

  let html = "";
  verses.forEach((txt, i) => {
    const v = i + 1;
    const cls = (vi === v) ? "verse target" : "verse";
    html += '<p class="' + cls + '" id="v' + v + '"><span class="vnum">' + v + "</span>" + esc(txt) + "</p>";
  });
  $("content").innerHTML = html;

  // prev / next across book boundaries
  const prevBtn = $("prevBtn"), nextBtn = $("nextBtn");
  const hasPrev = !(bi === 0 && ci === 0);
  const hasNext = !(bi === BOOKS.length - 1 && ci === book[2].length - 1);
  prevBtn.disabled = !hasPrev;
  nextBtn.disabled = !hasNext;
  prevBtn.textContent = hasPrev ? "\u2190 " + prevLabel(bi, ci) : "\u2190 Previous";
  nextBtn.textContent = hasNext ? nextLabel(bi, ci) + " \u2192" : "Next \u2192";
  prevBtn.onclick = hasPrev ? () => goAdjacent(bi, ci, -1) : null;
  nextBtn.onclick = hasNext ? () => goAdjacent(bi, ci, 1) : null;

  if (vi) {
    requestAnimationFrame(() => {
      const el = $("v" + vi);
      if (el) el.scrollIntoView({ block: "center" });
    });
  } else {
    window.scrollTo(0, 0);
  }
}

function prevLabel(bi, ci) {
  if (ci > 0) return BOOKS[bi][0] + " " + ci;
  return BOOKS[bi - 1][0] + " " + BOOKS[bi - 1][2].length;
}
function nextLabel(bi, ci) {
  if (ci < BOOKS[bi][2].length - 1) return BOOKS[bi][0] + " " + (ci + 2);
  return BOOKS[bi + 1][0] + " 1";
}
function goAdjacent(bi, ci, dir) {
  if (dir < 0) {
    if (ci > 0) navigate(pathFor(bi, ci - 1));
    else navigate(pathFor(bi - 1, BOOKS[bi - 1][2].length - 1));
  } else {
    if (ci < BOOKS[bi][2].length - 1) navigate(pathFor(bi, ci + 1));
    else navigate(pathFor(bi + 1, 0));
  }
}

/* ---------- search ---------- */
function ensureFlatIndex() {
  if (flatIndex) return;
  flatIndex = [];
  BOOKS.forEach((b, bi) => {
    b[2].forEach((chap, ci) => {
      chap.forEach((txt, vi) => {
        flatIndex.push({ b: bi, c: ci, v: vi + 1, t: txt.toLowerCase(), orig: txt });
      });
    });
  });
}

function highlight(text, words) {
  let out = esc(text);
  words.forEach(w => {
    const rw = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp("(" + rw + ")", "gi"), "<mark>$1</mark>");
  });
  return out;
}

let searchTimer = null;
function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 250);
}

function renderSearch(q) {
  ensureFlatIndex();
  const words = q.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  const hits = [];
  if (words.length > 0) {
    for (let i = 0; i < flatIndex.length && hits.length < 200; i++) {
      const e = flatIndex[i];
      let ok = true;
      for (const w of words) { if (e.t.indexOf(w) < 0) { ok = false; break; } }
      if (ok) hits.push(e);
    }
  }
  let html = '<p class="results-info">' + hits.length +
    (hits.length === 200 ? "+" : "") + " result" + (hits.length === 1 ? "" : "s") +
    ' for &ldquo;' + esc(q) + "&rdquo;</p>" +
    '<button class="clear-link" id="clearSearch">&times; Clear search</button>';
  hits.forEach(e => {
    html += '<div class="result" data-p="' + pathFor(e.b, e.c, e.v) + '">' +
      '<div class="rref">' + esc(refLabel(e.b, e.c, e.v)) + "</div>" +
      "<p>" + highlight(e.orig, words) + "</p></div>";
  });
  if (hits.length === 0) html += '<p class="results-info">No verses found. Try fewer words.</p>';
  $("content").innerHTML = html;
  $("refTitle").textContent = "Search";
  document.title = "Search | The Holy Bible (KJV)";
  $("prevBtn").disabled = true;
  $("nextBtn").disabled = true;
  $("prevBtn").textContent = "\u2190 Previous";
  $("nextBtn").textContent = "Next \u2192";
  $("clearSearch").onclick = () => { $("searchInput").value = ""; render(); };
  document.querySelectorAll(".result").forEach(el => {
    el.onclick = () => {
      $("searchInput").value = "";
      navigate(el.getAttribute("data-p"));
    };
  });
}

/* ---------- drawer ---------- */
function openDrawer() {
  renderBookList();
  $("drawer").classList.add("open");
  $("backdrop").classList.add("open");
}
function closeDrawer() {
  $("drawer").classList.remove("open");
  $("backdrop").classList.remove("open");
}
function renderBookList() {
  $("drawerTitle").textContent = "Books of the Bible";
  let html = '<div class="testament-label">Old Testament</div>';
  BOOKS.forEach((b, i) => {
    if (i === 39) html += '<div class="testament-label">New Testament</div>';
    html += '<button class="book-btn" data-bi="' + i + '"><span>' + esc(b[0]) +
      '</span><span class="ch-count">' + b[2].length + " ch</span></button>";
  });
  $("drawerBody").innerHTML = html;
  document.querySelectorAll(".book-btn").forEach(el => {
    el.onclick = () => renderChapterGrid(parseInt(el.getAttribute("data-bi"), 10));
  });
}
function renderChapterGrid(bi) {
  const book = BOOKS[bi];
  $("drawerTitle").textContent = book[0];
  let html = '<button class="back-btn" id="drawerBack">\u2190 All books</button><div class="chapter-grid">';
  for (let c = 1; c <= book[2].length; c++) {
    html += '<button data-ch="' + c + '">' + c + "</button>";
  }
  $("drawerBody").innerHTML = html + "</div>";
  $("drawerBack").onclick = renderBookList;
  document.querySelectorAll(".chapter-grid button").forEach(el => {
    el.onclick = () => {
      closeDrawer();
      navigate(pathFor(bi, parseInt(el.getAttribute("data-ch"), 10) - 1));
    };
  });
}

/* ---------- copy ---------- */
function copyChapter() {
  const t = currentTarget();
  const book = BOOKS[t.bi];
  const lines = [book[0] + " " + (t.ci + 1) + " — King James Version", ""];
  book[2][t.ci].forEach((txt, i) => lines.push((i + 1) + " " + txt));
  const text = lines.join("\n");
  const done = () => toast("Chapter copied");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}
function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); }
  catch (e) { toast("Copy not available"); }
  document.body.removeChild(ta);
}

/* ---------- theme & font size ---------- */
function applyTheme() {
  let theme = "light";
  try { theme = localStorage.getItem("kjv-theme") || theme; } catch (e) {}
  if (!localStorage.getItem("kjv-theme") &&
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    theme = "dark";
  }
  document.documentElement.setAttribute("data-theme", theme);
  $("themeBtn").innerHTML = theme === "dark" ? "&#9788;" : "&#9790;";
}
function toggleTheme() {
  const cur = document.documentElement.getAttribute("data-theme");
  const next = cur === "dark" ? "light" : "dark";
  try { localStorage.setItem("kjv-theme", next); } catch (e) {}
  applyTheme();
}
function applyFontSize() {
  let pct = 100;
  try { pct = parseInt(localStorage.getItem("kjv-font") || "100", 10); } catch (e) {}
  pct = Math.min(140, Math.max(90, pct));
  document.documentElement.style.setProperty("--reader-size", (1.08 * pct / 100).toFixed(3) + "rem");
  return pct;
}
function bumpFont(delta) {
  let pct = applyFontSize() + delta;
  pct = Math.min(140, Math.max(90, pct));
  try { localStorage.setItem("kjv-font", String(pct)); } catch (e) {}
  applyFontSize();
}

/* ---------- boot ---------- */
function wireEvents() {
  $("booksBtn").onclick = openDrawer;
  $("drawerClose").onclick = closeDrawer;
  $("backdrop").onclick = closeDrawer;
  $("themeBtn").onclick = toggleTheme;
  $("fontUp").onclick = () => bumpFont(10);
  $("fontDown").onclick = () => bumpFont(-10);
  $("copyBtn").onclick = copyChapter;
  $("searchInput").addEventListener("input", onSearchInput);
  const go = () => {
    const r = parseRef($("goInput").value);
    if (r) {
      navigate(pathFor(r.bi, r.ci, r.vi));
      $("goInput").value = "";
      $("goInput").blur();
    } else {
      toast("Couldn't find that — try e.g. John 3:16");
    }
  };
  $("goBtn").onclick = go;
  $("goInput").addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  window.addEventListener("popstate", () => {
    $("searchInput").value = "";
    render();
  });
}

function boot() {
  fetch("/bible.json")
    .then(r => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(data => {
      BOOKS = data;
      buildIndexes();
      applyTheme();
      applyFontSize();
      wireEvents();
      // Backward compat: old shared links used #/book/chapter/verse hashes.
      const m = /^#\/([a-z0-9-]+)\/(\d+)(?:\/(\d+))?\/?$/i.exec(location.hash || "");
      if (m) {
        history.replaceState(null, "", "/" + m[1] + "/" + m[2] + (m[3] ? "/" + m[3] : ""));
      }
      $("loading").style.display = "none";
      $("reader").style.display = "";
      render();
    })
    .catch(err => {
      $("loading").innerHTML = '<div class="error">Could not load the Bible text.<br>Please check your connection and reload.</div>';
      console.error(err);
    });
}

document.addEventListener("DOMContentLoaded", boot);
