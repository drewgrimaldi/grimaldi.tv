// Advanced Web Audio API Procedural Sound Engine for Trivia Grimaldi TV
// Synthesizes brass fanfares, crowd applause, eagle cries, drum rolls, and crisp UI effects
class TriviaAudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('trivia_muted') === 'true';
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('trivia_muted', this.muted);
    return this.muted;
  }

  playTone(freq, type, duration, startTime = 0, gainLevel = 0.15) {
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);
      
      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime + startTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + startTime + duration);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(this.ctx.currentTime + startTime);
      osc.stop(this.ctx.currentTime + startTime + duration);
    } catch (e) {
      console.warn('Audio error:', e);
    }
  }

  playClick() {
    this.init();
    this.playTone(900, 'sine', 0.04, 0, 0.08);
  }

  playCorrect() {
    this.init();
    if (this.muted || !this.ctx) return;
    // Uplifting harmonic major 7th chime
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.50];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 'triangle', 0.28, idx * 0.05, 0.18);
      this.playTone(freq * 1.5, 'sine', 0.22, idx * 0.05, 0.06);
    });
  }

  playWrong() {
    this.init();
    if (this.muted || !this.ctx) return;
    // Heavy buzzer
    this.playTone(130.81, 'sawtooth', 0.45, 0, 0.2);
    this.playTone(123.47, 'sawtooth', 0.45, 0.05, 0.2);
    this.playTone(92.50, 'triangle', 0.5, 0.1, 0.25);
  }

  // Synthesized Crowd Cheering & Applause using filtered white noise
  playCrowdCheer(duration = 2.0) {
    this.init();
    if (this.muted || !this.ctx) return;
    try {
      const bufferSize = this.ctx.sampleRate * duration;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
      filter.Q.setValueAtTime(2.0, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      whiteNoise.start();
    } catch (e) {
      console.warn('Cheer audio error:', e);
    }
  }

  // Synthesized Eagle Cry
  playEagleCry() {
    this.init();
    if (this.muted || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      const now = this.ctx.currentTime;
      
      osc.frequency.setValueAtTime(1800, now);
      osc.frequency.exponentialRampToValueAtTime(2800, now + 0.15);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.5);
      
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) {
      console.warn('Eagle cry error:', e);
    }
  }

  // Synthesized Marching Drum Roll
  playDrumRoll(duration = 1.0) {
    this.init();
    if (this.muted || !this.ctx) return;
    try {
      const steps = Math.floor(duration * 20);
      for (let i = 0; i < steps; i++) {
        const time = i * (duration / steps);
        this.playTone(180 + Math.random() * 40, 'triangle', 0.05, time, 0.08 + (i / steps) * 0.1);
      }
    } catch (e) {
      console.warn('Drum roll error:', e);
    }
  }

  // Full Patriotic Fanfare
  playMilestone() {
    this.init();
    if (this.muted || !this.ctx) return;
    
    this.playEagleCry();
    this.playCrowdCheer(2.5);

    // Star-Spangled Opening Motif
    const notes = [
      { f: 349.23, d: 0.18, t: 0.00 }, // F4
      { f: 293.66, d: 0.18, t: 0.15 }, // D4
      { f: 233.08, d: 0.25, t: 0.30 }, // Bb3
      { f: 293.66, d: 0.22, t: 0.48 }, // D4
      { f: 349.23, d: 0.22, t: 0.65 }, // F4
      { f: 466.16, d: 0.70, t: 0.82 }  // Bb4 (triumph)
    ];

    notes.forEach(n => {
      this.playTone(n.f, 'triangle', n.d, n.t, 0.25);
      this.playTone(n.f * 2, 'sine', n.d * 0.8, n.t, 0.12);
    });
  }

  playLifeline() {
    this.init();
    if (this.muted || !this.ctx) return;
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, idx) => {
      this.playTone(f, 'sine', 0.35, idx * 0.05, 0.15);
    });
  }

  playTimerTick(isUrgent = false) {
    this.init();
    if (this.muted || !this.ctx) return;
    const freq = isUrgent ? 1050 : 650;
    this.playTone(freq, 'triangle', 0.04, 0, isUrgent ? 0.22 : 0.08);
  }

  playGameOver() {
    this.init();
    if (this.muted || !this.ctx) return;
    const notes = [440, 392, 349.23, 293.66, 220];
    notes.forEach((f, idx) => {
      this.playTone(f, 'triangle', 0.5, idx * 0.18, 0.2);
    });
  }
}

window.TriviaAudio = new TriviaAudioEngine();
