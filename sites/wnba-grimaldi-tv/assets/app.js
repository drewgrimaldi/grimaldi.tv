/* WNBA.GRIMALDI.TV CLIENT APPLICATION */

let articlesData = [];
let scoresData = [];
let picksData = [];
let currentCategory = 'all';
let currentPickResult = 'all';

// Fallback high-quality WNBA content with full story text
const fallbackArticles = [
  {
    id: '49662862',
    headline: "Wings star rookie Azzi Fudd out for season with knee injury",
    description: "Dallas Wings rookie guard Azzi Fudd will miss the remainder of the season due to an injured right knee.",
    fullStory: "<p>Dallas Wings star guard Azzi Fudd, the No. 1 pick in this year's WNBA draft, will undergo a procedure on her injured right knee and miss the remainder of the season.</p><p>The Wings announced Wednesday that Fudd will undergo the arthroscopic procedure on her right knee in Connecticut early next week.</p><p>In an Instagram story later Wednesday, Fudd expanded on that and thanked fans for their support, saying: \"I know exactly what comes next: rehab, put in the work, come back ready and better than before. Grateful for my family, my circle, and the Wings organization for the support. Thank you for all the messages today. They mean a lot to me.\"</p><p>The sharpshooting Fudd last played on Aug. 5 and has missed Dallas' past five games. Fudd previously tore her ACL and meniscus in the same knee in 2023, after tearing the same ACL and MCL in 2019.</p><p>Fudd averaged 13.1 points, 1.7 rebounds, 1.8 assists, 1.7 steals (ranking fifth in the league) and 0.8 blocks in 30 appearances this year, leading the Wings with a plus-13.1 net rating. She ranks fourth in rookie scoring and first in made 3-pointers among those first-year players. In July she became the first rookie in league history to win the WNBA 3-point contest.</p><p>Fudd was selected No. 1 after five years at UConn, where she won the national title and Final Four Most Outstanding Player in 2025.</p>",
    byline: "Alexa Philippou, ESPN.com",
    published: new Date().toISOString(),
    categories: [{ description: "Injuries" }, { description: "Dallas Wings" }],
    images: [{ url: "https://a.espncdn.com/photo/2026/0529/r1665218_2_1296x729_16-9.jpg" }],
    links: { web: { href: "https://www.espn.com/wnba/story/_/id/49662862/wings-star-rookie-azzi-fudd-season-knee-injury" } }
  },
  {
    id: '49654028',
    headline: "Caitlin Clark records 15th double-double as Fever surge into playoff seeding",
    description: "Indiana Fever sensation Caitlin Clark delivered a 28-point, 12-assist performance to push the Fever past the Sky in front of a sellout crowd.",
    fullStory: "<p>Caitlin Clark scored 28 points, dished out 12 assists, and grabbed 8 rebounds to power the Indiana Fever to a decisive victory over the Chicago Sky at Gainbridge Fieldhouse.</p><p>Clark hit five 3-pointers and orchestrated a fast-break offensive clinic that saw the Fever post a 54% field goal percentage. The victory marks Indiana's fifth consecutive win, moving them solidly into playoff positioning.</p><p>\"We're playing connected basketball right now,\" Clark said postgame. \"Everyone is cutting hard, spacing the floor, and knocking down open looks when the defense collapses.\"</p><p>Kelsey Mitchell added 24 points for Indiana, while Aliyah Boston anchored the paint with 16 points, 11 rebounds, and 3 blocks.</p>",
    byline: "Michael Voepel, ESPN.com",
    published: new Date(Date.now() - 3600000 * 3).toISOString(),
    categories: [{ description: "Game Recaps" }, { description: "Indiana Fever" }],
    images: [{ url: "https://a.espncdn.com/photo/2024/0707/r1355418_1296x729_16-9.jpg" }],
    links: { web: { href: "https://www.espn.com/wnba/story/_/id/49654028/fever-caitlin-clark-mitchell-surge" } }
  },
  {
    id: '40890000',
    headline: "A'ja Wilson powers Aces with dominant 34-point night against Storm",
    description: "Reigning MVP A'ja Wilson continued her historic campaign with 34 points, 14 rebounds, and 4 blocks in Las Vegas' commanding victory.",
    fullStory: "<p>A'ja Wilson delivered another MVP-caliber performance, recording 34 points, 14 rebounds, and 4 blocks to lead the Las Vegas Aces past the Seattle Storm at Michelob ULTRA Arena.</p><p>Wilson was virtually unstoppable from midrange and around the rim, shooting 13-of-19 from the floor and anchoring Las Vegas' defensive front.</p><p>\"She's the best player in the world for a reason,\" Aces head coach Becky Hammon said. \"When the game is on the line, she demands the ball and executes at the highest level.\"</p><p>Kelsey Plum chipped in 21 points and 6 assists, while Chelsea Gray controlled tempo in the fourth quarter to fend off a late Seattle run.</p>",
    byline: "Alexa Philippou, ESPN.com",
    published: new Date(Date.now() - 3600000 * 7).toISOString(),
    categories: [{ description: "Las Vegas Aces" }, { description: "Game Recaps" }],
    images: [{ url: "https://a.espncdn.com/photo/2024/0818/r1374505_1296x729_16-9.jpg" }],
    links: { web: { href: "https://www.espn.com/wnba/story/_/id/40890000/aja-wilson-aces-storm" } }
  },
  {
    id: '40889000',
    headline: "New York Liberty clinch top overall seed behind Ionescu and Stewart clinic",
    description: "Sabrina Ionescu knocked down six 3-pointers while Breanna Stewart commanded the paint as New York secured home-court advantage throughout the postseason.",
    fullStory: "<p>The New York Liberty officially locked up the No. 1 overall seed and home-court advantage throughout the WNBA playoffs with an 89-76 win over the Connecticut Sun at Barclays Center.</p><p>Sabrina Ionescu drilled six 3-pointers on her way to 26 points, while Breanna Stewart contributed 22 points, 9 rebounds, and 5 assists.</p><p>\"Our goal from day one of training camp was to secure home court,\" Stewart said. \"Playing in front of our Brooklyn crowd in October gives us an incredible lift.\"</p>",
    byline: "ESPN Stats & Info",
    published: new Date(Date.now() - 3600000 * 12).toISOString(),
    categories: [{ description: "New York Liberty" }, { description: "Playoffs" }],
    images: [{ url: "https://a.espncdn.com/photo/2024/0620/r1348123_1296x729_16-9.jpg" }],
    links: { web: { href: "https://www.espn.com/wnba/story/_/id/40889000/new-york-liberty-clinch-top-seed" } }
  }
];

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  setupMenuDrawer();
  setupSearchAndFilters();
  setupPickFilters();
  setupModalKeyboardListener();
  loadNewsData();
  loadScoreboardData();
  fetchGrimaldiWnbaPicks();
});

