/**
 * Cloudflare Pages Function: /api/tennis-picks
 * Live Ai Grimaldi Bets replica picks for Tennis, WTA, and ITF.
 * Pending picks sort to the top. Same replica as MLB, football, and UFC.
 */

const BASE_ID = "appnbWauDhdcM7mS9";
const TABLE_ID = "tbl9X3RoO9uY4jOhL";
const BETS_REPLICA_JSON = "https://ai.grimaldi.tv/api/bets-replica.json";
const BETS_REPLICA_CSV = "https://ai.grimaldi.tv/api/bets-replica.csv";
const GOOGLE_SHEET_CSV = "https://docs.google.com/spreadsheets/d/13GDQ-J9Q9cpVERSLg3oyJtxZGf-pxTvv21mdEwWEH_0/gviz/tq?tqx=out:csv";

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

function isTennisFamilyLeague(raw, matchup) {
  const league = String(raw || "").trim().toLowerCase();
  const label = String(matchup || "").toLowerCase();
  if (league === "tennis" || league === "atp" || league === "atp tennis") return true;
  if (league.includes("wta") || league.includes("itf") || league.includes("tennis")) return true;
  if (/\bwta\b/.test(label) || /\bitf\b/.test(label) || /\batp\b/.test(label)) return true;
  return false;
}

function normalizeTennisLeague(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s.includes("wta")) return "WTA";
  if (s.includes("itf")) return "ITF";
  return "Tennis";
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

function emptyStats() {
  return { total: 0, wins: 0, losses: 0, pending: 0, pushes: 0, winRate: null };
}

function tallyStats(picksList) {
  const stats = emptyStats();
  for (const p of picksList || []) {
    stats.total += 1;
    const r = String(p.result || "").toLowerCase();
    if (r === "win") stats.wins += 1;
    else if (r === "loss") stats.losses += 1;
    else if (r === "push") stats.pushes += 1;
    else stats.pending += 1;
  }
  const graded = stats.wins + stats.losses;
  stats.winRate = graded ? Math.round((stats.wins / graded) * 100) : null;
  return stats;
}

function tallyStatsByLeague(picksList) {
  const list = picksList || [];
  const tennis = tallyStats(list.filter((p) => p.league === "Tennis"));
  const wta = tallyStats(list.filter((p) => p.league === "WTA"));
  const itf = tallyStats(list.filter((p) => p.league === "ITF"));
  return {
    all: tallyStats(list),
    Tennis: tennis,
    ATP: tennis,
    WTA: wta,
    ITF: itf
  };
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

  const matchup = fields["Bet Label"] || fields["Matchup"] || fields["Name"] || "Tennis Match";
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
    league: normalizeTennisLeague(leagueRaw),
    notes: notesRaw || "25,000-trial Monte Carlo tennis simulation."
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
    const rawPicks = replica
      .filter((r) => isTennisFamilyLeague((r.fields || {}).League, (r.fields || {})["Bet Label"]))
      .map(mapRecord);
    const statsByLeague = tallyStatsByLeague(rawPicks);
    const picks = sortPicksWithPendingTop(rawPicks).slice(0, 250);
    return jsonResponse({
      ok: true,
      source: "sheet_replica",
      count: picks.length,
      total: rawPicks.length,
      stats: statsByLeague.all,
      statsByLeague,
      picks
    }, corsHeaders);
  }

  const empty = emptyStats();
  return jsonResponse({
    ok: true,
    source: "replica_unavailable",
    count: 0,
    total: 0,
    stats: empty,
    statsByLeague: { all: empty, ATP: empty, WTA: empty, ITF: empty },
    picks: []
  }, corsHeaders);
}
