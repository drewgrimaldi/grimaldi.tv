/**
 * basketball.grimaldi.tv - same shell as football/mlb/tennis/ufc/wnba.
 * SSO paywall, Airtable picks (NBA + NCAAB), ESPN boards, ESPN-only RSS.
 */

window.toggleGrimaldiMenu = function(open) {
  const drawer = document.getElementById('grimaldiMenuDrawer');
  const backdrop = document.getElementById('grimaldiMenuBackdrop');
  if (drawer && backdrop) {
    if (open === true) {
      drawer.style.left = '0px';
      drawer.classList.add('open');
      backdrop.style.display = 'block';
      document.body.style.overflow = 'hidden';
    } else {
      drawer.style.left = '-320px';
      drawer.classList.remove('open');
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
let activePicksResult = 'all';
let activePicksLeague = 'all';
let activeScoreLeague = 'all';
let activeStandingsLeague = 'NBA';
let basketballPicks = [];
let liveGamesCache = [];

function pickLeagueKey(pick) {
  const leagueKey = String(pick?.league || '').toUpperCase();
  if (leagueKey.includes('WNBA')) return 'WNBA';
  if (/NCAAB|CBB|NCAAM|COLLEGE BASKETBALL|NCAA MENS BASKETBALL|NCAA BASKETBALL/.test(leagueKey)) return 'NCAAB';
  if (leagueKey === 'NBA' || /\bNBA\b/.test(leagueKey)) return 'NBA';
  return leagueKey || 'BASKETBALL';
}

function initApp() {
  initNavigation();
  renderNewsStories();
  renderScoreboard();
  fetchGrimaldiBasketballPicks();
  fetchLiveESPNData();
  fetchRssFeedData(activeRssFeed);
  fetchStandings();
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
          fetchGrimaldiBasketballPicks();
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

  document.querySelectorAll('[data-picks-result]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-picks-result]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activePicksResult = chip.getAttribute('data-picks-result') || 'all';
      renderPicksDashboardAndGrid();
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

  document.querySelectorAll('[data-score-league]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-score-league]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeScoreLeague = chip.getAttribute('data-score-league') || 'all';
      renderScoreboard();
    });
  });

  document.querySelectorAll('[data-standings-league]').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('[data-standings-league]').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeStandingsLeague = chip.getAttribute('data-standings-league') || 'NBA';
      fetchStandings();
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

async function fetchLiveESPNData() {
  try {
    let events = [];
    try {
      const [nbaRes, ncaabRes] = await Promise.allSettled([
        fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?cb=${Date.now()}`),
        fetch(`https://site.api.espn.com/apis/site/v2/sports/basketball/mens-college-basketball/scoreboard?cb=${Date.now()}`)
      ]);
      if (nbaRes.status === 'fulfilled' && nbaRes.value.ok) {
        const nbaData = await nbaRes.value.json();
        if (Array.isArray(nbaData.events)) events.push(...nbaData.events.map(e => ({ ...e, league: 'NBA' })));
      }
      if (ncaabRes.status === 'fulfilled' && ncaabRes.value.ok) {
        const ncaabData = await ncaabRes.value.json();
        if (Array.isArray(ncaabData.events)) events.push(...ncaabData.events.map(e => ({ ...e, league: 'NCAAB' })));
      }
    } catch (e) {}

    if (!events.length) {
      const proxy = await fetch('/api/scores');
      if (proxy.ok) {
        const data = await proxy.json();
        events = Array.isArray(data.events) ? data.events : [];
      }
    }

    if (!events.length) return;

    const parsed = events.map(mapEspnGame).filter(Boolean);
    liveGamesCache = parsed;
    renderLiveScoreboardCards(parsed);
    updateTickerWithLiveGames(parsed);
  } catch (err) {
    console.warn('Live ESPN basketball API warning:', err);
  }
}

function mapEspnGame(event) {
  const comp = event.competitions && event.competitions[0];
  const competitors = (comp && comp.competitors) || [];
  if (competitors.length < 2) return null;

  const home = competitors.find(c => c.homeAway === 'home') || competitors[0];
  const away = competitors.find(c => c.homeAway === 'away') || competitors[1];
  const statusText = event.status?.type?.detail || event.status?.type?.shortDetail || 'Scheduled';
  const isLive = event.status?.type?.state === 'in';
  const league = event.league || (String(event.leagues?.[0]?.abbreviation || '').toUpperCase().includes('NCA') ? 'NCAAB' : 'NBA');
  const fallbackLogo = league === 'NCAAB'
    ? 'https://a.espncdn.com/i/teamlogos/ncaa/500/ncaa.png'
    : 'https://a.espncdn.com/i/teamlogos/leagues/500/nba.png';

  return {
    id: event.id,
    league,
    title: `${away?.team?.displayName || 'Away'} vs ${home?.team?.displayName || 'Home'}`,
    venue: comp?.venue?.fullName || 'Arena',
    time: statusText,
    date: new Date(event.date || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    home: {
      name: home?.team?.displayName || 'Home',
      score: home?.score || '-',
      logo: home?.team?.logo || fallbackLogo
    },
    away: {
      name: away?.team?.displayName || 'Away',
      score: away?.score || '-',
      logo: away?.team?.logo || fallbackLogo
    },
    status: statusText,
    isLive
  };
}

async function fetchRssFeedData(feedType) {
  try {
    const res = await fetch(`/api/rss-stories?feed=${encodeURIComponent(feedType || 'all')}&cb=${Date.now()}`);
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
      if (!titleKey || titleKey === "untitled" || seen.has(key)) return;
      seen.add(key);
      rssStories.push({
        id: item.id || `rss-${feedType}-${idx}`,
        title: item.title,
        category: item.category || 'NBA',
        date: item.date,
        timestamp: item.timestamp || Date.now(),
        readTime: item.readTime || '3 min read',
        author: item.author || 'Basketball Feed',
        summary: item.summary || item.title,
        image: item.image || 'https://a.espncdn.com/i/teamlogos/leagues/500/nba.png',
        featured: rssStories.length === 0,
        content: item.content || `<p>${item.summary || item.title}</p>`
      });
    });

    BASKETBALL_DATA.stories = [
      ...rssStories,
      ...BASKETBALL_DATA.stories.filter(s => !String(s.id).startsWith('rss-') && !String(s.id).startsWith('espn-') && !String(s.id).startsWith('fallback-'))
    ];
    if (!BASKETBALL_DATA.stories.length) BASKETBALL_DATA.stories = rssStories;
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
    html += `<div class="ticker-item"><span class="ticker-tag">${g.isLive ? 'LIVE' : escapeHtml(g.league)}:</span> <strong>${escapeHtml(g.title)}</strong> — ${escapeHtml(g.time)}</div>`;
  });
  html += `<div class="ticker-item"><span class="ticker-tag">GRIMALDI BETS:</span> <strong>Live NBA and NCAAB picks connected to Airtable</strong></div>`;
  tickerContent.innerHTML = html;
}