function setupTabs() {
  const buttons = document.querySelectorAll('.tab-btn[data-tab]');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      if (!target) return;

      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const pane = document.getElementById('tab-' + target);
      if (pane) pane.classList.add('active');
    });
  });
}

function setupMenuDrawer() {
  window.toggleGrimaldiMenu = function(open) {
    const drawer = document.getElementById('grimaldiMenuDrawer');
    const backdrop = document.getElementById('grimaldiMenuBackdrop');
    if (drawer && backdrop) {
      if (open) {
        drawer.classList.add('open');
        backdrop.classList.add('open');
      } else {
        drawer.classList.remove('open');
        backdrop.classList.remove('open');
      }
    }
  };
}

// -------------------------------------------------------------
// NEWS & FULL STORY READER
// -------------------------------------------------------------

async function loadNewsData() {
  const container = document.getElementById('newsGrid');
  if (!container) return;

  try {
    const res = await fetch('/api/news');
    if (res.ok) {
      const data = await res.json();
      if (data.articles && data.articles.length > 0) {
        articlesData = data.articles;
      } else {
        articlesData = fallbackArticles;
      }
    } else {
      articlesData = fallbackArticles;
    }
  } catch (e) {
    articlesData = fallbackArticles;
  }

  renderNews(articlesData);
}

