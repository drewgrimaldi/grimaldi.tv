/**
 * football.grimaldi.tv - Core Application Controller
 * Handles Navigation, AI Grimaldi Bets Paywall Gate (Picks 6+ Locked),
 * Single Sign-On (SSO) with .grimaldi.tv and Supabase public.sam_bettors,
 * Live ESPN Football Scoreboards, RSS Story Reader, and Auth Modals.
 */

// Universal Single Sign-On (SSO) Cookie & LocalStorage Sync Across .grimaldi.tv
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
      document.cookie = "samSportsAccess=; Max-Age=0; Path=/; Domain=.grimaldi.tv";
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
      document.cookie = "samSportsAccess=; Max-Age=0; Path=/; Domain=.grimaldi.tv";
      if (typeof window.checkSiteGate === 'function') window.checkSiteGate();
      return;
    }
    storeSportsUntil(data);
  } catch (e) {}
}

// Universal VIP Access Grant Helper across .grimaldi.tv network
window.grantGrimaldiVip = function(email) {
  try {
    if (email) {
      localStorage.setItem('dgp_subscriber_email', email);
      document.cookie = "dgp_subscriber_email=" + encodeURIComponent(email) + "; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
    }
    localStorage.setItem('samSportsAccess', 'yes');
    localStorage.setItem('samPremiumAccess', 'yes');
    localStorage.setItem('samResponsibleUseAccepted', 'yes');
    localStorage.setItem('grimaldi_vip_subscriber', 'true');

    document.cookie = "samSportsAccess=yes; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
    document.cookie = "samPremiumAccess=yes; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
    document.cookie = "samResponsibleUseAccepted=yes; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
  } catch (err) {}
};

// Immediate Global Window Function Bindings
window.toggleGrimaldiMenu = function(show) {
  const drawer = document.getElementById('grimaldiMenuDrawer');
  const backdrop = document.getElementById('grimaldiMenuBackdrop');
  if (drawer && backdrop) {
    if (show) {
      drawer.style.left = '0px';
      backdrop.style.display = 'block';
    } else {
      drawer.style.left = '-300px';
      backdrop.style.display = 'none';
    }
  }
};

window.openStoryModal = function(storyId) {
  const modal = document.getElementById('storyModal');
  const body = document.getElementById('modalStoryBody');
  const stories = (window.FOOTBALL_DATA ? window.FOOTBALL_DATA.stories : []);
  const story = stories.find(s => s.id === storyId);

  if (modal && body && story) {
    body.innerHTML = `
      <span class="card-tag ${story.category === 'NFL' ? 'tag-nfl' : story.category === 'NCAAF' ? 'tag-ncaaf' : 'tag-live'}" style="margin-bottom:8px;">${story.category}</span>
      <h2 style="font-family:var(--font-heading); font-size:24px; margin-bottom:12px; line-height:1.3; color:#fff;">${escapeHtml(story.title)}</h2>
      <div style="font-size:13px; color:var(--text-muted); margin-bottom:16px;">Source: ${escapeHtml(story.source)} | Date: ${escapeHtml(story.date)}</div>
      <div style="font-size:15px; line-height:1.6; color:#e2e8f0;">${story.content}</div>
    `;
    modal.style.display = 'flex';
  }
};

window.closeStoryModal = function() {
  const modal = document.getElementById('storyModal');
  if (modal) modal.style.display = 'none';
};

window.openGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'flex';
};

window.closeGrimaldiAuthModal = function() {
  const modal = document.getElementById('grimaldiAuthModal');
  if (modal) modal.style.display = 'none';
};

