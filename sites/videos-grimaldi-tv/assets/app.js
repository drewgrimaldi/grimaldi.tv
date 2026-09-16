(() => {
  "use strict";

  const REFRESH_INTERVAL_SECONDS = 120; // Auto-update every 2 minutes

  const els = {
    heroPlayerBox: document.getElementById("heroPlayerBox"),
    heroIframe: document.getElementById("heroIframe"),
    heroPlaceholder: document.getElementById("heroPlaceholder"),
    heroTitle: document.getElementById("heroTitle"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    heroBadge: document.getElementById("heroBadge"),
    heroWatchers: document.getElementById("heroWatchers"),
    vodsContainer: document.getElementById("vodsContainer"),
    sidebarFeed: document.getElementById("sidebarFeed"),
    searchInput: document.getElementById("searchInput"),
    refreshBtn: document.getElementById("refreshBtn"),
    filterTabs: document.querySelectorAll(".filter-tab-pill"),
    broadcastGrid: document.getElementById("broadcastGrid"),
    autoUpdateTimer: document.getElementById("autoUpdateTimer"),
    lastUpdatedText: document.getElementById("lastUpdatedText")
  };

  let allVideos = [];
  let currentFilter = "all";
  let activeVideo = null;
  let watcherTimer = null;
  let theaterMode = false;
  let countdownSec = REFRESH_INTERVAL_SECONDS;
  let countdownTimer = null;
  let lastUpdateTime = Date.now();

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>'"]/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[c]
    ));
  }

  function hashStr(s) {
    let h = 2166136261;
    const str = String(s || "");
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function renderWatcherCount(vid) {
    if (!els.heroWatchers) return;
    const base = 5400 + (hashStr(vid?.id || "default") % 8200);
    const drift = (hashStr(Date.now().toString().slice(0, -3)) % 120) - 50;
    const count = Math.max(1800, base + drift);
    els.heroWatchers.textContent = count.toLocaleString("en-US");
  }

  function playHeroVideo(vid) {
    activeVideo = vid;
    if (!vid) return;

    if (els.heroTitle) els.heroTitle.textContent = vid.title;
    if (els.heroSubtitle) els.heroSubtitle.textContent = vid.channel + " • " + vid.views;

    if (els.heroBadge) {
      if (vid.isGrimaldi) {
        els.heroBadge.className = "vod-platform-badge badge-grimaldi";
        els.heroBadge.textContent = "GRIMALDI.TV ORIGINAL";
      } else {
        els.heroBadge.className = "vod-platform-badge badge-youtube";
        els.heroBadge.textContent = "TRENDING NOW";
      }
    }

    renderWatcherCount(vid);
    if (watcherTimer) clearInterval(watcherTimer);
    watcherTimer = setInterval(() => renderWatcherCount(vid), 4000);

    // Play directly in on-page iframe - NO OFF-SITE NAVIGATION
    if (els.heroIframe) {
      els.heroIframe.src = "https://www.youtube.com/embed/" + vid.id + "?autoplay=1&rel=0";
      els.heroIframe.classList.remove("hidden");
    }
    if (els.heroPlaceholder) els.heroPlaceholder.classList.add("hidden");

    els.heroPlayerBox?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCards(videos) {
    if (!els.vodsContainer) return;

    if (!videos || videos.length === 0) {
      els.vodsContainer.innerHTML = '<div style="grid-column: 1/-1; text-align:center; padding: 60px 20px; color: var(--text-secondary); font-size: 1.1rem; font-weight:700;">No trending videos found matching this filter. Try refreshing or changing categories.</div>';
      return;
    }

    els.vodsContainer.innerHTML = videos.map((v) => {
      const isGrim = !!v.isGrimaldi;
      const badgeClass = isGrim ? "badge-grimaldi" : "badge-youtube";
      const badgeText = isGrim ? "GRIMALDI.TV" : "TRENDING";

      return `
        <div class="vod-card" data-video-id="${escapeHtml(v.id)}">
          <div class="vod-thumb-wrap" data-play-id="${escapeHtml(v.id)}" style="cursor:pointer;" title="Click to Play in Stage">
            <img src="${escapeHtml(v.thumbnail)}" alt="${escapeHtml(v.title)}" loading="lazy">
            <div class="vod-platform-badge ${badgeClass}">${badgeText}</div>
            <div class="vod-duration-badge">${escapeHtml(v.duration || "HD")}</div>
            <div class="vod-play-overlay">
              <div class="vod-play-icon" style="background:#ef4444; color:#fff">▶</div>
            </div>
          </div>
          <div class="vod-body">
            <div class="vod-meta-row">
              <span>${escapeHtml(v.published || "Recent")}</span>
              <span style="font-weight: 800; color: #ef4444">${escapeHtml(v.views || "Hot")}</span>
            </div>
            <h3 class="vod-title">
              <a href="javascript:void(0)" data-play-id="${escapeHtml(v.id)}">${escapeHtml(v.title)}</a>
            </h3>
            <p class="vod-desc">${escapeHtml(v.channel)}</p>
            <div class="ep-links-row">
              <button class="ep-link-btn btn-play-primary" type="button" data-play-id="${escapeHtml(v.id)}">▶ Play Video</button>
              <button class="ep-link-btn" type="button" data-share-url="https://videos.grimaldi.tv/?v=${encodeURIComponent(v.id)}">Share</button>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Attach click listeners to cards and play buttons - ALL STAY ON SITE
    els.vodsContainer.querySelectorAll("[data-play-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const id = btn.getAttribute("data-play-id");
        const found = allVideos.find(x => x.id === id);
        if (found) playHeroVideo(found);
      });
    });

    els.vodsContainer.querySelectorAll("[data-share-url]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const url = btn.getAttribute("data-share-url");
        if (url) {
          navigator.clipboard.writeText(url).then(() => showToast("Video link copied to clipboard!"));
        }
      });
    });
  }

  function renderSidebar(videos) {
    if (!els.sidebarFeed) return;
    const topPicks = videos.slice(0, 10);
    els.sidebarFeed.innerHTML = topPicks.map((v) => {
      return `
        <div class="mini-video-card" data-play-id="${escapeHtml(v.id)}" style="cursor:pointer;">
          <img class="mini-thumb" src="${escapeHtml(v.thumbnail)}" alt="${escapeHtml(v.title)}" loading="lazy">
          <div class="mini-info">
            <div class="mini-title">${escapeHtml(v.title)}</div>
            <div class="mini-channel">${escapeHtml(v.channel)}</div>
          </div>
        </div>
      `;
    }).join("");

    els.sidebarFeed.querySelectorAll("[data-play-id]").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-play-id");
        const found = allVideos.find(x => x.id === id);
        if (found) playHeroVideo(found);
      });
    });
  }

  function filterVideos() {
    const q = (els.searchInput?.value || "").toLowerCase().trim();
    let filtered = [...allVideos];

    if (currentFilter === "sports") {
      filtered = filtered.filter(v => v.category === "sports");
    } else if (currentFilter === "news") {
      filtered = filtered.filter(v => v.category === "news" || v.category === "shows");
    } else if (currentFilter === "viral") {
      filtered = filtered.filter(v => v.category === "viral");
    }

    if (q) {
      filtered = filtered.filter(v => 
        (v.title || "").toLowerCase().includes(q) || 
        (v.channel || "").toLowerCase().includes(q)
      );
    }

    renderCards(filtered);
  }

  async function loadFeed(forceRefresh = false) {
    if (!forceRefresh && allVideos.length === 0) showSkeletons();

    try {
      const url = "/api/videos" + (forceRefresh ? "?refresh=true" : "");
      let res = await fetch(url);
      let data = null;
      if (res.ok) {
        data = await res.json();
      }

      if (data && data.videos && data.videos.length > 0) {
        allVideos = data.videos;
        lastUpdateTime = Date.now();
        countdownSec = REFRESH_INTERVAL_SECONDS;

        if (els.lastUpdatedText) {
          els.lastUpdatedText.textContent = "Updated " + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        // Set initial hero if not set
        if (!activeVideo && allVideos.length > 0) {
          // Check url param ?v=
          const params = new URLSearchParams(window.location.search);
          const vParam = params.get("v");
          const target = (vParam && allVideos.find(x => x.id === vParam)) || allVideos[0];
          playHeroVideo(target);
        }

        filterVideos();
        renderSidebar(allVideos);
      }
    } catch (err) {
      console.warn("Feed refresh error:", err);
    }
  }

  function showSkeletons() {
    if (!els.vodsContainer) return;
    els.vodsContainer.innerHTML = Array.from({ length: 9 }).map(() => `
      <div class="skeleton-card">
        <div class="skeleton skeleton-thumb"></div>
        <div class="skeleton-body">
          <div class="skeleton skeleton-text" style="width:40%;"></div>
          <div class="skeleton skeleton-text" style="width:90%;"></div>
          <div class="skeleton skeleton-text" style="width:70%;"></div>
        </div>
      </div>
    `).join("");
  }

  function showToast(msg) {
    let t = document.getElementById("grimaldiToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "grimaldiToast";
      t.className = "toast-pill";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("visible");
    setTimeout(() => t.classList.remove("visible"), 2500);
  }

  function startAutoUpdateTimer() {
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(() => {
      countdownSec--;
      if (countdownSec <= 0) {
        countdownSec = REFRESH_INTERVAL_SECONDS;
        loadFeed(true);
      }
      if (els.autoUpdateTimer) {
        const m = Math.floor(countdownSec / 60);
        const s = String(countdownSec % 60).padStart(2, '0');
        els.autoUpdateTimer.textContent = `${m}:${s}`;
      }
    }, 1000);
  }

  // Global window helpers for inline handlers
  window.toggleTheaterMode = function() {
    theaterMode = !theaterMode;
    if (els.broadcastGrid) {
      els.broadcastGrid.classList.toggle("theater-mode", theaterMode);
    }
  };

  window.shareActiveVideo = function() {
    if (!activeVideo) return;
    const url = "https://videos.grimaldi.tv/?v=" + encodeURIComponent(activeVideo.id);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => showToast("Share link copied to clipboard!"));
    }
  };

  window.toggleGrimaldiMenu = function(show) {
    const drawer = document.getElementById("grimaldiMenuDrawer");
    const backdrop = document.getElementById("grimaldiMenuBackdrop");
    if (drawer && backdrop) {
      const open = typeof show === "boolean" ? show : !drawer.classList.contains("open");
      drawer.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
    }
  };

  // Setup Event Listeners
  if (els.searchInput) {
    els.searchInput.addEventListener("input", filterVideos);
  }

  if (els.refreshBtn) {
    els.refreshBtn.addEventListener("click", () => {
      els.refreshBtn.textContent = "⏳ Updating...";
      loadFeed(true).then(() => {
        els.refreshBtn.textContent = "🔄 Refresh Now";
        showToast("Videos feed updated!");
      });
    });
  }

  els.filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      els.filterTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentFilter = tab.getAttribute("data-filter") || "all";
      filterVideos();
    });
  });

  // Init
  loadFeed(false);
  startAutoUpdateTimer();
})();
