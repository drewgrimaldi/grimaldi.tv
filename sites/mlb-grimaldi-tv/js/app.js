/**
 * MLB.GRIMALDI.TV - Main Application Logic & Monte Carlo Simulation Engine
 * Integrates Live ESPN MLB API, Multi-RSS News Feeds, and Airtable Ai Grimaldi Bets
 */

// Universal Menu Drawer toggle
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

function todayEtDate() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}
function storeSportsUntil(data) {
  if (data && data.lifetime) localStorage.setItem('samSportsUntil', '9999-12-31');
  else if (data && data.premiumUntil) localStorage.setItem('samSportsUntil', String(data.premiumUntil).slice(0, 10));
}
window.isGrimaldiVip = function() {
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
  } catch (err) {
    return false;
  }
};
async function refreshSportsAccess() {
  const ident = localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber') || '';
  if (!ident && !window.isGrimaldiVip()) return;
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
      return;
    }
    storeSportsUntil(data);
  } catch (e) {}
}

window.openGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'flex';
};

window.closeGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'none';
};

window.handleGrimaldiSignIn = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
  const input = document.getElementById('grimaldiAuthInput');
  const passInput = document.getElementById('grimaldiAuthPassword');
  const errDiv = document.getElementById('grimaldiAuthError');
  const btn = document.getElementById('grimaldiAuthSubmitBtn');

  const val = (input ? input.value : "").trim();
  const pass = (passInput ? passInput.value : "").trim();
  if (!val || !pass) {
    if (errDiv) {
      errDiv.textContent = "❌ Please enter both your username/email and password.";
      errDiv.style.display = 'block';
    }
    return;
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

    if (data && data.ok && data.sportsAccess) {
      const matchedName = data.username || data.email || val;
      localStorage.setItem('dgp_subscriber_email', matchedName);
      localStorage.setItem('samSportsAccess', 'yes');
      storeSportsUntil(data);
      localStorage.setItem('samPremiumAccess', 'true');
      localStorage.setItem('grimaldi_subscriber', matchedName);
      localStorage.setItem('patriot_subscriber', 'true');

      const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
      document.cookie = "dgp_subscriber_email=" + encodeURIComponent(matchedName) + "; path=/; " + domainStr + "max-age=31536000; SameSite=Lax";
      document.cookie = "grimaldi_sub=" + encodeURIComponent(matchedName) + "; path=/; " + domainStr + "max-age=31536000; SameSite=Lax";
      document.cookie = "samSportsAccess=yes; path=/; " + domainStr + "max-age=31536000; SameSite=Lax";
      document.cookie = "samPremiumAccess=yes; path=/; " + domainStr + "max-age=31536000; SameSite=Lax";

      window.closeGrimaldiAuthModal();
      window.location.reload();
    } else {
      if (errDiv) {
        errDiv.textContent = "❌ " + (data.error || "Invalid username/email or password.");
        errDiv.style.display = 'block';
      }
      if (btn) { btn.disabled = false; btn.textContent = "Sign In"; }
    }
  } catch (fetchErr) {
    console.warn('Auth error:', fetchErr);
    if (errDiv) {
      errDiv.textContent = "❌ Connection error. Please try again.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; btn.textContent = "Sign In"; }
  }
};

// State variables
let activeTab = 'stories';
let activeCategory = 'All';
let searchQuery = '';
let selectedTeam1Id = 'nyy';
let selectedTeam2Id = 'bos';
let activeRssFeed = 'espn';
let mlbPicks = [];