window.handleGrimaldiSignIn = async function(event) {
  event.preventDefault();
  const input = document.getElementById('grimaldiAuthInput');
  const passInput = document.getElementById('grimaldiAuthPassword');
  const errorDiv = document.getElementById('grimaldiAuthError');
  const submitBtn = document.getElementById('grimaldiAuthSubmitBtn');

  if (!input || !input.value.trim() || !passInput || !passInput.value.trim()) {
    if (errorDiv) {
      errorDiv.textContent = '❌ Please enter both your Username/Email and Password.';
      errorDiv.style.display = 'block';
    }
    return;
  }

  const term = input.value.trim();
  const passVal = passInput.value.trim();

  if (submitBtn) submitBtn.textContent = 'Verifying...';
  if (errorDiv) errorDiv.style.display = 'none';

  try {
    // Verify credentials via server-side Cloudflare Function (queries Supabase sam_bettors securely)
    const res = await fetch('https://ai.grimaldi.tv/api/verify-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: term, password: passVal })
    });

    const data = await res.json();

    if (data && data.ok && data.sportsAccess) {
      window.grantGrimaldiVip(data.email || data.username || term);
      storeSportsUntil(data);
      window.closeGrimaldiAuthModal();
      if (typeof initPicksFeed === 'function') initPicksFeed();
      window.location.reload();
      return;
    }

    // Authentication failed
    if (errorDiv) {
      errorDiv.textContent = '❌ ' + (data.error || 'Invalid credentials. Please check your username/email and password.');
      errorDiv.style.display = 'block';
    }
  } catch (err) {
    console.warn('Auth error:', err);
    if (errorDiv) {
      errorDiv.textContent = '❌ Connection error. Please try again.';
      errorDiv.style.display = 'block';
    }
  } finally {
    if (submitBtn) submitBtn.textContent = 'Sign In & Unlock All';
  }
};

// Safe App Initialization
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

function initApp() {
  try {
    initTabNavigation();
    initStoriesFeed();
    initPicksFeed();
    refreshSportsAccess();
  } catch (err) {
    console.error("Error initializing football app:", err);
  }
}

/* Tab Navigation */
function initTabNavigation() {
  const tabBtns = document.querySelectorAll('.nav-tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const activePane = document.getElementById(`tab-${targetTab}`);
      if (activePane) activePane.classList.add('active');
      if (targetTab === 'picks' && !isUserLoggedIn()) {
        renderPicks(footballPicksCache);
        window.openGrimaldiAuthModal();
      }
    });
  });
}

/* Stories & RSS Feed */
function initStoriesFeed() {
  const grid = document.getElementById('storiesGrid');
  const searchInput = document.getElementById('searchInput');
  const categoryChips = document.querySelectorAll('#tab-stories .filter-chip');
  const rssFeedSelect = document.getElementById('rssFeedSelect');

  let currentCategory = 'All';
  let currentFeed = 'all';
  let searchQuery = '';

  async function loadLiveFootballStories() {
    try {
      const feed = currentFeed === 'all' ? 'all-football' : currentFeed;
      const res = await fetch(`/api/rss-stories?feed=${encodeURIComponent(feed)}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.stories) && data.stories.length && window.FOOTBALL_DATA) {
        const seen = new Map();
        data.stories.forEach((s) => {
          const key = String(s.title || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
          if (!key || key === "untitled") return;
          const prev = seen.get(key);
          if (!prev) seen.set(key, s);
          else if (prev.category === "NFL" && s.category === "NCAAF") seen.set(key, s);
        });
        window.FOOTBALL_DATA.stories = [...seen.values()];
        renderStories();
      }
    } catch (err) {
      console.warn('Football RSS fetch failed:', err);
    }
  }

  function renderStories() {
    if (!grid) return;
    const stories = window.FOOTBALL_DATA ? window.FOOTBALL_DATA.stories : [];

    const filtered = stories.filter(s => {
      const catMatch = (currentCategory === 'All') || (s.category.toLowerCase() === currentCategory.toLowerCase());
      const feedMatch = (currentFeed === 'all') || (s.feedKey === currentFeed) || (currentFeed === 'espn-ncaaf' && s.category === 'NCAAF') || (currentFeed === 'espn-nfl' && s.category === 'NFL');
      const searchMatch = !searchQuery || 
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        s.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return catMatch && feedMatch && searchMatch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">No football stories matching your filter.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(story => `
      <article class="story-card">
        <span class="card-tag ${story.category === 'NFL' ? 'tag-nfl' : story.category === 'NCAAF' ? 'tag-ncaaf' : 'tag-live'}">${story.category}</span>
        <h3 class="story-title">${escapeHtml(story.title)}</h3>
        <p class="story-desc">${escapeHtml(story.summary)}</p>
        <div class="story-meta">
          <span>📰 ${escapeHtml(story.source)}</span>
          <button class="read-btn" onclick="window.openStoryModal('${story.id}')">Read Full Story</button>
        </div>
      </article>
    `).join('');
  }

  categoryChips.forEach(chip => {
    chip.addEventListener('click', () => {
      categoryChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentCategory = chip.getAttribute('data-category');
      renderStories();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderStories();
    });
  }

  if (rssFeedSelect) {
    rssFeedSelect.addEventListener('change', (e) => {
      currentFeed = e.target.value;
      if (grid) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Loading full articles...</div>`;
      }
      loadLiveFootballStories();
    });
  }

  renderStories();
  loadLiveFootballStories();
}