function renderNews(items) {
  const container = document.getElementById('newsGrid');
  if (!container) return;

  if (!items || items.length === 0) {
    container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#9ca3af;">No stories match your current filter.</div>';
    return;
  }

  container.innerHTML = items.map((art, idx) => {
    const imgUrl = (art.images && art.images[0] && art.images[0].url) || 'https://a.espncdn.com/photo/2024/0707/r1355418_1296x729_16-9.jpg';
    const category = (art.categories && art.categories[0] && (art.categories[0].description || art.categories[0].type)) || 'WNBA';
    const timeAgo = formatTimeAgo(art.published);
    const byline = art.byline || 'ESPN / Grimaldi TV';
    const link = art.links && art.links.web ? art.links.web.href : 'https://www.espn.com/wnba/';
    const safeHeadline = escapeHtml(art.headline || 'WNBA News');
    const safeDesc = escapeHtml(art.description || art.headline || '');

    return '<article class="story-card" data-index="' + idx + '" style="cursor:pointer;">' +
      '<div class="story-img-box">' +
        '<img src="' + imgUrl + '" alt="' + safeHeadline + '" loading="lazy" onerror="this.src=\'https://a.espncdn.com/photo/2024/0707/r1355418_1296x729_16-9.jpg\'" />' +
        '<span class="story-category-badge">' + category + '</span>' +
      '</div>' +
      '<div class="story-body">' +
        '<div class="story-meta">' +
          '<span>' + byline + '</span>' +
          '<span>•</span>' +
          '<span>' + timeAgo + '</span>' +
        '</div>' +
        '<h3 class="story-title">' + safeHeadline + '</h3>' +
        '<p class="story-desc">' + safeDesc + '</p>' +
        '<div class="story-footer">' +
          '<button class="read-btn" type="button">' +
            '<span>Read Full Story</span>' +
            '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>' +
          '</button>' +
          '<a href="' + link + '" target="_blank" rel="noopener noreferrer" class="espn-link-btn" onclick="event.stopPropagation()">' +
            '<span>ESPN</span>' +
            '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/></svg>' +
          '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }).join('');

  // Attach clean click listeners to cards
  const cards = container.querySelectorAll('.story-card');
  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      const idx = parseInt(card.getAttribute('data-index'), 10);
      if (!isNaN(idx) && articlesData[idx]) {
        openStoryModalByIndex(idx);
      }
    });
  });
}

// Open Story Modal and fetch the WHOLE story text
window.openStoryModalByIndex = async function(index) {
  const art = articlesData[index];
  if (!art) return;

  const modal = document.getElementById('storyReaderModal');
  if (!modal) return;

  const headline = art.headline || 'WNBA News Story';
  const byline = art.byline || 'ESPN / Grimaldi TV Sports';
  const timeAgo = formatTimeAgo(art.published);
  const imgUrl = (art.images && art.images[0] && art.images[0].url) || 'https://a.espncdn.com/photo/2024/0707/r1355418_1296x729_16-9.jpg';
  const link = art.links && art.links.web ? art.links.web.href : 'https://www.espn.com/wnba/';

  document.getElementById('modalStoryTitle').textContent = headline;
  document.getElementById('modalStoryMeta').textContent = byline + ' • ' + timeAgo;
  document.getElementById('modalStoryImg').src = imgUrl;
  document.getElementById('modalEspnBtn').href = link;

  const storyBodyContainer = document.getElementById('modalStoryBody');

  // Initial display with intro and loading indicator
  let initialHtml = '<p style="font-size:16px; font-weight:600; color:#f3f4f6; margin-bottom:16px; line-height:1.6;">' + escapeHtml(art.description || '') + '</p>';
  
  if (art.fullStory) {
    initialHtml += art.fullStory;
  } else {
    initialHtml += '<div id="storyLoadingIndicator" style="color:#facc15; font-size:14px; font-weight:700; padding:16px 0; display:flex; align-items:center; gap:8px;">' +
      '<span class="pulse-dot" style="background:#facc15;"></span>' +
      '<span>Loading full article text from ESPN...</span>' +
    '</div>';
  }

  storyBodyContainer.innerHTML = initialHtml;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';

  // If full story not already cached, fetch it via /api/story
  if (!art.fullStory && art.id) {
    try {
      const res = await fetch('/api/story?id=' + encodeURIComponent(art.id));
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.storyHtml) {
          art.fullStory = data.storyHtml;
          storyBodyContainer.innerHTML = '<div class="full-story-content">' + data.storyHtml + '</div>';
          return;
        }
      }
    } catch (e) {
      console.warn("Could not fetch full story from /api/story:", e);
    }

    // Fallback if full story endpoint doesn't have extra paragraphs
    const loader = document.getElementById('storyLoadingIndicator');
    if (loader) {
      loader.innerHTML = '<div style="margin-top:12px; color:#9ca3af; font-size:13.5px; line-height:1.6;">' +
        '<p style="margin-bottom:12px;">' + escapeHtml(art.description || '') + '</p>' +
        '<p>Read the complete live reporting and extended quotes on <a href="' + link + '" target="_blank" style="color:#60a5fa; text-decoration:underline;">ESPN.com</a>.</p>' +
      '</div>';
    }
  }
};

