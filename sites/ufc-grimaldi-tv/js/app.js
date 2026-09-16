
  window.toggleGrimaldiMenu = function(open) {
    var drawer = document.getElementById('grimaldiMenuDrawer');
    var backdrop = document.getElementById('grimaldiMenuBackdrop');
    if (!drawer) drawer = document.querySelector('aside#grimaldiMenuDrawer');
    if (!backdrop) backdrop = document.querySelector('div#grimaldiMenuBackdrop');
    
    if (drawer && backdrop) {
      if (open === true) {
        drawer.style.setProperty('left', '0px', 'important');
        backdrop.style.setProperty('display', 'block', 'important');
        document.body.style.overflow = 'hidden';
      } else {
        drawer.style.setProperty('left', '-320px', 'important');
        backdrop.style.setProperty('display', 'none', 'important');
        document.body.style.overflow = '';
      }
    }
  };

  document.addEventListener('DOMContentLoaded', function() {
    var btn = document.getElementById('navMenuToggleBtn');
    if (btn) {
      btn.onclick = function(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        window.toggleGrimaldiMenu(true);
      };
    }
  });


window.toggleGrimaldiMenu = function(open) {
  var drawer = document.getElementById('grimaldiMenuDrawer');
  var backdrop = document.getElementById('grimaldiMenuBackdrop');
  if (drawer && backdrop) {
    if (open) {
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


// Universal Single Sign-On (SSO) Helper for ufc.grimaldi.tv
(function autoSyncUfcCookies() {
  try {
    const cookies = document.cookie || "";
    const isVipCookie = cookies.includes("samPremiumAccess=yes") || cookies.includes("samResponsibleUseAccepted=yes") || cookies.includes("dgp_subscriber_email");
    const localAuth = localStorage.getItem('samPremiumAccess') === 'yes' || localStorage.getItem('samResponsibleUseAccepted') === 'yes' || localStorage.getItem('dgp_subscriber_email');
    if (isVipCookie || localAuth) {
      localStorage.setItem('samPremiumAccess', 'yes');
      localStorage.setItem('samResponsibleUseAccepted', 'yes');
      const gate = document.getElementById('patriotGate');
      if (gate) gate.style.display = 'none';
    }
  } catch (err) {}
})();

window.updateDrawerAuthUI = function() {
  try {
    const drawerAuthContainer = document.getElementById('drawerAuthContainer');
    if (!drawerAuthContainer) return;
    const user = localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber');
    if (user) {
      drawerAuthContainer.innerHTML = `
        <div style="font-size:13px; color:#9ca3af; margin-bottom:10px; text-align:center; font-family:system-ui, -apple-system, sans-serif;">Logged in as <strong style="color:#60a5fa; font-weight:700;">${String(user).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</strong></div>
        <button style="width:100%; padding:14px 20px; background:rgba(220,38,38,0.1); border:1px solid #dc2626; color:#ef4444; font-family:'Oswald', 'Anton', Impact, sans-serif; font-weight:800; font-size:16px; letter-spacing:0.08em; text-transform:uppercase; border-radius:14px; cursor:pointer; transition:all 0.2s ease;" onclick="window.grimaldiSignOut()">SIGN OUT</button>
      `;
    } else {
      drawerAuthContainer.innerHTML = `
        <button style="width:100%; padding:14px 20px; background:rgba(59,130,246,0.1); border:1px solid #3b82f6; color:#3b82f6; font-family:'Oswald', 'Anton', Impact, sans-serif; font-weight:800; font-size:16px; letter-spacing:0.08em; text-transform:uppercase; border-radius:14px; cursor:pointer; transition:all 0.2s ease;" onclick="window.showSubscriberLogin ? window.showSubscriberLogin() : window.openGrimaldiAuthModal()">SIGN IN</button>
      `;
    }
  } catch(e) {}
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

  window.location.reload();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', window.updateDrawerAuthUI);
} else {
  window.updateDrawerAuthUI();
}

window.unlockGate = function(emailOrUser) {
  try {
    if (emailOrUser) {
      const cleaned = String(emailOrUser).trim();
      localStorage.setItem('dgp_subscriber_email', cleaned);
      localStorage.setItem('grimaldi_subscriber', cleaned);
      document.cookie = "dgp_subscriber_email=" + encodeURIComponent(cleaned) + "; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
      document.cookie = "grimaldi_sub=" + encodeURIComponent(cleaned) + "; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
    }
    localStorage.setItem('samPremiumAccess', 'yes');
    localStorage.setItem('samResponsibleUseAccepted', 'yes');
    document.cookie = "samPremiumAccess=yes; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
    document.cookie = "samResponsibleUseAccepted=yes; path=/; domain=.grimaldi.tv; max-age=31536000; SameSite=Lax";
  } catch (err) {}
  const gate = document.getElementById('patriotGate');
  if (gate) gate.style.display = 'none';
  window.updateDrawerAuthUI();
};

window.showSubscriberLogin = function() {
  const gate = document.getElementById('patriotGate');
  const login = document.getElementById('paywallLoginView');
  if (gate) gate.style.display = 'flex';
  if (login) login.style.display = 'block';
};

window.verifySubscriberLogin = async function(event) {
  if (event && event.preventDefault) event.preventDefault();
  const inputEl = document.getElementById('subscriberInput');
  const passInputEl = document.getElementById('subscriberPasswordInput') || document.getElementById('grimaldiAuthPassword');
  const errEl = document.getElementById('loginError');
  const btnEl = document.getElementById('verifyBtn');

  const val = (inputEl ? inputEl.value : "").trim();
  const pass = (passInputEl ? passInputEl.value : "").toString();
  if (!val || !pass) {
    if (errEl) {
      errEl.textContent = "❌ Please enter both your username/email and password.";
      errEl.style.display = 'block';
    }
    return;
  }

  if (btnEl) { btnEl.disabled = true; btnEl.textContent = "Verifying..."; }
  if (errEl) errEl.style.display = 'none';

  try {
    const apiRes = await fetch("https://ai.grimaldi.tv/api/verify-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: val, password: pass })
    });
    const apiData = await apiRes.json();

    if (apiData && apiData.ok) {
      window.unlockGate(apiData.username || val);
      window.location.reload();
    } else {
      if (errEl) {
        errEl.textContent = "❌ " + (apiData.error || "Invalid username/email or password.");
        errEl.style.display = 'block';
      }
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "Sign In"; }
    }
  } catch (catchErr) {
    if (errEl) {
      errEl.textContent = "❌ Authentication error. Please try again.";
      errEl.style.display = 'block';
    }
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = "Sign In"; }
  }
};

function checkVipUserStatus() {
  try {
    const isAcceptedLocally = localStorage.getItem('samPremiumAccess') === 'yes' || localStorage.getItem('samResponsibleUseAccepted') === 'yes' || localStorage.getItem('dgp_subscriber_email') || localStorage.getItem('grimaldi_subscriber');
    const isAcceptedCookie = document.cookie.includes('samPremiumAccess') || document.cookie.includes('samResponsibleUseAccepted') || document.cookie.includes('dgp_subscriber_email') || document.cookie.includes('grimaldi_sub');
    return !!(isAcceptedLocally || isAcceptedCookie);
  } catch (err) {
    return false;
  }
}

window.checkVipUserStatus = checkVipUserStatus;

window.openGrimaldiAuthModal = function() {
  const gate = document.getElementById('patriotGate');
  const mainView = document.getElementById('paywallMainView');
  const loginView = document.getElementById('paywallLoginView');
  if (gate) gate.style.display = 'flex';
  if (mainView) mainView.style.display = 'none';
  if (loginView) loginView.style.display = 'block';
};








/**
 * UFC.GRIMALDI.TV - Application Logic & ESPN Player vs Player Engine
 * Includes Automated Live ESPN API Integration for Auto-Updating Fight Cards & News
 */

