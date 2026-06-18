/**
 * particles.js
 * Lightweight animated particle / star field background
 * inspired by the Three.js canvas on tgcomplete.com
 */
(function () {
  'use strict';

  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');

  // ── Configuration ──────────────────────────────────────────────────────────
  const CONFIG = {
    particleCount: 180,
    baseSpeed: 0.18,
    minRadius: 0.6,
    maxRadius: 2.2,
    trailLength: 22,
    // Cyan / white palette matching the site accent
    colors: [
      'rgba(6,182,212,',    // cyan-500
      'rgba(34,211,238,',   // cyan-400
      'rgba(255,255,255,',  // white
      'rgba(103,232,249,',  // cyan-300
    ],
    connectionDistance: 120,
    connectionOpacity: 0.06,
  };

  // ── State ───────────────────────────────────────────────────────────────────
  let W, H, particles, animId;

  // ── Resize ──────────────────────────────────────────────────────────────────
  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // ── Particle factory ────────────────────────────────────────────────────────
  function createParticle(forceRandom) {
    const angle = Math.random() * Math.PI * 2;
    const speed = CONFIG.baseSpeed * (0.4 + Math.random() * 0.9);
    const r = CONFIG.minRadius + Math.random() * (CONFIG.maxRadius - CONFIG.minRadius);
    const color = CONFIG.colors[Math.floor(Math.random() * CONFIG.colors.length)];
    return {
      x: forceRandom ? Math.random() * W : Math.random() * W,
      y: forceRandom ? Math.random() * H : Math.random() * H,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r,
      color,
      alpha: 0.2 + Math.random() * 0.7,
      trail: [],
    };
  }

  function initParticles() {
    particles = Array.from({ length: CONFIG.particleCount }, () => createParticle(true));
  }

  // ── Draw helpers ────────────────────────────────────────────────────────────
  function drawParticle(p) {
    // Draw trail
    for (let i = 0; i < p.trail.length; i++) {
      const t = p.trail[i];
      const progress = i / p.trail.length;
      ctx.beginPath();
      ctx.arc(t.x, t.y, p.r * progress * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = p.color + (p.alpha * progress * 0.35).toFixed(3) + ')';
      ctx.fill();
    }

    // Draw core
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color + p.alpha.toFixed(3) + ')';
    ctx.fill();

    // Soft glow
    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
    grd.addColorStop(0, p.color + (p.alpha * 0.4).toFixed(3) + ')');
    grd.addColorStop(1, p.color + '0)');
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
    ctx.fillStyle = grd;
    ctx.fill();
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONFIG.connectionDistance) {
          const alpha = CONFIG.connectionOpacity * (1 - dist / CONFIG.connectionDistance);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(6,182,212,${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  // ── Update ──────────────────────────────────────────────────────────────────
  function updateParticle(p) {
    // Record trail
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > CONFIG.trailLength) p.trail.shift();

    p.x += p.vx;
    p.y += p.vy;

    // Wrap around edges
    if (p.x < -10) p.x = W + 10;
    if (p.x > W + 10) p.x = -10;
    if (p.y < -10) p.y = H + 10;
    if (p.y > H + 10) p.y = -10;
  }

  // ── Main loop ───────────────────────────────────────────────────────────────
  function loop() {
    // Semi-transparent clear for motion blur effect
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, 0, W, H);

    drawConnections();
    particles.forEach(p => {
      updateParticle(p);
      drawParticle(p);
    });

    animId = requestAnimationFrame(loop);
  }

  // ── Init ────────────────────────────────────────────────────────────────────
  function init() {
    resize();
    initParticles();
    loop();
  }

  window.addEventListener('resize', () => {
    resize();
    // Redistribute particles proportionally
    particles.forEach(p => {
      p.x = (p.x / W) * canvas.width;
      p.y = (p.y / H) * canvas.height;
    });
  });

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