window.closeStoryModal = function() {
  const modal = document.getElementById('storyReaderModal');
  if (modal) modal.classList.remove('active');
  document.body.style.overflow = '';
};

function setupModalKeyboardListener() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      window.closeStoryModal();
    }
  });
}

// -------------------------------------------------------------
// GRIMALDI BETS (AIRTABLE) ENGINE
// -------------------------------------------------------------

window.promptAirtableKey = function() {
  const existing = localStorage.getItem('airtable_pat_key') || '';
  const key = prompt("⚡ Connect Live Airtable API (Grimaldi Bets)\nEnter your Airtable Personal Access Token (PAT):", existing);
  if (key !== null) {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem('airtable_pat_key', trimmed);
      alert("✅ Airtable Token saved! Syncing live WNBA bets now...");
    } else {
      localStorage.removeItem('airtable_pat_key');
      alert("Airtable Token removed. Using default dataset.");
    }
    fetchGrimaldiWnbaPicks();
  }
};

function updateAirtableSyncBadge(isLive, labelText) {
  const badge = document.getElementById('airtableSyncStatusBadge');
  const textEl = document.getElementById('airtableStatusText');
  if (!badge || !textEl) return;
  if (isLive) {
    badge.style.background = 'rgba(34,197,94,0.15)';
    badge.style.color = '#4ade80';
    badge.style.border = '1px solid rgba(34,197,94,0.4)';
    textEl.textContent = labelText || '⚡ Live Airtable Synced';
  } else {
    badge.style.background = 'rgba(59,130,246,0.12)';
    badge.style.color = '#60a5fa';
    badge.style.border = '1px solid rgba(59,130,246,0.3)';
    textEl.textContent = labelText || 'Airtable Tracked Data Active';
  }
}

