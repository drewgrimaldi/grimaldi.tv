// TRIVIA.GRIMALDI.TV - Advanced Game Engine with Start Lobby, 3 Modes, Fanfares & Hotkeys

const PATRIOT_RANKS = [
  { minStreak: 0, title: "Patriot Cadet", icon: "⭐", nextStreak: 1 },
  { minStreak: 1, title: "Patriot Recruit", icon: "🎖️", nextStreak: 3 },
  { minStreak: 3, title: "Minute Man", icon: "🔔", nextStreak: 5 },
  { minStreak: 5, title: "Liberty Sentinel", icon: "🦅", nextStreak: 8 },
  { minStreak: 8, title: "Continental Captain", icon: "⚔️", nextStreak: 12 },
  { minStreak: 12, title: "Declaration Defender", icon: "📜", nextStreak: 16 },
  { minStreak: 16, title: "Eagle Commander", icon: "🦅⭐", nextStreak: 20 },
  { minStreak: 20, title: "Founding Titan", icon: "🏛️", nextStreak: 25 },
  { minStreak: 25, title: "Commander-in-Chief", icon: "👑🎆", nextStreak: null }
];

const CALLSIGNS = [
  "Maverick", "UncleSam", "LibertyBelle", "FreedomRider", "EagleOne",
  "MinuteMan", "OldGlory", "StarSpangled", "ConstitutionKing", "PatriotChief"
];

class TriviaPatriotGame {
  constructor() {
    this.gameMode = 'streak'; // 'streak', 'blitz', 'fifty'
    this.gameState = 'lobby'; // 'lobby', 'playing', 'gameover'
    this.currentStreak = 0;
    this.bestStreak = parseInt(localStorage.getItem('trivia_best_streak') || '0', 10);
    this.score = 0;
    this.totalAnswered = 0;
    this.totalCorrect = 0;
    this.questionCountInRun = 0;
    this.playerCallsign = localStorage.getItem('trivia_callsign') || this.getRandomCallsign();
    
    this.selectedCategory = 'all';
    this.activePool = [];
    this.poolIndex = 0;
    this.currentQuestion = null;
    this.currentOptions = [];
    
    this.isAnswering = false;
    
    // Timer
    this.timerDuration = 18; // 18s per question in streak mode
    this.blitzDuration = 60; // 60s total in blitz mode
    this.timeRemaining = this.timerDuration;
    this.timerInterval = null;
    this.timerFrozen = false;
    this.freezeTimeout = null;
    
    // Lifelines (1 use per run)
    this.lifelines = {
      eagleEye: true,
      freeze: true,
      swap: true
    };

    this.initElements();
    this.initEventListeners();
    this.initKeyboardControls();
    this.updateHUD();
    this.renderLobby();
  }

  getRandomCallsign() {
    return CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  }

  initElements() {
    this.streakEl = document.getElementById('hudStreak');
    this.bestStreakEl = document.getElementById('hudBestStreak');
    this.scoreEl = document.getElementById('hudScore');
    this.multiplierEl = document.getElementById('hudMultiplier');
    this.streakBox = document.getElementById('hudStreakBox');
    
    this.rankIconEl = document.getElementById('rankIcon');
    this.rankTitleEl = document.getElementById('rankTitle');
    this.rankNextEl = document.getElementById('rankNextText');
    
    this.timerBar = document.getElementById('timerBar');
    this.catTagEl = document.getElementById('questionCategoryTag');
    this.qIndexEl = document.getElementById('questionIndexTag');
    this.promptEl = document.getElementById('questionPrompt');
    this.optionsContainer = document.getElementById('optionsContainer');
    this.arenaCard = document.getElementById('questionArenaCard');
    this.factBanner = document.getElementById('factBanner');
    this.factText = document.getElementById('factText');

    this.btnEagleEye = document.getElementById('btnLifelineEagle');
    this.btnFreeze = document.getElementById('btnLifelineFreeze');
    this.btnSwap = document.getElementById('btnLifelineSwap');
    
    this.soundToggleBtn = document.getElementById('soundToggleBtn');
    this.soundIcon = document.getElementById('soundIcon');
    this.soundText = document.getElementById('soundText');
    
    this.freezeOverlay = document.getElementById('freezeOverlay');
    this.milestonePopup = document.getElementById('milestonePopup');
    this.milestoneText = document.getElementById('milestoneText');
    this.milestoneSub = document.getElementById('milestoneSub');
    this.milestoneIcon = document.getElementById('milestoneIcon');
  }

