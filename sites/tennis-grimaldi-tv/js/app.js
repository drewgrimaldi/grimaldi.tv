/**
 * tennis.grimaldi.tv - Core Application Controller
 * Same image as football/mlb/ufc: SSO paywall, Airtable AI picks, ESPN boards, RSS.
 */

window.toggleGrimaldiMenu = function(open) {
  const drawer = document.getElementById('grimaldiMenuDrawer');
  const backdrop = document.getElementById('grimaldiMenuBackdrop');
  if (drawer && backdrop) {
    if (open === true) {
      drawer.style.left = '0px';
      backdrop.style.display = 'block';
      document.body.style.overflow = 'hidden';
    } else {
      drawer.style.left = '-320px';
      backdrop.style.display = 'none';
      document.body.style.overflow = '';
    }
  }
};

(function autoSyncGrimaldiSso() {
  try {
    const cookies = document.cookie || "";
    const emailMatch = cookies.match(/dgp_subscriber_email=([^;]+)/) || cookies.match(/grimaldi_sub=([^;]+)/);
    if (emailMatch && emailMatch[1]) {
      const cleaned = decodeURIComponent(emailMatch[1]);
      localStorage.setItem('dgp_subscriber_email', cleaned);
      localStorage.setItem('grimaldi_subscriber', cleaned);
    }
  } catch (err) {}
})();

function todayEtDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}
function storeSportsUntil(data) {
  if (data && data.lifetime) localStorage.setItem('samSportsUntil', '9999-12-31');
  else if (data && data.premiumUntil) localStorage.setItem('samSportsUntil', String(data.premiumUntil).slice(0, 10));
}
function isUserLoggedIn() {
  try {
    const until = localStorage.getItem('samSportsUntil');
    if (until && until < todayEtDate()) {
      localStorage.removeItem('samSportsAccess');
      localStorage.removeItem('samSportsUntil');
      const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
      document.cookie = "samSportsAccess=; Max-Age=0; Path=/; " + domainStr;
      return false;
    }
    const cookies = document.cookie || "";
    return cookies.includes("samSportsAccess=yes") || localStorage.getItem('samSportsAccess') === 'yes';
  } catch (e) {
    return false;
  }
}
async function refreshSportsAccess() {
  const ident = localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber') || '';
  if (!ident && !isUserLoggedIn()) return;
  try {
    const res = await fetch('https://ai.grimaldi.tv/api/sports-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: ident })
    });
    const data = await res.json();
    if (!data || !data.sportsAccess) {
      localStorage.removeItem('samSportsAccess');
      localStorage.removeItem('samSportsUntil');
      const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
      document.cookie = "samSportsAccess=; Max-Age=0; Path=/; " + domainStr;
      if (typeof window.checkSiteGate === 'function') window.checkSiteGate();
      if (typeof renderPicksDashboardAndGrid === 'function') renderPicksDashboardAndGrid();
      return;
    }
    storeSportsUntil(data);
  } catch (e) {}
}

let activeTab = 'stories';
let activeCategory = 'All';
let searchQuery = '';
let activeRssFeed = 'all';
let activePicksLeague = 'all';
let activeBoardLeague = 'all';
let tennisPicks = [];
let liveMatchesCache = [];

function initApp() {
  initNavigation();
  renderNewsStories();
  renderScoreboard();
  fetchGrimaldiTennisPicks();
  fetchLiveESPNData();
  fetchRssFeedData(activeRssFeed);
  setInterval(fetchLiveESPNData, 120000);
}