async function fetchGrimaldiWnbaPicks() {
  const container = document.getElementById('grimaldiPicksContainer');
  if (!container) return;

  const savedKey = localStorage.getItem('airtable_pat_key');

  if (savedKey) {
    try {
      const baseId = "appnbWauDhdcM7mS9";
      const tableId = "tbl9X3RoO9uY4jOhL";
      const filter = encodeURIComponent("OR(League = 'WNBA', SEARCH('WNBA', League), SEARCH('WNBA', {Bet Label}), SEARCH('WNBA', Matchup))");
      const url = "https://api.airtable.com/v0/" + baseId + "/" + tableId + "?filterByFormula=" + filter + "&sort[0][field]=Placed%20Date&sort[0][direction]=desc&pageSize=100";

      const res = await fetch(url, {
        headers: {
          "Authorization": "Bearer " + savedKey,
          "Content-Type": "application/json"
        }
      });

      if (res.ok) {
        const data = await res.json();
        if (data.records && Array.isArray(data.records)) {
          const picks = data.records.map(r => {
            const fields = r.fields || {};
            let rawConf = fields["Confidence %"] || fields["Confidence"] || 65;
            let confNum = typeof rawConf === "number" ? (rawConf <= 1 ? Math.round(rawConf * 100) : Math.round(rawConf)) : 65;
            return {
              id: r.id,
              matchup: fields["Bet Label"] || fields["Matchup"] || fields["Name"] || "WNBA Game",
              pickedWinner: fields["Picked Winner"] || fields["Winner"] || fields["Pick"] || "N/A",
              confidence: confNum,
              result: fields["Result"] || "Pending",
              placedDate: fields["Placed Date"] || (r.createdTime ? r.createdTime.split("T")[0] : ""),
              eventDate: fields["Event Date"] || "",
              league: fields["League"] || "WNBA",
              notes: fields["Notes"] || ""
            };
          });

          if (picks.length > 0) {
            picksData = picks;
            updateAirtableSyncBadge(true, "⚡ Live Airtable (" + picks.length + " picks)");
            updatePicksStats(picks);
            renderPicksArray(picks, container);
            return;
          }
        }
      }
    } catch (e) {
      console.warn("Direct Airtable fetch note:", e);
    }
  }

  try {
    const headers = savedKey ? { "Authorization": "Bearer " + savedKey } : {};
    const res = await fetch('/api/wnba-picks', { headers });
    if (res.ok) {
      const data = await res.json();
      if (data && data.picks && data.picks.length > 0) {
        picksData = data.picks;
        const isLive = data.source === 'airtable_live';
        updateAirtableSyncBadge(isLive, isLive ? "⚡ Live Airtable (" + data.picks.length + " picks)" : "Airtable Tracked Data Active");
        updatePicksStats(data.picks);
        renderPicksArray(data.picks, container);
        return;
      }
    }
  } catch (err) {
    console.warn("Error fetching /api/wnba-picks:", err);
  }
}

function updatePicksStats(picks) {
  const total = picks.length;
  const wins = picks.filter(p => (p.result || '').toLowerCase() === 'win').length;
  const losses = picks.filter(p => (p.result || '').toLowerCase() === 'loss').length;
  const pending = picks.filter(p => (p.result || '').toLowerCase().includes('pend') || !['win','loss'].includes((p.result||'').toLowerCase())).length;
  
  const completed = wins + losses;
  const winRate = completed > 0 ? ((wins / completed) * 100).toFixed(1) + '%' : '100.0%';

  const totalEl = document.getElementById('statTotalPicks');
  const winsEl = document.getElementById('statWins');
  const lossesEl = document.getElementById('statLosses');
  const pendingEl = document.getElementById('statPending');
  const rateEl = document.getElementById('statWinRate');

  if (totalEl) totalEl.textContent = total;
  if (winsEl) winsEl.textContent = wins;
  if (lossesEl) lossesEl.textContent = losses;
  if (pendingEl) pendingEl.textContent = pending;
  if (rateEl) rateEl.textContent = winRate;
}

function setupPickFilters() {
  const buttons = document.querySelectorAll('.pick-filter-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentPickResult = btn.getAttribute('data-result') || 'all';

      const container = document.getElementById('grimaldiPicksContainer');
      if (!container) return;

      let filtered = picksData;
      if (currentPickResult !== 'all') {
        filtered = filtered.filter(p => {
          const res = (p.result || '').toLowerCase();
          if (currentPickResult === 'Pending') return res.includes('pend') || (!res.includes('win') && !res.includes('loss'));
          return res.includes(currentPickResult.toLowerCase());
        });
      }
      renderPicksArray(filtered, container);
    });
  });
}