  initEventListeners() {
    // Sound Toggle
    if (this.soundToggleBtn) {
      this.soundToggleBtn.addEventListener('click', () => {
        const isMuted = window.TriviaAudio.toggleMute();
        this.updateSoundButton(isMuted);
        this.showToast(isMuted ? '🔇 Audio Muted' : '🔊 Audio Enabled');
      });
      this.updateSoundButton(window.TriviaAudio.muted);
    }

    // Game Mode Buttons
    document.querySelectorAll('.mode-card-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = e.currentTarget.getAttribute('data-mode');
        this.setGameMode(mode);
      });
    });

    // Category pills
    document.querySelectorAll('.cat-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        const cat = e.currentTarget.getAttribute('data-cat');
        this.setCategory(cat);
      });
    });

    // Lifeline buttons
    if (this.btnEagleEye) {
      this.btnEagleEye.addEventListener('click', () => this.useEagleEye());
    }
    if (this.btnFreeze) {
      this.btnFreeze.addEventListener('click', () => this.useLibertyFreeze());
    }
    if (this.btnSwap) {
      this.btnSwap.addEventListener('click', () => this.useSecondConstitution());
    }
  }

  initKeyboardControls() {
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      const key = e.key.toUpperCase();

      // If in lobby, Space starts game
      if (this.gameState === 'lobby' && (key === ' ' || key === 'ENTER')) {
        e.preventDefault();
        this.startCampaign();
        return;
      }

      // If Game Over modal is open, Space restarts
      if (this.gameState === 'gameover' && (key === ' ' || key === 'ENTER')) {
        e.preventDefault();
        window.restartGame();
        return;
      }

      // Answer selection: A, B, C, D or 1, 2, 3, 4
      if (this.gameState === 'playing') {
        const keyMap = { 'A': 0, '1': 0, 'B': 1, '2': 1, 'C': 2, '3': 2, 'D': 3, '4': 3 };
        if (key in keyMap) {
          const idx = keyMap[key];
          const buttons = this.optionsContainer ? this.optionsContainer.querySelectorAll('.option-btn') : [];
          if (buttons[idx] && !buttons[idx].disabled && !this.isAnswering) {
            this.handleAnswer(idx);
          }
        }
      }
    });
  }

  setGameMode(mode) {
    if (this.gameMode === mode) return;
    this.gameMode = mode;
    document.querySelectorAll('.mode-card-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-mode') === mode);
    });

    const modeNames = {
      streak: '🦅 Patriot Streak (Endless)',
      blitz: '⚡ Minute Man Blitz (60s)',
      fifty: '🏛️ Founding 50 Challenge'
    };
    this.showToast(`Mode: ${modeNames[mode] || mode}`);
    this.renderLobby();
  }

  updateSoundButton(isMuted) {
    if (!this.soundIcon || !this.soundText) return;
    this.soundIcon.textContent = isMuted ? '🔇' : '🔊';
    this.soundText.textContent = isMuted ? 'Muted' : 'Sound';
  }

  setCategory(cat) {
    if (cat === this.selectedCategory) return;
    this.selectedCategory = cat;
    document.querySelectorAll('.cat-pill').forEach(p => {
      p.classList.toggle('active', p.getAttribute('data-cat') === cat);
    });
    const catInfo = window.TRIVIA_CATEGORIES[cat] || { name: 'All-American Mix' };
    this.showToast(`Category: ${catInfo.name}`);
    if (this.gameState === 'lobby') {
      this.renderLobby();
    } else {
      this.startCampaign();
    }
  }

  renderLobby() {
    this.gameState = 'lobby';
    this.stopTimer();
    this.currentStreak = 0;
    this.score = 0;
    this.updateHUD();

    const catInfo = window.TRIVIA_CATEGORIES[this.selectedCategory] || { name: 'All-American Mix', icon: '⭐' };
    const modeNames = {
      streak: 'Patriot Streak Challenge (Endless)',
      blitz: 'Minute Man Blitz (60-Second Speed Rush)',
      fifty: 'Founding 50 Challenge (50 Questions to Victory)'
    };

    if (this.catTagEl) {
      this.catTagEl.innerHTML = `${catInfo.icon} ${catInfo.name}`;
    }
    if (this.qIndexEl) {
      this.qIndexEl.textContent = 'Mission Briefing';
    }
    if (this.promptEl) {
      this.promptEl.innerHTML = `Ready to prove your patriotism, <strong>${this.playerCallsign}</strong>?`;
    }

    if (this.timerBar) {
      this.timerBar.style.width = '100%';
      this.timerBar.className = 'timer-bar-fill';
    }

    if (this.factBanner) {
      this.factBanner.classList.remove('visible');
    }

    if (this.optionsContainer) {
      this.optionsContainer.innerHTML = `
        <div style="grid-column: 1 / -1; display:flex; flex-direction:column; gap:14px; text-align:center; padding:10px 0;">
          <div style="background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); border-radius:18px; padding:16px; font-size:14px; color:#cbd5e1; line-height:1.5;">
            🎯 <strong>Selected Mode:</strong> ${modeNames[this.gameMode]}<br>
            📚 <strong>Category:</strong> ${catInfo.icon} ${catInfo.name}<br>
            🪖 <strong>Callsign:</strong> <span style="color:#60a5fa; font-weight:800;">${this.playerCallsign}</span> (Personal High Record: <strong>${this.bestStreak} Streak</strong>)
          </div>
          
          <button class="btn-primary" onclick="window.TriviaGame.startCampaign()" style="font-size:20px; padding:18px;">
            <span>🚀</span>
            <span>COMMENCE TRIVIA CAMPAIGN (SPACE)</span>
          </button>
        </div>
      `;
    }
  }

  startCampaign() {
    this.gameState = 'playing';
    this.currentStreak = 0;
    this.score = 0;
    this.totalAnswered = 0;
    this.totalCorrect = 0;
    this.questionCountInRun = 0;
    this.isAnswering = false;

    // Reset lifelines
    this.lifelines = { eagleEye: true, freeze: true, swap: true };
    this.updateLifelineUI();

    if (this.freezeOverlay) this.freezeOverlay.classList.remove('active');

    this.buildPool();
    this.updateHUD();

    window.TriviaAudio.playClick();

    if (this.gameMode === 'blitz') {
      this.timeRemaining = this.blitzDuration;
      this.startBlitzTimer();
    }

    this.loadNextQuestion();
  }

  shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  buildPool() {
    let pool = window.TRIVIA_QUESTIONS || [];
    if (this.selectedCategory !== 'all') {
      pool = pool.filter(q => q.cat === this.selectedCategory);
    }
    this.activePool = this.shuffleArray(pool);
    this.poolIndex = 0;
  }

  getNextQuestion() {
    if (this.activePool.length === 0 || this.poolIndex >= this.activePool.length) {
      this.buildPool();
    }
    const q = this.activePool[this.poolIndex];
    this.poolIndex++;
    return q;
  }

  getRank(streak) {
    let current = PATRIOT_RANKS[0];
    for (const r of PATRIOT_RANKS) {
      if (streak >= r.minStreak) {
        current = r;
      }
    }
    return current;
  }

  getMultiplier(streak) {
    if (streak >= 15) return 5;
    if (streak >= 10) return 3;
    if (streak >= 5) return 2;
    if (streak >= 3) return 1.5;
    return 1;
  }

  updateHUD() {
    if (this.streakEl) this.streakEl.textContent = this.currentStreak;
    if (this.bestStreakEl) this.bestStreakEl.textContent = this.bestStreak;
    if (this.scoreEl) this.scoreEl.textContent = this.score.toLocaleString();

    const mult = this.getMultiplier(this.currentStreak);
    if (this.multiplierEl) this.multiplierEl.textContent = `${mult}x`;

    if (this.streakBox) {
      this.streakBox.classList.toggle('flaming', this.currentStreak >= 3);
    }

    const rank = this.getRank(this.currentStreak);
    if (this.rankIconEl) this.rankIconEl.textContent = rank.icon;
    if (this.rankTitleEl) this.rankTitleEl.textContent = rank.title;
    
    if (this.rankNextEl) {
      if (this.gameMode === 'fifty') {
        const left = Math.max(0, 50 - this.currentStreak);
        this.rankNextEl.innerHTML = `Founding 50 Goal: <strong>${left}</strong> question${left === 1 ? '' : 's'} remaining!`;
      } else if (rank.nextStreak !== null) {
        const needed = rank.nextStreak - this.currentStreak;
        this.rankNextEl.innerHTML = `Next Rank in <strong>${needed}</strong> correct answer${needed > 1 ? 's' : ''}`;
      } else {
        this.rankNextEl.innerHTML = `<strong>Supreme Commander Status Achieved!</strong> 👑`;
      }
    }
  }

  updateLifelineUI() {
    if (this.btnEagleEye) this.btnEagleEye.disabled = !this.lifelines.eagleEye;
    if (this.btnFreeze) {
      this.btnFreeze.disabled = !this.lifelines.freeze;
      this.btnFreeze.classList.remove('active-freeze');
    }
    if (this.btnSwap) this.btnSwap.disabled = !this.lifelines.swap;
  }

  loadNextQuestion() {
    if (this.gameMode !== 'blitz') {
      this.stopTimer();
    }
    this.isAnswering = false;
    this.questionCountInRun++;

    this.currentQuestion = this.getNextQuestion();
    if (!this.currentQuestion) {
      console.error('No question found!');
      return;
    }

    if (this.arenaCard) {
      this.arenaCard.classList.remove('pulse-correct', 'pulse-wrong');
    }
    if (this.factBanner) {
      this.factBanner.classList.remove('visible');
    }

    // Category Tag & Index
    const catInfo = window.TRIVIA_CATEGORIES[this.currentQuestion.cat] || { name: 'Trivia', icon: '⭐' };
    if (this.catTagEl) {
      this.catTagEl.innerHTML = `${catInfo.icon} ${catInfo.name}`;
    }
    if (this.qIndexEl) {
      this.qIndexEl.textContent = this.gameMode === 'fifty' 
        ? `Founding 50: Question ${this.questionCountInRun} / 50` 
        : `Question #${this.questionCountInRun}`;
    }

    if (this.promptEl) {
      this.promptEl.textContent = this.currentQuestion.q;
    }

    const rawOptions = this.currentQuestion.opts.map((optText, index) => ({
      text: optText,
      isCorrect: index === this.currentQuestion.a
    }));
    this.currentOptions = this.shuffleArray(rawOptions);

    if (this.optionsContainer) {
      this.optionsContainer.innerHTML = '';
      const letters = ['A', 'B', 'C', 'D'];

      this.currentOptions.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.setAttribute('data-index', idx);
        btn.innerHTML = `
          <div class="option-left-content">
            <span class="option-badge">${letters[idx]}</span>
            <span class="option-text">${opt.text}</span>
          </div>
          <span class="option-key-hint">[${letters[idx]}]</span>
        `;

        btn.addEventListener('click', () => this.handleAnswer(idx));
        this.optionsContainer.appendChild(btn);
      });
    }

    if (this.gameMode !== 'blitz') {
      this.startTimer();
    }
  }

  startTimer() {
    this.stopTimer();
    this.timeRemaining = this.timerDuration;
    this.timerFrozen = false;
    this.updateTimerBar();

    this.timerInterval = setInterval(() => {
      if (this.timerFrozen) return;

      this.timeRemaining -= 0.1;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.updateTimerBar();
        this.handleTimeout();
      } else {
        this.updateTimerBar();
        if (this.timeRemaining <= 5 && Math.floor(this.timeRemaining * 10) % 10 === 0) {
          window.TriviaAudio.playTimerTick(true);
        }
      }
    }, 100);
  }

  startBlitzTimer() {
    this.stopTimer();
    this.timeRemaining = this.blitzDuration;
    this.timerFrozen = false;
    this.updateTimerBar();

    this.timerInterval = setInterval(() => {
      if (this.timerFrozen) return;

      this.timeRemaining -= 0.1;
      if (this.timeRemaining <= 0) {
        this.timeRemaining = 0;
        this.updateTimerBar();
        this.endGame(true, '⚡ 60-Second Blitz Completed!');
      } else {
        this.updateTimerBar();
        if (this.timeRemaining <= 10 && Math.floor(this.timeRemaining * 10) % 10 === 0) {
          window.TriviaAudio.playTimerTick(true);
        }
      }
    }, 100);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.freezeTimeout) {
      clearTimeout(this.freezeTimeout);
      this.freezeTimeout = null;
    }
    this.timerFrozen = false;
    if (this.freezeOverlay) this.freezeOverlay.classList.remove('active');
  }

  updateTimerBar() {
    if (!this.timerBar) return;
    const maxDur = this.gameMode === 'blitz' ? this.blitzDuration : this.timerDuration;
    const pct = Math.max(0, (this.timeRemaining / maxDur) * 100);
    this.timerBar.style.width = `${pct}%`;
    this.timerBar.classList.toggle('warning', this.timeRemaining <= (this.gameMode === 'blitz' ? 10 : 5));
    this.timerBar.classList.toggle('frozen', this.timerFrozen);
  }

  useEagleEye() {
    if (!this.lifelines.eagleEye || this.isAnswering || this.gameState !== 'playing') return;
    this.lifelines.eagleEye = false;
    this.updateLifelineUI();

    window.TriviaAudio.playLifeline();
    this.showToast('🦅 Eagle Eye: 2 Incorrect Options Eliminated!');

    const wrongIndices = [];
    this.currentOptions.forEach((opt, idx) => {
      if (!opt.isCorrect) wrongIndices.push(idx);
    });

    const shuffledWrong = this.shuffleArray(wrongIndices);
    const toEliminate = shuffledWrong.slice(0, 2);

    const buttons = this.optionsContainer.querySelectorAll('.option-btn');
    toEliminate.forEach(idx => {
      if (buttons[idx]) {
        buttons[idx].classList.add('eliminated');
        buttons[idx].disabled = true;
      }
    });
  }

  useLibertyFreeze() {
    if (!this.lifelines.freeze || this.isAnswering || this.gameState !== 'playing') return;
    this.lifelines.freeze = false;
    this.timerFrozen = true;
    this.updateLifelineUI();

    if (this.btnFreeze) this.btnFreeze.classList.add('active-freeze');
    if (this.freezeOverlay) this.freezeOverlay.classList.add('active');

    window.TriviaAudio.playLifeline();
    this.showToast('⏳ Liberty Freeze: Clock Paused for 15 Seconds!');
    this.updateTimerBar();

    this.freezeTimeout = setTimeout(() => {
      this.timerFrozen = false;
      if (this.btnFreeze) this.btnFreeze.classList.remove('active-freeze');
      if (this.freezeOverlay) this.freezeOverlay.classList.remove('active');
      this.updateTimerBar();
    }, 15000);
  }

  useSecondConstitution() {
    if (!this.lifelines.swap || this.isAnswering || this.gameState !== 'playing') return;
    this.lifelines.swap = false;
    this.updateLifelineUI();

    window.TriviaAudio.playLifeline();
    this.showToast('🔄 Second Constitution: Question Swapped (Streak Safe)!');
    this.loadNextQuestion();
  }

  handleAnswer(selectedIndex) {
    if (this.isAnswering || this.gameState !== 'playing') return;
    this.isAnswering = true;
    if (this.gameMode !== 'blitz') {
      this.stopTimer();
    }

    const selectedOption = this.currentOptions[selectedIndex];
    const isCorrect = selectedOption && selectedOption.isCorrect;
    const buttons = this.optionsContainer.querySelectorAll('.option-btn');

    this.totalAnswered++;

    if (isCorrect) {
      this.totalCorrect++;
      this.currentStreak++;
      if (this.currentStreak > this.bestStreak) {
        this.bestStreak = this.currentStreak;
        localStorage.setItem('trivia_best_streak', this.bestStreak);
      }

      const speedBonus = Math.floor((this.gameMode === 'blitz' ? 10 : this.timeRemaining) * 10);
      const basePoints = 100;
      const mult = this.getMultiplier(this.currentStreak);
      const pointsEarned = Math.floor((basePoints + speedBonus) * mult);
      this.score += pointsEarned;

      window.TriviaAudio.playCorrect();
      if (this.arenaCard) this.arenaCard.classList.add('pulse-correct');
      if (buttons[selectedIndex]) buttons[selectedIndex].classList.add('correct');

      if (this.gameMode === 'fifty' && this.currentStreak >= 50) {
        this.showFact();
        setTimeout(() => {
          this.endGame(true, '👑 VICTORY! You Conquered the Founding 50!');
        }, 1500);
        return;
      }

      this.checkMilestones();
      this.updateHUD();
      this.showFact();

      setTimeout(() => {
        this.loadNextQuestion();
      }, 1800);

    } else {
      if (this.gameMode === 'blitz') {
        window.TriviaAudio.playWrong();
        if (this.arenaCard) this.arenaCard.classList.add('pulse-wrong');
        if (buttons[selectedIndex]) buttons[selectedIndex].classList.add('wrong');
        this.currentStreak = 0;
        this.updateHUD();
        this.showFact();
        setTimeout(() => {
          this.loadNextQuestion();
        }, 1200);
        return;
      }

      window.TriviaAudio.playWrong();
      if (this.arenaCard) this.arenaCard.classList.add('pulse-wrong');
      if (buttons[selectedIndex]) buttons[selectedIndex].classList.add('wrong');

      this.currentOptions.forEach((opt, idx) => {
        if (opt.isCorrect && buttons[idx]) {
          buttons[idx].classList.add('correct');
        }
      });

      this.showFact();

      setTimeout(() => {
        this.endGame(false, 'Wrong Answer!');
      }, 2200);
    }
  }

  handleTimeout() {
    if (this.isAnswering || this.gameState !== 'playing') return;
    this.isAnswering = true;
    this.stopTimer();
    this.totalAnswered++;

    window.TriviaAudio.playWrong();
    if (this.arenaCard) this.arenaCard.classList.add('pulse-wrong');

    const buttons = this.optionsContainer.querySelectorAll('.option-btn');
    this.currentOptions.forEach((opt, idx) => {
      if (opt.isCorrect && buttons[idx]) {
        buttons[idx].classList.add('correct');
      }
    });

    this.showFact();

    setTimeout(() => {
      this.endGame(false, 'Time Expired!');
    }, 2000);
  }

  showFact() {
    if (!this.factBanner || !this.factText || !this.currentQuestion) return;
    this.factText.innerHTML = `<strong>Did You Know?</strong> ${this.currentQuestion.fact || ''}`;
    this.factBanner.classList.add('visible');
  }

  checkMilestones() {
    const s = this.currentStreak;
    if (s === 3 || s === 5 || s === 8 || s === 12 || s === 16 || s === 20 || s === 25 || (s > 25 && s % 5 === 0)) {
      window.TriviaAudio.playMilestone();
      if (window.Fireworks) {
        window.Fireworks.celebrateStreak(s);
      }
      const rank = this.getRank(s);
      this.triggerFanfarePopup(rank.icon, `${s}-STREAK ACHIEVED!`, `Promoted to: "${rank.title}"`);
    }
  }

  triggerFanfarePopup(icon, title, sub) {
    if (!this.milestonePopup) return;
    if (this.milestoneIcon) this.milestoneIcon.textContent = icon;
    if (this.milestoneText) this.milestoneText.textContent = title;
    if (this.milestoneSub) this.milestoneSub.textContent = sub;
    
    this.milestonePopup.classList.add('show');
    setTimeout(() => {
      this.milestonePopup.classList.remove('show');
    }, 2400);
  }

  endGame(isCompleted, reason) {
    this.gameState = 'gameover';
    this.stopTimer();
    window.TriviaAudio.playGameOver();

    const rank = this.getRank(this.currentStreak);
    this.saveLeaderboardEntry(this.currentStreak, this.score, rank.title);

    const modal = document.getElementById('gameOverModal');
    const finalStreakEl = document.getElementById('recapStreak');
    const finalScoreEl = document.getElementById('recapScore');
    const finalRankEl = document.getElementById('recapRank');
    const finalAccEl = document.getElementById('recapAccuracy');
    const reasonEl = document.getElementById('gameOverReason');

    if (finalStreakEl) finalStreakEl.textContent = this.currentStreak;
    if (finalScoreEl) finalScoreEl.textContent = this.score.toLocaleString();
    if (finalRankEl) finalRankEl.innerHTML = `${rank.icon} ${rank.title}`;
    
    const accuracy = this.totalAnswered > 0 ? Math.round((this.totalCorrect / this.totalAnswered) * 100) : 0;
    if (finalAccEl) finalAccEl.textContent = `${accuracy}%`;
    if (reasonEl) reasonEl.textContent = reason || 'Run Ended';

    const input = document.getElementById('modalCallsignInput');
    if (input) input.value = this.playerCallsign;

    if (modal) modal.classList.add('open');

    if (this.currentStreak >= 8 && window.Fireworks) {
      window.Fireworks.celebrateGrandMilestone();
    }
  }

  saveLeaderboardEntry(streak, score, rankTitle) {
    if (streak <= 0 && score <= 0) return;
    try {
      const history = JSON.parse(localStorage.getItem('trivia_leaderboard') || '[]');
      history.push({
        name: this.playerCallsign,
        mode: this.gameMode.toUpperCase(),
        streak: streak,
        score: score,
        rank: rankTitle,
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      });
      history.sort((a, b) => b.streak - a.streak || b.score - a.score);
      localStorage.setItem('trivia_leaderboard', JSON.stringify(history.slice(0, 15)));
    } catch (e) {
      console.warn('Leaderboard save failed:', e);
    }
  }

  setCallsign(newName) {
    if (!newName || newName.trim().length === 0) return;
    this.playerCallsign = newName.trim();
    localStorage.setItem('trivia_callsign', this.playerCallsign);
    this.showToast(`Callsign set to: ${this.playerCallsign}`);
  }

  showToast(message) {
    const toast = document.getElementById('triviaToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3200);
  }
}