/* AI Grimaldi Bets Feed with 5 Pick Preview & Supabase Paywall Lock */
let footballPicksCache = [];
let activePicksLeague = 'all';

function pickLeagueKey(pick) {
  const leagueKey = String(pick?.league || '').toUpperCase();
  if (/NCAAF|CFB|COLLEGE FOOTBALL|NCAA MENS FOOTBALL|NCAA FOOTBALL/.test(leagueKey)) return 'NCAAF';
  if (leagueKey === 'NFL') return 'NFL';
  return leagueKey || 'FOOTBALL';
}

function isNflPreseasonPick(pick) {
  if (pickLeagueKey(pick) !== 'NFL') return false;
  const notes = String(pick?.notes || '');
  if (/\bpreseason\b/i.test(notes)) return true;
  const dateStr = String(pick?.eventDate || pick?.placedDate || '');
  const m = dateStr.match(/^(\d{4})-(\d{2})/);
  if (m) {
    const month = Number(m[2]);
    if (month >= 3 && month <= 8) return true;
  }
  return false;
}

async function initPicksFeed() {
  const picksGrid = document.getElementById('picksGrid');
  if (!picksGrid) return;

  const chips = document.querySelectorAll('[data-picks-league]');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      chips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activePicksLeague = chip.getAttribute('data-picks-league') || 'all';
      renderPicks(footballPicksCache);
    });
  });

  picksGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">Connecting to Grimaldi Bets API...</div>`;

  try {
    const res = await fetch('/api/football-picks');
    if (res.ok) {
      const data = await res.json();
      if (data.picks && data.picks.length > 0) {
        footballPicksCache = data.picks.filter((p) => !isNflPreseasonPick(p)).slice(0, 150);
        renderPicks(footballPicksCache);
        updateFootballTicker();
        return;
      }
    }
  } catch (err) {
    console.warn("API fetch error, skipping invented fallback picks:", err);
  }

  footballPicksCache = [];
  renderPicks(footballPicksCache);
  updateFootballTicker();
}

function formatSamAnalysis(raw) {
  if (!raw) return 'Analyzed via drive-by-drive simulations.';
  let notes = String(raw);
  if (notes.includes('---FULLREPLY---')) {
    const parts = notes.split('---FULLREPLY---');
    notes = (parts[1] || parts[0]).trim();
  }
  notes = notes
    .split('---ODDSLINE---')[0]
    .replace(/^Auto-logged from [^\n]+\n*/i, '')
    .replace(/^Refreshed from [^\n]+\n*/i, '')
    .replace(/^·\s*Q:.*$/im, '')
    .replace(/\s*·\s*Auto-graded[^\n]*/gi, '')
    .replace(/\s*·\s*POSTMORTEM:[^\n]*/gi, '')
    .trim();
  notes = escapeHtml(notes)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
  return notes || 'Analyzed via drive-by-drive simulations.';
}

function renderPicksLoginWall() {
  const picksGrid = document.getElementById('picksGrid');
  const filterBar = document.getElementById('picksFilterBar');
  if (filterBar) filterBar.style.display = 'none';
  if (!picksGrid) return;
  picksGrid.innerHTML = `
    <div style="grid-column: 1/-1; max-width: 440px; margin: 24px auto; text-align: center; background: #111827; border: 1px solid rgba(59,130,246,0.45); border-radius: 20px; padding: 32px 24px;">
      <div style="font-size: 34px; margin-bottom: 10px;">🔒</div>
      <h3 style="font-family: var(--font-heading); font-size: 22px; color: #fff; text-transform: uppercase; margin: 0 0 8px 0;">Grimaldi Bets Login</h3>
      <p style="color: var(--text-muted); font-size: 14px; line-height: 1.5; margin: 0 0 18px 0;">
        Stories are free. Sign in to see football predictions.
      </p>
      <button onclick="window.openGrimaldiAuthModal()" style="padding: 12px 22px; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; font-weight: 800; font-size: 13px; border: none; border-radius: 24px; cursor: pointer; text-transform: uppercase;">
        Sign In
      </button>
    </div>
  `;
}