function renderNewsStories() {
  const grid = document.getElementById('storiesGrid');
  if (!grid) return;

  let filtered = BASKETBALL_DATA.stories;

  if (activeCategory !== 'All') {
    filtered = filtered.filter(s => {
      const cat = (s.category || '').toLowerCase();
      const title = (s.title || '').toLowerCase();
      const summary = (s.summary || '').toLowerCase();
      const key = activeCategory.toLowerCase();
      if (key === 'live') return cat.includes('live') || cat.includes('breaking') || title.includes('live');
      if (key === 'ncaab') return cat.includes('ncaab') || cat.includes('college') || title.includes('college');
      return cat.includes(key) || title.includes(key) || summary.includes(key);
    });
  }

  if (searchQuery) {
    filtered = filtered.filter(s =>
      (s.title || '').toLowerCase().includes(searchQuery) ||
      (s.summary || '').toLowerCase().includes(searchQuery)
    );
  }

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No basketball stories match your search filter.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(s => `
    <div class="story-card" onclick="window.openStoryModal('${s.id}')">
      <div class="story-img-wrapper">
        <img src="${s.image}" alt="${escapeHtml(s.title)}" class="story-img" onerror="this.src='https://a.espncdn.com/i/teamlogos/leagues/500/nba.png'">
        <span class="story-category-tag">${escapeHtml(s.category)}</span>
      </div>
      <div class="story-content">
        <div class="story-meta">
          <span>${escapeHtml(s.date)}</span>
          <span>•</span>
          <span>${escapeHtml(s.readTime)}</span>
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
  const story = BASKETBALL_DATA.stories.find(s => s.id === storyId);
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

function sortPicksWithPendingTop(picksList) {
  return [...picksList].sort((a, b) => {
    const aPending = (a.result || '').toLowerCase() === 'pending';
    const bPending = (b.result || '').toLowerCase() === 'pending';
    if (aPending && !bPending) return -1;
    if (!aPending && bPending) return 1;
    return new Date(b.placedDate || b.eventDate || 0) - new Date(a.placedDate || a.eventDate || 0);
  });
}

async function fetchGrimaldiBasketballPicks() {
  const picksGrid = document.getElementById('picksGrid');
  if (!picksGrid) return;

  picksGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Connecting to Grimaldi Bets (NBA / NCAAB)...</div>`;

  try {
    const res = await fetch('/api/basketball-picks');
    if (res.ok) {
      const data = await res.json();
      if (data && data.picks && data.picks.length > 0) {
        basketballPicks = sortPicksWithPendingTop(data.picks).slice(0, 40);
        renderPicksDashboardAndGrid();
        return;
      }
    }
  } catch (err) {
    console.warn('Error fetching /api/basketball-picks:', err);
  }

  basketballPicks = sortPicksWithPendingTop(BASKETBALL_DATA.fallbackPicks || []).slice(0, 40);
  renderPicksDashboardAndGrid();
}

function renderPicksDashboardAndGrid() {
  const grid = document.getElementById('picksGrid');
  const filterBar = document.getElementById('picksFilterBar');
  if (!grid) return;

  if (!isUserLoggedIn()) {
    if (filterBar) filterBar.style.display = 'none';
    grid.innerHTML = `
      <div style="grid-column: 1/-1; max-width: 440px; margin: 24px auto; text-align: center; background: #111827; border: 1px solid rgba(59,130,246,0.45); border-radius: 20px; padding: 32px 24px;">
        <h3 style="font-family: var(--font-heading); font-size: 22px; color: #fff; text-transform: uppercase; margin: 0 0 8px 0;">Grimaldi Bets Login</h3>
        <p style="color: var(--text-muted); font-size: 14px; line-height: 1.5; margin: 0 0 18px 0;">
          Stories, scores, and standings are free. Sign in to see NBA and NCAAB predictions.
        </p>
        <button onclick="window.openGrimaldiAuthModal()" style="padding: 12px 22px; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; font-weight: 800; font-size: 13px; border: none; border-radius: 24px; cursor: pointer; text-transform: uppercase;">
          Sign In
        </button>
      </div>
    `;
    return;
  }

  if (filterBar) filterBar.style.display = '';

  const visible = (basketballPicks || []).filter((pick) => {
    if (activePicksLeague !== 'all' && pickLeagueKey(pick) !== activePicksLeague) return false;
    if (activePicksResult === 'all') return true;
    return String(pick.result || '').toLowerCase() === activePicksResult.toLowerCase();
  });

  if (visible.length === 0) {
    const empty = activePicksLeague === 'NCAAB'
      ? 'No NCAAB picks in Airtable yet. College games will show here automatically when SAM logs them.'
      : 'No basketball picks in Airtable yet. Run an NBA or NCAAB prediction on <a href="https://ai.grimaldi.tv/" target="_blank" rel="noopener" style="color:var(--electric-blue);font-weight:700;">ai.grimaldi.tv</a> and it will land here automatically.';
    grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">${empty}</div>`;
    return;
  }

  grid.innerHTML = visible.map((p) => {
    const resClass = (p.result || '').toLowerCase();
    const conf = p.confidence || 75;
    const leagueLabel = pickLeagueKey(p);
    const formattedNotes = (p.notes || 'Monte Carlo statistical model advantage.')
      .split('---ODDSLINE---')[0]
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');

    return `
      <details class="pick-card">
        <summary>
          <div class="pick-summary-top">
            <span class="pick-league-tag">${escapeHtml(leagueLabel)}</span>
            <span class="pick-result-badge ${resClass}">${escapeHtml(p.result || 'Pending')}</span>
          </div>
          <div class="pick-summary-main">
            <h3 class="pick-matchup">${escapeHtml(p.matchup)}</h3>
            <div class="pick-summary-meta">Pick: <strong>${escapeHtml(p.pickedWinner)}</strong> · ${conf}%</div>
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
  if (liveGamesCache.length) {
    renderLiveScoreboardCards(liveGamesCache);
    return;
  }
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">Loading ESPN basketball scoreboard...</div>`;
}

function renderLiveScoreboardCards(games) {
  const grid = document.getElementById('scoreboardGrid');
  if (!grid) return;

  const visible = games.filter(g => activeScoreLeague === 'all' || g.league === activeScoreLeague);

  if (!visible.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--text-muted);">No ${activeScoreLeague === 'all' ? 'NBA or NCAAB' : activeScoreLeague} games on the ESPN board right now.</div>`;
    return;
  }

  grid.innerHTML = visible.slice(0, 24).map(g => `
    <div class="game-card">
      <div class="game-header">
        <span>${escapeHtml(g.league)} · ${escapeHtml(g.date)}</span>
        <span class="game-status-badge">${g.isLive ? 'LIVE' : escapeHtml(g.status)}</span>
      </div>
      <div class="game-teams">
        <div class="game-team-row">
          <div class="game-team-info">
            <img src="${g.away.logo}" class="team-logo-small" onerror="this.style.display='none'">
            <span class="team-name-text">${escapeHtml(g.away.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.away.score))}</span>
        </div>
        <div class="game-team-row">
          <div class="game-team-info">
            <img src="${g.home.logo}" class="team-logo-small" onerror="this.style.display='none'">
            <span class="team-name-text">${escapeHtml(g.home.name)}</span>
          </div>
          <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${escapeHtml(String(g.home.score))}</span>
        </div>
      </div>
      <div style="font-size: 12px; color: var(--text-dim); text-align: center;">${escapeHtml(g.venue)}</div>
    </div>
  `).join('');
}

function statValue(stats, names) {
  const list = stats || [];
  for (const name of names) {
    const hit = list.find(s => String(s.name || '').toLowerCase() === name.toLowerCase() || String(s.abbreviation || '').toLowerCase() === name.toLowerCase());
    if (hit && (hit.displayValue || hit.value !== undefined)) return hit.displayValue || String(hit.value);
  }
  return '-';
}

async function fetchStandings() {
  const wrap = document.getElementById('standingsWrap');
  if (!wrap) return;
  const league = activeStandingsLeague === 'NCAAB' ? 'ncaab' : 'nba';

  try {
    let data = null;
    const espnPath = league === 'ncaab' ? 'basketball/mens-college-basketball' : 'basketball/nba';
    try {
      const res = await fetch(`https://site.api.espn.com/apis/v2/sports/${espnPath}/standings?cb=${Date.now()}`);
      if (res.ok) data = await res.json();
    } catch (e) {}

    if (!data) {
      const proxy = await fetch(`/api/standings?league=${league}`);
      if (proxy.ok) data = await proxy.json();
    }

    const groups = data && Array.isArray(data.children) ? data.children : [];
    if (!groups.length) {
      wrap.innerHTML = `<div class="standings-card"><div class="standings-header">${activeStandingsLeague} standings are not available right now.</div></div>`;
      return;
    }

    wrap.innerHTML = groups.map(group => {
      const entries = (group.standings && group.standings.entries) || [];
      const rows = entries.slice(0, 20).map((entry, idx) => {
        const team = entry.team || {};
        const logo = (team.logos && team.logos[0] && team.logos[0].href) || '';
        const stats = entry.stats || [];
        const record = statValue(stats, ['overall', 'wins']) !== '-'
          ? `${statValue(stats, ['wins', 'w'])}-${statValue(stats, ['losses', 'l'])}`
          : statValue(stats, ['record', 'overall']);
        return `<tr>
          <td>${idx + 1}</td>
          <td class="team-cell">${logo ? `<img src="${logo}" alt="">` : ''}${escapeHtml(team.displayName || team.name || 'Team')}</td>
          <td>${escapeHtml(record)}</td>
          <td>${escapeHtml(statValue(stats, ['winpercent', 'winPct', 'pct']))}</td>
          <td>${escapeHtml(statValue(stats, ['gamesbehind', 'gb']))}</td>
          <td>${escapeHtml(statValue(stats, ['streak', 'strk']))}</td>
          <td>${escapeHtml(statValue(stats, ['avgpointsfor', 'ppg', 'pointsfor']))}</td>
        </tr>`;
      }).join('');

      return `
        <div class="standings-card">
          <div class="standings-header">${escapeHtml(group.name || activeStandingsLeague)}</div>
          <table class="standings-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Team</th>
                <th>W-L</th>
                <th>PCT</th>
                <th>GB</th>
                <th>STRK</th>
                <th>PPG</th>
              </tr>
            </thead>
            <tbody>${rows || `<tr><td colspan="7">No standings in this group.</td></tr>`}</tbody>
          </table>
        </div>
      `;
    }).join('');
  } catch (err) {
    console.warn('Standings error:', err);
    wrap.innerHTML = `<div class="standings-card"><div class="standings-header">${activeStandingsLeague} standings are not available right now.</div></div>`;
  }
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
      errDiv.textContent = "Please enter both your username/email and password.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Unlock All"; }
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
        errDiv.textContent = ((data && data.error) || "Premium VIP is required for GRIMALDI.TV Sports.");
        errDiv.style.display = 'block';
      }
      if (btn) { btn.disabled = false; btn.textContent = "Sign In & Unlock All"; }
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

    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Unlock All"; }
    window.checkSiteGate();
    renderPicksDashboardAndGrid();
  } catch (err) {
    console.error('Sign in processing error:', err);
    if (errDiv) {
      errDiv.textContent = "Sign in error. Please try again.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Unlock All"; }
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
    localStorage.removeItem('grimaldi_vip_subscriber');

    const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
    document.cookie = "grimaldi_sub=; Max-Age=0; Path=/; " + domainStr;
    document.cookie = "dgp_subscriber_email=; Max-Age=0; Path=/; " + domainStr;
    document.cookie = "samPremiumAccess=; Max-Age=0; Path=/; " + domainStr;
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