// Global UI helper functions
window.openLeaderboardModal = function() {
  window.TriviaAudio.playClick();
  const listEl = document.getElementById('leaderboardList');
  if (listEl) {
    listEl.innerHTML = '';
    const entries = JSON.parse(localStorage.getItem('trivia_leaderboard') || '[]');
    if (entries.length === 0) {
      listEl.innerHTML = '<div style="text-align:center; padding:20px; color:#94a3b8;">No patriotism records yet! Play a round to write your name in history!</div>';
    } else {
      entries.forEach((e, idx) => {
        const item = document.createElement('div');
        item.className = `lb-item ${idx === 0 ? 'top-1' : ''}`;
        item.innerHTML = `
          <div class="lb-left">
            <span class="lb-rank">#${idx + 1}</span>
            <div>
              <div class="lb-name">🇺🇸 ${e.name || 'Patriot'} (${e.rank})</div>
              <div class="lb-title">${e.mode || 'STREAK'} • ${e.date} • ${e.score.toLocaleString()} pts</div>
            </div>
          </div>
          <div class="lb-streak">🔥 ${e.streak} STREAK</div>
        `;
        listEl.appendChild(item);
      });
    }
  }
  document.getElementById('leaderboardModal').classList.add('open');
};

window.closeLeaderboardModal = function() {
  window.TriviaAudio.playClick();
  document.getElementById('leaderboardModal').classList.remove('open');
};