document.addEventListener('DOMContentLoaded', () => {
  // State
  let activeTab = 'events';
  let selectedFighter1Id = 'gamrot';
  let selectedFighter2Id = 'salkilld';

  // DOM Elements
  const navBtns = document.querySelectorAll('.nav-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const searchInput = document.getElementById('searchInput');

  // Initialize
  initNavigation();
  initPlayerVsPlayer();
  renderNewsStories();
  renderUpcomingEvents();
  renderChampions();
  startCountdowns();
  fetchGrimaldiUfcPicks();

  // Fetch Live Updates automatically from ESPN API
  fetchLiveESPNData();

  // Auto-refresh live data every 3 minutes
  setInterval(fetchLiveESPNData, 180000);

  // Navigation Handler
  function initNavigation() {
    navBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        if (!targetTab) return;

        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        tabPanes.forEach(pane => {
          pane.classList.remove('active');
          if (pane.id === `tab-${targetTab}`) {
            pane.classList.add('active');
          }
        });

        activeTab = targetTab;
        if (targetTab === 'picks') {
          if (window.isGrimaldiVip && !window.isGrimaldiVip()) {
            const container = document.getElementById('grimaldiPicksContainer');
            if (container) renderPicksArray([], container);
            window.openGrimaldiAuthModal();
          } else {
            fetchGrimaldiUfcPicks();
          }
        }
      });
    });

    // Preset matchup buttons
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        const f1 = btn.getAttribute('data-f1');
        const f2 = btn.getAttribute('data-f2');
        if (f1 && f2) {
          selectedFighter1Id = f1;
          selectedFighter2Id = f2;
          const select1 = document.getElementById('selectFighter1');
          const select2 = document.getElementById('selectFighter2');
          if (select1) select1.value = f1;
          if (select2) select2.value = f2;
          updateMatchupView();
        }
      });
    });

    // Search bar event
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        filterContent(query);
      });
    }
  }

  // ==========================================================================
  // AUTOMATED ESPN LIVE DATA SYNC ENGINE
  // ==========================================================================

  async function fetchLiveESPNData() {
    try {
      console.log('🔄 Fetching live UFC events and news from ESPN API...');

      const currentYear = new Date().getFullYear();
      // Fetch Live Scoreboard / Schedule for the full year with cache buster
      const eventsRes = await fetch(`https://site.api.espn.com/apis/site/v2/sports/mma/ufc/scoreboard?dates=${currentYear}&cb=${Date.now()}`);
      if (eventsRes.ok) {
        const eventsData = await eventsRes.json();
        if (eventsData && eventsData.events && eventsData.events.length > 0) {
          parseAndMergeLiveEvents(eventsData.events);
        }
      }

      // Full UFC articles (not just headlines) come from /api/rss-stories
      await fetchFullUfcStories();
    } catch (err) {
      console.warn('Live API Fetch Warning (Using rich offline backup data):', err);
    }
  }

  function getOrCreateFighterStub(displayName, weightClass) {
    if (!displayName || displayName === 'TBA' || displayName === 'Opponent TBA') return null;
    const normalizedQuery = displayName.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // Check if fighter exists in UFC_DATA.fighters
    let fighter = UFC_DATA.fighters.find(f => {
      const normalizedFighterName = f.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return normalizedFighterName.includes(normalizedQuery) || normalizedQuery.includes(normalizedFighterName);
    });
    
    if (fighter) return fighter;
    
    // Create a new dynamic/placeholder fighter
    const cleanId = displayName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9\-]/g, '');
    const cleanWeight = weightClass || 'Weight Class';
    
    // Generate some randomized stats within a sensible range
    const seed = displayName.charCodeAt(0) + displayName.charCodeAt(displayName.length - 1);
    const strikingPower = 80 + (seed % 19); // 80-98
    const speed = 80 + ((seed * 3) % 19); // 80-98
    const wrestling = 75 + ((seed * 7) % 24); // 75-98
    const jiuJitsu = 75 + ((seed * 11) % 24); // 75-98
    const cardio = 85 + ((seed * 13) % 14); // 85-98
    const defense = 80 + ((seed * 17) % 19); // 80-98
    
    fighter = {
      id: cleanId,
      name: displayName,
      nickname: 'Live Contender',
      division: cleanWeight,
      isChampion: false,
      rank: '#',
      record: { wins: 15 + (seed % 10), losses: 2 + (seed % 5), draws: 0, kos: 8 + (seed % 4), subs: 3 + (seed % 3), decs: 4 },
      physical: {
        height: "5' 10\"",
        heightCm: 178,
        reach: "72.0\"",
        reachCm: 183,
        stance: "Orthodox",
        age: 26 + (seed % 10),
        country: "USA",
        flag: "🥊"
      },
      stats: {
        slpm: (3.5 + (seed % 30) / 10).toFixed(2),
        strAcc: 45 + (seed % 20),
        strDef: 55 + (seed % 15),
        sapm: (2.5 + (seed % 20) / 10).toFixed(2),
        tdAvg: (1.2 + (seed % 25) / 10).toFixed(2),
        tdAcc: 35 + (seed % 25),
        tdDef: 60 + (seed % 30),
        subAvg: (0.5 + (seed % 15) / 10).toFixed(1)
      },
      radar: {
        strikingPower,
        speed,
        wrestling,
        jiuJitsu,
        cardio,
        defense
      },
      winMethodPct: { ko: 45, sub: 25, dec: 30 },
      bio: `${displayName} is preparing for their upcoming matchup on the next live UFC card. Compare stats and simulate their paths to victory.`,
      style: "Mixed Martial Arts",
      team: "UFC Performance Institute",
      avatarBg: `linear-gradient(135deg, #${(seed * 12345).toString(16).substring(0, 6)} 0%, #111111 100%)`,
      recentForm: ["W", "W", "W", "L", "W"]
    };
    
    // Add to fighters array so it can be selected and referenced
    UFC_DATA.fighters.push(fighter);
    
    // Also append to the select options
    const select1 = document.getElementById('selectFighter1');
    const select2 = document.getElementById('selectFighter2');
    if (select1 && select2) {
      const opt1 = document.createElement('option');
      opt1.value = fighter.id;
      opt1.textContent = `${fighter.name} (${fighter.division})`;
      select1.appendChild(opt1);
      
      const opt2 = document.createElement('option');
      opt2.value = fighter.id;
      opt2.textContent = `${fighter.name} (${fighter.division})`;
      select2.appendChild(opt2);
    }
    
    return fighter;
  }

  function updateHeroBanner(nextEvent) {
    const heroTitle = document.getElementById('heroTitle');
    const heroSummary = document.getElementById('heroSummary');
    const heroBgImg = document.getElementById('heroBgImg');
    const heroCountdownBox = document.getElementById('heroCountdownBox');
    
    if (heroTitle) heroTitle.textContent = nextEvent.title;
    
    if (heroSummary) {
      let mainBoutText = '';
      if (nextEvent.mainEvent) {
        mainBoutText = `Featuring the Main Event: ${nextEvent.mainEvent.fighter1Name} vs ${nextEvent.mainEvent.fighter2Name}. `;
      }
      heroSummary.textContent = `${nextEvent.subtitle || 'Official UFC Event'}. ${mainBoutText}Broadcast live on ${nextEvent.broadcast} from ${nextEvent.venue} (${nextEvent.location}).`;
    }
    
    if (heroBgImg && nextEvent.poster) {
      heroBgImg.src = nextEvent.poster;
    }
    
    if (heroCountdownBox) {
      heroCountdownBox.setAttribute('data-event-id', nextEvent.id);
      heroCountdownBox.style.display = 'flex';
    }
  }

  function selectNextFightPvP(nextEvent) {
    if (!nextEvent.mainEvent) return;
    
    const f1Name = nextEvent.mainEvent.fighter1Name;
    const f2Name = nextEvent.mainEvent.fighter2Name;
    const weightClass = nextEvent.mainEvent.weightClass;
    
    const f1 = getOrCreateFighterStub(f1Name, weightClass);
    const f2 = getOrCreateFighterStub(f2Name, weightClass);
    
    if (f1 && f2) {
      selectedFighter1Id = f1.id;
      selectedFighter2Id = f2.id;
      
      const select1 = document.getElementById('selectFighter1');
      const select2 = document.getElementById('selectFighter2');
      if (select1) select1.value = f1.id;
      if (select2) select2.value = f2.id;
      
      updateMatchupView();
    }
  }

  function parseAndMergeLiveEvents(espnEvents) {
    const liveEvents = espnEvents.map(evt => {
      const eventDate = new Date(evt.date);
      
      const times = evt.competitions ? [...new Set(evt.competitions.map(c => c.date))].sort() : [];
      // Parse fightCard by mapping over evt.competitions
      const fightCard = evt.competitions ? evt.competitions.map((comp, idx) => {
        const competitors = comp.competitors || [];
        const fighter1Obj = competitors[0];
        const fighter2Obj = competitors[1];
        
        const f1Name = fighter1Obj?.athlete?.displayName || 'TBA';
        const f2Name = fighter2Obj?.athlete?.displayName || 'TBA';
        
        const isLast = idx === evt.competitions.length - 1;
        const isCoMain = idx === evt.competitions.length - 2;
        
        let boutType = 'Main Card';
        if (isLast) {
          boutType = 'Main Event';
        } else if (isCoMain) {
          boutType = 'Co-Main Event';
        } else {
          if (times.length >= 2) {
            const latestTime = times[times.length - 1];
            if (comp.date === latestTime) {
              boutType = 'Main Card';
            } else {
              if (times.length >= 3 && comp.date === times[0]) {
                boutType = 'Early Prelims';
              } else {
                boutType = 'Prelims';
              }
            }
          } else {
            if (idx < evt.competitions.length - 5) {
              boutType = 'Prelims';
            } else {
              boutType = 'Main Card';
            }
          }
        }
        
        return {
          fighter1: f1Name,
          fighter2: f2Name,
          weightClass: comp.type?.abbreviation || comp.type?.text || 'MMA Bout',
          isTitle: false,
          odds: 'EVEN',
          boutType: boutType
        };
      }) : [];
      
      // Reverse fightCard so Main Event is at the top of the list
      fightCard.reverse();
      
      // The Main Event of this card (originally the last element of competitions)
      const mainComp = evt.competitions ? evt.competitions[evt.competitions.length - 1] : null;
      const mainF1 = mainComp?.competitors?.[0]?.athlete?.displayName || 'TBA';
      const mainF2 = mainComp?.competitors?.[1]?.athlete?.displayName || 'TBA';
      const weightClass = mainComp?.type?.text || 'MMA Bout';
      
      // Build mainEvent info for PVP loading
      const mainEvent = {
        fighter1Name: mainF1,
        fighter2Name: mainF2,
        weightClass: weightClass,
        odds1: "-110",
        odds2: "-110",
        isTitle: false
      };
      
      const venueObj = evt.competitions?.[0]?.venue;
      const venueName = venueObj ? `${venueObj.fullName || 'UFC Arena'}` : 'UFC Octagon';
      const locationName = venueObj?.address ? `${venueObj.address.city || ''}, ${venueObj.address.country || ''}` : 'Las Vegas, NV';
      
      return {
        id: `espn-${evt.id}`,
        title: evt.name || evt.shortName || 'UFC Fight Night',
        subtitle: evt.shortName || 'UFC Live Fight Night',
        date: eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
        timestamp: eventDate.getTime(),
        venue: venueName,
        location: locationName,
        poster: 'images/hero_arena.jpg',
        broadcast: 'ESPN+ / UFC Fight Pass',
        mainEvent: mainEvent,
        fightCard: fightCard.length > 0 ? fightCard : [
          { fighter1: mainF1, fighter2: mainF2, weightClass: weightClass, isTitle: false, odds: 'EVEN', boutType: 'Main Event' }
        ]
      };
    });

    // Merge without duplicating IDs
    liveEvents.forEach(lEvt => {
      const idx = UFC_DATA.upcomingEvents.findIndex(e => e.id === lEvt.id);
      if (idx >= 0) {
        UFC_DATA.upcomingEvents[idx] = lEvt;
      } else {
        UFC_DATA.upcomingEvents.unshift(lEvt);
      }
    });

    const now = Date.now();
    
    // Sort all events in UFC_DATA.upcomingEvents by timestamp
    UFC_DATA.upcomingEvents.sort((a, b) => a.timestamp - b.timestamp);
    
    // Filter to keep only events in the future or within the last 12 hours (fallback to full list if filter is empty)
    const futureOrRecent = UFC_DATA.upcomingEvents.filter(e => !e.timestamp || e.timestamp > now - 12 * 60 * 60 * 1000);
    if (futureOrRecent.length > 0) {
      UFC_DATA.upcomingEvents = futureOrRecent;
    }
    
    // If we have upcoming events, we find the first one (closest future event)
    if (UFC_DATA.upcomingEvents.length > 0) {
      const nextEvent = UFC_DATA.upcomingEvents[0];
      
      // Update the Hero Banner
      updateHeroBanner(nextEvent);
      
      // Automatically load the matchup in the PvP selector
      selectNextFightPvP(nextEvent);
    }

    renderUpcomingEvents();
    startCountdowns();
    updateLiveTicker();
  }

  async function fetchFullUfcStories() {
    try {
      const res = await fetch('/api/rss-stories?feed=espn-ufc');
      if (!res.ok) return;
      const data = await res.json();
      if (data && Array.isArray(data.stories) && data.stories.length) {
        parseAndMergeLiveNews(data.stories);
      }
    } catch (err) {
      console.warn('Full UFC story fetch failed:', err);
    }
  }

  function parseAndMergeLiveNews(espnArticles) {
    const liveStories = (espnArticles || []).slice(0, 30).map((art, idx) => {
      if (art.content && art.title) {
        return {
          id: art.id || `espn-ufc-${idx}`,
          title: art.title,
          category: art.category || 'Live Breaking',
          date: art.date,
          timestamp: art.timestamp || Date.now(),
          readTime: art.readTime || '3 min read',
          author: art.author || 'ESPN MMA',
          summary: art.summary || art.title,
          image: art.image || 'images/hero_arena.jpg',
          featured: false,
          content: art.content
        };
      }
      const imgUrl = (art.images && art.images[0] && art.images[0].url) ? art.images[0].url : 'images/hero_arena.jpg';
      const artDate = new Date(art.published);
      return {
        id: `espn-news-${art.id || idx}`,
        title: art.headline,
        category: 'Live Breaking',
        date: artDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: artDate.getTime(),
        readTime: '3 min read',
        author: art.byline || 'ESPN MMA',
        summary: art.description || art.headline,
        image: imgUrl,
        featured: false,
        content: `<p class="lead">${art.description || art.headline}</p>`
      };
    });

    liveStories.forEach(lStory => {
      const idx = UFC_DATA.stories.findIndex(s => s.id === lStory.id);
      if (idx >= 0) {
        UFC_DATA.stories[idx] = lStory;
      } else {
        UFC_DATA.stories.push(lStory);
      }
    });

    renderNewsStories();
  }

  function updateLiveTicker() {
    const tickerContent = document.querySelector('.ticker-content');
    if (!tickerContent) return;

    if (UFC_DATA.upcomingEvents.length > 0) {
      const nextEvt = UFC_DATA.upcomingEvents[0];
      const secondEvt = UFC_DATA.upcomingEvents[1];
      
      let html = `<div class="ticker-item"><span class="ticker-tag">NEXT UP:</span> <strong>${nextEvt.title}</strong> — ${nextEvt.date} @ ${nextEvt.venue}</div>`;
      if (secondEvt) {
        html += `<div class="ticker-item"><span class="ticker-tag">FOLLOWING CARD:</span> <strong>${secondEvt.title}</strong> — ${secondEvt.date}</div>`;
      }
      html += `<div class="ticker-item"><span class="ticker-tag">LIVE AUTO-SYNC:</span> <strong>Connected to Live ESPN UFC Feed</strong></div>`;
      
      tickerContent.innerHTML = html;
    }
  }

  // ==========================================================================
  // ESPN PLAYER VS PLAYER ENGINE
  // ==========================================================================

  function initPlayerVsPlayer() {
    const select1 = document.getElementById('selectFighter1');
    const select2 = document.getElementById('selectFighter2');
    const simBtn = document.getElementById('simulateBtn');

    if (!select1 || !select2) return;

    select1.innerHTML = '';
    select2.innerHTML = '';

    UFC_DATA.fighters.forEach(f => {
      const opt1 = document.createElement('option');
      opt1.value = f.id;
      opt1.textContent = `${f.name} (${f.division}${f.isChampion ? ' 🏆' : ''})`;
      select1.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = f.id;
      opt2.textContent = `${f.name} (${f.division}${f.isChampion ? ' 🏆' : ''})`;
      select2.appendChild(opt2);
    });

    select1.value = selectedFighter1Id;
    select2.value = selectedFighter2Id;

    select1.addEventListener('change', (e) => {
      selectedFighter1Id = e.target.value;
      updateMatchupView();
    });

    select2.addEventListener('change', (e) => {
      selectedFighter2Id = e.target.value;
      updateMatchupView();
    });

    if (simBtn) {
      simBtn.addEventListener('click', () => {
        updateMatchupView();
        const simBox = document.getElementById('simulatorBox');
        if (simBox) {
          simBox.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }

    updateMatchupView();
  }

  function updateMatchupView() {
    const f1 = UFC_DATA.fighters.find(f => f.id === selectedFighter1Id) || UFC_DATA.fighters[0];
    const f2 = UFC_DATA.fighters.find(f => f.id === selectedFighter2Id) || UFC_DATA.fighters[1];

    renderFighterHeader('f1', f1, 'Red');
    renderFighterHeader('f2', f2, 'Blue');
    renderTaleOfTheTape(f1, f2);
    renderSkillBars(f1, f2);
    runSimulation(f1, f2);
  }

  function renderFighterHeader(prefix, fighter, cornerName) {
    const avatarEl = document.getElementById(`${prefix}-avatar`);
    const nameEl = document.getElementById(`${prefix}-name`);
    const nickEl = document.getElementById(`${prefix}-nickname`);
    const recordEl = document.getElementById(`${prefix}-record`);

    if (avatarEl) {
      avatarEl.style.background = fighter.avatarBg;
      avatarEl.innerHTML = `
        ${fighter.flag}
        ${fighter.isChampion ? '<span class="champ-badge">CHAMPION</span>' : ''}
      `;
    }

    if (nameEl) nameEl.textContent = fighter.name;
    if (nickEl) nickEl.textContent = fighter.nickname ? `"${fighter.nickname}"` : fighter.division;
    if (recordEl) recordEl.textContent = `${fighter.record.wins}-${fighter.record.losses}-${fighter.record.draws} (${fighter.record.kos} KOs)`;
  }

  function renderTaleOfTheTape(f1, f2) {
    const container = document.getElementById('taleRowsContainer');
    if (!container) return;

    const rows = [
      { label: 'Height', val1: f1.physical.height, val2: f2.physical.height, num1: f1.physical.heightCm, num2: f2.physical.heightCm },
      { label: 'Reach', val1: f1.physical.reach, val2: f2.physical.reach, num1: f1.physical.reachCm, num2: f2.physical.reachCm },
      { label: 'Stance', val1: f1.physical.stance, val2: f2.physical.stance, isText: true },
      { label: 'Age', val1: f1.physical.age, val2: f2.physical.age, num1: -f1.physical.age, num2: -f2.physical.age },
      { label: 'Division Rank', val1: f1.rank, val2: f2.rank, isText: true },
      { label: 'Striking Landed/Min', val1: f1.stats.slpm, val2: f2.stats.slpm, num1: f1.stats.slpm, num2: f2.stats.slpm },
      { label: 'Strike Defense', val1: `${f1.stats.strDef}%`, val2: `${f2.stats.strDef}%`, num1: f1.stats.strDef, num2: f2.stats.strDef },
      { label: 'Takedowns Avg / 15m', val1: f1.stats.tdAvg, val2: f2.stats.tdAvg, num1: f1.stats.tdAvg, num2: f2.stats.tdAvg },
      { label: 'Takedown Defense', val1: `${f1.stats.tdDef}%`, val2: `${f2.stats.tdDef}%`, num1: f1.stats.tdDef, num2: f2.stats.tdDef },
      { label: 'KO Finish %', val1: `${f1.winMethodPct.ko}%`, val2: `${f2.winMethodPct.ko}%`, num1: f1.winMethodPct.ko, num2: f2.winMethodPct.ko }
    ];

    container.innerHTML = rows.map(r => {
      let isWinner1 = false;
      let isWinner2 = false;

      if (!r.isText && r.num1 !== undefined && r.num2 !== undefined) {
        if (r.num1 > r.num2) isWinner1 = true;
        else if (r.num2 > r.num1) isWinner2 = true;
      }

      return `
        <div class="tape-row">
          <div class="val-left ${isWinner1 ? 'winner-val' : ''}">
            ${r.val1} ${isWinner1 ? '⚡' : ''}
          </div>
          <div class="tape-label">${r.label}</div>
          <div class="val-right ${isWinner2 ? 'winner-val' : ''}">
            ${r.val2} ${isWinner2 ? '⚡' : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderSkillBars(f1, f2) {
    const container1 = document.getElementById('f1-skills-list');
    const container2 = document.getElementById('f2-skills-list');

    if (!container1 || !container2) return;

    const attributes = [
      { key: 'strikingPower', name: 'Striking Power' },
      { key: 'speed', name: 'Speed & Footwork' },
      { key: 'wrestling', name: 'Wrestling & Takedowns' },
      { key: 'jiuJitsu', name: 'Jiu-Jitsu & Submissions' },
      { key: 'cardio', name: 'Cardio Engine' },
      { key: 'defense', name: 'Fight IQ & Defense' }
    ];

    container1.innerHTML = `
      <h3 style="font-family: var(--font-heading); color: var(--red-primary); margin-bottom: 16px;">
        ${f1.name} Attributes
      </h3>
      ${attributes.map(attr => `
        <div class="skill-bar-item">
          <div class="skill-info">
            <span>${attr.name}</span>
            <strong style="color: #fff;">${f1.radar[attr.key]}/100</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill-left" style="width: ${f1.radar[attr.key]}%;"></div>
          </div>
        </div>
      `).join('')}
    `;

    container2.innerHTML = `
      <h3 style="font-family: var(--font-heading); color: var(--blue-accent); margin-bottom: 16px;">
        ${f2.name} Attributes
      </h3>
      ${attributes.map(attr => `
        <div class="skill-bar-item">
          <div class="skill-info">
            <span>${attr.name}</span>
            <strong style="color: #fff;">${f2.radar[attr.key]}/100</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill-right" style="width: ${f2.radar[attr.key]}%;"></div>
          </div>
        </div>
      `).join('')}
    `;
  }

  function runSimulation(f1, f2) {
    const score1 = (f1.radar.strikingPower * 1.2) + (f1.radar.wrestling * 1.1) + (f1.radar.cardio * 1.0) + (f1.stats.tdDef * 0.4);
    const score2 = (f2.radar.strikingPower * 1.2) + (f2.radar.wrestling * 1.1) + (f2.radar.cardio * 1.0) + (f2.stats.tdDef * 0.4);

    const total = score1 + score2;
    const prob1 = Math.round((score1 / total) * 100);
    const prob2 = 100 - prob1;

    const fill1 = document.getElementById('probFill1');
    const fill2 = document.getElementById('probFill2');
    const label1 = document.getElementById('probLabel1');
    const label2 = document.getElementById('probLabel2');
    const textEl = document.getElementById('simBreakdownText');

    if (fill1) fill1.style.width = `${prob1}%`;
    if (fill2) fill2.style.width = `${prob2}%`;

    if (label1) label1.textContent = `${f1.name}: ${prob1}% Win Prob`;
    if (label2) label2.textContent = `${f2.name}: ${prob2}% Win Prob`;

    let favoredFighter = prob1 >= prob2 ? f1 : f2;
    let underdogFighter = prob1 >= prob2 ? f2 : f1;
    let margin = Math.abs(prob1 - prob2);

    let victoryMethod = 'KO/TKO';
    if (favoredFighter.radar.jiuJitsu > 92 && favoredFighter.radar.wrestling > 90) {
      victoryMethod = 'Submission';
    } else if (favoredFighter.radar.cardio > 95) {
      victoryMethod = 'Unanimous Decision';
    }

    if (textEl) {
      textEl.innerHTML = `
        <p><strong>UFC.GRIMALDI.TV Matchup Intelligence:</strong></p>
        <p>Our ESPN-style fight simulation projects <strong>${favoredFighter.name} (${favoredFighter.nickname ? '"' + favoredFighter.nickname + '"' : ''})</strong> as the <strong>${margin > 12 ? 'HEAVY FAVORITE' : 'SLIGHT FAVORITE'}</strong> with a <strong>${Math.max(prob1, prob2)}% win probability</strong>.</p>
        <p style="margin-top: 10px;">Key Factors: ${favoredFighter.name}'s ${favoredFighter.radar.strikingPower > 90 ? 'devastating KO power' : 'elite chain wrestling'} combined with a ${favoredFighter.stats.tdDef}% takedown defense creates a significant stylistic advantage over ${underdogFighter.name}'s ${underdogFighter.style} style. Projected Outcome: <em>${favoredFighter.name} via ${victoryMethod} in Round ${victoryMethod === 'Unanimous Decision' ? '5' : '2'}</em>.</p>
      `;
    }
  }

  // ==========================================================================
  // NEWS STORIES RENDERER
  // ==========================================================================

  function renderNewsStories(filterCategory = 'all') {
    const grid = document.getElementById('newsStoriesGrid');
    if (!grid) return;

    // Ensure all stories have timestamps
    UFC_DATA.stories.forEach(s => {
      if (!s.timestamp) {
        s.timestamp = new Date(s.date).getTime();
      }
    });

    // Sort newest to oldest
    UFC_DATA.stories.sort((a, b) => b.timestamp - a.timestamp);

    // Update featured flag based on sorted order
    UFC_DATA.stories.forEach((s, idx) => {
      s.featured = idx === 0;
    });

    let stories = UFC_DATA.stories;
    if (filterCategory !== 'all') {
      stories = stories.filter(s => s.category.toLowerCase().includes(filterCategory.toLowerCase()));
    }

    grid.innerHTML = stories.map(story => `
      <div class="story-card" data-story-id="${story.id}">
        <div class="story-img-wrapper">
          <img src="${story.image}" alt="${story.title}" class="story-img" />
          <span class="story-category-tag">${story.category}</span>
        </div>
        <div class="story-body">
          <div class="story-meta">
            <span>📅 ${story.date}</span>
            <span>•</span>
            <span>⏱️ ${story.readTime}</span>
          </div>
          <h3 class="story-card-title">${story.title}</h3>
          <p class="story-card-excerpt">${story.summary}</p>
          <div class="story-footer">
            <span style="font-size: 0.8rem; color: var(--text-dim);">By ${story.author}</span>
            <button class="read-more-link" onclick="openStoryModal('${story.id}')">Read Story →</button>
          </div>
        </div>
      </div>
    `).join('');

    const chips = document.querySelectorAll('.filter-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const cat = chip.getAttribute('data-category');
        renderNewsStories(cat);
      });
    });
  }

  window.openStoryModal = function(storyId) {
    const story = UFC_DATA.stories.find(s => s.id === storyId);
    if (!story) return;

    const modal = document.getElementById('storyModal');
    const modalBody = document.getElementById('modalStoryBody');
    if (!modal || !modalBody) return;

    modalBody.innerHTML = `
      <div class="story-category-tag" style="position: static; display: inline-block; margin-bottom: 12px;">${story.category}</div>
      <h1 style="font-family: var(--font-display); font-size: 2.8rem; line-height: 1.1; color: #fff; margin-bottom: 16px;">${story.title}</h1>
      <div class="story-meta" style="font-size: 0.9rem; margin-bottom: 24px;">
        <span>By <strong>${story.author}</strong></span> • <span>${story.date}</span> • <span>${story.readTime}</span>
      </div>
      <img src="${story.image}" alt="${story.title}" style="width: 100%; border-radius: var(--radius-md); margin-bottom: 24px; max-height: 380px; object-fit: cover;" />
      <div class="story-full-text" style="color: var(--text-main); font-size: 1.05rem; line-height: 1.8;">
        ${story.content}
      </div>
    `;

    modal.classList.add('active');
    modal.style.display = 'flex';
  };

  const modalClose = document.getElementById('modalCloseBtn');
  if (modalClose) {
    modalClose.addEventListener('click', () => {
      const modalEl = document.getElementById('storyModal');
      modalEl.classList.remove('active');
      modalEl.style.display = 'none';
    });
  }

  // ==========================================================================
  // UPCOMING EVENTS RENDERER
  // ==========================================================================

  function renderUpcomingEvents() {
    const container = document.getElementById('upcomingEventsList');
    if (!container) return;

    container.innerHTML = UFC_DATA.upcomingEvents.map(event => {
      const mainCardBouts = event.fightCard.filter(b => 
        ['Main Event', 'Co-Main Event', 'Main Card'].includes(b.boutType)
      );
      const prelimsBouts = event.fightCard.filter(b => 
        ['Prelims', 'Early Prelims'].includes(b.boutType)
      );
      
      let cardHtml = '';
      
      if (mainCardBouts.length > 0) {
        cardHtml += `
          <div style="margin-top: 16px;">
            <h4 style="font-family: var(--font-heading); text-transform: uppercase; color: var(--red-primary); font-size: 0.95rem; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
              <span>🔴</span> MAIN CARD
            </h4>
            <table class="fight-card-table">
              <thead>
                <tr>
                  <th>Bout</th>
                  <th>Weight Class</th>
                  <th>Bout Type</th>
                </tr>
              </thead>
              <tbody>
                ${mainCardBouts.map(bout => `
                  <tr class="${bout.boutType === 'Main Event' || bout.boutType === 'Co-Main Event' ? 'title-bout-row' : ''}">
                    <td>
                      <strong style="color: #fff;">${bout.fighter1}</strong> vs <strong style="color: #fff;">${bout.fighter2}</strong>
                    </td>
                    <td>${bout.weightClass}</td>
                    <td style="font-family: var(--font-tech); font-weight: 700; color: var(--gold-accent); text-transform: uppercase;">
                      ${bout.boutType}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
      
      if (prelimsBouts.length > 0) {
        cardHtml += `
          <div style="margin-top: 24px;">
            <h4 style="font-family: var(--font-heading); text-transform: uppercase; color: var(--blue-accent); font-size: 0.95rem; margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
              <span>🔵</span> PRELIMS
            </h4>
            <table class="fight-card-table">
              <thead>
                <tr>
                  <th>Bout</th>
                  <th>Weight Class</th>
                  <th>Bout Type</th>
                </tr>
              </thead>
              <tbody>
                ${prelimsBouts.map(bout => `
                  <tr>
                    <td>
                      <strong style="color: #fff;">${bout.fighter1}</strong> vs <strong style="color: #fff;">${bout.fighter2}</strong>
                    </td>
                    <td>${bout.weightClass}</td>
                    <td style="font-family: var(--font-tech); font-weight: 700; color: var(--text-muted); text-transform: uppercase;">
                      ${bout.boutType}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }

      return `
      <div class="event-banner-card">
        <div class="event-poster-col">
          <img src="${event.poster}" alt="${event.title}" class="event-poster-img" />
        </div>
        <div class="event-details-col">
          <div>
            <div class="event-header-top">
              <span class="event-date-badge">📅 ${event.date}</span>
              <span style="font-family: var(--font-tech); font-weight: 700; color: var(--gold-accent); font-size: 0.9rem;">
                📺 ${event.broadcast}
              </span>
            </div>
            <h2 class="event-card-title">${event.title}</h2>
            <p style="color: var(--gold-accent); font-family: var(--font-heading); font-size: 1.2rem; margin-bottom: 4px;">
              ${event.subtitle}
            </p>
            <p class="event-location">📍 ${event.venue} — ${event.location}</p>
            
            <div class="countdown-box" id="countdown-${event.id}">
              <div class="clock-segment"><div class="clock-val" id="d-${event.id}">00</div><div class="clock-label">Days</div></div>
              <div class="clock-segment"><div class="clock-val" id="h-${event.id}">00</div><div class="clock-label">Hours</div></div>
              <div class="clock-segment"><div class="clock-val" id="m-${event.id}">00</div><div class="clock-label">Mins</div></div>
              <div class="clock-segment"><div class="clock-val" id="s-${event.id}">00</div><div class="clock-label">Secs</div></div>
            </div>
          </div>

          ${cardHtml}
        </div>
      </div>
    `;
    }).join('');
  }

  function startCountdowns() {
    setInterval(() => {
      const now = new Date().getTime();
      UFC_DATA.upcomingEvents.forEach(event => {
        const diff = event.timestamp - now;
        if (diff > 0) {
          const days = Math.floor(diff / (1000 * 60 * 60 * 24));
          const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);

          const dEl = document.getElementById(`d-${event.id}`);
          const hEl = document.getElementById(`h-${event.id}`);
          const mEl = document.getElementById(`m-${event.id}`);
          const sEl = document.getElementById(`s-${event.id}`);

          if (dEl) dEl.textContent = String(days).padStart(2, '0');
          if (hEl) hEl.textContent = String(hours).padStart(2, '0');
          if (mEl) mEl.textContent = String(mins).padStart(2, '0');
          if (sEl) sEl.textContent = String(secs).padStart(2, '0');
        }
      });

      // Update Hero countdown in sync
      const heroBox = document.getElementById('heroCountdownBox');
      if (heroBox && heroBox.style.display !== 'none') {
        const eventId = heroBox.getAttribute('data-event-id');
        const event = UFC_DATA.upcomingEvents.find(e => e.id === eventId);
        if (event) {
          const diff = event.timestamp - now;
          if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const secs = Math.floor((diff % (1000 * 60)) / 1000);

            const dEl = document.getElementById('d-hero');
            const hEl = document.getElementById('h-hero');
            const mEl = document.getElementById('m-hero');
            const sEl = document.getElementById('s-hero');

            if (dEl) dEl.textContent = String(days).padStart(2, '0');
            if (hEl) hEl.textContent = String(hours).padStart(2, '0');
            if (mEl) mEl.textContent = String(mins).padStart(2, '0');
            if (sEl) sEl.textContent = String(secs).padStart(2, '0');
          } else {
            heroBox.style.display = 'none';
          }
        }
      }
    }, 1000);
  }

  function renderChampions() {
    const grid = document.getElementById('championsGrid');
    if (!grid) return;

    grid.innerHTML = UFC_DATA.champions.map(c => `
      <div class="champ-card">
        <div style="font-size: 2.2rem;">🏆</div>
        <div>
          <div class="champ-div-title">${c.division}</div>
          <div class="champ-name-big">${c.champion}</div>
          ${c.interim ? `<div style="font-size: 0.8rem; color: var(--gold-accent);">Interim: ${c.interim}</div>` : ''}
          <div style="font-size: 0.85rem; color: var(--text-dim);">Record: ${c.record}</div>
        </div>
      </div>
    `).join('');
  }

  function filterContent(query) {
    if (!query) {
      renderNewsStories('all');
      return;
    }
    const filteredStories = UFC_DATA.stories.filter(s => 
      s.title.toLowerCase().includes(query) || 
      s.summary.toLowerCase().includes(query) ||
      s.category.toLowerCase().includes(query)
    );
    
    const grid = document.getElementById('newsStoriesGrid');
    if (grid) {
      if (filteredStories.length === 0) {
        grid.innerHTML = `<div style="padding: 40px; text-align: center; color: var(--text-dim); grid-column: 1/-1;">No UFC stories found matching "${query}"</div>`;
      } else {
        renderNewsStories('all');
      }
    }
  }

  function safeParseDate(dateStr) {
    if (!dateStr) return 0;
    if (typeof dateStr === 'number') return dateStr;
    const cleaned = String(dateStr).replace(/-/g, '/');
    const parsed = Date.parse(cleaned);
    return isNaN(parsed) ? 0 : parsed;
  }

  function sortPicksWithPendingTop(picksList) {
    if (!Array.isArray(picksList)) return [];
    return [...picksList].sort((a, b) => {
      const aPending = (a.result || '').toLowerCase() === 'pending';
      const bPending = (b.result || '').toLowerCase() === 'pending';
      if (aPending && !bPending) return -1;
      if (!aPending && bPending) return 1;
      return safeParseDate(b.placedDate) - safeParseDate(a.placedDate);
    });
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

  function repairMojibake(s) {
    return String(s || '')
      .replace(/ΓÇÖ/g, '\u2019')
      .replace(/ΓÇÿ/g, '\u2018')
      .replace(/ΓÇ£/g, '\u201C')
      .replace(/ΓÇ¥/g, '\u201D')
      .replace(/ΓÇœ/g, '\u201C')
      .replace(/ΓÇ/g, '\u201D')
      .replace(/ΓÇô/g, '\u2013')
      .replace(/ΓÇö/g, '\u2014')
      .replace(/ΓÇª/g, '\u2026')
      .replace(/┬╖/g, '\u00B7')
      .replace(/├ù/g, '\u00D7')
      .replace(/â€™/g, '\u2019')
      .replace(/â€œ/g, '\u201C')
      .replace(/â€“/g, '\u2013')
      .replace(/â€”/g, '\u2014');
  }

  function formatSamAnalysis(raw) {
    if (!raw) return '25,000-trial Monte Carlo simulation advantage.';
    let notes = repairMojibake(raw);
    if (notes.includes('---FULLREPLY---')) {
      const parts = notes.split('---FULLREPLY---');
      notes = (parts[1] || parts[0]).trim();
    }
    notes = notes.split('---ODDSLINE---')[0];
    notes = notes
      .replace(/^Auto-logged from [^\n]+\n*/i, '')
      .replace(/^Refreshed from [^\n]+\n*/i, '')
      .replace(/^[·•]\s*Q:.*$/im, '')
      .replace(/\s*[·•]\s*Auto-graded[\s\S]*$/i, '')
      .replace(/\s*Auto-graded[\s\S]*$/i, '')
      .replace(/\s*POSTMORTEM:[\s\S]*$/i, '')
      .trim();
    notes = escapeHtml(notes)
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br>');
    return notes || '25,000-trial Monte Carlo simulation advantage.';
  }

  function renderPicksArray(rawPicks, container) {
    if (window.isGrimaldiVip && !window.isGrimaldiVip()) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; max-width: 440px; margin: 24px auto; text-align: center; background: #111827; border: 1px solid rgba(59,130,246,0.45); border-radius: 20px; padding: 32px 24px;">
          <div style="font-size: 34px; margin-bottom: 10px;">🔒</div>
          <h3 style="font-size: 22px; color: #fff; text-transform: uppercase; margin: 0 0 8px 0;">Grimaldi Bets Login</h3>
          <p style="color: #a1a1aa; font-size: 14px; line-height: 1.5; margin: 0 0 18px 0;">
            Fights, stories, and champions are free. Sign in to see UFC predictions.
          </p>
          <button onclick="window.openGrimaldiAuthModal()" style="padding: 12px 22px; background: linear-gradient(135deg, #2563eb, #3b82f6); color: white; font-weight: 800; font-size: 13px; border: none; border-radius: 24px; cursor: pointer; text-transform: uppercase;">
            Sign In
          </button>
        </div>
      `;
      return;
    }

    const picks = sortPicksWithPendingTop(rawPicks);

    if (picks.length === 0) {
      container.innerHTML = `
        <div style="color:#a1a1aa; padding:40px; text-align:center; grid-column:1/-1; background:#121212; border:1px solid rgba(255,255,255,0.08); border-radius:16px;">
          No UFC picks currently found in Airtable (Grimaldi Bets).
        </div>`;
      return;
    }

    container.innerHTML = picks.map((p, index) => {
      const resLower = (p.result || '').toLowerCase();
      let badgeBg = 'rgba(234,179,8,0.15)';
      let badgeColor = '#facc15';
      let badgeBorder = 'rgba(234,179,8,0.4)';
      let badgeText = 'PENDING';

      if (resLower === 'win' || resLower === 'won') {
        badgeBg = 'rgba(34,197,94,0.15)';
        badgeColor = '#4ade80';
        badgeBorder = 'rgba(34,197,94,0.4)';
        badgeText = 'WIN';
      } else if (resLower === 'loss' || resLower === 'lost') {
        badgeBg = 'rgba(239,68,68,0.15)';
        badgeColor = '#f87171';
        badgeBorder = 'rgba(239,68,68,0.4)';
        badgeText = 'LOSS';
      } else if (resLower === 'push') {
        badgeBg = 'rgba(148,163,184,0.15)';
        badgeColor = '#cbd5e1';
        badgeBorder = 'rgba(148,163,184,0.4)';
        badgeText = 'PUSH';
      }

      const conf = p.confidence || 70;
      const placed = p.placedDate ? `Placed: ${p.placedDate}` : '';
      const event = p.eventDate ? `Event: ${p.eventDate}` : '';
      const dateStr = [placed, event].filter(Boolean).join(' • ');
      const analysisHtml = formatSamAnalysis(p.notes);

      return `
        <details class="pick-card">
          <summary>
            <div class="pick-summary-top">
              <span style="font-size:11px; font-weight:900; color:#dc2626; text-transform:uppercase; letter-spacing:0.08em; background:rgba(220,38,38,0.1); padding:4px 8px; border-radius:8px; border:1px solid rgba(220,38,38,0.2);">UFC</span>
              <span style="background:${badgeBg}; color:${badgeColor}; border:1px solid ${badgeBorder}; padding:4px 12px; border-radius:20px; font-weight:900; font-size:11px; letter-spacing:0.05em;">${badgeText}</span>
            </div>
            <div class="pick-summary-main">
              <h3 class="pick-matchup">${escapeHtml(p.matchup)}</h3>
              <div class="pick-summary-meta">Pick: <strong>${escapeHtml(p.pickedWinner)}</strong> · ${conf}%</div>
            </div>
            <span class="pick-expand-hint">Analysis</span>
          </summary>
          <div class="pick-card-body">
            <div style="margin-bottom:12px;">
              <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:800; color:#a1a1aa; margin-bottom:6px;">
                <span>Win probability</span>
                <span style="color:#ffffff;">${conf}%</span>
              </div>
              <div style="width:100%; height:8px; background:rgba(255,255,255,0.1); border-radius:4px; overflow:hidden;">
                <div style="width:${conf}%; height:100%; background:linear-gradient(90deg, #3b82f6, #60a5fa); border-radius:4px;"></div>
              </div>
            </div>
            <div class="pick-notes">${analysisHtml}</div>
            ${dateStr ? `<div style="font-size:11px; color:#71717a; padding-top:10px; margin-top:12px; font-weight:600;">${escapeHtml(dateStr)}</div>` : ''}
          </div>
        </details>
      `;
    }).join('');
  }

  window.promptAirtableTokenModal = function() {
    const existing = localStorage.getItem('airtable_pat_key') || '';
    const key = prompt("⚡ Connect Live Airtable API (Grimaldi Bets)\n\nEnter your Airtable Personal Access Token (PAT):", existing);
    if (key !== null) {
      const trimmed = key.trim();
      if (trimmed) {
        localStorage.setItem('airtable_pat_key', trimmed);
        alert("✅ Airtable Token saved! Syncing live UFC bets now...");
      } else {
        localStorage.removeItem('airtable_pat_key');
        alert("Airtable Token removed. Using default dataset.");
      }
      fetchGrimaldiUfcPicks();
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

  async function fetchGrimaldiUfcPicks() {
    const container = document.getElementById('grimaldiPicksContainer');
    if (!container) return;

    const savedKey = localStorage.getItem('airtable_pat_key');

    // Attempt 1: Direct Airtable REST API Call if client key is saved
    if (savedKey) {
      try {
        const baseId = "appnbWauDhdcM7mS9";
        const tableId = "tbl9X3RoO9uY4jOhL";
        const filter = encodeURIComponent("OR(League = 'UFC', SEARCH('UFC', League), SEARCH('MMA', League), SEARCH('UFC', {Bet Label}), SEARCH('UFC', Matchup))");
        const url = `https://api.airtable.com/v0/${baseId}/${tableId}?filterByFormula=${filter}&sort[0][field]=Placed%20Date&sort[0][direction]=desc&pageSize=100`;

        const res = await fetch(url, {
          headers: {
            "Authorization": `Bearer ${savedKey}`,
            "Content-Type": "application/json"
          }
        });

        if (res.ok) {
          const data = await res.json();
          if (data.records && Array.isArray(data.records)) {
            const picks = data.records.map((r) => {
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

            if (picks.length > 0) {
              updateAirtableSyncBadge(true, `⚡ Live Airtable (${picks.length} picks)`);
              renderPicksArray(picks, container);
              return;
            }
          }
        }
      } catch (directErr) {
        console.warn("Direct Airtable fetch notice, trying endpoint:", directErr);
      }
    }

    // Attempt 2: Local or Cloudflare Endpoint
    try {
      const headers = savedKey ? { "Authorization": `Bearer ${savedKey}` } : {};
      const res = await fetch('/api/ufc-picks', { headers });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.picks && data.picks.length > 0) {
        const isLive = data.source === 'airtable_live';
        updateAirtableSyncBadge(isLive, isLive ? `⚡ Live Airtable (${data.picks.length} picks)` : 'Airtable Tracked Data Active');
        renderPicksArray(data.picks, container);
        return;
      }
      throw new Error("No picks array in response");
    } catch (err) {
      console.warn("Notice: /api/ufc-picks fetch notice, rendering tracked UFC dataset:", err);
      updateAirtableSyncBadge(false, 'Airtable Tracked Data Active');
      const fallbackPicks = [
  {
    "id": "rec53ucNYaFPFWnZg",
    "matchup": "Gigi Canuto vs Carol Foro",
    "pickedWinner": "Carol Foro",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-08",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Gigi canuto vs Carol foro ufc\n\n---FULLREPLY---\nIn this matchup, **Carol Foro** holds a clear physical and technical advantage across both the striking exchange and mat control against **Gigi Canuto**. \n\nForo operates with superior striking accuracy and volume, consistently establishing range with her long jab and heavy leg kicks to dictate the pace of the fight. Her ability to keep fights standing and deny entry onto the hips limits opponents who rely on mat transitions. Canuto, while possessing submission setups off her back, struggles with striking defense and gets forced onto her back foot when forced to exchange at range. Her lower overall strike output and vulnerability to physical pressuring make it difficult to slow Foro's forward movement. \n\nThe 25,000-trial simulation heavily favors **Carol Foro**, giving her a **65% win probability** compared to **27% for Gigi Canuto**. Expect Foro to control the Octagon center, win the striking exchanges on total head and leg strikes, and secure a decisive victory.\n\n---\n**Market Line (DraftKings):** Carol Foro -198 (66% implied) vs Giovanna Canuto +164 (38% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-08: Gigi Canuto: N/A - Carol Foro: N/A"
  },
  {
    "id": "recOdZyRCrc54MHb2",
    "matchup": "Juliana Miller vs Ravena Oliveira",
    "pickedWinner": "Juliana Miller",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Refreshed from ai.grimaldi.tv (SAM 1.5.8) — was 2026-08-06, re-run with today's stats · Q: Juliana Miller vs Revena Oliveira ufc\n\n---FULLREPLY---\nJuliana Miller brings a high-tempo, grappling-heavy approach defined by relentless forward pressure, active submission attempts, and physical top control. Her ability to drag fights into chaotic scrambles and establish ground control is the primary driver in this matchup. Revena Oliveira possesses dangerous early striking power and explosive movement on the feet, but her defensive wrestling and bottom-position defense leave openings against higher-volume grapplers who push the pace across three rounds. \n\nMiller's superior scramble capability and ground control give her a strong path to victory, holding a 65% win probability to Oliveira's 30%.\n\n---\n**Market Line (DraftKings):** Juliana Miller -298 (75% implied) vs Ravena Oliveira +240 (29% implied) — SAM is **10% below** the market implied probability. · Auto-graded 2026-08-08: Juliana Miller: N/A - Ravena Oliveira: N/A"
  },
  {
    "id": "recHO1T7ICgYPxFlZ",
    "matchup": "Manoel Sousa vs Richie Miranda",
    "pickedWinner": "Manoel Sousa",
    "confidence": 67,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Manoel Sousa vs Richie Miranda\n\n---FULLREPLY---\nManoel Sousa brings an explosive, high-impact striking attack built around dynamic kickboxing, relentless forward movement, and devastating power in both hands. His ability to control distance, scramble effectively out of danger, and punish opponents with early heavy combinations makes him a dangerous force on the feet, alongside a physical frame that helps him defend against grinding wrestling attempts.\n\nRichie Miranda relies on a pressuring, grappling-centric approach focused on ducking under heavy strikes, securing body locks, and controlling fights against the fence and on the mat. However, his defensive striking gaps and vulnerability to power-punchers who can stay upright and establish center-cage control create significant risk against explosive counter-strikers.\n\nSousa's superior striking volume, takedown defense, and knockout upside give him a decisive edge in this matchup, securing a 67% win probability to Miranda's 23%.\n\n---\n**Market Line (FanDuel):** Manoel Sousa -300 (75% implied) vs Richie Miranda +235 (30% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-08: Manoel Sousa: N/A - Richie Miranda: N/A"
  },
  {
    "id": "recTYAaZM6sutbxuz",
    "matchup": "Louie Sutherland vs Jose Montanha da Silva",
    "pickedWinner": "Louie Sutherland",
    "confidence": 67,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Louie sutherland vs Jose Montanha da silva ufc\n\n---FULLREPLY---\nLouie Sutherland brings relentless forward movement, heavy-handed knockout power, and strong physical control inside the Octagon. His ability to push a high pace, land impactful power strikes early, and deny body-lock clinches allows him to take immediate command of fights and overwhelm opponents who struggle under heavy sustained pressure.\n\nJose Montanha da Silva relies on a longer framing range and opportunistic grappling, looking to navigate distance before dragging fights down into top-position control. However, his defensive striking gaps and vulnerability when forced onto his back foot create severe liabilities against explosive punchers who can close distance quickly and dictate where the bout takes place.\n\nSutherland's overwhelming physical edge, striking power, and positional defense give him a commanding path to victory, holding a 67% win probability to Montanha da Silva's 23%.\n\n---\n**Market Line (DraftKings):** Louie Sutherland -192 (66% implied) vs Jose Montanha +160 (38% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-08: Louie Sutherland: N/A - José Montanha: N/A"
  },
  {
    "id": "recJ9hyTOTjLB1KQH",
    "matchup": "Diyar Nurgozhay vs Bruno Lopes",
    "pickedWinner": "Diyar Nurgozhay",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Diyar Nurgozhay vs bruno lopes ufc\n\n---FULLREPLY---\nDiyar Nurgozhay brings an undefeated record built on crisp, patient kickboxing, high-level counter-striking, and strong defensive wrestling. Operating with sharp footwork and well-timed kick combinations, Nurgozhay excels at managing distance, denying desperate shot attempts, and forcing opponents to fight at his tempo from the outside where his precision striking produces heavy damage.\n\nBruno Lopes relies on aggressive forward pressure, physical wrestling, and heavy hooks in close range. While Lopes possesses genuine power and strong top control once he secures ground position, his hittable stance during blitzes and tendency to overcommit on entries leave severe openings against technical counter-punchers who can circle off the cage and punish linear attacks.\n\nNurgozhay's superior striking accuracy, takedown defense, and capability to pick apart aggressive pressurers grant him a decisive advantage in this matchup, holding a 66% win probability to Lopes's 25%.\n\n---\n**Market Line (DraftKings):** Diyar Nurgozhay -148 (60% implied) vs Bruno Lopes +124 (45% implied) — SAM sees **+6% edge** over the market. · Auto-graded 2026-08-08: Bruno Lopes: N/A - Diyar Nurgozhay: N/A"
  },
  {
    "id": "recuC4gDpTITjgHdo",
    "matchup": "Steven Asplund vs Guilherme Pat",
    "pickedWinner": "Steven Asplund",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Steven Asplund vs Guilherme Pat ufc\n\n---FULLREPLY---\nSteven Asplund brings relentless forward pressure, heavy-handed power in tight, and superior physical control inside the pocket. His ability to dictate where the fight takes place, shut down early wrestling entries with solid takedown defense, and land high-volume power combinations on the feet makes him a dangerous force, particularly against fighters who struggle when forced to fight off their back foot.\n\nGuilherme Pat relies on opportunistic submission threats, clever guard work, and scrambling ability once the fight hits the canvas. However, his defensive striking liabilities and lower volume on the feet leave him exposed against physical strikers who can maintain center-cage control, deny his body-lock attempts, and force prolonged striking exchanges.\n\nAsplund's overwhelming striking edge, physical frame, and ability to keep the fight standing give him a decisive path to victory, giving Steven Asplund a 66% win probability to Guilherme Pat's 25%.\n\n---\n**Market Line (DraftKings):** Steven Asplund -298 (75% implied) vs Guilherme Pat +240 (29% implied) — SAM is **9% below** the market implied probability. · Auto-graded 2026-08-08: Steven Asplund: N/A - Guilherme Pat: N/A"
  },
  {
    "id": "recPgaA09S5TWNfTm",
    "matchup": "Ty Miller vs Billy Ray Goff",
    "pickedWinner": "Billy Ray Goff",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Ty Miller vs Billy Ray Goff ufc\n\n---FULLREPLY---\nBilly Ray Goff relies on a high-volume, relentless forward pressure game built around dirty boxing inside the clinch, durable pocket exchanges, and continuous striking output. Goff's ability to wade through incoming strikes, close distance, and trap opponents against the cage creates a grueling pace that wears down fighters who rely on space and clean rhythm to operate.\n\nTy Miller works best as an outside range striker, utilizing sharp straight punches, kick combinations, and lateral movement to keep fights in open space. However, Miller can struggle when forced to fight off his back foot under heavy sustained pressure, where his striking efficiency drops and his defensive wrestling gets tested against relentless clinch grinders.\n\nGoff's relentless pace, physical durability inside the pocket, and superior volume give him the edge to control the tempo and break Miller's outside game, holding a 56% win probability to Miller's 41%. · Auto-graded 2026-08-08: Billy Ray Goff: N/A - Ty Miller: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recQN0f8k7TI5jcd0",
    "matchup": "Lemos vs Thainara",
    "pickedWinner": "Alexia Thainara",
    "confidence": 65,
    "result": "Win",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Amanda Lemos vs Alexia Thainara ufc\n\n---FULLREPLY---\nAmanda Lemos brings brutal single-shot knockout power, explosive counter-hooking, and physical clinch strength to the strawweight division. Her primary avenue to success lies in controlling the center of the Octagon, landing early heavy power strikes, and capitalizing on exchanges where she can force direct pocket battles and disrupt her opponent's rhythm before cardio pacing becomes a factor.\n\nAlexia Thainara operates with higher volume, superior linear movement, and continuous striking combinations that allow her to work effectively from outer range. Thainara’s active movement, sharp footwork to circle away from big power hooks, and consistent jab work present severe challenges for dynamic power-punchers who rely on set-piece explosive bursts rather than high-rate sustained output.\n\nThainara's high pace, distance control, and volume output wear down Lemos's early threat, giving Thainara a 65% win probability to Lemos's 27%.\n\n---\n**Market Line (DraftKings):** Alexia Thainara -265 (73% implied) vs Amanda Lemos +215 (32% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-08: Amanda Lemos: N/A - Alexia Thainara: N/A"
  },
  {
    "id": "rec2ES4HeZO4Stscs",
    "matchup": "Diego Ferreira vs Billy Quarantillo",
    "pickedWinner": "Billy Quarantillo",
    "confidence": 65,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Deigo Ferreira vs Billy Quarantillo ufc\n\n---FULLREPLY---\nDiego Ferreira relies on high-level Brazilian Jiu-Jitsu, explosive power striking inside the pocket, and dangerous submission threats during transitions. His primary route to victory stems from landing heavy early right hands or dragging exchanges to the mat, where his elite black belt guard and back-taking ability allow him to hunt for high-percentage chokes before fatigue sets in.\n\nBilly Quarantillo operates with a grueling, non-stop pressure style built around relentless output, continuous striking combinations, and heavy clinch work against the fence. Quarantillo’s capacity to absorb incoming shots while forcing a blistering pace transforms fights into high-frequency attrition battles, progressively wearing down opponents who rely on lower-volume, set-piece striking.\n\nQuarantillo’s overwhelming pace, superior striking volume, and sustained cardio inside tight exchanges create a significant edge over three rounds, giving Billy Quarantillo a 65% win probability to Diego Ferreira’s 30%.\n\n---\n**Market Line (DraftKings):** Billy Quarantillo +150 (40% implied) vs Carlos Diego Ferreira -180 (64% implied) — SAM sees **+25% edge** over the market. · Auto-graded 2026-08-08: Diego Ferreira: N/A - Billy Quarantillo: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recc466uvcvkgP4pp",
    "matchup": "Gamrot vs Salkilld",
    "pickedWinner": "Quillian Salkilld",
    "confidence": 65,
    "result": "Loss",
    "placedDate": "2026-08-07",
    "eventDate": "2026-08-08",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Mateusz Gamrot vs Quillian Salkilld ufc\n\n---FULLREPLY---\nMateusz Gamrot relies on relentless chain wrestling, continuous level changes, and elite scramble ability to turn fights into grueling mat battles. Gamrot’s primary strength is his cardio engine and persistent double-leg entries, which allow him to exhaust opponents, neutralize striking exchanges in space, and accumulate heavy top control time over three rounds.\n\nQuillian Salkilld brings a sharp, rangy striking Arsenal built around long straight punches, explosive knee counters against level changes, and dangerous submission opportunities in transitional scrambles. Salkilld’s height, reach advantage, and high-volume combination striking from outer range allow him to inflict significant damage before grappling exchanges initiate, while his active front-headlock threats present immediate danger to aggressive shooters.\n\nSalkilld’s precision striking from distance, sharp counter-knees on incoming shots, and turnover ability in scrambles give him a distinct edge over Gamrot’s entry-heavy approach, giving Salkilld a 65% win probability to Gamrot’s 27%. · Auto-graded 2026-08-08: Mateusz Gamrot: N/A - Quillan Salkilld: N/A · POSTMORTEM: unclassified"
  },
  {
    "id": "recyCxJ43KmoqBfJy",
    "matchup": "Uros Medic vs Daniel Rodriguez",
    "pickedWinner": "Daniel Rodriguez",
    "confidence": 55,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Uros medic vs daniel rodriguez ufc\n\n---FULLREPLY---\nThis welterweight matchup between Uros Medic and Daniel Rodriguez shapes up as a high-volume striking duel in Belgrade.\n\nUros Medic brings explosive southpaw knockout power and raw aggression. He lands significant strikes at a heavy clip early in fights and relies on quick power combinations to hunt for finishes. However, Medic can struggle when forced into high-output, point-scoring boxing matches where his pacing slows down after the opening frame, and his defense leaves gaps when pressed backward.\n\nDaniel Rodriguez thrives in long, grueling striking battles. Rodriguez brings higher overall volume, a sharp jab, and durable forward pressure that allows him to break down explosive hitters. His chin and pacing in three-round decisions give him a distinct advantage if Medic fails to land a fight-ending strike in the early minutes. Rodriguez's ability to maintain pace and accumulate significant strikes across all 15 minutes is the dictating factor here.\n\nThe 25,000-trial Monte Carlo simulation computes the win probabilities at:\n- **Daniel Rodriguez:** 55%\n- **Uros Medic:** 47%\n\nDaniel Rodriguez earns the slight edge to prevail via high-volume striking and work rate over three rounds.\n\n---\n**Market Line (DraftKings):** Daniel Rodriguez +300 (25% implied) vs Uros Medic -380 (79% implied) — SAM sees **+30% edge** over the market. · Auto-graded 2026-08-01: Daniel Rodriguez: N/A - Uroš Medić: N/A"
  },
  {
    "id": "rec0Kn20JhHjjmIqp",
    "matchup": "Mateusz Rebecki vs Kyle Prepolec",
    "pickedWinner": "Mateusz Rebecki",
    "confidence": 61,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Mateusz rebecki vs kyle prepolec ufc\n\n---FULLREPLY---\nMateusz Rebecki brings relentless physical wrestling, heavy forward pressure, and dominant top control to this lightweight pairing. Rebecki excels at closing distance rapidly, chaining double-leg takedowns, and suffocating opponents on the canvas with punishing ground-and-pound and position-over-submission control.\n\nKyle Prepolec is a technical, range-oriented kickboxer who relies on fluid combinations, lateral movement, and sharp counter-striking to stay out of danger. However, Prepolec struggles when forced to fight off his back or defend against persistent cage pressure, leaving him vulnerable against high-level wrestlers who refuse to give him operating room.\n\nUnless Prepolec catches Rebecki early on the entry with a clean counter, Rebecki's relentless takedown threat and controlling top game give him a decisive stylistic edge.\n\nThe 25,000-trial Monte Carlo simulation favors Mateusz Rebecki with a 61% win probability to 25% for Kyle Prepolec.\n\n---\n**Market Line (DraftKings):** Mateusz Rebecki -700 (88% implied) vs Kyle Prepolec +500 (17% implied) — SAM is **27% below** the market implied probability. · Auto-graded 2026-08-01: Kyle Prepolec: N/A - Mateusz Rębecki: N/A"
  },
  {
    "id": "reca4wkSTPVZVBnWP",
    "matchup": "Dennis Buzukja vs Bogdan Grad",
    "pickedWinner": "Bogdan Grad",
    "confidence": 61,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Dennis buzukja vs bogdan grad\n\n---FULLREPLY---\nThis featherweight matchup between Dennis Buzukja and Bogdan Grad sets up as a distinct clash between durable forward pressure and high-output kickboxing.\n\nDennis Buzukja relies on toughness, direct pressure, and grinding exchanges to make fights dirty. He is at his best when he can compress the distance, work along the cage, and turn bouts into physical attrition matches. However, Buzukja's strike defense leaves openings when forced to reset on the outside, and his lower overall striking output makes it difficult for him to win prolonged range battles on points.\n\nBogdan Grad brings sharp distance management, fluid combination striking, and superior overall output. Grad excels at fighting off the back foot and sticking long straight punches and body kicks against aggressive fighters who move forward in straight lines. His high striking volume and accuracy allow him to pick apart durable brawlers while avoiding heavy damage inside.\n\nUnless Buzukja can land consistent takedowns and hold Grad against the fence to neutralize the distance, Grad's technical striking edge and volume will control the terms of the fight.\n\nThe Monte Carlo simulation gives Bogdan Grad a 61% win probability, with Dennis Buzukja at 26%.\n\nPick: Bogdan Grad\n\n---\n**Market Line (DraftKings):** Bogdan Grad -198 (66% implied) vs Dennis Buzukja +164 (38% implied) — SAM is **5% below** the market implied probability. · Auto-graded 2026-08-01: Dennis Buzukja: N/A - Bogdan Grad: N/A"
  },
  {
    "id": "recIUCIndKQIqqLS8",
    "matchup": "Oban Elliott vs Michael Oliveira",
    "pickedWinner": "Michael Oliveira",
    "confidence": 60,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Oban Elliott vs Michael Oliveira ufc\n\n---FULLREPLY---\nOban Elliott relies on a physically demanding, wrestling-heavy game plan built around opportunistic takedowns, cage control, and grinding attrition. Elliott is at his best when he can dictate the location of the fight, press opponents against the fence, and accumulate top control time. However, his striking remains somewhat reactive, and he can struggle to make clean entries against lengthier, higher-volume strikers who stick and move.\n\nMichael Oliveira brings dynamic, high-output combination striking and crisp distance management. Oliveira excels at throwing straight punches in bunches, mixing up body-head attacks, and maintaining a high pace that forces grapplers onto their back foot. His lateral movement and active jab make it difficult for opposition to close the distance without taking damage, while his scramble defense allows him to disengage and keep exchanges in open space.\n\nIf Elliott cannot consistently secure takedowns and impose top control, he will be forced into a prolonged striking contest where Oliveira holds a significant advantage in volume, fluid combinations, and overall striking accuracy.\n\nThe 25,000-trial simulation favors Michael Oliveira with a 60% win probability compared to 30% for Oban Elliott.\n\nDefinitive Pick: Michael Oliveira to win.\n\n---\n**Market Line (DraftKings):** Michael Oliveira -375 (79% implied) vs Oban Elliott +295 (25% implied) — SAM is **19% below** the market implied probability. · Auto-graded 2026-08-01: Oban Elliott: N/A - Michael Oliveira: N/A"
  },
  {
    "id": "recRYt7WShlj5Na84",
    "matchup": "Ludovit Klein vs Tofiq Musayev",
    "pickedWinner": "Ludovit Klein",
    "confidence": 58,
    "result": "Loss",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Ludovit klein vs tofiq musayev ufc\n\n---FULLREPLY---\nLudovit Klein brings a technical southpaw striking game, high-level distance management, and rapidly maturing defensive grappling to this lightweight pairing. Klein excels at maintaining range with sharp straight lefts, explosive head kicks, and calculated counter-striking, allowing him to dictate the tempo while neutralizing opponent pressure. His improved cage wrestling and takedown defense have made him far more difficult to control on the ground.\n\nTofiq Musayev is an explosive power striker with violent blitzes and fight-ending power in both hands. Musayev is at his most dangerous early, using sheer speed and ferocious combination flurries to overwhelm opponents before they can get comfortable. However, Musayev's high-output style can leave him exposed to counters when opponents weather the initial storm, and his defense on the back foot can fade against disciplined range strikers who refuse to engage in chaos.\n\nIf Musayev cannot land a clean knockout shot in the opening exchanges, Klein’s cleaner technical defense, southpaw angles, and superior pace control give him a clear structural advantage over 15 minutes. \n\nThe 25,000-trial simulation models Ludovit Klein with a 58% win probability compared to 38% for Tofiq Musayev.\n\nDefinitive Prediction: Ludovit Klein\n\n---\n**Market Line (DraftKings):** Ludovit Klein -270 (73% implied) vs Tofiq Musayev +220 (31% implied) — SAM is **15% below** the market implied probability. · Auto-graded 2026-08-01: Ludovit Klein: N/A - Tofiq Musayev: N/A"
  },
  {
    "id": "recMZep8HAW8Fh1vj",
    "matchup": "Dusko Todorovic vs Robert Valentin",
    "pickedWinner": "Robert Valentin",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Dusko Todorovic vs Robert Valentin\n\n---FULLREPLY---\nDusko Todorovic brings explosive, heavy-handed pocket boxing and relentless forward pressure to this middleweight matchup. Todorovic thrives when he can dictate a chaotic pace, walk opponents down, and land power combinations inside the pocket. However, his aggressive style leaves notable openings in strike defense, and he can be vulnerable against precise counter-striking or persistent grappling threats that force him onto his back foot.\n\nRobert Valentin offers a dynamic, well-rounded game anchored by sharp distance management and opportunistic grappling. Valentin excels at using a long jab and front kicks to keep aggressive punchers at range before timing clean reactive takedowns. Once on the mat, Valentin maintains suffocating top control and active submission threats, capable of capitalizing quickly if Todorovic overextends during high-volume exchanges.\n\nValentin's superior submission threat, cleaner strike defense, and ability to shift levels to dictate where the fight takes place give him the subtle edge over Todorovic's high-variance power striking.\n\n**Simulation Outcome:** Robert Valentin wins in 55% of Monte Carlo trials (Dusko Todorovic 46%).\n\n**Winner Prediction:** Robert Valentin\n\n---\n**Market Line (DraftKings):** Robert Valentin -170 (63% implied) vs Dusko Todorovic +142 (41% implied) — SAM is **8% below** the market implied probability. · Auto-graded 2026-08-01: Duško Todorović: N/A - Robert Valentin: N/A"
  },
  {
    "id": "recMyQ9EiOwMYeAg0",
    "matchup": "Aleksandar Rakic vs Marcin Tybura",
    "pickedWinner": "Aleksandar Rakic",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Aleksandar Rakic vs marcin tybura ufc\n\n---FULLREPLY---\nAleksandar Rakic brings high-level range striking, athletic speed, and destructive leg kicks to this matchup. Rakic excels when he can maintain distance on the outside, chop away at an opponent's lead leg, and set up fluid combination punching down the middle. His lateral movement and fast reset speed make it difficult for heavy pressure fighters to lock him against the fence without eating damage on the way in.\n\nMarcin Tybura relies on physical grinding, smothering clinch control along the cage, and top-position grappling to tire out his opponents. Tybura is at his best when he can turn fights into gritty attrition battles, forcing his opponent to carry his weight in the clinch and capitalizing on ground-and-pound opportunities. However, Tybura can struggle with distance control against faster, lower-leg-kick-heavy strikers who refuse to stand static in front of him.\n\nRakic's speed advantage at range and ability to dictate distance give him the slight edge in controlling where this fight takes place.\n\nThe 25,000-trial simulation gives Aleksandar Rakic a 55% chance to win, with Marcin Tybura at 48%.\n\n---\n**Market Line (DraftKings):** Aleksandar Rakic -395 (80% implied) vs Marcin Tybura +310 (24% implied) — SAM is **25% below** the market implied probability. · Auto-graded 2026-08-01: Marcin Tybura: N/A - Aleksandar Rakic: N/A"
  },
  {
    "id": "recLpLev4ry6GBXxd",
    "matchup": "Jan Blachowicz vs Navajo Stirling",
    "pickedWinner": "Navajo Stirling",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-08-01",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.8) · Q: Jan blachowicz vs navajo stirling ufc\n\n---FULLREPLY---\nJan Blachowicz relies on heavy counter-striking, notorious fight-ending power, and tactical top-control grappling when he can turn bout dynamics into a methodical chess match. Blachowicz is at his best when timing brutal body kicks, landing stiff counter hooks inside the pocket, and using opportunistic reactive takedowns to drain momentum from aggressive strikers. However, his lower overall output, declining foot speed, and tendency to accept extended periods of passive resets make him vulnerable against fluid, high-pace range strikers who stay outside his power arc.\n\nNavajo Stirling brings fluid striking mechanics, active feints, and sharp distance management out of the City Kickboxing pedigree. Stirling excels at operating from the outside, using long jab-cross combinations, heavy calf kicks, and lateral movement to keep opponents on the end of his range while forcing a relentless pace. His speed advantage and defensive footwork allow him to dictate where the fight takes place while systematically avoiding heavy pocket exchanges.\n\nStirling's pronounced edge in strike volume, athletic speed, and distance management creates a distinct stylistic mismatch against Blachowicz's power-reliant, lower-output counter approach.\n\nMonte Carlo simulation results:\n- Navajo Stirling: 59% win probability\n- Jan Blachowicz: 32% win probability\n\n**Prediction:** Navajo Stirling\n\n---\n**Market Line (DraftKings):** Navajo Stirling -325 (76% implied) vs Jan Blachowicz +260 (28% implied) — SAM is **17% below** the market implied probability. · Auto-graded 2026-08-01: Jan Blachowicz: N/A - Navajo Stirling: N/A"
  },
  {
    "id": "recms5ke8Tjc5rd36",
    "matchup": "Leka vs Poppeck",
    "pickedWinner": "Jovan Leka",
    "confidence": 75,
    "result": "Win",
    "placedDate": "2026-07-30",
    "eventDate": "2026-08-01",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.7) · Q: Jovan Leka vs Alexander Poppeck ufc\n\n---FULLREPLY---\nJovan Leka brings a relentless pace and effective high-volume striking paired with strong top-control grappling. His ability to blend continuous forward pressure with tactical takedowns keeps opponents reactive and wears down heavy hitters over three rounds.\n\nAlexander Poppeck relies heavily on his knockout power and explosive leg kicks from distance. While Poppeck possesses dangerous counter-striking capable of turning a fight around in an instant, his lower volume, defensive striking lapses under pressure, and struggles off his back against dominant grapplers present clear defensive vulnerabilities.\n\nIn this matchup, Leka's work rate, grappling control, and ability to dictate where the fight takes place give him a distinct advantage over Poppeck's heavier but less frequent strikes.\n\nThe 25,000-trial simulation heavily favors **Jovan Leka**, giving him a **75% win probability** compared to **25%** for Alexander Poppeck. Expect Leka to establish his rhythm early, integrate grappling, and control the distance to secure the victory.\n\n---\n**Market Line (DraftKings):** Jovan Leka -250 (71% implied) vs Alexander Poppeck +205 (33% implied) — SAM and the market are roughly aligned. · Auto-graded 2026-08-01: Alexander Poppeck: N/A - Jovan Leka: N/A"
  },
  {
    "id": "recxNN1tPyvraDIWA",
    "matchup": "Magomed Ankalaev vs Bogdan Guskov",
    "pickedWinner": "Magomed Ankalaev",
    "confidence": 64,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "2026-07-25",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed ankalaev vs bogdan guskov UFC · Graded 2026-07-25: Magomed Ankalaev def. Bogdan Guskov by TKO, Round 5, 2:41 (UFC Abu Dhabi)."
  },
  {
    "id": "recfROlxv3hj3nsxr",
    "matchup": "Cody Gibson vs Abdul Hussein",
    "pickedWinner": "Abdul Hussein",
    "confidence": 55,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Cody Gibson vs abdul hussein ufc · Auto-graded 2026-07-25: Cody Gibson: N/A - Abdul Hussein: N/A"
  },
  {
    "id": "recJPbx6GSlIwxZVC",
    "matchup": "Nurullo Aliev vs Mike Davis",
    "pickedWinner": "Mike Davis",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Nurullo aliev vs mike davis ufc · Auto-graded 2026-07-25: Mike Davis: N/A - Nurullo Aliev: N/A"
  },
  {
    "id": "recYYsuUZPnvzEl0Z",
    "matchup": "Magomed Tuchalov vs Brendson Ribeiro",
    "pickedWinner": "Magomed Tuchalov",
    "confidence": 56,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed tuchalov vs brendson ribeiro ufc · Auto-graded 2026-07-25: Brendson Ribeiro: N/A - Magomed Tuchalov: N/A"
  },
  {
    "id": "recTmQe7lznCrVK6u",
    "matchup": "Ismael Bonfim vs Axel Sola",
    "pickedWinner": "Ismael Bonfim",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Ismael bonfim vs axel sola ufc · Auto-graded 2026-07-25: Ismael Bonfim: N/A - Axel Sola: N/A"
  },
  {
    "id": "recQp5J3bnIZf9VYL",
    "matchup": "Santiago Ponzinibbio vs Sam Patterson",
    "pickedWinner": "Sam Patterson",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Santiago Ponzinibbio vs sam patterson ufc mma · Auto-graded 2026-07-25: Santiago Ponzinibbio: N/A - Sam Patterson: N/A"
  },
  {
    "id": "recpi8WDpdeDvg1lD",
    "matchup": "Dustin Jacoby vs Muhammad Said",
    "pickedWinner": "Dustin Jacoby",
    "confidence": 57,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Dustin Jacoby vs Muhammad Said ufc mma · Auto-graded 2026-07-25: Dustin Jacoby: N/A - Muhammad Said: N/A"
  },
  {
    "id": "rec5qoZ4Ot4pFHVQy",
    "matchup": "Valter Walker vs Thomas Petersen",
    "pickedWinner": "Valter Walker",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Valter Walker vs Thomas Petersen ufc mma · Auto-graded 2026-07-25: Thomas Petersen: N/A - Valter Walker: N/A"
  },
  {
    "id": "recXY7HVbtebWbKo0",
    "matchup": "Abubakar Vagaev vs Saygid Izagakhmaev",
    "pickedWinner": "Saygid Izagakhmaev",
    "confidence": 52,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Abubakar Vagaev vs Saygid Izagakhmaev ufc mma · Auto-graded 2026-07-25: Abubakar Vagaev: N/A - Saygid Izagakhmaev: N/A"
  },
  {
    "id": "recrGPuszcPgOpojN",
    "matchup": "Rizvan Kuniev vs Tyrell Fortune",
    "pickedWinner": "Rizvan Kuniev",
    "confidence": 53,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Rizvan Kuniev vs Tyrell Fortune ufc mma · Graded 2026-07-25: Rizvan Kuniev def. Tyrell Fortune by TKO, Round 3, 1:12 (UFC Abu Dhabi)."
  },
  {
    "id": "recFVL3w7ANAILMb0",
    "matchup": "Magomed Zaynukov vs Damien Rzepecki",
    "pickedWinner": "Magomed Zaynukov",
    "confidence": 57,
    "result": "Win",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Magomed Zaynukov vs Damien Rzepecki ufc mma · Graded 2026-07-25: Magomed Zaynukov def. Damian Rzepecki by unanimous decision, 30-27 x3 (UFC Abu Dhabi)."
  },
  {
    "id": "recsCLZpFjPEDs3yC",
    "matchup": "Steve Erceg vs Ramazan Temirov",
    "pickedWinner": "Steve Erceg",
    "confidence": 57,
    "result": "Loss",
    "placedDate": "2026-07-25",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.6) · Q: Steve Erceg vs Ramazan Temirov ufc mma · Graded 2026-07-25: Ramazan Temirov def. Steve Erceg by TKO, Round 1, 4:21 (UFC Abu Dhabi)."
  },
  {
    "id": "rec6duGzEUy6hF8V4",
    "matchup": "Kamaru Usman vs Dricus Du Plessis",
    "pickedWinner": "Dricus Du Plessis",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Usman vs Plessis | Graded: Du Plessis def. Usman via unanimous decision, UFC OKC"
  },
  {
    "id": "rec5qB8qq3wE60D0Y",
    "matchup": "Jared Cannonier vs Christian Leroy Duncan",
    "pickedWinner": "Jared Cannonier",
    "confidence": 58,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: J. Cannonier vs C. Duncan | Graded: Duncan def. Cannonier via unanimous decision, UFC OKC"
  },
  {
    "id": "recAuYCXGwao0sRfm",
    "matchup": "C. Hooper vs M. Ramirez",
    "pickedWinner": "C. Hooper",
    "confidence": 64,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: C. Hooper vs M. Ramirez | Graded: Hooper def. Ramirez via R1 submission, UFC OKC"
  },
  {
    "id": "recdFb2dub7qN0OVg",
    "matchup": "Austin Bashi vs Jose Delgado",
    "pickedWinner": "Austin Bashi",
    "confidence": 56,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: a bashi vs j delgado ufc | Graded: Delgado def. Bashi via unanimous decision, UFC OKC"
  },
  {
    "id": "recrASmbepoKXsxgR",
    "matchup": "Jacob Lebosnoyani vs Seokhyun Ko",
    "pickedWinner": "Seokhyun Ko",
    "confidence": 54,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: J Lebosnoyani vs S. Ko | Graded: Lebosnoyani def. Ko via decision, UFC OKC"
  },
  {
    "id": "recNl1jqbkEvCLBVb",
    "matchup": "Levi Rodrigues Jr vs Felipe Franco",
    "pickedWinner": "Levi Rodrigues Jr",
    "confidence": 75,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Levi Rodrigues Jr vs Felipe Franco | Graded: Franco def. Rodrigues Jr via R2 TKO, UFC OKC"
  },
  {
    "id": "recAIZeEqqIzRvlp5",
    "matchup": "RJ Harris vs Alvin Hines",
    "pickedWinner": "RJ Harris",
    "confidence": 52,
    "result": "Win",
    "placedDate": "2026-07-18",
    "eventDate": "",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: Rj Harris vs Alvin Hines | Graded: Harris def. Hines via R1 TKO, UFC OKC"
  },
  {
    "id": "recknyKC8vblZwHSc",
    "matchup": "Ezra Elliott vs Damien Anderson",
    "pickedWinner": "Damien Anderson",
    "confidence": 54,
    "result": "Loss",
    "placedDate": "2026-07-18",
    "eventDate": "2026-07-18",
    "league": "UFC",
    "notes": "Auto-logged from ai.grimaldi.tv (SAM 1.5.5) · Q: ezra elliot vs damien anderson | Graded: Elliott def. Anderson via unanimous decision, UFC OKC"
  },
  {
    "id": "reciu4ie7zLkQCFZB",
    "matchup": "Robert Whittaker vs Nikita Krylov",
    "pickedWinner": "Robert Whittaker",
    "confidence": 59,
    "result": "Win",
    "placedDate": "2026-07-11",
    "eventDate": "",
    "league": "UFC",
    "notes": "Robert Whittaker def. Nikita Krylov by TKO, round 3 (UFC 329)."
  },
  {
    "id": "recV5kha0Iw2EhQFM",
    "matchup": "Conor McGregor vs Max Holloway",
    "pickedWinner": "Max Holloway",
    "confidence": 67,
    "result": "Win",
    "placedDate": "2026-07-10",
    "eventDate": "2026-07-11",
    "league": "UFC",
    "notes": "UFC 329: Max Holloway def. Conor McGregor."
  },
  {
    "id": "recwY9Ehxpyse1drk",
    "matchup": "Paddy Pimblett vs Benoit Saint Denis",
    "pickedWinner": "Paddy Pimblett",
    "confidence": 53,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "UFC 329: Paddy Pimblett def. Benoit Saint Denis."
  },
  {
    "id": "reconAtmsVXDUWIZI",
    "matchup": "Cody Durden vs Alessandro Costa",
    "pickedWinner": "Alessandro Costa",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Alessandro Costa def. Cody Durden by submission, round 2 (UFC 329)."
  },
  {
    "id": "recc6A8GDNfKDTN4e",
    "matchup": "Ryan Gandra vs Zachary Reese",
    "pickedWinner": "Zachary Reese",
    "confidence": 60,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Ryan Gandra def. Zachary Reese by KO, round 1 (UFC 329)."
  },
  {
    "id": "rec4S4incRlqLruVG",
    "matchup": "Damien Pinas vs Cesar Almeida",
    "pickedWinner": "Cesar Almeida",
    "confidence": 78,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Damian Pinas def. Cesar Almeida by KO, round 1."
  },
  {
    "id": "recESLCVPwGkZHXYB",
    "matchup": "Tracy Cortez vs Wang Cong",
    "pickedWinner": "Wang Cong",
    "confidence": 54,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Wang Cong def. Tracy Cortez by unanimous decision (UFC 329)."
  },
  {
    "id": "recUXK7CBKDLnpv0a",
    "matchup": "Luke Riley vs Kai Kamaka",
    "pickedWinner": "Kai Kamaka",
    "confidence": 59,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Luke Riley def. Kai Kamaka III by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recDkEC5lvZGoVRxA",
    "matchup": "Garbrandt vs Yanez",
    "pickedWinner": "Adrian Yanez",
    "confidence": 57,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Adrian Yanez def. Cody Garbrandt by TKO, round 1 (UFC 329)."
  },
  {
    "id": "reclkzCvOVEN6UPsu",
    "matchup": "Gable Stevenson vs Elisha Ellison",
    "pickedWinner": "Gable Stevenson",
    "confidence": 94,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Gable Steveson def. Elisha Ellison by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recM8urwHcGQsd7kR",
    "matchup": "Robert Whittaker vs Nikita Krylov",
    "pickedWinner": "Robert Whittaker",
    "confidence": 70,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Robert Whittaker def. Nikita Krylov by TKO, round 3 (UFC 329)."
  },
  {
    "id": "receRTg40fg9Xocni",
    "matchup": "King Green vs Terrance McKinney",
    "pickedWinner": "King Green",
    "confidence": 66,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "King Green def. Terrance McKinney by TKO, round 1 (UFC 329)."
  },
  {
    "id": "recCbVq8VQNmSV9c4",
    "matchup": "Brandon Royval vs Lone'er Kavanagh",
    "pickedWinner": "Brandon Royval",
    "confidence": 82,
    "result": "Win",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "Brandon Royval def. Lone'er Kavanagh by submission, round 3 (UFC 329)."
  },
  {
    "id": "recYDzzatUdd5WQYg",
    "matchup": "Cory Sandhagen vs Mario Bautista",
    "pickedWinner": "Cory Sandhagen",
    "confidence": 68,
    "result": "Loss",
    "placedDate": "2026-07-09",
    "eventDate": "",
    "league": "UFC",
    "notes": "UFC 329: Mario Bautista def. Cory Sandhagen."
  }
];
      
      renderPicksArray(fallbackPicks, container);
    }
  }

  window.fetchGrimaldiUfcPicks = fetchGrimaldiUfcPicks;
  setTimeout(fetchGrimaldiUfcPicks, 50);
});


// Universal Full Site Access Gate Handler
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
  } catch(e) {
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

window.checkSiteGate = function() {
  const gate = document.getElementById('fullSiteAuthGate');
  if (gate) gate.style.display = 'none';
  const main = document.querySelector('main') || document.getElementById('root') || document.querySelector('.main-content');
  if (main) {
    main.style.filter = 'none';
    main.style.pointerEvents = 'auto';
    main.style.userSelect = 'auto';
  }
  document.body.style.overflow = '';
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
      if (btn) { btn.disabled = false; btn.textContent = "Sign In"; }
      return;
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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { window.checkSiteGate(); refreshSportsAccess(); });
} else {
  window.checkSiteGate();
  refreshSportsAccess();
}
setInterval(window.checkSiteGate, 1000);
