(function () {
  var CF_HOST = "customer-5ri6gyeyivgck997.cloudflarestream.com";
  var SUPABASE_URL = "https://qfldfzjqufynrpnjsgex.supabase.co";
  var SUPABASE_KEY = "sb_publishable_c-tljO1Nskf685RK4nWiJg_bbj06fuh";
  var episodes = [];
  var currentId = "";
  var fetching = false;

  function onEpisodes() {
    return (location.pathname || "").toLowerCase().indexOf("/episodes") !== -1;
  }

  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function youtubeId(url) {
    var m = String(url || "").match(/(?:v=|\/embed\/|youtu\.be\/)([0-9A-Za-z_-]{11})/);
    return m ? m[1] : "";
  }

  function streamUid(url) {
    var text = String(url || "").trim();
    var m = text.match(/cloudflarestream\.com\/([a-f0-9]{32})/i);
    if (m) return m[1].toLowerCase();
    if (/^[a-f0-9]{32}$/i.test(text)) return text.toLowerCase();
    return "";
  }

  function rumbleEmbed(url) {
    var text = String(url || "");
    if (!text) return "";
    if (/\/embed\//i.test(text)) return text;
    var m = text.match(/rumble\.com\/embed\/([^/?#]+)/i);
    return m ? "https://rumble.com/embed/" + m[1] : "";
  }

  function thumbFor(ep) {
    if (ep.cover_image_url) return ep.cover_image_url;
    if (ep.uid) return "https://" + CF_HOST + "/" + ep.uid + "/thumbnails/thumbnail.jpg?time=12s";
    if (ep.yt) return "https://img.youtube.com/vi/" + ep.yt + "/hqdefault.jpg";
    return "/grimaldi-logo-flag.jpg";
  }

  function playerSrc(ep, autoplay) {
    var ap = autoplay ? "true" : "false";
    if (ep.uid) {
      return "https://" + CF_HOST + "/" + encodeURIComponent(ep.uid) + "/iframe?autoplay=" + ap + "&controls=true&muted=false&preload=auto";
    }
    if (ep.yt) {
      return "https://www.youtube.com/embed/" + encodeURIComponent(ep.yt) + "?autoplay=" + (autoplay ? "1" : "0") + "&rel=0";
    }
    if (ep.rumble) return ep.rumble;
    return "";
  }

  function sourceLabel(ep) {
    if (ep.uid) return "Cloudflare";
    if (ep.yt) return "YouTube";
    if (ep.rumble) return "Rumble";
    return "Episode";
  }

  function formatDate(d) {
    if (!d) return "";
    try {
      return new Date(String(d).slice(0, 10) + "T12:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch (e) {
      return String(d);
    }
  }

  function normalize(row) {
    var uid = streamUid(row.cloudflare_url);
    var yt = youtubeId(row.youtube_url);
    var rumble = rumbleEmbed(row.rumble_url);
    return {
      id: String(row.id || ""),
      title: row.title || "THE DREW GRIMALDI PODCAST",
      guest: row.guest || "",
      description: row.description || "",
      publish_date: row.publish_date || "",
      duration: row.duration || "",
      youtube_url: row.youtube_url || "",
      rumble_url: row.rumble_url || "",
      cloudflare_url: row.cloudflare_url || "",
      cover_image_url: row.cover_image_url || "",
      uid: uid,
      yt: yt,
      rumble: rumble
    };
  }

  function playable(ep) {
    return !!(ep && (ep.uid || ep.yt || ep.rumble));
  }

  function wantedId() {
    try {
      var q = new URLSearchParams(location.search).get("play");
      if (q) return q;
    } catch (e) {}
    var hash = String(location.hash || "");
    var m = hash.match(/play=([^&]+)/i);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function setPlayParam(id) {
    try {
      var url = new URL(location.href);
      url.searchParams.set("play", id);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function findEpisode(idOrTitle) {
    var key = String(idOrTitle || "").trim().toLowerCase().replace(/\s+/g, " ");
    if (!key) return null;
    for (var i = 0; i < episodes.length; i++) {
      if (episodes[i].id.toLowerCase() === key) return episodes[i];
    }
    for (var j = 0; j < episodes.length; j++) {
      if (String(episodes[j].title || "").trim().toLowerCase().replace(/\s+/g, " ") === key) return episodes[j];
    }
    return null;
  }

  function renderList() {
    var list = document.getElementById("gw-list");
    if (!list) return;
    list.innerHTML = episodes.map(function (ep) {
      var active = ep.id === currentId ? " is-active" : "";
      var meta = [formatDate(ep.publish_date), sourceLabel(ep)].filter(Boolean).join(" · ");
      return (
        '<button type="button" class="gw-item' + active + '" data-gw-id="' + esc(ep.id) + '">' +
          '<span class="gw-thumb">' +
            '<img src="' + esc(thumbFor(ep)) + '" alt="">' +
            (ep.id === currentId ? '<span class="gw-playdot">▶</span>' : "") +
          "</span>" +
          '<span>' +
            '<span class="gw-item-title">' + esc(ep.title) + "</span>" +
            '<span class="gw-item-meta">' + esc(meta) + "</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");
  }

  function play(ep, autoplay) {
    if (!ep || !playable(ep)) return;
    currentId = ep.id;
    var iframe = document.getElementById("gw-iframe");
    var title = document.getElementById("gw-title");
    var sub = document.getElementById("gw-sub");
    var desc = document.getElementById("gw-desc");
    var links = document.getElementById("gw-links");
    var src = playerSrc(ep, !!autoplay);
    if (iframe && src) iframe.src = src;
    if (title) title.textContent = ep.title;
    if (sub) {
      var bits = [formatDate(ep.publish_date), ep.guest ? ("with " + ep.guest) : "", ep.duration, sourceLabel(ep)];
      sub.textContent = bits.filter(Boolean).join(" · ");
    }
    if (desc) {
      desc.textContent = ep.description || "";
      desc.classList.remove("is-open");
    }
    var more = document.getElementById("gw-more");
    if (more) {
      more.textContent = "More";
      more.classList.remove("is-visible");
      requestAnimationFrame(function () {
        var needsMore = !!(ep.description && desc && desc.scrollHeight > desc.clientHeight + 4);
        if (needsMore) more.classList.add("is-visible");
      });
    }
    if (links) {
      var out = [];
      if (ep.uid) out.push('<a href="https://' + CF_HOST + "/" + esc(ep.uid) + '/watch" target="_blank" rel="noopener noreferrer">Watch on Grimaldi</a>');
      if (ep.youtube_url) out.push('<a href="' + esc(ep.youtube_url) + '" target="_blank" rel="noopener noreferrer">YouTube</a>');
      if (ep.rumble_url) out.push('<a href="' + esc(ep.rumble_url) + '" target="_blank" rel="noopener noreferrer">Rumble</a>');
      links.innerHTML = out.join("");
    }
    setPlayParam(ep.id);
    renderList();
  }

  function defaultEpisode() {
    var wanted = findEpisode(wantedId());
    if (wanted && playable(wanted)) return wanted;
    for (var i = 0; i < episodes.length; i++) if (episodes[i].uid) return episodes[i];
    for (var j = 0; j < episodes.length; j++) if (playable(episodes[j])) return episodes[j];
    return episodes[0] || null;
  }

  function stageHtml() {
    return (
      '<div class="gw-grid">' +
        '<div class="gw-player-col">' +
          '<div class="gw-player-wrap">' +
            '<div class="gw-aspect"><iframe id="gw-iframe" title="Grimaldi episode player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' +
            '<div class="gw-meta">' +
              '<p class="gw-kicker">Now playing</p>' +
              '<h2 id="gw-title">THE DREW GRIMALDI PODCAST</h2>' +
              '<p class="gw-sub" id="gw-sub"></p>' +
              '<p class="gw-desc" id="gw-desc"></p>' +
              '<button type="button" class="gw-more" id="gw-more">More</button>' +
              '<div class="gw-links" id="gw-links"></div>' +
            "</div>" +
          "</div>" +
        "</div>" +
        '<aside class="gw-rail">' +
          '<div class="gw-rail-head">Up next</div>' +
          '<div id="gw-list"></div>' +
        "</aside>" +
      "</div>"
    );
  }

  function host() {
    return document.querySelector("main .max-w-7xl") || document.querySelector("main");
  }

  function gridReady() {
    var main = document.querySelector("main");
    if (!main) return false;
    return /all podcasts|episodes/i.test(main.textContent || "") || !!main.querySelector(".grid .bg-card");
  }

  async function loadEpisodes() {
    if (fetching || episodes.length) return;
    fetching = true;
    try {
      var res = await fetch(
        SUPABASE_URL + "/rest/v1/episodes?select=id,title,guest,description,duration,publish_date,cover_image_url,cloudflare_url,youtube_url,rumble_url&order=publish_date.desc&limit=200",
        { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } }
      );
      if (!res.ok) throw new Error("episodes " + res.status);
      var rows = await res.json();
      episodes = (rows || []).map(normalize);
    } catch (err) {
      episodes = [];
    } finally {
      fetching = false;
    }
  }

  async function mount() {
    if (!onEpisodes()) {
      var old = document.getElementById("grimaldi-watch-stage");
      if (old) {
        var frame = document.getElementById("gw-iframe");
        if (frame) frame.removeAttribute("src");
        old.remove();
      }
      currentId = "";
      return;
    }
    if (!gridReady()) return;
    if (document.getElementById("grimaldi-watch-stage")) return;
    var parent = host();
    if (!parent) return;
    await loadEpisodes();
    if (!episodes.length) return;
    var resume = currentId;
    var stage = document.createElement("div");
    stage.id = "grimaldi-watch-stage";
    stage.innerHTML = stageHtml();
    parent.insertBefore(stage, parent.firstChild);
    play(findEpisode(resume) || defaultEpisode(), false);
  }

  document.addEventListener("click", function (e) {
    var moreBtn = e.target && e.target.closest ? e.target.closest("#gw-more") : null;
    if (moreBtn) {
      e.preventDefault();
      e.stopPropagation();
      var descEl = document.getElementById("gw-desc");
      if (!descEl) return;
      var open = descEl.classList.toggle("is-open");
      moreBtn.textContent = open ? "Less" : "More";
      return;
    }
    var item = e.target && e.target.closest ? e.target.closest("[data-gw-id]") : null;
    if (item) {
      e.preventDefault();
      e.stopPropagation();
      var ep = findEpisode(item.getAttribute("data-gw-id"));
      play(ep, true);
      var stage = document.getElementById("grimaldi-watch-stage");
      if (stage) stage.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (!onEpisodes()) return;
    var card = e.target && e.target.closest ? e.target.closest(".bg-card.rounded-2xl, .snap-start") : null;
    if (!card) return;
    var heading = card.querySelector("h3");
    if (!heading) return;
    var match = findEpisode(heading.textContent);
    if (!match || !playable(match)) return;
    e.preventDefault();
    e.stopPropagation();
    play(match, true);
    var box = document.getElementById("grimaldi-watch-stage");
    if (box) box.scrollIntoView({ behavior: "smooth", block: "start" });
  }, true);

  window.addEventListener("popstate", function () { mount(); });
  var obs = new MutationObserver(function () { mount(); });
  obs.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  setInterval(mount, 700);
})();