window.openRulesModal = function() {
  window.TriviaAudio.playClick();
  document.getElementById('rulesModal').classList.add('open');
};

window.closeRulesModal = function() {
  window.TriviaAudio.playClick();
  document.getElementById('rulesModal').classList.remove('open');
};

window.restartGame = function() {
  window.TriviaAudio.playClick();
  const input = document.getElementById('modalCallsignInput');
  if (input && window.TriviaGame) {
    window.TriviaGame.setCallsign(input.value);
  }
  document.getElementById('gameOverModal').classList.remove('open');
  if (window.TriviaGame) {
    window.TriviaGame.startCampaign();
  }
};

window.shareRunCertificate = function() {
  window.TriviaAudio.playClick();
  const streak = window.TriviaGame ? window.TriviaGame.currentStreak : 0;
  const rank = window.TriviaGame ? window.TriviaGame.getRank(streak).title : 'Patriot';
  const name = window.TriviaGame ? window.TriviaGame.playerCallsign : 'Patriot';
  
  const text = `🇺🇸 ${name} just scored a ${streak} STREAK on Trivia.grimaldi.tv and attained the rank of "${rank}"! Can you beat my streak? Test your patriotic trivia knowledge: https://trivia.grimaldi.tv`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      if (window.TriviaGame) window.TriviaGame.showToast('📋 Streak brag copied to clipboard!');
    });
  } else {
    alert(text);
  }
};

window.toggleGrimaldiMenu = function(open) {
  const drawer = document.getElementById('grimaldiMenuDrawer');
  const backdrop = document.getElementById('grimaldiMenuBackdrop');
  if (!drawer || !backdrop) return;
  if (open) {
    drawer.classList.add('open');
    backdrop.classList.add('open');
  } else {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
  }
};

window.addEventListener('DOMContentLoaded', () => {
  window.TriviaGame = new TriviaPatriotGame();
});