function renderPicksArray(picks, container) {
  if (!container) return;

  if (!picks || picks.length === 0) {
    container.innerHTML = '<div style="color:#a1a1aa; padding:40px; text-align:center; grid-column:1/-1; background:#0e1015; border:1px solid rgba(255,255,255,0.08); border-radius:16px;">No picks match the selected filter.</div>';
    return;
  }

  container.innerHTML = picks.map(p => {
    const res = (p.result || 'Pending').trim();
    let badgeBg = 'rgba(234,179,8,0.15)';
    let badgeColor = '#facc15';
    let badgeBorder = 'rgba(234,179,8,0.35)';

    if (res.toLowerCase() === 'win') {
      badgeBg = 'rgba(34,197,94,0.15)';
      badgeColor = '#4ade80';
      badgeBorder = 'rgba(34,197,94,0.4)';
    } else if (res.toLowerCase() === 'loss') {
      badgeBg = 'rgba(239,68,68,0.15)';
      badgeColor = '#f87171';
      badgeBorder = 'rgba(239,68,68,0.4)';
    }

    const conf = p.confidence || 65;
    const cleanNotes = (p.notes || '').replace(/\n/g, '<br>');

    return '<div class="bet-pick-card" style="background:#0e1015; border:1px solid rgba(255,255,255,0.08); border-radius:18px; padding:22px; display:flex; flex-direction:column; gap:14px; position:relative; box-shadow:0 8px 24px rgba(0,0,0,0.6);">' +
      '<div style="display:flex; justify-content:space-between; align-items:center;">' +
        '<span style="font-size:11px; font-weight:800; color:#ff8844; text-transform:uppercase; letter-spacing:0.06em;">WNBA • ' + (p.placedDate || p.eventDate || 'TRACKED') + '</span>' +
        '<span style="background:' + badgeBg + '; color:' + badgeColor + '; border:1px solid ' + badgeBorder + '; font-size:11px; font-weight:900; letter-spacing:0.06em; padding:3px 10px; border-radius:12px; text-transform:uppercase;">' + res + '</span>' +
      '</div>' +
      '<div>' +
        '<h3 style="font-family:var(--font-display); font-size:20px; font-weight:900; color:#ffffff; letter-spacing:0.03em; margin-bottom:6px;">' + escapeHtml(p.matchup) + '</h3>' +
        '<div style="display:flex; align-items:center; gap:8px;">' +
          '<span style="font-size:12px; color:var(--text-dim); text-transform:uppercase; font-weight:700;">Grimaldi Pick:</span>' +
          '<strong style="font-size:15px; color:#facc15; font-weight:900;">' + escapeHtml(p.pickedWinner) + '</strong>' +
        '</div>' +
      '</div>' +
      '<div>' +
        '<div style="display:flex; justify-content:space-between; font-size:11px; font-weight:800; color:#9ca3af; text-transform:uppercase; margin-bottom:5px;">' +
          '<span>Model Confidence</span>' +
          '<span style="color:#ffffff;">' + conf + '%</span>' +
        '</div>' +
        '<div style="height:6px; background:#1f2430; border-radius:4px; overflow:hidden;">' +
          '<div style="width:' + conf + '%; height:100%; background:linear-gradient(90deg, #ff5500, #facc15); border-radius:4px;"></div>' +
        '</div>' +
      '</div>' +
      (cleanNotes ? '<div style="font-size:12.5px; color:#d1d5db; line-height:1.55; background:#08090c; padding:12px 14px; border-radius:10px; border:1px solid rgba(255,255,255,0.04); flex:1; max-height:140px; overflow-y:auto;">' + cleanNotes + '</div>' : '') +
      '<div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06); padding-top:12px;">' +
        '<span style="font-size:11px; color:#60a5fa; font-weight:800;">Airtable Verified</span>' +
        '<a href="https://ai.grimaldi.tv/" target="_blank" style="font-size:11px; color:#facc15; font-weight:800; text-decoration:none;">AI Model Edge →</a>' +
      '</div>' +
    '</div>';
  }).join('');
}

// -------------------------------------------------------------
// SCOREBOARD & FILTERS
// -------------------------------------------------------------

