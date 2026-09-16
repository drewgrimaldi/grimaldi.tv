const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8085;
const PUBLIC_DIR = __dirname;
const BASE_ID = "appnbWauDhdcM7mS9";
const TABLE_ID = "tbl9X3RoO9uY4jOhL";

// Helper to extract FALLBACK_PICKS from functions/api/ufc-picks.js
function getFallbackPicks() {
  try {
    const ufcPicksFile = path.join(__dirname, 'functions', 'api', 'ufc-picks.js');
    if (fs.existsSync(ufcPicksFile)) {
      const content = fs.readFileSync(ufcPicksFile, 'utf8');
      const match = content.match(/const FALLBACK_PICKS = (\[[\s\S]*?\n\]);/);
      if (match) {
        return eval(match[1]);
      }
    }
  } catch (e) {
    console.error("Error reading fallback picks:", e);
  }
  return [];
}

// Helper to load .env from HOME directory or local dir
function getAirtableApiKey() {
  if (process.env.AIRTABLE_API_KEY) return process.env.AIRTABLE_API_KEY;
  if (process.env.AIRTABLE_TOKEN) return process.env.AIRTABLE_TOKEN;

  const envPaths = [
    path.join(process.env.USERPROFILE || process.env.HOME || '', '.env'),
    path.join(__dirname, '.env')
  ];

  for (const p of envPaths) {
    if (fs.existsSync(p)) {
      const content = fs.readFileSync(p, 'utf8');
      const lines = content.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('AIRTABLE_API_KEY=')) {
          return trimmed.substring('AIRTABLE_API_KEY='.length).replace(/^["']|["']$/g, '').trim();
        }
        if (trimmed.startsWith('AIRTABLE_TOKEN=')) {
          return trimmed.substring('AIRTABLE_TOKEN='.length).replace(/^["']|["']$/g, '').trim();
        }
      }
    }
  }
  return null;
}

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json'
};

async function fetchAirtablePicks(apiKey) {
  const filter = encodeURIComponent("OR(League = 'UFC', SEARCH('UFC', League), SEARCH('MMA', League), SEARCH('UFC', {Bet Label}), SEARCH('UFC', Matchup))");
  let allRecords = [];
  let offset = "";

  do {
    let pageUrl = `https://api.airtable.com/v0/${BASE_ID}/${TABLE_ID}?filterByFormula=${filter}&sort[0][field]=Placed%20Date&sort[0][direction]=desc&pageSize=100`;
    if (offset) {
      pageUrl += `&offset=${encodeURIComponent(offset)}`;
    }

    const res = await fetch(pageUrl, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      }
    });

    if (!res.ok) {
      throw new Error(`Airtable API error ${res.status}: ${await res.text()}`);
    }

    const data = await res.json();
    if (data.records && Array.isArray(data.records)) {
      allRecords.push(...data.records);
    }
    offset = data.offset || "";
  } while (offset);

  return allRecords.map((r) => {
    const fields = r.fields || {};
    let rawConf = fields["Confidence %"] || fields["Confidence"];
    let confNum = 70;
    if (typeof rawConf === "number") {
      confNum = rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf);
    }

    return {
      id: r.id,
      matchup: fields["Bet Label"] || fields["Matchup"] || fields["Name"] || "UFC Fight",
      pickedWinner: fields["Picked Winner"] || fields["Winner"] || fields["Pick"] || "N/A",
      confidence: confNum,
      result: fields["Result"] || "Pending",
      placedDate: fields["Placed Date"] || r.createdTime?.split("T")[0] || "",
      eventDate: fields["Event Date"] || "",
      league: fields["League"] || "UFC",
      notes: fields["Notes"] || ""
    };
  });
}

function sortPicksWithPendingTop(picksList) {
  return [...picksList].sort((a, b) => {
    const aPending = (a.result || '').toLowerCase() === 'pending';
    const bPending = (b.result || '').toLowerCase() === 'pending';
    if (aPending && !bPending) return -1;
    if (!aPending && bPending) return 1;
    return new Date(b.placedDate || 0) - new Date(a.placedDate || 0);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (parsedUrl.pathname === '/api/ufc-picks') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');

    const reqAuth = req.headers['authorization'];
    const headerKey = reqAuth ? reqAuth.replace(/^Bearer\s+/i, '').trim() : null;
    const apiKey = getAirtableApiKey() || headerKey || req.headers['x-airtable-key'];

    if (apiKey) {
      try {
        const picks = await fetchAirtablePicks(apiKey);
        const sorted = sortPicksWithPendingTop(picks);
        return res.end(JSON.stringify({
          ok: true,
          source: "airtable_live",
          count: sorted.length,
          picks: sorted
        }));
      } catch (err) {
        console.warn("Live Airtable fetch error, returning fallback dataset:", err.message);
      }
    }

    // Fallback: Return complete tracked 60 UFC picks dataset matching Airtable
    const fallbackPicks = sortPicksWithPendingTop(getFallbackPicks());
    return res.end(JSON.stringify({
      ok: true,
      source: "cached_fallback",
      message: "Returning complete tracked UFC picks dataset.",
      count: fallbackPicks.length,
      picks: fallbackPicks
    }));
  }

  let filePath = path.join(PUBLIC_DIR, req.url === '/' ? 'index.html' : req.url);
  const extname = String(path.extname(filePath)).toLowerCase();
  const contentType = MIME_TYPES[extname] || 'application/octet-stream';

  fs.readFile(filePath, (error, content) => {
    if (error) {
      if (error.code == 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end('<h1>404 Not Found</h1>', 'utf-8');
      } else {
        res.writeHead(500);
        res.end('Server Error: ' + error.code, 'utf-8');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
});
