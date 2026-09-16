// Advanced Patriotic Canvas Fireworks, Confetti & Particle Engine
class PatrioticFireworks {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.particles = [];
    this.rockets = [];
    this.confetti = [];
    this.rings = [];
    this.animId = null;
    this.running = false;

    this.colors = {
      red: ['#ef4444', '#dc2626', '#b91c1c', '#f87171', '#ff2a2a'],
      white: ['#ffffff', '#f8fafc', '#e2e8f0', '#cbd5e1', '#ffffff'],
      blue: ['#3b82f6', '#2563eb', '#1d4ed8', '#60a5fa', '#0070f3'],
      gold: ['#f59e0b', '#d97706', '#fbbf24', '#fef08a', '#ffd700']
    };

    if (this.canvas) {
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  random(min, max) {
    return Math.random() * (max - min) + min;
  }

  getRandomColor(theme = 'all') {
    let pool = [];
    if (theme === 'red') pool = this.colors.red;
    else if (theme === 'blue') pool = this.colors.blue;
    else if (theme === 'gold') pool = this.colors.gold;
    else if (theme === 'white') pool = this.colors.white;
    else {
      pool = [...this.colors.red, ...this.colors.white, ...this.colors.blue, ...this.colors.gold];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  createBurst(x, y, count = 50, theme = 'all', isStar = false) {
    // Add expanding shockwave ring
    this.rings.push({
      x: x,
      y: y,
      radius: 5,
      maxRadius: 60,
      color: this.getRandomColor(theme),
      alpha: 1,
      lineWidth: 3
    });

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + this.random(-0.1, 0.1);
      const speed = this.random(3, 10);
      const color = this.getRandomColor(theme);
      
      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: this.random(0.012, 0.022),
        color: color,
        size: this.random(3, 6),
        gravity: 0.14,
        friction: 0.96,
        isStar: isStar || Math.random() > 0.5,
        rotation: this.random(0, Math.PI * 2),
        rotSpeed: this.random(-0.15, 0.15)
      });
    }

    // Add fluttering confetti pieces
    for (let i = 0; i < 20; i++) {
      this.confetti.push({
        x: x,
        y: y,
        vx: this.random(-5, 5),
        vy: this.random(-8, -2),
        width: this.random(6, 12),
        height: this.random(8, 16),
        color: this.getRandomColor(theme),
        alpha: 1,
        decay: 0.008,
        gravity: 0.1,
        rotation: this.random(0, Math.PI * 2),
        rotSpeed: this.random(-0.2, 0.2),
        wobble: 0,
        wobbleSpeed: this.random(0.1, 0.2)
      });
    }

    if (!this.running) {
      this.start();
    }
  }

  launchRocket(targetX, targetY, theme = 'all') {
    const startX = this.random(this.canvas.width * 0.15, this.canvas.width * 0.85);
    const startY = this.canvas.height;
    
    this.rockets.push({
      x: startX,
      y: startY,
      targetX: targetX || this.random(this.canvas.width * 0.15, this.canvas.width * 0.85),
      targetY: targetY || this.random(this.canvas.height * 0.12, this.canvas.height * 0.45),
      speed: this.random(14, 18),
      theme: theme,
      color: this.getRandomColor(theme)
    });

    if (!this.running) {
      this.start();
    }
  }

  celebrateStreak(streak) {
    if (!this.canvas) return;
    const w = this.canvas.width;
    const h = this.canvas.height;

    const count = Math.min(4 + Math.floor(streak / 2), 12);
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const theme = i % 3 === 0 ? 'red' : (i % 3 === 1 ? 'white' : 'blue');
        this.launchRocket(
          this.random(w * 0.1, w * 0.9),
          this.random(h * 0.1, h * 0.45),
          theme
        );
      }, i * 140);
    }
  }

  celebrateGrandMilestone() {
    if (!this.canvas) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        this.launchRocket(
          this.random(w * 0.05, w * 0.95),
          this.random(h * 0.08, h * 0.45),
          i % 2 === 0 ? 'gold' : 'all'
        );
      }, i * 110);
    }
  }

  drawStar(cx, cy, spikes, outerRadius, innerRadius, color, alpha, rot) {
    if (!this.ctx) return;
    let rotAngle = (Math.PI / 2) * 3 + rot;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rotAngle) * outerRadius;
      y = cy + Math.sin(rotAngle) * outerRadius;
      this.ctx.lineTo(x, y);
      rotAngle += step;

      x = cx + Math.cos(rotAngle) * innerRadius;
      y = cy + Math.sin(rotAngle) * innerRadius;
      this.ctx.lineTo(x, y);
      rotAngle += step;
    }
    this.ctx.lineTo(cx, cy - outerRadius);
    this.ctx.closePath();
    this.ctx.fillStyle = color;
    this.ctx.globalAlpha = alpha;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = color;
    this.ctx.fill();
    this.ctx.restore();
  }

  update() {
    if (!this.ctx || !this.canvas) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Update shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += 2.5;
      r.alpha -= 0.04;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.rings.splice(i, 1);
        continue;
      }
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      this.ctx.strokeStyle = r.color;
      this.ctx.globalAlpha = r.alpha;
      this.ctx.lineWidth = r.lineWidth;
      this.ctx.shadowBlur = 8;
      this.ctx.shadowColor = r.color;
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      const dx = r.targetX - r.x;
      const dy = r.targetY - r.y;
      const dist = Math.hypot(dx, dy);

      if (dist < r.speed || r.y <= r.targetY) {
        this.createBurst(r.targetX, r.targetY, 65, r.theme, true);
        this.rockets.splice(i, 1);
      } else {
        const angle = Math.atan2(dy, dx);
        r.x += Math.cos(angle) * r.speed;
        r.y += Math.sin(angle) * r.speed;

        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(r.x, r.y, 3.5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowBlur = 12;
        this.ctx.shadowColor = r.color;
        this.ctx.fill();
        this.ctx.restore();
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vx *= p.friction;
      p.vy *= p.friction;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;
      p.rotation += p.rotSpeed;

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.isStar) {
        this.drawStar(p.x, p.y, 5, p.size * 1.8, p.size * 0.8, p.color, p.alpha, p.rotation);
      } else {
        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = p.color;
        this.ctx.fill();
        this.ctx.restore();
      }
    }

    // Update confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += c.gravity;
      c.alpha -= c.decay;
      c.rotation += c.rotSpeed;
      c.wobble += c.wobbleSpeed;

      if (c.alpha <= 0 || c.y > this.canvas.height + 20) {
        this.confetti.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.translate(c.x, c.y);
      this.ctx.rotate(c.rotation);
      this.ctx.scale(Math.cos(c.wobble), 1);
      this.ctx.globalAlpha = c.alpha;
      this.ctx.fillStyle = c.color;
      this.ctx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
      this.ctx.restore();
    }

    if (this.particles.length > 0 || this.rockets.length > 0 || this.confetti.length > 0 || this.rings.length > 0) {
      this.animId = requestAnimationFrame(() => this.update());
    } else {
      this.running = false;
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.animId = requestAnimationFrame(() => this.update());
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.Fireworks = new PatrioticFireworks('fireworksCanvas');
});