function initNavigation() {
  const tabBtns = document.querySelectorAll('.nav-tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      if (!target) return;

      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      tabPanes.forEach(pane => {
        pane.classList.remove('active');
        if (pane.id === `tab-${target}`) pane.classList.add('active');
      });

      activeTab = target;
      if (target === 'picks') {
        if (!isUserLoggedIn()) {
          renderPicksDashboardAndGrid();
          window.openGrimaldiAuthModal();
        } else {
          fetchGrimaldiTennisPicks();
        }
      }
    });
  });

  document.querySelectorAll('.filter-chip[data-category]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip[data-category]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeCategory = chip.getAttribute('data-category') || 'All';
      renderNewsStories();
    });
  });

  document.querySelectorAll('[data-picks-league]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-picks-league]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activePicksLeague = chip.getAttribute('data-picks-league') || 'all';
      renderPicksDashboardAndGrid();
    });
  });

  document.querySelectorAll('[data-board-league]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-board-league]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeBoardLeague = chip.getAttribute('data-board-league') || 'all';
      if (liveMatchesCache.length) renderLiveScoreboardCards(liveMatchesCache);
      else renderScoreboard();
    });
  });

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      renderNewsStories();
    });
  }

  const rssSelect = document.getElementById('rssFeedSelect');
  if (rssSelect) {
    rssSelect.addEventListener('change', (e) => {
      activeRssFeed = e.target.value;
      fetchRssFeedData(activeRssFeed);
    });
  }
}

function competitorName(comp) {
  return comp?.athlete?.displayName
    || comp?.athlete?.fullName
    || comp?.team?.displayName
    || comp?.competitor?.athlete?.displayName
    || 'Player';
}

function competitorLogo(comp, league) {
  return comp?.athlete?.flag?.href
    || comp?.athlete?.headshot?.href
    || comp?.team?.logo
    || (league === 'WTA'
      ? 'https://a.espncdn.com/i/leaguelogos/tennis/500/wta.png'
      : 'https://a.espncdn.com/i/leaguelogos/tennis/500/atp.png');
}

function flattenTennisEvents(rawEvents, leagueLabel) {
  const out = [];
  (rawEvents || []).forEach((event) => {
    const tournamentName = event.shortName || event.name || leagueLabel;
    const topComps = event.competitions || [];
    if (topComps.length) {
      topComps.forEach((comp) => out.push({ event, comp, tournamentName, leagueLabel }));
      return;
    }
    (event.groupings || []).forEach((grouping) => {
      const groupingName = grouping.grouping?.displayName || grouping.displayName || '';
      (grouping.competitions || []).forEach((comp) => {
        out.push({ event, comp, tournamentName, leagueLabel, groupingName });
      });
    });
  });
  return out;
}

async function fetchLiveESPNData() {
  try {
    const [atpRes, wtaRes] = await Promise.allSettled([
      fetch(`https://site.api.espn.com/apis/site/v2/sports/tennis/atp/scoreboard?cb=${Date.now()}`),
      fetch(`https://site.api.espn.com/apis/site/v2/sports/tennis/wta/scoreboard?cb=${Date.now()}`)
    ]);

    const matches = [];

    if (atpRes.status === 'fulfilled' && atpRes.value.ok) {
      const atpData = await atpRes.value.json();
      matches.push(...flattenTennisEvents(atpData.events || [], 'ATP'));
    }
    if (wtaRes.status === 'fulfilled' && wtaRes.value.ok) {
      const wtaData = await wtaRes.value.json();
      matches.push(...flattenTennisEvents(wtaData.events || [], 'WTA'));
    }

    if (matches.length) {
      const parsed = matches.map(mapFlattenedMatch).filter(Boolean);
      liveMatchesCache = parsed;
      renderLiveScoreboardCards(parsed);
      updateTickerWithLiveGames(parsed);
    }
  } catch (err) {
    console.warn('Live ESPN tennis API warning:', err);
  }
}

