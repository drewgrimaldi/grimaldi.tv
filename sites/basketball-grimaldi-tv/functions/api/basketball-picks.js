/**
 * Cloudflare Pages Function: /api/basketball-picks
 * Live Airtable picks from Ai Grimaldi Bets for NBA and NCAAB.
 * Pending picks sort to the top. Same replica as the other sport sites.
 */

const BASE_ID = "appnbWauDhdcM7mS9";
const TABLE_ID = "tbl9X3RoO9uY4jOhL";
const BETS_REPLICA_JSON = "https://ai.grimaldi.tv/api/bets-replica.json";
const BETS_REPLICA_CSV = "https://ai.grimaldi.tv/api/bets-replica.csv";
const GOOGLE_SHEET_CSV = "https://docs.google.com/spreadsheets/d/13GDQ-J9Q9cpVERSLg3oyJtxZGf-pxTvv21mdEwWEH_0/gviz/tq?tqx=out:csv";

const NBA_ALIASES = new Set(["nba"]);
const NCAAB_ALIASES = new Set([
  "ncaab",
  "cbb",
  "ncaam",
  "college basketball",
  "ncaa basketball",
  "ncaa mens basketball",
  "men's college basketball"
]);

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"') {
        if (s[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch !== "\r") cell += ch;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function recordsFromCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => String(h || "").trim());
  const idIdx = header.findIndex((h) => /^record id$/i.test(h));
  const records = [];
  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    const fields = {};
    for (let c = 0; c < header.length; c++) {
      if (c === idIdx) continue;
      const key = header[c];
      if (!key) continue;
      let val = cols[c] ?? "";
      if (key === "Confidence %" || key === "Team A %" || key === "Team B %") {
        const n = Number(val);
        if (Number.isFinite(n)) val = n;
      }
      fields[key] = val;
    }
    records.push({ id: (idIdx >= 0 ? cols[idIdx] : "") || `row-${i}`, fields });
  }
  return records;
}

async function fetchReplicaRecords() {
  try {
    const res = await fetch(BETS_REPLICA_JSON, { headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.records) && data.records.length) return data.records;
    }
  } catch (_) { /* try sheet / csv */ }
  for (const url of [GOOGLE_SHEET_CSV, BETS_REPLICA_CSV]) {
    try {
      const res = await fetch(url, { headers: { Accept: "text/csv,*/*" } });
      if (!res.ok) continue;
      const text = await res.text();
      if (/<!doctype html/i.test(text) || /sign in to your google account/i.test(text)) continue;
      const records = recordsFromCsv(text);
      if (records.length) return records;
    } catch (_) { /* next source */ }
  }
  return null;
}

function normalizeBasketballLeague(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s === "wnba" || s.includes("wnba")) return "WNBA";
  if (NBA_ALIASES.has(s) || /\bnba\b/.test(s)) return "NBA";
  if (NCAAB_ALIASES.has(s) || s.includes("ncaab") || s.includes("college basketball") || s.includes("ncaam")) {
    return "NCAAB";
  }
  return String(raw || "BASKETBALL").trim() || "BASKETBALL";
}

function isBasketballLeague(raw, matchup) {
  const league = String(raw || "").toLowerCase();
  const label = String(matchup || "").toLowerCase();
  if (league === "wnba" || league.includes("wnba") || /\bwnba\b/.test(label)) return false;
  if (NBA_ALIASES.has(league) || league === "nba") return true;
  if (NCAAB_ALIASES.has(league)) return true;
  if (league.includes("ncaab") || league.includes("college basketball") || league.includes("ncaam") || league.includes("cbb")) return true;
  if (/\bnba\b/.test(label) && !/\bwnba\b/.test(label)) return true;
  if (/\bncaab\b/.test(label) || /\bcbb\b/.test(label)) return true;
  return false;
}

function sortPicksWithPendingTop(picksList) {
  return [...picksList].sort((a, b) => {
    const aPending = (a.result || "").toLowerCase() === "pending";
    const bPending = (b.result || "").toLowerCase() === "pending";
    if (aPending && !bPending) return -1;
    if (!aPending && bPending) return 1;
    return new Date(b.placedDate || b.eventDate || 0) - new Date(a.placedDate || a.eventDate || 0);
  });
}

function mapRecord(r) {
  const fields = r.fields || {};
  let rawConf = fields["Confidence %"] || fields["Confidence"];
  let confNum = 75;
  if (typeof rawConf === "number") {
    confNum = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);
  }

  let notesRaw = fields["Notes"] || "";
  if (notesRaw.includes("---FULLREPLY---")) {
    const parts = notesRaw.split("---FULLREPLY---");
    notesRaw = (parts[1] || parts[0]).trim();
  }
  notesRaw = notesRaw.replace(/^Auto-logged from [^\n]+\n*/i, "").trim();
  if (notesRaw.includes("---ODDSLINE---")) {
    notesRaw = notesRaw.split("---ODDSLINE---")[0].trim();
  }

  const matchup = fields["Bet Label"] || fields["Matchup"] || fields["Name"] || "Basketball Game";
  const leagueRaw = fields["League"] || "";

  return {
    id: r.id,
    matchup,
    pickedWinner: fields["Picked Winner"] || fields["Winner"] || fields["Pick"] || "N/A",
    confidence: confNum,
    result: (function (resVal) {
      const s = String(resVal || "").trim().toLowerCase();
      if (s === "win" || s === "won" || s === "correct" || s === "cover" || s === "covered") return "Win";
      if (s === "loss" || s === "lost" || s === "wrong" || s === "failed") return "Loss";
      if (s === "push") return "Push";
      return "Pending";
    })(fields["Result"] || fields["Status"] || fields["Outcome"]),
    placedDate: fields["Placed Date"] || r.createdTime?.split("T")[0] || "",
    eventDate: fields["Event Date"] || "",
    league: normalizeBasketballLeague(leagueRaw),
    notes: notesRaw || "25,000-trial Monte Carlo basketball simulation."
  };
}

function jsonResponse(body, corsHeaders, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

export async function onRequest(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Airtable-Key",
    "Content-Type": "application/json"
  };

  if (context.request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const replica = await fetchReplicaRecords();
  if (replica && replica.length) {
    const rawPicks = replica.map(mapRecord).filter((p) => isBasketballLeague(p.league, p.matchup));
    const picks = sortPicksWithPendingTop(rawPicks).slice(0, 40);
    return jsonResponse({
      ok: true,
      source: "sheet_replica",
      count: picks.length,
      picks
    }, corsHeaders);
  }

  return jsonResponse({
    ok: true,
    source: "replica_unavailable",
    count: 0,
    picks: []
  }, corsHeaders);
}
