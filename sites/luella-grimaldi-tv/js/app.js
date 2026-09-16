(function () {
  const DATA = window.LUELLA_DATA;
  const STORE_KEY = "luella_grimaldi_tv_profile_v2";

  const DEFAULT_PROFILE = {
    name: "Luella",
    avatar: "magic_unicorn",
    title: "Star Scholar",
    xp: 100,
    theme: "dark",
    soundEnabled: true,
    unlockedBadges: ["first_play"],
    savedStories: [],
    highScores: { math: 0, words: 0, geo: 0, logic: 0 },
    autoRead: false
  };

  const state = {
    view: "hub",
    profile: loadProfile(),
    story: {
      mode: "story",
      themeKey: "space",
      customIdea: "",
      path: [],
      nodeId: null,
      weaving: false,
      chat: [
        {
          sender: "sparky",
          text: "Hi Luella! I'm Sparky, your story buddy. Tell me an idea, ask a question, or let's make a silly adventure together!"
        }
      ],
      chatInput: "",
      thinking: false,
      speaking: false,
      paused: false,
      loadingVoice: false,
      voiceError: "",
      highlight: -1
    },
    math: { mode: "add", score: 0, streak: 0, problem: null, input: "", result: null },
    word: { mode: "scramble", score: 0, tiles: [], used: [], guess: "", index: 0, status: "", secret: "", tries: [], key: "" },
    geo: { index: 0, score: 0, picked: null },
    logic: { mode: "simon", seq: [], step: 0, showing: false, lit: null, status: "idle", mem: [], flipped: [], matched: [], lock: false, code: [], guess: [], lastHint: "", pattern: [], patternPick: null },
    creative: { color: "#ec4899", size: 18, tool: "pen", snapshot: null, notes: Array(8).fill(null) },
    clubhouse: false
  };

  const NOTE_FREQ = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  const NOTE_NAMES = ["C", "D", "E", "F", "G", "A", "B", "C"];
  const PIX_COLORS = ["#111111", "#ffffff", "#ec4899", "#a855f7", "#6366f1", "#06b6d4", "#10b981", "#fbbf24", "#f97316", "#ef4444", "#fb7185", "#38bdf8"];

  const audio = {
    ctx: null,
    muted: !state.profile.soundEnabled,
    init() {
      if (!this.ctx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
    },
    playTone(freq, type = "sine", dur = 0.2, vol = 0.2) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + dur);
      } catch (_) {}
    },
    click() { this.playTone(600, "sine", 0.05, 0.15); },
    correct() {
      this.playTone(523.25, "sine", 0.15, 0.25);
      setTimeout(() => this.playTone(659.25, "sine", 0.15, 0.25), 100);
      setTimeout(() => this.playTone(783.99, "sine", 0.25, 0.3), 200);
    },
    wrong() {
      this.playTone(180, "sawtooth", 0.2, 0.25);
      setTimeout(() => this.playTone(130, "sawtooth", 0.3, 0.25), 150);
    },
    victory() {
      [440, 554.37, 659.25, 880].forEach((f, i) => setTimeout(() => this.playTone(f, "triangle", 0.2, 0.3), i * 120));
    }
  };

  const voice = {
    utter: null,
    player: null,
    objectUrl: null,
    text: "",
    onDone: null,
    pickVoice() {
      const voices = speechSynthesis.getVoices();
      return (
        voices.find((v) => /en-US/i.test(v.lang) && /female|samantha|zira|jenny|aria|sara|sonia|natasha|google us english/i.test(v.name)) ||
        voices.find((v) => /en-US/i.test(v.lang) && !/male|david|mark|guy/i.test(v.name)) ||
        voices.find((v) => /en-US/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null
      );
    },
    finish(ok) {
      const done = this.onDone;
      this.onDone = null;
      state.story.speaking = false;
      state.story.paused = false;
      state.story.loadingVoice = false;
      state.story.highlight = -1;
      paintHighlight();
      updateReadBar();
      if (ok && done) done();
    },
    stop() {
      if (window.speechSynthesis) speechSynthesis.cancel();
      this.utter = null;
      if (this.player) {
        this.player.onended = null;
        this.player.ontimeupdate = null;
        this.player.pause();
        this.player.src = "";
        this.player = null;
      }
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
        this.objectUrl = null;
      }
      this.onDone = null;
      state.story.speaking = false;
      state.story.paused = false;
      state.story.loadingVoice = false;
      state.story.highlight = -1;
    },
    pause() {
      if (this.player && !this.player.paused) {
        this.player.pause();
        state.story.paused = true;
        updateReadBar();
        return;
      }
      if (window.speechSynthesis && speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        state.story.paused = true;
        updateReadBar();
      }
    },
    resume() {
      if (this.player && this.player.paused) {
        this.player.play().catch(() => {});
        state.story.paused = false;
        updateReadBar();
        return;
      }
      if (window.speechSynthesis && speechSynthesis.paused) {
        speechSynthesis.resume();
        state.story.paused = false;
        updateReadBar();
      }
    },
    highlightByTime() {
      if (!this.player || !this.player.duration || !this.text) return;
      const ratio = Math.min(1, this.player.currentTime / this.player.duration);
      state.story.highlight = Math.floor(ratio * this.text.length);
      paintHighlight();
    },
    arm() {
      if (window.speechSynthesis) speechSynthesis.cancel();
      if (!this.player) this.player = new Audio();
    },
    async speak(text, onDone) {
      if (window.speechSynthesis) speechSynthesis.cancel();
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
        this.objectUrl = null;
      }
      this.arm();
      this.text = text;
      this.onDone = onDone;
      state.story.speaking = true;
      state.story.paused = false;
      state.story.loadingVoice = true;
      state.story.voiceError = "";
      updateReadBar();
      try {
        const res = await fetch("/api/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            speaker: "ara"
          })
        });
        if (!res.ok) throw new Error("storyteller-unavailable");
        const blob = await res.blob();
        if (!blob || blob.size < 400 || (blob.type && blob.type.indexOf("json") !== -1)) {
          throw new Error("empty-audio");
        }
        const url = URL.createObjectURL(blob);
        this.objectUrl = url;
        this.player.onended = () => this.finish(true);
        this.player.onerror = () => {
          state.story.voiceError = "Could not play the storyteller. Tap Read Out Loud again.";
          this.finish(false);
        };
        this.player.ontimeupdate = () => this.highlightByTime();
        this.player.src = url;
        state.story.loadingVoice = false;
        updateReadBar();
        await this.player.play();
      } catch (_) {
        state.story.loadingVoice = false;
        state.story.speaking = false;
        state.story.voiceError = "The storyteller voice did not load. Tap Read Out Loud again.";
        updateReadBar();
      }
    }
  };

  if (window.speechSynthesis) {
    speechSynthesis.onvoiceschanged = () => voice.pickVoice();
  }

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
      const old = localStorage.getItem("luella_grimaldi_tv_profile_v1");
      if (old) return { ...DEFAULT_PROFILE, ...JSON.parse(old) };
    } catch (_) {}
    return { ...DEFAULT_PROFILE };
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state.profile));
    } catch (_) {}
  }

  function levelInfo(xp) {
    return { level: Math.floor(xp / 100) + 1, current: xp % 100, next: 100 };
  }

  function addXp(n) {
    const before = levelInfo(state.profile.xp);
    state.profile.xp += n;
    DATA.badges.forEach((b) => {
      if (state.profile.xp >= b.requiredXp && !state.profile.unlockedBadges.includes(b.id)) {
        state.profile.unlockedBadges.push(b.id);
      }
    });
    const after = levelInfo(state.profile.xp);
    saveProfile();
    if (after.level > before.level) audio.victory();
  }

  function avatarOf() {
    return DATA.avatars.find((a) => a.id === state.profile.avatar) || DATA.avatars[2];
  }

  function $(sel, root = document) {
    return root.querySelector(sel);
  }

  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function rand(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function applyTheme() {
    document.body.classList.remove("dark", "light");
    document.body.classList.add(state.profile.theme === "light" ? "light" : "dark");
    audio.muted = !state.profile.soundEnabled;
  }

  function render() {
    applyTheme();
    const root = document.getElementById("app");
    const lvl = levelInfo(state.profile.xp);
    const av = avatarOf();
    const playing = state.view !== "hub" ? DATA.games.find((g) => g.id === state.view) : null;

    root.innerHTML = `
      <header class="glass-panel header-bar">
        <div class="brand" id="goHome">
          <img src="/logo.png" alt="Luella.Grimaldi.tv Logo">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <h1>Luella.Grimaldi.tv</h1>
              <span class="edition-pill">Ages 7–9</span>
            </div>
            <p>${playing ? "Playing: " + esc(playing.title) : "Fun Learning & Storytelling World"}</p>
          </div>
        </div>
        <div class="header-actions">
          <div class="xp-chip" id="openClub" title="Open Clubhouse">
            <div class="xp-emoji">${av.emoji}</div>
            <div>
              <div class="xp-meta">Lvl ${lvl.level}</div>
              <div class="xp-bar"><span style="width:${lvl.current}%"></span></div>
              <div class="xp-meta">${lvl.current}/100 XP</div>
            </div>
          </div>
          <button class="glass-button btn-outline" id="clubBtn">Clubhouse</button>
          ${state.view !== "hub" ? `<button class="glass-button btn-outline" id="backBtn">Back to Games</button>` : ""}
          <button class="glass-button btn-outline icon-btn" id="muteBtn" title="${state.profile.soundEnabled ? "Mute sounds" : "Unmute sounds"}">${state.profile.soundEnabled ? "🔊" : "🔇"}</button>
          <button class="glass-button btn-outline icon-btn" id="themeBtn" title="Toggle theme">${state.profile.theme === "light" ? "🌙" : "☀️"}</button>
        </div>
      </header>
      <main id="main"></main>
      <footer>
        <p>✨ <strong>Luella.Grimaldi.tv</strong> — stories you can read out loud, plus games for ages 7 to 9!</p>
      </footer>
      ${state.clubhouse ? clubhouseHtml() : ""}
    `;

    $("#goHome").onclick = () => go("hub");
    $("#openClub").onclick = () => { audio.click(); state.clubhouse = true; render(); };
    $("#clubBtn").onclick = () => { audio.click(); state.clubhouse = true; render(); };
    const back = $("#backBtn");
    if (back) back.onclick = () => go("hub");
    $("#muteBtn").onclick = () => {
      state.profile.soundEnabled = !state.profile.soundEnabled;
      saveProfile();
      render();
    };
    $("#themeBtn").onclick = () => {
      state.profile.theme = state.profile.theme === "light" ? "dark" : "light";
      saveProfile();
      render();
    };
    if (state.clubhouse) bindClubhouse();

    const main = $("#main");
    if (state.view === "hub") renderHub(main);
    else if (state.view === "storyteller") renderStory(main);
    else if (state.view === "math") renderMath(main);
    else if (state.view === "word") renderWord(main);
    else if (state.view === "geo") renderGeo(main);
    else if (state.view === "logic") renderLogic(main);
    else if (state.view === "creative") renderCreative(main);
  }

  function go(view) {
    audio.click();
    voice.stop();
    state.view = view;
    if (view === "math" && !state.math.problem) nextMath();
    if (view === "word" && !state.word.tiles.length) nextScramble();
    if (view === "logic" && state.logic.mode === "memory" && !state.logic.mem.length) setupMemory();
    if (view === "logic" && state.logic.mode === "code" && !state.logic.code.length) setupCode();
    if (view === "logic" && state.logic.mode === "pattern" && !state.logic.pattern.length) setupPattern();
    render();
  }

  function renderHub(main) {
    main.innerHTML = `
      <section class="hero">
        <div class="glass-panel panel hero-copy">
          <div>Welcome back, <strong>Luella</strong>! ✨</div>
          <h2>Ready for your next learning adventure? 🚀</h2>
          <p>Read a story out loud, play math for ages 7 to 9, build words, explore the world, or make art and music!</p>
          <div class="hero-actions">
            <button class="glass-button btn-primary" data-go="storyteller">Read a Story Out Loud</button>
            <button class="glass-button btn-outline" id="heroClub">View Clubhouse & Badges</button>
          </div>
        </div>
        <div class="glass-panel panel hero-art"><span class="animate-float">🌟</span></div>
      </section>
      <div class="section-head">
        <h3>All Learning Games</h3>
        <span>6 Interactive Modules · Ages 7–9</span>
      </div>
      <div class="game-grid">
        ${DATA.games.map((g) => `
          <article class="glass-panel game-card" data-go="${g.id}">
            <div class="card-top">
              <span class="badge ${g.badgeClass}">${g.badge}</span>
              <span class="xp-tag">${g.xp}</span>
            </div>
            <div class="game-emoji">${g.emoji}</div>
            <h4>${esc(g.title)}</h4>
            <p>${esc(g.subtitle)}</p>
            <div class="card-bottom">
              <span>${esc(g.tag)}</span>
              <span class="play-now">Play Now</span>
            </div>
          </article>
        `).join("")}
      </div>
    `;
    main.querySelectorAll("[data-go]").forEach((n) => {
      n.onclick = () => go(n.getAttribute("data-go"));
    });
    $("#heroClub", main).onclick = () => { audio.click(); state.clubhouse = true; render(); };
  }

  function currentStoryNode() {
    const s = state.story;
    if (!s.nodeId) return null;
    if (s.nodeId.startsWith("custom:")) {
      return s.customNodes[s.nodeId];
    }
    const story = DATA.stories[s.themeKey];
    return story && story.nodes[s.nodeId];
  }

  function storyWordsHtml(text) {
    let i = 0;
    return text.replace(/(\S+)(\s*)/g, (_, word, space) => {
      const start = i;
      const html = `<span class="w" data-i="${start}">${esc(word)}</span>${space}`;
      i += word.length + space.length;
      return html;
    });
  }

  function paintHighlight() {
    const box = document.querySelector(".story-text");
    if (!box) return;
    const idx = state.story.highlight;
    box.querySelectorAll(".w").forEach((span) => {
      const start = Number(span.dataset.i);
      const end = start + span.textContent.length;
      span.classList.toggle("on", idx >= 0 && idx >= start && idx < end + 1);
    });
  }

  function updateReadBar() {
    const bar = document.getElementById("readBar");
    if (!bar) return;
    bar.innerHTML = readBarInner();
    bindReadBar();
  }

  function readBarInner() {
    const s = state.story;
    const label = s.loadingVoice
      ? "Getting the story ready…"
      : s.speaking && !s.paused
        ? "Reading…"
        : "🔊 Read Out Loud";
    return `
      <button class="glass-button btn-gold" id="readAloud">${label}</button>
      <button class="glass-button btn-outline" id="pauseRead">${s.paused ? "Resume" : "Pause"}</button>
      <button class="glass-button btn-outline" id="stopRead">Stop</button>
      ${s.voiceError ? `<div class="feedback bad" style="width:100%">${esc(s.voiceError)}</div>` : ""}
    `;
  }

  function bindReadBar() {
    const node = currentStoryNode();
    const read = $("#readAloud");
    if (read) read.onclick = () => {
      audio.click();
      if (!node) return;
      if (state.story.paused) { voice.resume(); updateReadBar(); return; }
      voice.arm();
      voice.speak(node.text);
    };
    const pause = $("#pauseRead");
    if (pause) pause.onclick = () => {
      audio.click();
      if (state.story.paused) voice.resume();
      else voice.pause();
      updateReadBar();
    };
    const stop = $("#stopRead");
    if (stop) stop.onclick = () => { audio.click(); voice.stop(); updateReadBar(); paintHighlight(); };
  }

  function maybeAutoRead() {
    const node = currentStoryNode();
    if (node && state.profile.autoRead) {
      setTimeout(() => voice.speak(node.text), 250);
    }
  }

  function startStory(themeKey, customIdea) {
    audio.click();
    voice.arm();
    state.story.themeKey = themeKey;
    state.story.customIdea = (customIdea || "").trim();
    state.story.path = [];
    state.story.customNodes = null;
    if (themeKey === "custom") {
      buildCustomStory(state.story.customIdea || "a mystery about a flying cat who loves pizza");
      state.story.nodeId = "custom:1";
    } else {
      const story = DATA.stories[themeKey];
      state.story.nodeId = story.start;
    }
    state.story.weaving = false;
    addXp(30);
    audio.victory();
    render();
    maybeAutoRead();
  }

  function buildCustomStory(idea) {
    const safe = idea.replace(/\s+/g, " ").slice(0, 140);
    state.story.customNodes = {
      "custom:1": {
        title: "Chapter 1: Luella’s Idea",
        text: `Once upon a time, Luella imagined ${safe}. The air smelled like adventure. A friendly guide named Pip appeared and said, “We can be brave, or we can be extra curious.” Two paths opened like storybook pages.`,
        choices: [
          { label: "Be brave and step forward 🌈", next: "custom:2a" },
          { label: "Be extra curious and look closer 🔍", next: "custom:2b" }
        ]
      },
      "custom:2a": {
        title: "Chapter 2: The Brave Path",
        text: `Luella walked right into ${safe}. It was bigger and kinder than it looked. She helped someone who was stuck, and they became a teammate. Together they found a glowing key shaped like a smile.`,
        choices: [
          { label: "Use the smile key 🔑", next: "custom:3" },
          { label: "Share the key with a new friend 🤝", next: "custom:3" }
        ]
      },
      "custom:2b": {
        title: "Chapter 2: The Curious Path",
        text: `Luella looked closer at ${safe}. She noticed a tiny clue nobody else saw: a trail of sparkles and a note that said, “Kindness unlocks the ending.” She followed the sparkles with a grin.`,
        choices: [
          { label: "Follow the sparkles ✨", next: "custom:3" },
          { label: "Read the note out loud 📣", next: "custom:3" }
        ]
      },
      "custom:3": {
        title: "Chapter 3: The Happy Ending",
        text: `Luella solved the adventure of ${safe}. Everyone cheered. Pip printed a gold sticker that said STORY HERO. Luella went home with a story she could read out loud again any time she wanted.`,
        choices: []
      }
    };
  }

  function choosePath(nextId) {
    audio.click();
    const node = currentStoryNode();
    if (node) state.story.path.push(node.title);
    state.story.nodeId = nextId;
    addXp(20);
    audio.correct();
    render();
    maybeAutoRead();
    const done = currentStoryNode();
    if (done && (!done.choices || !done.choices.length)) {
      state.profile.savedStories = [
        { title: done.title, when: Date.now(), theme: state.story.themeKey },
        ...state.profile.savedStories
      ].slice(0, 12);
      saveProfile();
    }
  }

  function renderStory(main) {
    const s = state.story;
    const node = currentStoryNode();
    const themes = Object.entries(DATA.stories);
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Story Theater</h2>
            <p>Virtual storytelling you can read on the page — and hear read out loud.</p>
          </div>
        </div>
        <div class="mode-tabs">
          <button class="glass-button ${s.mode === "story" ? "btn-primary" : "btn-outline"}" data-mode="story">Interactive Story</button>
          <button class="glass-button ${s.mode === "chat" ? "btn-primary" : "btn-outline"}" data-mode="chat">Chat with Sparky</button>
        </div>
        <div id="storyBody"></div>
      </section>
    `;
    main.querySelectorAll("[data-mode]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        voice.stop();
        s.mode = b.getAttribute("data-mode");
        render();
      };
    });
    const body = $("#storyBody", main);
    if (s.mode === "chat") {
      renderChat(body);
      return;
    }
    if (!node) {
      body.innerHTML = `
        <h3 style="font-family:var(--font-heading);margin-bottom:8px">1. Choose a Story Theme</h3>
        <div class="theme-grid">
          ${themes.map(([key, st]) => `
            <button class="glass-panel theme-card btn-outline" data-theme="${key}">
              <span class="big">${st.icon}</span>
              <strong>${esc(st.name)}</strong>
            </button>
          `).join("")}
        </div>
        <h3 style="font-family:var(--font-heading);margin:8px 0">2. Or type your own idea!</h3>
        <div class="idea-row">
          <input id="ideaInput" maxlength="140" placeholder="e.g. A mystery about a flying cat who loves pizza...">
          <button class="glass-button btn-primary" id="createStory">Create Story!</button>
        </div>
      `;
      body.querySelectorAll("[data-theme]").forEach((b) => {
        b.onclick = () => startStory(b.getAttribute("data-theme"));
      });
      $("#createStory", body).onclick = () => startStory("custom", $("#ideaInput", body).value);
      return;
    }
    body.innerHTML = `
      <article class="glass-panel story-card animate-bounce-in">
        <h4>${esc(node.title)}</h4>
        <div class="read-bar" id="readBar">${readBarInner()}</div>
        <p class="story-text" id="storyWords">${storyWordsHtml(node.text)}</p>
        ${node.choices && node.choices.length ? `
          <h4>What should Luella do next?</h4>
          <div class="choices">
            ${node.choices.map((c, i) => `<button class="glass-button btn-outline" data-next="${esc(c.next)}">${esc(c.label)}</button>`).join("")}
          </div>
        ` : `<p class="feedback ok">The End! You can read it again out loud, or start a new story.</p>`}
      </article>
      <button class="glass-button btn-secondary" id="newStory">Start New Story</button>
    `;
    bindReadBar();
    body.querySelectorAll("[data-next]").forEach((b) => {
      b.onclick = () => choosePath(b.getAttribute("data-next"));
    });
    $("#newStory", body).onclick = () => {
      audio.click();
      voice.stop();
      s.nodeId = null;
      render();
    };
  }

  function sparkyReply(msg) {
    const i = msg.toLowerCase();
    if (/hello|hi |hey|howdy/.test(i)) return "Hey Luella! What story should we make, or what do you want to talk about today?";
    if (/story|once upon|adventure/.test(i)) return "I love stories! Tell me who is in it, where they go, and I will help you make the next sentence.";
    if (/joke|funny/.test(i)) return "Why did the math book look sleepy? Because it had too many problems! Want another one?";
    if (/space|star|moon|rocket/.test(i)) return "Space is sparkly! If you flew to the moon, would you pack cookies or crayons?";
    if (/unicorn|magic|princess|dragon/.test(i)) return "A unicorn just trotted by. Should we give it a name and send it on a quest?";
    if (/math|number|plus|add/.test(i)) return "Math can be a game. Try Math Arcade next — the add and times-table races are made for ages 7 to 9!";
    if (/read|aloud|loud|listen/.test(i)) return "Tap Read Out Loud on any story page. I will speak the words while you follow the glowing ones.";
    if (/thank/.test(i)) return "You are so welcome. You are a kind storyteller, Luella.";
    return rand([
      "That is super cool! What happens next in your story?",
      "Ooh I can picture it. Should the hero be brave, silly, or both?",
      "Let’s add one tiny detail. What color is the sky in your story?",
      "If I were there, I would pack a snack and a flashlight. What would you pack?"
    ]);
  }

  function renderChat(body) {
    body.innerHTML = `
      <div class="chat-log" id="chatLog">
        ${state.story.chat.map((m) => `
          <div class="chat-bubble ${m.sender}">
            ${m.sender === "sparky" ? `<div class="who">🤖 Sparky the Story Buddy</div>` : ""}
            <div>${esc(m.text)}</div>
            ${m.sender === "sparky" ? `<button class="glass-button btn-outline" data-speak="${esc(m.text)}" style="margin-top:8px;padding:6px 10px;font-size:0.8rem">🔊 Read this out loud</button>` : ""}
          </div>
        `).join("")}
        ${state.story.thinking ? `<div class="chat-bubble sparky">Sparky is thinking... 💭</div>` : ""}
      </div>
      <form class="chat-form" id="chatForm">
        <input id="chatInput" maxlength="200" placeholder="Type a story idea or a question...">
        <button class="glass-button btn-primary" type="submit">Send</button>
      </form>
    `;
    const log = $("#chatLog", body);
    log.scrollTop = log.scrollHeight;
    body.querySelectorAll("[data-speak]").forEach((b) => {
      b.onclick = () => { audio.click(); voice.speak(b.getAttribute("data-speak")); };
    });
    $("#chatForm", body).onsubmit = (e) => {
      e.preventDefault();
      const input = $("#chatInput", body);
      const text = input.value.trim();
      if (!text) return;
      audio.click();
      state.story.chat.push({ sender: "luella", text });
      state.story.thinking = true;
      render();
      setTimeout(() => {
        const reply = sparkyReply(text);
        state.story.chat.push({ sender: "sparky", text: reply });
        state.story.thinking = false;
        addXp(5);
        render();
        if (state.profile.autoRead) voice.speak(reply);
      }, 700);
    };
  }

  function nextMath() {
    const mode = state.math.mode;
    let q = "", answer = 0, options = null;
    if (mode === "add") {
      const op = Math.random() < 0.55 ? "+" : "−";
      if (op === "+") {
        const a = randInt(6, 40);
        const b = randInt(4, 35);
        q = `${a} + ${b}`;
        answer = a + b;
      } else {
        const a = randInt(12, 80);
        const b = randInt(1, Math.min(40, a));
        q = `${a} − ${b}`;
        answer = a - b;
      }
    } else if (mode === "times") {
      const t = rand([2, 3, 4, 5, 10]);
      const n = randInt(1, 10);
      if (Math.random() < 0.2 && n > 1) {
        q = `${t * n} ÷ ${t}`;
        answer = n;
      } else {
        q = `${t} × ${n}`;
        answer = t * n;
      }
    } else if (mode === "shares") {
      const item = rand(DATA.shares);
      q = item.question;
      answer = item.answer;
      options = shuffle(item.options);
    } else {
      const item = rand(DATA.storyMath);
      q = item.question;
      answer = item.answer;
    }
    state.math.problem = { q, answer, options };
    state.math.input = "";
    state.math.result = null;
  }

  function submitMath(val) {
    const p = state.math.problem;
    if (!p || state.math.result) return;
    const ok = String(val).trim() === String(p.answer);
    state.math.result = ok ? "ok" : "bad";
    if (ok) {
      audio.correct();
      state.math.score += 20;
      state.math.streak += 1;
      addXp(20);
      if (state.math.score > state.profile.highScores.math) {
        state.profile.highScores.math = state.math.score;
        saveProfile();
      }
    } else {
      audio.wrong();
      state.math.streak = 0;
    }
    render();
  }

  function renderMath(main) {
    if (!state.math.problem) nextMath();
    const m = state.math;
    const p = m.problem;
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Math Arcade</h2>
            <p>Made for ages 7–9: adding, subtracting, times tables, and fair shares.</p>
          </div>
        </div>
        <div class="scoreline"><span>Score ${m.score}</span><span>🔥 Streak ${m.streak}</span></div>
        <div class="mode-tabs">
          <button class="glass-button ${m.mode === "add" ? "btn-gold" : "btn-outline"}" data-m="add">➕ Add & Subtract</button>
          <button class="glass-button ${m.mode === "times" ? "btn-gold" : "btn-outline"}" data-m="times">✖️ Times Tables</button>
          <button class="glass-button ${m.mode === "shares" ? "btn-cyan" : "btn-outline"}" data-m="shares">🍰 Fair Shares</button>
          <button class="glass-button ${m.mode === "story" ? "btn-primary" : "btn-outline"}" data-m="story">📖 Story Problems</button>
        </div>
        <div class="math-q">
          <div style="opacity:.7;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:.8rem">Solve</div>
          <div class="glass-panel eq">${esc(p.q)}</div>
          ${p.options ? `
            <div class="option-grid">
              ${p.options.map((o) => `<button class="glass-button btn-outline" data-ans="${esc(o)}">${esc(o)}</button>`).join("")}
            </div>
          ` : `
            <form class="answer-row" id="mathForm">
              <input id="mathInput" inputmode="numeric" autocomplete="off" placeholder="?">
              <button class="glass-button btn-gold" type="submit">Check</button>
            </form>
          `}
          ${m.result === "ok" ? `<div class="feedback ok">Yes! Awesome job, Luella!</div>` : ""}
          ${m.result === "bad" ? `<div class="feedback bad">Not quite. The answer is ${esc(p.answer)}.</div>` : ""}
          ${m.result ? `<button class="glass-button btn-primary" id="nextMath" style="margin-top:14px">Next Problem</button>` : ""}
        </div>
      </section>
    `;
    main.querySelectorAll("[data-m]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        state.math.mode = b.getAttribute("data-m");
        nextMath();
        render();
      };
    });
    main.querySelectorAll("[data-ans]").forEach((b) => {
      b.onclick = () => submitMath(b.getAttribute("data-ans"));
    });
    const form = $("#mathForm", main);
    if (form) form.onsubmit = (e) => {
      e.preventDefault();
      submitMath($("#mathInput", main).value);
    };
    const next = $("#nextMath", main);
    if (next) next.onclick = () => { audio.click(); nextMath(); render(); };
    const inp = $("#mathInput", main);
    if (inp) inp.focus();
  }

  function nextScramble() {
    const item = DATA.scrambleWords[state.word.index % DATA.scrambleWords.length];
    let letters = item.word.split("");
    do { letters = shuffle(letters); } while (letters.join("") === item.word && item.word.length > 1);
    state.word.tiles = letters;
    state.word.used = [];
    state.word.guess = "";
    state.word.status = "";
    state.word.current = item;
  }

  function nextGuessWord() {
    state.word.secret = rand(DATA.guessWords);
    state.word.tries = [];
    state.word.key = "";
    state.word.status = "playing";
  }

  function nextRhyme() {
    state.word.current = rand(DATA.rhymes);
    state.word.status = "";
  }

  function renderWord(main) {
    const w = state.word;
    if (w.mode === "scramble" && !w.tiles.length) nextScramble();
    if (w.mode === "guess" && !w.secret) nextGuessWord();
    if (w.mode === "rhyme" && !w.current) nextRhyme();
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Word Explorer</h2>
            <p>Words for ages 7–9 you can sound out, scramble, and rhyme.</p>
          </div>
        </div>
        <div class="scoreline"><span>Score ${w.score}</span></div>
        <div class="mode-tabs">
          <button class="glass-button ${w.mode === "scramble" ? "btn-secondary" : "btn-outline"}" data-m="scramble">🔤 Word Scramble</button>
          <button class="glass-button ${w.mode === "guess" ? "btn-secondary" : "btn-outline"}" data-m="guess">🟩 Letter Guess</button>
          <button class="glass-button ${w.mode === "rhyme" ? "btn-cyan" : "btn-outline"}" data-m="rhyme">🎵 Rhyme Time</button>
        </div>
        <div id="wordBody"></div>
      </section>
    `;
    main.querySelectorAll("[data-m]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        w.mode = b.getAttribute("data-m");
        if (w.mode === "scramble") nextScramble();
        if (w.mode === "guess") nextGuessWord();
        if (w.mode === "rhyme") nextRhyme();
        render();
      };
    });
    const body = $("#wordBody", main);
    if (w.mode === "scramble") {
      const item = w.current;
      body.innerHTML = `
        <p style="text-align:center;opacity:.85;margin-bottom:8px">${esc(item.hint)}</p>
        <div class="math-q">
          <div class="glass-panel eq" style="font-size:2.2rem">${esc(w.used.join(" ") || "—")}</div>
        </div>
        <div class="letter-row">
          ${w.tiles.map((ch, i) => `<button class="glass-button btn-outline letter-tile" data-i="${i}" ${w.used.includes(i) ? "disabled" : ""}>${ch}</button>`).join("")}
        </div>
        <div style="text-align:center">
          <button class="glass-button btn-outline" id="clearWord">Clear</button>
        </div>
        ${w.status === "ok" ? `<div class="feedback ok">Yes! ${esc(item.word)} is right!</div>` : ""}
        ${w.status === "bad" ? `<div class="feedback bad">Try again. Hint: it starts with ${esc(item.word[0])}.</div>` : ""}
        ${w.status === "ok" ? `<div style="text-align:center;margin-top:12px"><button class="glass-button btn-primary" id="nextWord">Next Word</button></div>` : ""}
      `;
      body.querySelectorAll("[data-i]").forEach((b) => {
        b.onclick = () => {
          const i = Number(b.getAttribute("data-i"));
          audio.click();
          w.used.push(i);
          const built = w.used.map((idx) => w.tiles[idx]).join("");
          if (built.length === item.word.length) {
            if (built === item.word) {
              w.status = "ok";
              audio.correct();
              w.score += 25;
              addXp(25);
              if (w.score > state.profile.highScores.words) {
                state.profile.highScores.words = w.score;
                saveProfile();
              }
            } else {
              w.status = "bad";
              audio.wrong();
            }
          }
          render();
        };
      });
      $("#clearWord", body).onclick = () => { audio.click(); w.used = []; w.status = ""; render(); };
      const nw = $("#nextWord", body);
      if (nw) nw.onclick = () => { audio.click(); w.index += 1; nextScramble(); render(); };
    } else if (w.mode === "guess") {
      const len = w.secret.length;
      body.innerHTML = `
        <p style="text-align:center;margin-bottom:10px">Guess the ${len}-letter word. Green means the letter is in the right spot.</p>
        <div style="display:flex;flex-direction:column;gap:8px;align-items:center;margin-bottom:16px">
          ${w.tries.map((t) => `<div class="letter-row">${t.split("").map((ch, i) => {
            const cls = ch === w.secret[i] ? "btn-emerald" : w.secret.includes(ch) ? "btn-gold" : "btn-outline";
            return `<span class="glass-button letter-tile ${cls}">${ch}</span>`;
          }).join("")}</div>`).join("")}
        </div>
        ${w.status === "won" ? `<div class="feedback ok">You got it — ${esc(w.secret)}!</div>` : ""}
        ${w.status === "lost" ? `<div class="feedback bad">The word was ${esc(w.secret)}.</div>` : ""}
        ${w.status === "playing" ? `
          <form class="answer-row" id="guessForm">
            <input id="guessInput" maxlength="${len}" placeholder="${len} letters">
            <button class="glass-button btn-secondary" type="submit">Guess</button>
          </form>
        ` : `<div style="text-align:center"><button class="glass-button btn-primary" id="nextGuess">Play Next Word</button></div>`}
      `;
      const form = $("#guessForm", body);
      if (form) form.onsubmit = (e) => {
        e.preventDefault();
        const g = $("#guessInput", body).value.trim().toUpperCase().replace(/[^A-Z]/g, "");
        if (g.length !== len) return;
        audio.click();
        w.tries.push(g);
        if (g === w.secret) {
          w.status = "won";
          audio.victory();
          w.score += 25;
          addXp(25);
        } else if (w.tries.length >= 6) {
          w.status = "lost";
          audio.wrong();
        }
        render();
      };
      const ng = $("#nextGuess", body);
      if (ng) ng.onclick = () => { audio.click(); nextGuessWord(); render(); };
    } else {
      const item = w.current;
      body.innerHTML = `
        <div class="math-q">
          <div class="glass-panel eq" style="font-size:1.6rem">${esc(item.prompt)}</div>
          <div class="option-grid">
            ${item.options.map((o) => `<button class="glass-button btn-outline" data-ans="${esc(o)}">${esc(o)}</button>`).join("")}
          </div>
          ${w.status === "ok" ? `<div class="feedback ok">They rhyme!</div>` : ""}
          ${w.status === "bad" ? `<div class="feedback bad">The rhyme is ${esc(item.answer)}.</div>` : ""}
          ${w.status ? `<button class="glass-button btn-primary" id="nextRhyme" style="margin-top:14px">Next Rhyme</button>` : ""}
        </div>
      `;
      body.querySelectorAll("[data-ans]").forEach((b) => {
        b.onclick = () => {
          if (w.status) return;
          const ans = b.getAttribute("data-ans");
          w.status = ans === item.answer ? "ok" : "bad";
          if (w.status === "ok") { audio.correct(); w.score += 20; addXp(20); }
          else audio.wrong();
          render();
        };
      });
      const nr = $("#nextRhyme", body);
      if (nr) nr.onclick = () => { audio.click(); nextRhyme(); render(); };
    }
  }

  function renderGeo(main) {
    const g = state.geo;
    const item = DATA.geo[g.index % DATA.geo.length];
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Geo-Quest</h2>
            <p>Continents, oceans, animals, and easy world facts for ages 7–9.</p>
          </div>
        </div>
        <div class="scoreline"><span>Score ${g.score}</span><span>Question ${(g.index % DATA.geo.length) + 1} / ${DATA.geo.length}</span></div>
        <div class="math-q">
          <div style="font-size:4rem;margin-bottom:8px">${item.icon}</div>
          <div class="glass-panel eq" style="font-size:1.35rem">${esc(item.question)}</div>
          <div class="option-grid">
            ${item.options.map((o) => {
              let cls = "btn-outline";
              if (g.picked) {
                if (o === item.answer) cls = "btn-emerald";
                else if (o === g.picked) cls = "btn-secondary";
              }
              return `<button class="glass-button ${cls}" data-ans="${esc(o)}">${esc(o)}</button>`;
            }).join("")}
          </div>
          ${g.picked ? `<p class="feedback ${g.picked === item.answer ? "ok" : "bad"}">${esc(item.fact)}</p>
            <button class="glass-button btn-primary" id="nextGeo" style="margin-top:12px">Next Question</button>` : ""}
        </div>
      </section>
    `;
    main.querySelectorAll("[data-ans]").forEach((b) => {
      b.onclick = () => {
        if (g.picked) return;
        const ans = b.getAttribute("data-ans");
        g.picked = ans;
        if (ans === item.answer) {
          audio.correct();
          g.score += 25;
          addXp(25);
          if (g.score > state.profile.highScores.geo) {
            state.profile.highScores.geo = g.score;
            saveProfile();
          }
        } else audio.wrong();
        render();
      };
    });
    const n = $("#nextGeo", main);
    if (n) n.onclick = () => { audio.click(); g.index += 1; g.picked = null; render(); };
  }

  function setupMemory() {
    const faces = ["🍎", "🍋", "🍇", "🍓", "⭐", "🌙"];
    const deck = shuffle(faces.concat(faces)).map((f, i) => ({ id: i, f, up: false }));
    state.logic.mem = deck;
    state.logic.flipped = [];
    state.logic.matched = [];
    state.logic.lock = false;
  }

  function setupCode() {
    state.logic.code = [randInt(0, 3), randInt(0, 3), randInt(0, 3)];
    state.logic.guess = [];
    state.logic.lastHint = "";
    state.logic.status = "playing";
  }

  function setupPattern() {
    const icons = ["🔴", "🔵", "🟢", "🟡", "🟣"];
    const base = [rand(icons), rand(icons), rand(icons)];
    const next = base[0];
    state.logic.pattern = [...base, next];
    state.logic.patternShown = [...base, "?"];
    state.logic.patternPick = null;
    state.logic.patternChoices = shuffle([next, rand(icons.filter((x) => x !== next)), rand(icons)]);
  }

  function startSimon() {
    state.logic.seq = [randInt(0, 3)];
    state.logic.step = 0;
    state.logic.status = "playing";
    playSimon();
  }

  function playSimon() {
    const L = state.logic;
    L.showing = true;
    L.lit = null;
    render();
    L.seq.forEach((n, i) => {
      setTimeout(() => {
        L.lit = n;
        audio.playTone([440, 554, 659, 880][n], "sine", 0.25, 0.25);
        render();
        setTimeout(() => {
          L.lit = null;
          render();
          if (i === L.seq.length - 1) {
            L.showing = false;
            L.step = 0;
            render();
          }
        }, 320);
      }, (i + 1) * 620);
    });
  }

  function renderLogic(main) {
    const L = state.logic;
    const colors = [
      { name: "Pink", color: "#ec4899" },
      { name: "Cyan", color: "#06b6d4" },
      { name: "Yellow", color: "#fbbf24" },
      { name: "Green", color: "#10b981" }
    ];
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Logic Lab</h2>
            <p>Memory, patterns, and easy secret codes — just right for ages 7–9.</p>
          </div>
        </div>
        <div class="mode-tabs">
          <button class="glass-button ${L.mode === "simon" ? "btn-primary" : "btn-outline"}" data-m="simon">🎵 Color Echo</button>
          <button class="glass-button ${L.mode === "memory" ? "btn-primary" : "btn-outline"}" data-m="memory">🃏 Memory Match</button>
          <button class="glass-button ${L.mode === "pattern" ? "btn-cyan" : "btn-outline"}" data-m="pattern">✨ What Comes Next</button>
          <button class="glass-button ${L.mode === "code" ? "btn-gold" : "btn-outline"}" data-m="code">🔐 Color Code</button>
        </div>
        <div id="logicBody"></div>
      </section>
    `;
    main.querySelectorAll("[data-m]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        L.mode = b.getAttribute("data-m");
        if (L.mode === "memory") setupMemory();
        if (L.mode === "code") setupCode();
        if (L.mode === "pattern") setupPattern();
        L.status = L.mode === "simon" ? "idle" : "playing";
        render();
      };
    });
    const body = $("#logicBody", main);
    if (L.mode === "simon") {
      body.innerHTML = `
        <p style="text-align:center;margin-bottom:8px">${L.status === "idle" ? "Watch the colors, then tap them in the same order." : "Level " + L.seq.length}</p>
        <div class="simon-grid">
          ${colors.map((c, i) => `<button class="simon-pad ${L.lit === i ? "lit" : ""}" data-i="${i}" style="background:${c.color}">${c.name}</button>`).join("")}
        </div>
        <div style="text-align:center">
          ${L.status === "idle" ? `<button class="glass-button btn-primary" id="startSimon">Start</button>` : ""}
          ${L.status === "lost" ? `<div class="feedback bad">Oops! You reached level ${L.seq.length}.</div><button class="glass-button btn-primary" id="startSimon">Try Again</button>` : ""}
        </div>
      `;
      const start = $("#startSimon", body);
      if (start) start.onclick = () => { audio.click(); startSimon(); };
      body.querySelectorAll("[data-i]").forEach((b) => {
        b.onclick = () => {
          if (L.showing || L.status !== "playing") return;
          const i = Number(b.getAttribute("data-i"));
          audio.playTone([440, 554, 659, 880][i], "sine", 0.18, 0.22);
          if (i !== L.seq[L.step]) {
            L.status = "lost";
            audio.wrong();
            render();
            return;
          }
          L.step += 1;
          if (L.step >= L.seq.length) {
            addXp(20);
            audio.correct();
            L.seq.push(randInt(0, 3));
            setTimeout(playSimon, 500);
          }
        };
      });
    } else if (L.mode === "memory") {
      if (!L.mem.length) setupMemory();
      body.innerHTML = `
        <div class="memory-grid">
          ${L.mem.map((c) => `<button class="mem-card ${L.matched.includes(c.id) ? "gone" : L.flipped.includes(c.id) ? "up" : ""}" data-id="${c.id}">${L.flipped.includes(c.id) || L.matched.includes(c.id) ? c.f : "?"}</button>`).join("")}
        </div>
        ${L.matched.length === L.mem.length ? `<div class="feedback ok">You matched them all!</div><div style="text-align:center"><button class="glass-button btn-primary" id="againMem">Play Again</button></div>` : ""}
      `;
      body.querySelectorAll("[data-id]").forEach((b) => {
        b.onclick = () => {
          if (L.lock) return;
          const id = Number(b.getAttribute("data-id"));
          if (L.matched.includes(id) || L.flipped.includes(id)) return;
          audio.click();
          L.flipped.push(id);
          render();
          if (L.flipped.length === 2) {
            const [a, b2] = L.flipped.map((id2) => L.mem.find((x) => x.id === id2));
            if (a.f === b2.f) {
              L.matched.push(a.id, b2.id);
              L.flipped = [];
              audio.correct();
              addXp(10);
              if (L.matched.length === L.mem.length) addXp(20);
              render();
            } else {
              L.lock = true;
              setTimeout(() => { L.flipped = []; L.lock = false; render(); }, 700);
            }
          }
        };
      });
      const ag = $("#againMem", body);
      if (ag) ag.onclick = () => { audio.click(); setupMemory(); render(); };
    } else if (L.mode === "pattern") {
      if (!L.pattern.length) setupPattern();
      body.innerHTML = `
        <p style="text-align:center;margin-bottom:10px">What comes next in the pattern?</p>
        <div class="letter-row" style="font-size:2rem">${L.patternShown.map((x) => `<span class="glass-button letter-tile btn-outline">${x}</span>`).join("")}</div>
        <div class="option-grid" style="max-width:420px;margin:16px auto">
          ${L.patternChoices.map((o) => `<button class="glass-button btn-outline" data-ans="${o}" style="font-size:1.8rem">${o}</button>`).join("")}
        </div>
        ${L.patternPick ? `<div class="feedback ${L.patternPick === L.pattern[3] ? "ok" : "bad"}">${L.patternPick === L.pattern[3] ? "You saw the pattern!" : "Look again — it repeats."}</div>
          <div style="text-align:center"><button class="glass-button btn-primary" id="nextPat">Next Pattern</button></div>` : ""}
      `;
      body.querySelectorAll("[data-ans]").forEach((b) => {
        b.onclick = () => {
          if (L.patternPick) return;
          L.patternPick = b.getAttribute("data-ans");
          if (L.patternPick === L.pattern[3]) { audio.correct(); addXp(20); }
          else audio.wrong();
          render();
        };
      });
      const np = $("#nextPat", body);
      if (np) np.onclick = () => { audio.click(); setupPattern(); render(); };
    } else {
      if (!L.code.length) setupCode();
      const names = ["Pink", "Cyan", "Yellow", "Green"];
      body.innerHTML = `
        <p style="text-align:center">Crack the 3-color code. After each try I will tell you how many colors are right.</p>
        <div class="letter-row">${L.guess.map((n) => `<span class="letter-tile glass-button" style="background:${colors[n].color};color:#fff">${names[n][0]}</span>`).join("")}</div>
        <div class="simon-grid">
          ${colors.map((c, i) => `<button class="simon-pad" data-i="${i}" style="background:${c.color};opacity:1">${c.name}</button>`).join("")}
        </div>
        <div class="feedback ${L.status === "won" ? "ok" : "bad"}">${esc(L.lastHint || "")}</div>
      `;
      body.querySelectorAll("[data-i]").forEach((b) => {
        b.onclick = () => {
          if (L.status !== "playing") return;
          const i = Number(b.getAttribute("data-i"));
          audio.click();
          L.guess.push(i);
          if (L.guess.length === 3) {
            const right = L.guess.filter((g, idx) => g === L.code[idx]).length;
            if (right === 3) {
              audio.victory();
              addXp(20);
              L.status = "won";
              L.lastHint = "You cracked the code!";
              setTimeout(() => { setupCode(); render(); }, 1200);
            } else {
              audio.wrong();
              L.lastHint = `${right} in the right spot. Try again!`;
              L.guess = [];
            }
          }
          render();
        };
      });
    }
  }

  function renderCreative(main) {
    const C = state.creative;
    const paper = "#fffdf7";
    const colors = ["#111111", "#6b7280", "#ef4444", "#f97316", "#fbbf24", "#84cc16", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#fb7185", "#7c2d12", "#ffffff"];
    main.innerHTML = `
      <section class="glass-panel panel">
        <div class="panel-head">
          <div>
            <h2>Luella's Art Studio</h2>
            <p>Draw for real — drag your finger or mouse. Pick a color, pick a brush, go.</p>
          </div>
        </div>
        <div class="draw-toolbar">
          <button class="glass-button ${C.tool === "pen" ? "btn-secondary" : "btn-outline"}" id="toolPen">✏️ Draw</button>
          <button class="glass-button ${C.tool === "eraser" ? "btn-secondary" : "btn-outline"}" id="toolErase">🧼 Eraser</button>
          <button class="glass-button btn-outline" data-size="8">Thin</button>
          <button class="glass-button btn-outline" data-size="18">Medium</button>
          <button class="glass-button btn-outline" data-size="36">Thick</button>
          <button class="glass-button btn-outline" data-size="64">Huge</button>
        </div>
        <div class="palette">
          ${colors.map((c) => `<button class="swatch ${C.color === c ? "on" : ""}" data-c="${c}" style="background:${c};${c === "#ffffff" ? "border:2px solid #cbd5e1" : ""}"></button>`).join("")}
        </div>
        <div class="draw-wrap">
          <canvas id="drawPad" width="1100" height="720" aria-label="Drawing paper"></canvas>
        </div>
        <div class="draw-actions">
          <button class="glass-button btn-outline" id="clearPix">New Paper</button>
          <button class="glass-button btn-primary" id="savePix">Save Picture</button>
        </div>
        <details class="tune-box">
          <summary>Optional: tap a tiny tune</summary>
          <div class="piano">
            ${C.notes.map((n, i) => `<button class="note-cell ${n != null ? "on" : ""}" data-n="${i}">${n != null ? NOTE_NAMES[n] : "·"}</button>`).join("")}
          </div>
          <div style="text-align:center;margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button class="glass-button btn-primary" id="playTune">Play Tune</button>
            <button class="glass-button btn-outline" id="clearTune">Clear Tune</button>
          </div>
        </details>
      </section>
    `;

    const canvas = $("#drawPad", main);
    const ctx = canvas.getContext("2d");
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    function blankPaper() {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (C.snapshot) {
      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = paper;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = C.snapshot;
    } else {
      blankPaper();
    }

    function markSizeButtons() {
      main.querySelectorAll("[data-size]").forEach((b) => {
        b.className = "glass-button " + (Number(b.getAttribute("data-size")) === C.size ? "btn-gold" : "btn-outline");
      });
    }
    markSizeButtons();

    function point(ev) {
      const r = canvas.getBoundingClientRect();
      const src = ev.touches ? ev.touches[0] : ev;
      return {
        x: (src.clientX - r.left) * (canvas.width / r.width),
        y: (src.clientY - r.top) * (canvas.height / r.height)
      };
    }

    let drawing = false;
    let last = null;

    function paint(from, to) {
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = C.tool === "eraser" ? paper : C.color;
      ctx.lineWidth = C.size;
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }

    function startDraw(ev) {
      ev.preventDefault();
      drawing = true;
      last = point(ev);
      paint(last, last);
    }
    function moveDraw(ev) {
      if (!drawing) return;
      ev.preventDefault();
      const now = point(ev);
      paint(last, now);
      last = now;
    }
    function endDraw() {
      if (!drawing) return;
      drawing = false;
      C.snapshot = canvas.toDataURL("image/png");
      addXp(2);
    }

    canvas.addEventListener("pointerdown", startDraw);
    canvas.addEventListener("pointermove", moveDraw);
    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointerleave", endDraw);
    canvas.addEventListener("touchstart", startDraw, { passive: false });
    canvas.addEventListener("touchmove", moveDraw, { passive: false });
    canvas.addEventListener("touchend", endDraw);

    main.querySelectorAll("[data-c]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        C.color = b.getAttribute("data-c");
        C.tool = "pen";
        main.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("on", s === b));
        $("#toolPen", main).className = "glass-button btn-secondary";
        $("#toolErase", main).className = "glass-button btn-outline";
      };
    });
    main.querySelectorAll("[data-size]").forEach((b) => {
      b.onclick = () => {
        audio.click();
        C.size = Number(b.getAttribute("data-size"));
        markSizeButtons();
      };
    });
    $("#toolPen", main).onclick = () => {
      audio.click();
      C.tool = "pen";
      $("#toolPen", main).className = "glass-button btn-secondary";
      $("#toolErase", main).className = "glass-button btn-outline";
    };
    $("#toolErase", main).onclick = () => {
      audio.click();
      C.tool = "eraser";
      $("#toolErase", main).className = "glass-button btn-secondary";
      $("#toolPen", main).className = "glass-button btn-outline";
    };
    $("#clearPix", main).onclick = () => {
      audio.click();
      blankPaper();
      C.snapshot = null;
    };
    $("#savePix", main).onclick = () => {
      audio.click();
      addXp(15);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "luella-drawing.png";
      a.click();
    };

    main.querySelectorAll("[data-n]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.getAttribute("data-n"));
        C.notes[i] = C.notes[i] == null ? 0 : (C.notes[i] + 1) % 8;
        audio.playTone(NOTE_FREQ[C.notes[i]], "triangle", 0.22, 0.22);
        b.textContent = NOTE_NAMES[C.notes[i]];
        b.classList.add("on");
      };
    });
    $("#playTune", main).onclick = () => {
      audio.click();
      addXp(10);
      C.notes.forEach((n, i) => {
        if (n == null) return;
        setTimeout(() => audio.playTone(NOTE_FREQ[n], "triangle", 0.28, 0.24), i * 320);
      });
    };
    $("#clearTune", main).onclick = () => {
      audio.click();
      C.notes = Array(8).fill(null);
      main.querySelectorAll("[data-n]").forEach((b) => {
        b.textContent = "·";
        b.classList.remove("on");
      });
    };
  }

  function clubhouseHtml() {
    const p = state.profile;
    const lvl = levelInfo(p.xp);
    return `
      <div class="modal-back" id="clubBack">
        <div class="glass-panel modal">
          <div class="panel-head">
            <div>
              <h2>Luella's Clubhouse & Trophies</h2>
              <p>Pick an avatar, choose a title, and collect badges.</p>
            </div>
            <button class="glass-button btn-outline" id="closeClub">Close</button>
          </div>
          <div class="glass-panel stat-row">
            <div><div class="n">${lvl.level}</div><div>Level</div></div>
            <div><div class="n">${p.xp}</div><div>Total XP</div></div>
            <div><div class="n">${p.unlockedBadges.length}</div><div>Badges</div></div>
          </div>
          <h3 style="font-family:var(--font-heading);margin-bottom:10px">Avatar</h3>
          <div class="club-grid" style="margin-bottom:20px">
            ${DATA.avatars.map((a) => `
              <button class="glass-panel avatar-pick ${p.avatar === a.id ? "btn-gold" : "btn-outline"}" data-av="${a.id}">
                <div class="big">${a.emoji}</div>
                <small>${esc(a.name)}</small>
              </button>
            `).join("")}
          </div>
          <h3 style="font-family:var(--font-heading);margin-bottom:10px">Title</h3>
          <div class="mode-tabs" style="margin-bottom:20px">
            ${DATA.titles.map((t) => `<button class="glass-button ${p.title === t ? "btn-gold" : "btn-outline"}" data-title="${esc(t)}">${p.title === t ? "✨ " : ""}${esc(t)}</button>`).join("")}
          </div>
          <h3 style="font-family:var(--font-heading);margin-bottom:10px">Badges</h3>
          <div class="club-grid">
            ${DATA.badges.map((b) => `
              <div class="glass-panel badge-card ${p.unlockedBadges.includes(b.id) ? "unlocked" : ""}">
                <div class="big">${b.icon}</div>
                <small>${esc(b.name)}</small>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  function bindClubhouse() {
    $("#closeClub").onclick = () => { audio.click(); state.clubhouse = false; render(); };
    $("#clubBack").onclick = (e) => { if (e.target.id === "clubBack") { state.clubhouse = false; render(); } };
    document.querySelectorAll("[data-av]").forEach((b) => {
      b.onclick = () => { audio.click(); state.profile.avatar = b.getAttribute("data-av"); saveProfile(); render(); };
    });
    document.querySelectorAll("[data-title]").forEach((b) => {
      b.onclick = () => { audio.click(); state.profile.title = b.getAttribute("data-title"); saveProfile(); render(); };
    });
  }

  window.addEventListener("beforeunload", () => voice.stop());
  applyTheme();
  render();
})();