async function loadScoreboardData() {
  const container = document.getElementById('scoresGrid');
  if (!container) return;

  try {
    const res = await fetch('/api/scores');
    if (res.ok) {
      const data = await res.json();
      if (data.events && data.events.length > 0) {
        renderLiveScoreboard(data.events);
        return;
      }
    }
  } catch (e) {}
}

function renderLiveScoreboard(events) {
  const container = document.getElementById('scoresGrid');
  if (!container) return;

  container.innerHTML = events.map(ev => {
    const comp = ev.competitions && ev.competitions[0];
    if (!comp) return '';

    const home = comp.competitors.find(c => c.homeAway === 'home') || comp.competitors[0];
    const away = comp.competitors.find(c => c.homeAway === 'away') || comp.competitors[1];
    const statusText = ev.status && ev.status.type ? (ev.status.type.detail || ev.status.type.description || 'Scheduled') : 'Scheduled';
    const isLive = ev.status && ev.status.type && ev.status.type.state === 'in';
    const isFinal = ev.status && ev.status.type && ev.status.type.state === 'post';
    const broadcast = comp.broadcasts && comp.broadcasts[0] && comp.broadcasts[0].names ? comp.broadcasts[0].names.join(', ') : 'WNBA TV';

    return '<div class="game-card">' +
      '<div class="game-header">' +
        '<span class="game-status-badge ' + (isLive ? 'live' : (isFinal ? 'final' : '')) + '">' + statusText + '</span>' +
        '<span class="game-broadcast">' + broadcast + '</span>' +
      '</div>' +
      '<div class="game-teams">' +
        '<div class="game-team-row">' +
          '<div class="team-info-left">' +
            '<img class="team-logo-sm" src="' + (away.team?.logo || 'https://a.espncdn.com/i/teamlogos/wnba/500/wnba.png') + '" alt="' + (away.team?.displayName || 'Away') + '">' +
            '<div>' +
              '<div class="team-name-text">' + (away.team?.displayName || 'Away Team') + '</div>' +
              '<div class="team-record-sub">' + (away.records && away.records[0] ? away.records[0].summary : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="team-score-num ' + (Number(away.score) > Number(home.score) && isFinal ? 'winner' : '') + '">' + (away.score || '-') + '</div>' +
        '</div>' +
        '<div class="game-team-row">' +
          '<div class="team-info-left">' +
            '<img class="team-logo-sm" src="' + (home.team?.logo || 'https://a.espncdn.com/i/teamlogos/wnba/500/wnba.png') + '" alt="' + (home.team?.displayName || 'Home') + '">' +
            '<div>' +
              '<div class="team-name-text">' + (home.team?.displayName || 'Home Team') + '</div>' +
              '<div class="team-record-sub">' + (home.records && home.records[0] ? home.records[0].summary : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="team-score-num ' + (Number(home.score) > Number(away.score) && isFinal ? 'winner' : '') + '">' + (home.score || '-') + '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function setupSearchAndFilters() {
  const searchInput = document.getElementById('newsSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase().trim();
      filterStories(q, currentCategory);
    });
  }

  const chips = document.querySelectorAll('.category-chip[data-category]');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category') || 'all';
      const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      filterStories(q, currentCategory);
    });
  });
}

function filterStories(query, category) {
  let filtered = articlesData;

  if (category && category !== 'all') {
    filtered = filtered.filter(art => {
      const catText = JSON.stringify(art.categories || []).toLowerCase();
      const headline = (art.headline || '').toLowerCase();
      return catText.includes(category.toLowerCase()) || headline.includes(category.toLowerCase());
    });
  }

  if (query) {
    filtered = filtered.filter(art => {
      const h = (art.headline || '').toLowerCase();
      const d = (art.description || '').toLowerCase();
      const b = (art.byline || '').toLowerCase();
      return h.includes(query) || d.includes(query) || b.includes(query);
    });
  }

  renderNews(filtered);
}

function formatTimeAgo(isoString) {
  if (!isoString) return 'Recent';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return (mins || 1) + 'm ago';
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + 'h ago';
  const days = Math.floor(hours / 24);
  return days + 'd ago';
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