function renderPicks(picksList) {
  const picksGrid = document.getElementById('picksGrid');
  if (!picksGrid) return;

  if (!isUserLoggedIn()) {
    renderPicksLoginWall();
    return;
  }

  const filterBar = document.getElementById('picksFilterBar');
  if (filterBar) filterBar.style.display = '';

  const visible = (picksList || []).filter((pick) => {
    if (activePicksLeague === 'all') return true;
    return pickLeagueKey(pick) === activePicksLeague;
  });

  if (visible.length === 0) {
    const ncaafEmpty = activePicksLeague === 'NFL'
      ? 'No regular-season NFL picks yet. Preseason games are not shown here.'
      : activePicksLeague === 'NCAAF'
      ? 'No NCAAF picks in Airtable yet. College games will show here automatically when SAM logs them.'
      : 'No regular-season football picks yet. Preseason NFL is hidden; NCAAF and NFL regular-season logs from ai.grimaldi.tv show here.';
    picksGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--text-muted);">${ncaafEmpty}</div>`;
    return;
  }

  picksGrid.innerHTML = visible.map((pick) => {
    const leagueLabel = pickLeagueKey(pick);
    const isNcaaf = leagueLabel === 'NCAAF';
    const statusClass = (pick.result || '').toLowerCase() === 'win' ? 'status-win' : 
                        (pick.result || '').toLowerCase() === 'loss' ? 'status-loss' : 'status-pending';
    const conf = pick.confidence || 75;

    return `
      <details class="pick-card">
        <summary>
          <div class="pick-summary-top">
            <span class="card-tag ${isNcaaf ? 'tag-ncaaf' : 'tag-nfl'}">${leagueLabel}</span>
            <span class="status-badge ${statusClass}">${pick.result || 'Pending'}</span>
          </div>
          <div class="pick-summary-main">
            <h3 class="pick-matchup">${escapeHtml(pick.matchup)}</h3>
            <div class="pick-summary-meta">Pick: <strong>${escapeHtml(pick.pickedWinner)}</strong> · ${conf}%</div>
          </div>
          <span class="pick-expand-hint">Analysis</span>
        </summary>
        <div class="pick-card-body">
          <div class="confidence-bar-container">
            <div class="confidence-header">
              <span>Win probability</span>
              <span>${conf}%</span>
            </div>
            <div class="confidence-track">
              <div class="confidence-fill" style="width: ${conf}%;"></div>
            </div>
          </div>
          <div class="pick-notes">${formatSamAnalysis(pick.notes)}</div>
        </div>
      </details>
    `;
  }).join('');
}

function updateFootballTicker() {
  const tickerContent = document.getElementById('tickerContent');
  if (!tickerContent) return;

  const items = [];
  (footballPicksCache || [])
    .filter((p) => String(p.result || "").toLowerCase() === "pending")
    .slice(0, 8)
    .forEach((p) => {
      const conf = Number(p.confidence);
      const confBit = Number.isFinite(conf) ? ` (${conf}%)` : "";
      items.push(`<div class="ticker-item"><span class="ticker-tag">${escapeHtml(p.league || "PICK")}:</span> <strong>${escapeHtml(p.matchup)}</strong> — ${escapeHtml(p.pickedWinner || "")}${confBit}</div>`);
    });

  items.push(`<div class="ticker-item"><span class="ticker-tag">GRIMALDI BETS:</span> <strong>Live NFL & NCAAF picks from Airtable</strong></div>`);
  tickerContent.innerHTML = items.join("");
}

/* Utility function to sanitize text */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}


// Universal Full Site Access Gate Handler
window.isGrimaldiVip = function() {
  return isUserLoggedIn();
};

window.checkSiteGate = function() {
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
};

window.handleGateSignIn = async function(e) {
  if (e && e.preventDefault) e.preventDefault();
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
    if (!data || !data.ok || !data.sportsAccess) {
      if (errDiv) {
        errDiv.textContent = "❌ " + ((data && data.error) || "Premium VIP is required for GRIMALDI.TV Sports.");
        errDiv.style.display = 'block';
      }
      if (btn) { btn.disabled = false; btn.textContent = "Sign In & Unlock All"; }
      return;
    }
    window.grantGrimaldiVip(data.email || data.username || val);
    storeSportsUntil(data);
    if (typeof window.checkSiteGate === 'function') window.checkSiteGate();
    window.location.reload();
  } catch (e) {
    if (errDiv) {
      errDiv.textContent = "❌ Connection error. Please try again.";
      errDiv.style.display = 'block';
    }
    if (btn) { btn.disabled = false; }
  }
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
  document.addEventListener('DOMContentLoaded', window.checkSiteGate);
} else {
  window.checkSiteGate();
}
setInterval(window.checkSiteGate, 1000);