function initApp() {
  initNavigation();
  renderNewsStories();
  renderScoreboard();
  fetchGrimaldiMlbPicks();
  fetchLiveESPNData();
  fetchRssFeedData(activeRssFeed);

  // Auto-refresh live scores & news every 2 minutes
  setInterval(fetchLiveESPNData, 120000);
}

  // ==========================================================================
  // NAVIGATION & TAB SYSTEM
  // ==========================================================================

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
          if (pane.id === `tab-${target}`) {
            pane.classList.add('active');
          }
        });

        activeTab = target;
        if (target === 'picks') {
          if (!window.isGrimaldiVip()) {
            renderPicksDashboardAndGrid();
            window.openGrimaldiAuthModal();
          } else {
            fetchGrimaldiMlbPicks();
          }
        }
      });
    });

    // Category filters for news
    const chips = document.querySelectorAll('.filter-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCategory = chip.getAttribute('data-category') || 'All';
        renderNewsStories();
      });
    });

    // Search bar listener
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.toLowerCase().trim();
        renderNewsStories();
      });
    }

    // RSS Feed Switcher listener
    const rssSelect = document.getElementById('rssFeedSelect');
    if (rssSelect) {
      rssSelect.addEventListener('change', (e) => {
        activeRssFeed = e.target.value;
        fetchRssFeedData(activeRssFeed);
      });
    }
  }

  // ==========================================================================
  // LIVE ESPN MLB DATA & RSS FEED SYNC ENGINE
  // ==========================================================================

  async function fetchLiveESPNData() {
    try {
      console.log('🔄 Fetching live MLB news and scoreboard from ESPN API...');

      // 1. Fetch ESPN MLB Scoreboard
      const scoreRes = await fetch(`https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard?cb=${Date.now()}`);
      if (scoreRes.ok) {
        const scoreData = await scoreRes.json();
        if (scoreData && scoreData.events) {
          parseAndMergeLiveGames(scoreData.events);
        }
      }

      // Full-text news is loaded separately via /api/rss-stories so the modal
      // gets the complete article instead of a one-line ESPN blurb.
    } catch (err) {
      console.warn('Live ESPN MLB API warning:', err);
    }
  }

  async function fetchRssFeedData(feedType) {
    try {
      const res = await fetch(`/api/rss-stories?feed=${encodeURIComponent(feedType || 'espn')}`);
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !Array.isArray(data.stories) || data.stories.length === 0) return;

      const rssStories = data.stories.map((item, idx) => ({
        id: item.id || `rss-${feedType}-${idx}`,
        title: item.title,
        category: item.category || (feedType === 'trade-rumors' ? 'Trade Rumors' : 'RSS News Feed'),
        date: item.date,
        timestamp: item.timestamp || Date.now(),
        readTime: item.readTime || '3 min read',
        author: item.author || 'MLB Feed',
        summary: item.summary || item.title,
        image: item.image || 'https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png',
        featured: idx === 0,
        content: item.content || `<p>${item.summary || item.title}</p>`
      }));

      MLB_DATA.stories = [...rssStories, ...MLB_DATA.stories.filter(s => !String(s.id).startsWith('rss-') && !String(s.id).startsWith('espn-'))];
      renderNewsStories();
    } catch (err) {
      console.warn('RSS Feed Fetch error:', err);
    }
  }

  function parseAndMergeLiveNews(articles) {
    const liveArticles = articles.map((art, idx) => {
      const imgUrl = (art.images && art.images[0] && art.images[0].url) ? art.images[0].url : 'https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png';
      const artDate = new Date(art.published);
      return {
        id: `espn-mlb-${art.id || idx}`,
        title: art.headline,
        category: 'Live Breaking',
        date: artDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        timestamp: artDate.getTime(),
        readTime: '3 min read',
        author: art.byline || 'ESPN MLB',
        summary: art.description || art.headline,
        image: imgUrl,
        featured: idx === 0,
        content: `
          <p class="lead">${art.description || art.headline}</p>
          <p>${art.story || 'Stay tuned to mlb.grimaldi.tv for real-time coverage on this developing MLB story.'}</p>
          ${art.links && art.links.web ? `<p><a href="${art.links.web.href}" target="_blank" style="color: var(--electric-blue); font-weight:700;">Read complete coverage on ESPN →</a></p>` : ''}
        `
      };
    });

    liveArticles.forEach(lArt => {
      const existingIdx = MLB_DATA.stories.findIndex(s => s.id === lArt.id);
      if (existingIdx >= 0) {
        MLB_DATA.stories[existingIdx] = lArt;
      } else {
        MLB_DATA.stories.push(lArt);
      }
    });

    renderNewsStories();
  }

  function parseAndMergeLiveGames(events) {
    const liveGames = events.map(evt => {
      const comp = evt.competitions?.[0];
      const competitors = comp?.competitors || [];
      const home = competitors.find(c => c.homeAway === 'home') || competitors[0];
      const away = competitors.find(c => c.homeAway === 'away') || competitors[1];

      const homeTeamName = home?.team?.displayName || 'Home Team';
      const awayTeamName = away?.team?.displayName || 'Away Team';
      const homeLogo = home?.team?.logo || 'https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png';
      const awayLogo = away?.team?.logo || 'https://a.espncdn.com/i/teamlogos/mlb/500/bos.png';

      const statusText = evt.status?.type?.detail || evt.status?.type?.shortDetail || 'Upcoming';

      return {
        id: `espn-game-${evt.id}`,
        title: `${awayTeamName} @ ${homeTeamName}`,
        venue: comp?.venue?.fullName || 'MLB Stadium',
        time: statusText,
        date: new Date(evt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        homeTeam: { name: homeTeamName, score: home?.score || '0', logo: homeLogo },
        awayTeam: { name: awayTeamName, score: away?.score || '0', logo: awayLogo },
        status: statusText
      };
    });

    renderLiveScoreboardCards(liveGames);
    updateTickerWithLiveGames(liveGames);
  }

  function updateTickerWithLiveGames(games) {
    const tickerContent = document.getElementById('tickerContent');
    if (!tickerContent || games.length === 0) return;

    let html = '';
    games.slice(0, 5).forEach(g => {
      html += `<div class="ticker-item"><span class="ticker-tag">GAME:</span> <strong>${g.title}</strong> — ${g.time}</div>`;
    });
    html += `<div class="ticker-item"><span class="ticker-tag">GRIMALDI BETS:</span> <strong>Live MLB Picks Connected to Airtable</strong></div>`;

    tickerContent.innerHTML = html;
  }

  // ==========================================================================
  // RENDER NEWS STORIES & RSS FEEDS
  // ==========================================================================

  function renderNewsStories() {
    const grid = document.getElementById('storiesGrid');
    if (!grid) return;

    let filtered = MLB_DATA.stories;

    if (activeCategory !== 'All') {
      filtered = filtered.filter(s => s.category.toLowerCase().includes(activeCategory.toLowerCase()));
    }

    if (searchQuery) {
      filtered = filtered.filter(s => 
        s.title.toLowerCase().includes(searchQuery) || 
        s.summary.toLowerCase().includes(searchQuery)
      );
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No MLB stories match your search filter.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(s => `
      <div class="story-card" onclick="window.openStoryModal('${s.id}')">
        <div class="story-img-wrapper">
          <img src="${s.image}" alt="${s.title}" class="story-img" onerror="this.src='https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png'">
          <span class="story-category-tag">${s.category}</span>
        </div>
        <div class="story-content">
          <div class="story-meta">
            <span>📅 ${s.date}</span>
            <span>•</span>
            <span>⏱️ ${s.readTime}</span>
          </div>
          <h3 class="story-title">${s.title}</h3>
          <p class="story-summary">${s.summary}</p>
          <div class="story-footer">
            <span>Read Full Story</span>
            <span>→</span>
          </div>
        </div>
      </div>
    `).join('');
  }

  window.openStoryModal = function(storyId) {
    const story = MLB_DATA.stories.find(s => s.id === storyId);
    if (!story) return;

    const modal = document.getElementById('storyModal');
    const modalBody = document.getElementById('modalStoryBody');
    if (modal && modalBody) {
      modalBody.innerHTML = `
        <span class="hero-badge">${story.category}</span>
        <h2 style="font-family: var(--font-heading); font-size: 28px; margin: 10px 0; color: #fff;">${story.title}</h2>
        <div style="color: var(--text-dim); font-size: 13px; margin-bottom: 16px;">Published ${story.date} by ${story.author}</div>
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

  mlbPicks = [
    // 6 Today's Pending Picks (8/10/2026)
    { id: 'mlb-1', matchup: 'Rangers vs Angels', pickedWinner: 'Los Angeles Angels', confidence: 60, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'Angels ML value play. Pitching matchup advantage & bullpen depth.' },
    { id: 'mlb-2', matchup: 'Brewers vs Padres', pickedWinner: 'San Diego Padres', confidence: 55, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'Padres ML edge at home. Higher OPS vs righties.' },
    { id: 'mlb-3', matchup: 'Rockies vs Diamondbacks', pickedWinner: 'Arizona Diamondbacks', confidence: 67, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'D-Backs run-line advantage. Altitude splits favor Arizona offense.' },
    { id: 'mlb-4', matchup: 'Rays vs Athletics', pickedWinner: 'Athletics', confidence: 55, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'Athletics home dog value. Starting pitcher recent 3-game WHIP metric.' },
    { id: 'mlb-5', matchup: 'Astros vs Giants', pickedWinner: 'San Francisco Giants', confidence: 60, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'Giants ML simulation pick. Oracle Park pitching environment.' },
    { id: 'mlb-6', matchup: 'Royals vs Dodgers', pickedWinner: 'Los Angeles Dodgers', confidence: 91, result: 'Pending', placedDate: '2026-08-10', eventDate: '2026-08-10', league: 'MLB', notes: 'High-confidence Dodgers model pick. 25,000-run Monte Carlo 91% probability.' },

    // 14 Graded Picks (8/9/2026)
    { id: 'mlb-7', matchup: 'Reds vs Nationals', pickedWinner: 'Washington Nationals', confidence: 85, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Nationals ML victory. Strong starting pitching quality start.' },
    { id: 'mlb-8', matchup: 'Blue Jays vs Phillies', pickedWinner: 'Philadelphia Phillies', confidence: 87, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Phillies offensive output. Power hitting vs right-handed starter.' },
    { id: 'mlb-9', matchup: 'Mets vs Pirates', pickedWinner: 'Pittsburgh Pirates', confidence: 67, result: 'Loss', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Pirates ML pick.' },
    { id: 'mlb-10', matchup: 'Braves vs Yankees', pickedWinner: 'New York Yankees', confidence: 65, result: 'Loss', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Yankees ML pick.' },
    { id: 'mlb-11', matchup: 'Angels vs Marlins', pickedWinner: 'Miami Marlins', confidence: 67, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Marlins ML win. 5-3 final score.' },
    { id: 'mlb-12', matchup: 'Cubs vs Royals', pickedWinner: 'Kansas City Royals', confidence: 59, result: 'Loss', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Royals ML pick.' },
    { id: 'mlb-13', matchup: 'Twins vs Brewers', pickedWinner: 'Milwaukee Brewers', confidence: 89, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Brewers high-confidence model win.' },
    { id: 'mlb-14', matchup: 'Guardians vs White Sox', pickedWinner: 'Chicago White Sox', confidence: 65, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'White Sox upset win.' },
    { id: 'mlb-15', matchup: 'Rockies vs Cardinals', pickedWinner: 'St. Louis Cardinals', confidence: 88, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Cardinals dominant home victory.' },
    { id: 'mlb-16', matchup: 'Red Sox vs Astros', pickedWinner: 'Boston Red Sox', confidence: 72, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Red Sox ML victory at Minute Maid Park.' },
    { id: 'mlb-17', matchup: 'Orioles vs Rays', pickedWinner: 'Baltimore Orioles', confidence: 81, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Orioles divisional victory.' },
    { id: 'mlb-18', matchup: 'Tigers vs Athletics', pickedWinner: 'Detroit Tigers', confidence: 76, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Tigers pitching shutout.' },
    { id: 'mlb-19', matchup: 'Mariners vs Rangers', pickedWinner: 'Seattle Mariners', confidence: 63, result: 'Loss', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Mariners ML pick.' },
    { id: 'mlb-20', matchup: 'Padres vs Diamondbacks', pickedWinner: 'San Diego Padres', confidence: 70, result: 'Win', placedDate: '2026-08-09', eventDate: '2026-08-09', league: 'MLB', notes: 'Padres NL West victory.' }
  ];

  function sortMlbPicksWithPendingTop(picksList) {
    return [...picksList].sort((a, b) => {
      const aPending = (a.result || '').toLowerCase() === 'pending';
      const bPending = (b.result || '').toLowerCase() === 'pending';
      if (aPending && !bPending) return -1;
      if (!aPending && bPending) return 1;
      return new Date(b.placedDate || b.eventDate || 0) - new Date(a.placedDate || a.eventDate || 0);
    });
  }

  async function fetchGrimaldiMlbPicks() {
    const picksGrid = document.getElementById('picksGrid');
    if (!picksGrid) return;

    try {
      const res = await fetch('/api/mlb-picks');
      if (res.ok) {
        const data = await res.json();
        if (data && data.picks && data.picks.length > 0) {
          mlbPicks = sortMlbPicksWithPendingTop(data.picks).slice(0, 20);
          renderPicksDashboardAndGrid();
          return;
        }
      }
    } catch (err) {
      console.warn('Error fetching /api/mlb-picks:', err);
    }

    mlbPicks = sortMlbPicksWithPendingTop(mlbPicks).slice(0, 20);
    renderPicksDashboardAndGrid();
  }

  function renderPicksDashboardAndGrid() {
    const grid = document.getElementById('picksGrid');
    if (!grid) return;

    if (!window.isGrimaldiVip()) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; max-width: 440px; margin: 24px auto; text-align: center; background: #111827; border: 1px solid rgba(59,130,246,0.45); border-radius: 20px; padding: 32px 24px;">
          <div style="font-size: 34px; margin-bottom: 10px;">🔒</div>
          <h3 style="font-family: var(--font-heading); font-size: 22px; color: #fff; text-transform: uppercase; margin: 0 0 8px 0;">Grimaldi Bets Login</h3>
          <p style="color: var(--text-muted); font-size: 14px; line-height: 1.5; margin: 0 0 18px 0;">
            Stories and the live scoreboard are free. Sign in to see MLB predictions.
          </p>
          <button onclick="window.openGrimaldiAuthModal()" style="padding: 12px 22px; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; font-weight: 800; font-size: 13px; border: none; border-radius: 24px; cursor: pointer; text-transform: uppercase;">
            Sign In
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = mlbPicks.map((p) => {
      const resClass = (p.result || '').toLowerCase();
      const conf = p.confidence || 75;
      const formattedNotes = (p.notes || 'Monte Carlo statistical model advantage.')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>');

      return `
        <details class="pick-card">
          <summary>
            <div class="pick-summary-top">
              <span class="pick-league-tag">${escapeHtml(p.league || 'MLB')}</span>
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

  // ==========================================================================
  // SCOREBOARD RENDERER
  // ==========================================================================

  function renderScoreboard() {
    const grid = document.getElementById('scoreboardGrid');
    if (!grid) return;

    grid.innerHTML = MLB_DATA.upcomingGames.map(g => `
      <div class="game-card">
        <div class="game-header">
          <span>📅 ${g.date}</span>
          <span class="game-status-badge">${g.time}</span>
        </div>
        <div class="game-teams">
          <div class="game-team-row">
            <div class="game-team-info">
              <img src="https://a.espncdn.com/i/teamlogos/mlb/500/${g.t1Id}.png" class="team-logo-small" onerror="this.src='https://a.espncdn.com/i/teamlogos/mlb/500/nyy.png'">
              <span class="team-name-text">${g.title.split(' vs. ')[0]}</span>
            </div>
            <span style="font-weight:700; color: var(--gold-accent);">${g.odds.home}</span>
          </div>
          <div class="game-team-row">
            <div class="game-team-info">
              <img src="https://a.espncdn.com/i/teamlogos/mlb/500/${g.t2Id}.png" class="team-logo-small" onerror="this.src='https://a.espncdn.com/i/teamlogos/mlb/500/bos.png'">
              <span class="team-name-text">${g.title.split(' vs. ')[1]}</span>
            </div>
            <span style="font-weight:700; color: var(--gold-accent);">${g.odds.away}</span>
          </div>
        </div>
        <div class="game-pitcher-duel">
          <span>Probable: ${g.pitcher1.name} (${g.pitcher1.era} ERA)</span>
          <span>vs</span>
          <span>${g.pitcher2.name} (${g.pitcher2.era} ERA)</span>
        </div>
      </div>
    `).join('');
  }

  function renderLiveScoreboardCards(games) {
    const grid = document.getElementById('scoreboardGrid');
    if (!grid || games.length === 0) return;

    grid.innerHTML = games.map(g => `
      <div class="game-card">
        <div class="game-header">
          <span>⚾ Live ESPN MLB Feed</span>
          <span class="game-status-badge">${g.status}</span>
        </div>
        <div class="game-teams">
          <div class="game-team-row">
            <div class="game-team-info">
              <img src="${g.awayTeam.logo}" class="team-logo-small">
              <span class="team-name-text">${g.awayTeam.name}</span>
            </div>
            <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${g.awayTeam.score}</span>
          </div>
          <div class="game-team-row">
            <div class="game-team-info">
              <img src="${g.homeTeam.logo}" class="team-logo-small">
              <span class="team-name-text">${g.homeTeam.name}</span>
            </div>
            <span style="font-family: var(--font-heading); font-size: 24px; color: #fff;">${g.homeTeam.score}</span>
          </div>
        </div>
        <div style="font-size: 12px; color: var(--text-dim); text-align: center;">📍 ${g.venue}</div>
      </div>
    `).join('');
  }

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}


// HTML escaping helper function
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

// Universal Full Site Access Gate Handler
window.isGrimaldiVip = function() {
  try {
    const subscriberEmail = localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber');
    const cookieStr = document.cookie || '';
    const hasSubCookie = cookieStr.includes('grimaldi_sub=') || cookieStr.includes('dgp_subscriber_email=');
    return !!(subscriberEmail || hasSubCookie);
  } catch(e) {
    return true;
  }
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

    if (window.isGrimaldiVip()) {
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
    localStorage.setItem('dgp_subscriber_email', matchedName);
    localStorage.setItem('grimaldi_subscriber', matchedName);
    localStorage.setItem('samSportsAccess', 'yes');
    storeSportsUntil(data);
    localStorage.setItem('samPremiumAccess', 'yes');
    const domainStr = window.location.hostname.includes('grimaldi.tv') ? "Domain=.grimaldi.tv; " : "";
    document.cookie = "grimaldi_sub=" + encodeURIComponent(matchedName) + "; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
    document.cookie = "dgp_subscriber_email=" + encodeURIComponent(matchedName) + "; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
    document.cookie = "samSportsAccess=yes; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
    document.cookie = "samPremiumAccess=yes; Max-Age=31536000; Path=/; " + domainStr + "SameSite=Lax";
    const gate = document.getElementById('fullSiteAuthGate');
    if (gate) gate.style.display = 'none';
    const modal = document.getElementById('grimaldiAuthModal');
    if (modal) modal.style.display = 'none';
    if (btn) { btn.disabled = false; btn.textContent = "Sign In & Access Site"; }
    window.checkSiteGate();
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
  document.addEventListener('DOMContentLoaded', () => { window.checkSiteGate(); refreshSportsAccess(); });
} else {
  window.checkSiteGate();
  refreshSportsAccess();
}
setInterval(window.checkSiteGate, 1000);