function mapFlattenedMatch(item) {
  const { comp, tournamentName, leagueLabel, groupingName } = item;
  const competitors = comp?.competitors || [];
  if (competitors.length < 2) return null;

  const p1 = competitors[0];
  const p2 = competitors[1];
  const statusText = comp?.status?.type?.detail
    || comp?.status?.type?.shortDetail
    || item.event?.status?.type?.detail
    || 'Scheduled';
  const isLive = (comp?.status?.type?.state || item.event?.status?.type?.state) === 'in';
  const p1Name = competitorName(p1);
  const p2Name = competitorName(p2);

  return {
    id: `espn-${leagueLabel}-${comp.id || item.event.id}`,
    league: leagueLabel,
    title: `${p1Name} vs ${p2Name}`,
    tournament: tournamentName,
    grouping: groupingName || '',
    venue: comp?.venue?.fullName || comp?.venue?.court || tournamentName,
    time: statusText,
    date: new Date(comp?.date || item.event?.date || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    p1: { name: p1Name, score: p1?.score || '-', logo: competitorLogo(p1, leagueLabel) },
    p2: { name: p2Name, score: p2?.score || '-', logo: competitorLogo(p2, leagueLabel) },
    status: statusText,
    isLive
  };
}

async function fetchRssFeedData(feedType) {
  try {
    const res = await fetch(`/api/rss-stories?feed=${encodeURIComponent(feedType || 'all')}`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !Array.isArray(data.stories) || data.stories.length === 0) return;

    const seen = new Set();
    const rssStories = [];
    data.stories.forEach((item, idx) => {
      const espnId = (String(item.id || "").match(/(\d{6,})$/) || [])[1]
        || (String(item.link || "").match(/\/id\/(\d+)/) || [])[1];
      const titleKey = String(item.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const key = espnId ? ("espn:" + espnId) : ("title:" + titleKey);
      if (!titleKey || seen.has(key)) return;
      seen.add(key);
      rssStories.push({
        id: item.id || `rss-${feedType}-${idx}`,
        title: item.title,
        category: item.category || 'Tennis News',
        date: item.date,
        timestamp: item.timestamp || Date.now(),
        readTime: item.readTime || '3 min read',
        author: item.author || 'Tennis Feed',
        summary: item.summary || item.title,
        image: item.image || 'https://a.espncdn.com/i/leaguelogos/tennis/500/atp.png',
        featured: rssStories.length === 0,
        content: item.content || `<p>${item.summary || item.title}</p>`
      });
    });

    TENNIS_DATA.stories = [
      ...rssStories,
      ...TENNIS_DATA.stories.filter(s => !String(s.id).startsWith('rss-') && !String(s.id).startsWith('espn-'))
    ];
    renderNewsStories();
  } catch (err) {
    console.warn('RSS Feed Fetch error:', err);
  }
}

function updateTickerWithLiveGames(games) {
  const tickerContent = document.getElementById('tickerContent');
  if (!tickerContent || games.length === 0) return;

  let html = '';
  games.slice(0, 6).forEach(g => {
    html += `<div class="ticker-item"><span class="ticker-tag">${g.league}:</span> <strong>${escapeHtml(g.title)}</strong> — ${escapeHtml(g.time)}</div>`;
  });
  html += `<div class="ticker-item"><span class="ticker-tag">GRIMALDI BETS:</span> <strong>Live Tennis Picks Connected to Airtable</strong></div>`;
  tickerContent.innerHTML = html;
}

function renderNewsStories() {
  const grid = document.getElementById('storiesGrid');
  if (!grid) return;

  let filtered = TENNIS_DATA.stories;

  if (activeCategory !== 'All') {
    filtered = filtered.filter(s => {
      const cat = (s.category || '').toLowerCase();
      const title = (s.title || '').toLowerCase();
      const key = activeCategory.toLowerCase();
      if (key === 'slam') return cat.includes('slam') || title.includes('us open') || title.includes('open') || title.includes('wimbledon') || title.includes('roland') || title.includes('australian');
      return cat.includes(key) || title.includes(key);
    });
  }

  if (searchQuery) {
    filtered = filtered.filter(s =>
      (s.title || '').toLowerCase().includes(searchQuery) ||
      (s.summary || '').toLowerCase().includes(searchQuery)
    );
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No tennis stories match your search filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(s => `
    <div class="story-card" onclick="window.openStoryModal('${s.id}')">
      <div class="story-img-wrapper">
        <img src="${s.image}" alt="${escapeHtml(s.title)}" class="story-img" onerror="this.src='https://a.espncdn.com/i/leaguelogos/tennis/500/atp.png'">
        <span class="story-category-tag">${escapeHtml(s.category)}</span>
      </div>
      <div class="story-content">
        <div class="story-meta">
          <span>📅 ${escapeHtml(s.date)}</span>
          <span>•</span>
          <span>⏱️ ${escapeHtml(s.readTime)}</span>
        </div>
        <h3 class="story-title">${escapeHtml(s.title)}</h3>
        <p class="story-summary">${escapeHtml(s.summary)}</p>
        <div class="story-footer">
          <span>Read Full Story</span>
          <span>→</span>
        </div>
      </div>
    </div>
  `).join('');
}

window.openStoryModal = function(storyId) {
  const story = TENNIS_DATA.stories.find(s => s.id === storyId);
  if (!story) return;

  const modal = document.getElementById('storyModal');
  const modalBody = document.getElementById('modalStoryBody');
  if (modal && modalBody) {
    modalBody.innerHTML = `
      <span class="hero-badge">${escapeHtml(story.category)}</span>
      <h2 style="font-family: var(--font-heading); font-size: 28px; margin: 10px 0; color: #fff;">${escapeHtml(story.title)}</h2>
      <div style="color: var(--text-dim); font-size: 13px; margin-bottom: 16px;">Published ${escapeHtml(story.date)} by ${escapeHtml(story.author)}</div>
      <img src="${story.image}" style="width:100%; max-height: 320px; object-fit: cover; border-radius: 10px; margin-bottom: 20px;">
      <div class="story-full-text" style="font-size: 16px; line-height: 1.75; color: var(--text-main);">${story.content}</div>
    `;
    modal.style.display = 'flex';
  }
};

window.closeStoryModal = function() {
  const modal = document.getElementById('storyModal');
  if (modal) modal.style.display = 'none';
};

function sortTennisPicksWithPendingTop(picksList) {
  return [...picksList].sort((a, b) => {
    const aPending = (a.result || '').toLowerCase() === 'pending';
    const bPending = (b.result || '').toLowerCase() === 'pending';
    if (aPending && !bPending) return -1;
    if (!aPending && bPending) return 1;
    return new Date(b.placedDate || b.eventDate || 0) - new Date(a.placedDate || a.eventDate || 0);
  });
}

function pickLeagueKey(pick) {
  const lg = String(pick?.league || '').trim();
  if (/wta/i.test(lg)) return 'WTA';
  if (/itf/i.test(lg)) return 'ITF';
  return 'Tennis';
}

function cleanPickNotes(notes) {
  let t = String(notes || '')
    .replace(/ΓÇÖ/g, '\u2019')
    .replace(/ΓÇÿ/g, '\u2018')
    .replace(/ΓÇ£/g, '\u201C')
    .replace(/ΓÇ¥/g, '\u201D')
    .replace(/ΓÇô/g, '\u2013')
    .replace(/ΓÇö/g, '\u2014')
    .replace(/ΓÇª/g, '\u2026')
    .replace(/┬╖/g, '\u00B7')
    .replace(/├ù/g, '\u00D7');
  t = t.split('---ODDSLINE---')[0];
  t = t
    .replace(/\s*[·•]\s*Auto-graded[\s\S]*$/i, '')
    .replace(/\s*Auto-graded[\s\S]*$/i, '')
    .replace(/\s*POSTMORTEM:[\s\S]*$/i, '')
    .trim();
  return t;
}

async function fetchGrimaldiTennisPicks() {
  const picksGrid = document.getElementById('picksGrid');
  if (!picksGrid) return;

  picksGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Connecting to Grimaldi Bets (Tennis)...</div>`;

  try {
    const res = await fetch('/api/tennis-picks');
    if (res.ok) {
      const data = await res.json();
      if (data && data.picks && data.picks.length > 0) {
        tennisPicks = sortTennisPicksWithPendingTop(data.picks);
        renderPicksDashboardAndGrid();
        return;
      }
    }
  } catch (err) {
    console.warn('Error fetching /api/tennis-picks:', err);
  }

  tennisPicks = sortTennisPicksWithPendingTop(TENNIS_DATA.fallbackPicks || []);
  renderPicksDashboardAndGrid();
}

function renderPicksDashboardAndGrid() {
  const grid = document.getElementById('picksGrid');
  if (!grid) return;

  if (!isUserLoggedIn()) {
    grid.innerHTML = `
      <div style="grid-column: 1/-1; max-width: 440px; margin: 24px auto; text-align: center; background: #111827; border: 1px solid rgba(59,130,246,0.45); border-radius: 20px; padding: 32px 24px;">
        <div style="font-size: 34px; margin-bottom: 10px;">🔒</div>
        <h3 style="font-family: var(--font-heading); font-size: 22px; color: #fff; text-transform: uppercase; margin: 0 0 8px 0;">Grimaldi Bets Login</h3>
        <p style="color: var(--text-muted); font-size: 14px; line-height: 1.5; margin: 0 0 18px 0;">
          Stories and the live scoreboard are free. Sign in to see tennis predictions.
        </p>
        <button onclick="window.openGrimaldiAuthModal()" style="padding: 12px 22px; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; font-weight: 800; font-size: 13px; border: none; border-radius: 24px; cursor: pointer; text-transform: uppercase;">
          Sign In
        </button>
      </div>
    `;
    return;
  }

  const visible = tennisPicks || [];

  if (visible.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No Tennis / WTA / ITF picks in Ai Grimaldi Bets yet. Run a tennis prediction on <a href="https://ai.grimaldi.tv/" target="_blank" rel="noopener" style="color:var(--electric-blue);font-weight:700;">ai.grimaldi.tv</a> and it will land here automatically.</div>`;
    return;
  }

  grid.innerHTML = visible.map((p) => {
    const resClass = (p.result || '').toLowerCase();
    const isFiftyFifty = /^\s*50\s*\/\s*50\s*$/i.test(String(p.pickedWinner || ''));
    const conf = isFiftyFifty ? 50 : (p.confidence || 75);
    const leagueLabel = pickLeagueKey(p);

    const formattedNotes = (cleanPickNotes(p.notes) || 'Monte Carlo statistical model advantage.')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    const winnerLabel = isFiftyFifty ? '50/50 — no side' : p.pickedWinner;
    const pickKind = isFiftyFifty ? 'SAM read' : 'Pick';
    return `
      <details class="pick-card">
        <summary>
          <div class="pick-summary-top">
            <span class="pick-league-tag">${escapeHtml(leagueLabel)}</span>
            <span class="pick-result-badge ${resClass}">${escapeHtml(p.result || 'Pending')}</span>
          </div>
          <div class="pick-summary-main">
            <h3 class="pick-matchup">${escapeHtml(p.matchup)}</h3>
            <div class="pick-summary-meta">${pickKind}: <strong>${escapeHtml(winnerLabel)}</strong> · ${conf}%</div>
          </div>
          <span class="pick-expand-hint">Analysis</span>
        </summary>
        <div class="pick-card-body">
          <div class="confidence-bar-wrapper">
            <div class="confidence-label-row">
              <span>Win probability</span>
              <span><strong>${conf}%</strong></span>
            </div>
            <div class="confidence-bar-bg">
              <div class="confidence-bar-fill" style="width: ${conf}%;"></div>
            </div>
          </div>
          <div class="pick-notes">${formattedNotes}</div>
        </div>
      </details>
    `;
  }).join('');
}

function renderScoreboard() {
  const grid = document.getElementById('scoreboardGrid');
  if (!grid) return;

  const games = (TENNIS_DATA.upcomingMatches || []).filter(g => {
    if (activeBoardLeague === 'all') return true;
    return g.league === activeBoardLeague;
  });

  if (!games.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">🎾 Loading ESPN ATP &amp; WTA scoreboard...</div>`;
    return;
  }

  grid.innerHTML = games.map(g => `
    <div class="game-card">
      <div class="game-header">
        <span>🎾 ${escapeHtml(g.league)} · ${escapeHtml(g.tournament)}</span>
        <span class="game-status-badge">${escapeHtml(g.time)}</span>
      </div>
      <div class="game-teams">
        <div class="game-team-row">
          <div class="game-team-info">
            <span class="team-name-text">${escapeHtml(g.p1.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.p1.score))}</span>
        </div>
        <div class="game-team-row">
          <div class="game-team-info">
            <span class="team-name-text">${escapeHtml(g.p2.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.p2.score))}</span>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-dim); text-align: center;">📍 ${escapeHtml(g.venue)} · ${escapeHtml(g.date)}</div>
    </div>
  `).join('');
}

function renderLiveScoreboardCards(games) {
  const grid = document.getElementById('scoreboardGrid');
  if (!grid || games.length === 0) return;

  const filtered = games.filter(g => activeBoardLeague === 'all' || g.league === activeBoardLeague);
  if (!filtered.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No ${escapeHtml(activeBoardLeague)} matches on the board right now.</div>`;
    return;
  }

  grid.innerHTML = filtered.slice(0, 24).map(g => `
    <div class="game-card">
      <div class="game-header">
        <span>🎾 ${escapeHtml(g.league)} · ${escapeHtml(g.tournament)}</span>
        <span class="game-status-badge">${g.isLive ? '🔴 LIVE' : escapeHtml(g.status)}</span>
      </div>
      <div class="game-teams">
        <div class="game-team-row">
          <div class="game-team-info">
            <img src="${g.p1.logo}" class="team-logo-small" onerror="this.style.display='none'">
            <span class="team-name-text">${escapeHtml(g.p1.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.p1.score))}</span>
        </div>
        <div class="game-team-row">
          <div class="game-team-info">
            <img src="${g.p2.logo}" class="team-logo-small" onerror="this.style.display='none'">
            <span class="team-name-text">${escapeHtml(g.p2.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.p2.score))}</span>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-dim); text-align: center;">📍 ${escapeHtml(g.venue)}</div>
    </div>
  `).join('');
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
window.escapeHtml = escapeHtml;

window.isGrimaldiVip = function() {
  return isUserLoggedIn();
};

window.checkSiteGate = function() {
  try {
    const gate = document.getElementById('fullSiteAuthGate');
    if (gate) gate.style.display = 'none';
    const main = document.querySelector('main') || document.querySelector('.main-content');
    if (main) {
      main.style.filter = 'none';
      main.style.pointerEvents = 'auto';
      main.style.userSelect = 'auto';
    }
    document.body.style.overflow = '';

    const drawerAuthContainer = document.getElementById('drawerAuthContainer');
    if (!drawerAuthContainer) return;

    if (isUserLoggedIn()) {
      const user = localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber') || 'Subscriber';
      drawerAuthContainer.innerHTML = `
        <div style="font-size:13px; color:#9ca3af; margin-bottom:10px; text-align:center; font-family:system-ui, -apple-system, sans-serif;">Logged in as <strong style="color:#60a5fa; font-weight:700;">${escapeHtml(user)}</strong></div>
        <button style="width:100%; padding:14px 20px; background:rgba(220,38,38,0.1); border:1px solid #dc2626; color:#ef4444; font-family:'Oswald', 'Anton', Impact, sans-serif; font-weight:800; font-size:16px; letter-spacing:0.08em; text-transform:uppercase; border-radius:14px; cursor:pointer; transition:all 0.2s ease;" onclick="window.grimaldiSignOut()">SIGN OUT</button>
      `;
    } else {
      drawerAuthContainer.innerHTML = `
        <button style="width:100%; padding:14px 20px; background:rgba(59,130,246,0.1); border:1px solid #3b82f6; color:#3b82f6; font-family:'Oswald', 'Anton', Impact, sans-serif; font-weight:800; font-size:16px; letter-spacing:0.08em; text-transform:uppercase; border-radius:14px; cursor:pointer; transition:all 0.2s ease;" onclick="window.openGrimaldiAuthModal()">SIGN IN</button>
      `;
    }
  } catch (gateErr) {
    console.warn('Error in checkSiteGate:', gateErr);
  }
};

window.handleGateSignIn = async function(e) {
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
  }
  const input = document.getElementById('gateAuthInput') || document.getElementById('grimaldiAuthInput');
  const passInput = document.getElementById('gateAuthPassword') || document.getElementById('grimaldiAuthPassword');
  const errDiv = document.getElementById('gateAuthError') || document.getElementById('grimaldiAuthError');
  const btn = document.getElementById('gateAuthSubmitBtn') || document.getElementById('grimaldiAuthSubmitBtn');

  const val = (input ? input.value : "").trim();
  const pass = (passInput ? passInput.value : "").trim();
  if (!val || !pass) {
    if (errDiv) {
      errDiv.textContent = "❌ Please enter both your username/email and password.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Access Site"; }
    return false;
  }

  if (btn) { btn.disabled = true; btn.textContent = "Verifying..."; }
  if (errDiv) errDiv.style.display = 'none';

  try {
    const res = await fetch('https://ai.grimaldi.tv/api/verify-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: val, password: pass })
    });
    const data = await res.json();
    if (!data || !data.ok || !data.sportsAccess) {
      if (errDiv) {
        errDiv.textContent = "❌ " + ((data && data.error) || "Premium VIP is required for GRIMALDI.TV Sports.");
        errDiv.style.display = 'block';
      }
      if (btn) { btn.disabled = false; btn.textContent = "Sign In & Access Site"; }
      return false;
    }
    const matchedName = data.email || data.username || val;
    try {
      localStorage.setItem('dgp_subscriber_email', matchedName);
      localStorage.setItem('grimaldi_subscriber', matchedName);
      localStorage.setItem('samSportsAccess', 'yes');
      storeSportsUntil(data);
      localStorage.setItem('samPremiumAccess', 'yes');
      localStorage.setItem('grimaldi_vip_subscriber', 'true');
    } catch (lsErr) {}

    try {
      const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
      document.cookie = "grimaldi_sub=" + encodeURIComponent(matchedName) + "; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
      document.cookie = "dgp_subscriber_email=" + encodeURIComponent(matchedName) + "; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
      document.cookie = "samSportsAccess=yes; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
      document.cookie = "samPremiumAccess=yes; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
    } catch (ckErr) {}

    const gate = document.getElementById('fullSiteAuthGate');
    if (gate) {
      gate.style.display = 'none';
      gate.style.visibility = 'hidden';
      gate.style.opacity = '0';
      gate.style.pointerEvents = 'none';
    }
    const modal = document.getElementById('grimaldiAuthModal');
    if (modal) modal.style.display = 'none';

    const main = document.querySelector('main') || document.querySelector('.main-content') || document.body;
    if (main && main !== document.body) {
      main.style.filter = 'none';
      main.style.pointerEvents = 'auto';
      main.style.userSelect = 'auto';
    }
    document.body.style.overflow = '';

    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Access Site"; }
    window.checkSiteGate();
    renderPicksDashboardAndGrid();
  } catch (err) {
    console.error('Sign in processing error:', err);
    if (errDiv) {
      errDiv.textContent = "❌ Sign in error. Please try again.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Access Site"; }
  }
  return false;
};

window.handleGrimaldiSignIn = window.handleGateSignIn;

window.openGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'flex';
};

window.closeGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'none';
};

window.grimaldiSignOut = function() {
  try {
    localStorage.removeItem('dgp_subscriber_email');
    localStorage.removeItem('grimaldi_subscriber');
    localStorage.removeItem('samPremiumAccess');
    localStorage.removeItem('samSportsAccess');
    localStorage.removeItem('grimaldi_vip_subscriber');

    const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
    document.cookie = "grimaldi_sub=; Max-Age=0; Path=/; " + domainStr;
    document.cookie = "dgp_subscriber_email=; Max-Age=0; Path=/; " + domainStr;
    document.cookie = "samPremiumAccess=; Max-Age=0; Path=/; " + domainStr;
    document.cookie = "samSportsAccess=; Max-Age=0; Path=/; " + domainStr;
  } catch(e) {}

  window.checkSiteGate();
  window.location.reload();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initApp();
    window.checkSiteGate();
    refreshSportsAccess();
  });
} else {
  initApp();
  window.checkSiteGate();
  refreshSportsAccess();
}
setInterval(window.checkSiteGate, 1000);
