/* ==========================================================================
   FX: one shared canvas for crystal bursts and gentle snow.
   Sprites are pre-rendered once; the loop sleeps when nothing is moving.
   ========================================================================== */
(function () {
  const { reducedMotion } = window.XC;
  let canvas, ctx, W = 0, H = 0, DPR = 1, running = false;
  const crystals = [];
  const flakes = [];
  let snowTarget = 0, snowTint = "#ffffff";
  const sprites = {};

  const PALETTES = {
    champagne: ["#fff6de", "#e9d29d", "#c9a961"],
    pearl: ["#ffffff", "#f1e9f4", "#cbbfd8"],
    lavender: ["#ffffff", "#ded9f2", "#a89bd0"],
    ice: ["#ffffff", "#d6f0ff", "#8fc3e6"],
    rose: ["#fff4f8", "#f3dce8", "#c98da9"]
  };

  // A crystal shard: an elongated, faceted hexagon with a bright edge.
  function makeShard(colors, w, h) {
    const c = document.createElement("canvas");
    const pad = 6;
    c.width = w + pad * 2; c.height = h + pad * 2;
    const g = c.getContext("2d");
    g.translate(pad + w / 2, pad + h / 2);
    const pts = [[0, -h / 2], [w * 0.5, -h * 0.18], [w * 0.38, h * 0.3], [0, h / 2], [-w * 0.42, h * 0.22], [-w * 0.5, -h * 0.2]];
    g.shadowColor = colors[1]; g.shadowBlur = 5;
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    const grad = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    grad.addColorStop(0, colors[0]); grad.addColorStop(0.5, colors[1]); grad.addColorStop(1, colors[2]);
    g.fillStyle = grad; g.globalAlpha = 0.92; g.fill();
    g.shadowBlur = 0; g.globalAlpha = 1;
    // facets
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(-w * 0.08, h * 0.05); g.lineTo(0, h / 2);
    g.moveTo(-w * 0.5, -h * 0.2); g.lineTo(-w * 0.08, h * 0.05); g.lineTo(w * 0.38, h * 0.3); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)";
    g.beginPath(); g.moveTo(0, -h / 2); g.lineTo(w * 0.5, -h * 0.18); g.lineTo(-w * 0.08, h * 0.05); g.closePath(); g.fill();
    return c;
  }

  function makeFlake(size) {
    const c = document.createElement("canvas");
    c.width = c.height = size * 2;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(size, size, 0, size, size, size);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.45, "rgba(255,255,255,0.7)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, size * 2, size * 2);
    return c;
  }

  function makeGlint(size, color) {
    const c = document.createElement("canvas");
    c.width = c.height = size * 2;
    const g = c.getContext("2d");
    g.translate(size, size);
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, size);
    grad.addColorStop(0, "rgba(255,255,255,0.95)");
    grad.addColorStop(0.25, color);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(0, 0, size, size * 0.09, 0, 0, Math.PI * 2);
    g.ellipse(0, 0, size * 0.09, size * 0.62, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath(); g.arc(0, 0, size * 0.16, 0, Math.PI * 2); g.fill();
    return c;
  }

  function init() {
    canvas = document.getElementById("fx");
    ctx = canvas.getContext("2d");
    Object.keys(PALETTES).forEach((k) => {
      sprites[k] = [makeShard(PALETTES[k], 10, 22), makeShard(PALETTES[k], 7, 15), makeShard(PALETTES[k], 12, 18)];
      sprites[k + "_glint"] = makeGlint(14, PALETTES[k][1]);
    });
    sprites.flake = [makeFlake(3), makeFlake(4.5), makeFlake(6)];
    resize();
    window.addEventListener("resize", resize);
  }

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
  }

  function wake() {
    if (running) return;
    running = true;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      step(dt, now / 1000);
      if (crystals.length || flakes.length || snowTarget) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    };
    requestAnimationFrame(tick);
  }

  function step(dt, t) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // snow
    while (flakes.length < snowTarget) flakes.push(newFlake(true));
    for (let i = flakes.length - 1; i >= 0; i--) {
      const f = flakes[i];
      f.y += f.vy * dt; f.x += Math.sin(t * f.freq + f.phase) * f.sway * dt + f.vx * dt;
      if (f.y > H + 10 || f.x < -20 || f.x > W + 20) {
        if (flakes.length > snowTarget) { flakes.splice(i, 1); continue; }
        Object.assign(f, newFlake(false));
      }
      ctx.globalAlpha = f.a;
      ctx.drawImage(f.s, f.x - f.s.width / 2, f.y - f.s.height / 2);
    }

    // crystals
    for (let i = crystals.length - 1; i >= 0; i--) {
      const p = crystals[i];
      p.life += dt;
      const k = p.life / p.ttl;
      if (k >= 1) { crystals.splice(i, 1); continue; }
      p.vx *= 1 - 1.6 * dt; p.vy = p.vy * (1 - 1.6 * dt) + p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const fade = k < 0.15 ? k / 0.15 : 1 - Math.pow((k - 0.15) / 0.85, 1.6);
      ctx.globalAlpha = Math.max(0, fade) * p.alpha;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      const s = p.scale * (p.glint ? 0.6 + 0.4 * Math.sin(k * Math.PI) : 1);
      ctx.scale(s, s);
      ctx.drawImage(p.s, -p.s.width / 2, -p.s.height / 2);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function newFlake(anywhere) {
    const s = sprites.flake[Math.floor(Math.random() * 3)];
    return {
      s, x: Math.random() * W, y: anywhere ? Math.random() * H : -10,
      vy: 14 + Math.random() * 26 * (s.width / 8), vx: -4 + Math.random() * 8,
      sway: 8 + Math.random() * 14, freq: 0.4 + Math.random() * 0.8, phase: Math.random() * 6.28,
      a: 0.35 + Math.random() * 0.5
    };
  }

  const FX = {
    init,
    /** Gentle outward burst of crystal shards. */
    burst(x, y, { count = 26, palette = "champagne", spread = 1, speed = 260, gravity = 40 } = {}) {
      if (!ctx) return;
      if (reducedMotion()) count = Math.min(6, count);
      const set = sprites[palette] || sprites.champagne;
      for (let i = 0; i < count; i++) {
        const glint = Math.random() < 0.22;
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.3 + Math.random() * 0.7) * spread;
        crystals.push({
          s: glint ? sprites[palette + "_glint"] : set[i % set.length],
          glint, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
          g: gravity, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 3,
          scale: 0.55 + Math.random() * 0.8, life: 0, ttl: 1.1 + Math.random() * 1.1, alpha: 0.95
        });
      }
      wake();
    },
    burstAt(elm, opts) {
      const r = elm.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, opts);
    },
    /** A few slow glints drifting upward from an area (e.g. around an ornament). */
    shimmer(rect, { count = 6, palette = "pearl" } = {}) {
      if (reducedMotion()) return;
      for (let i = 0; i < count; i++) {
        crystals.push({
          s: Math.random() < 0.5 ? sprites[palette + "_glint"] : sprites[palette][i % 3], glint: true,
          x: rect.left + Math.random() * rect.width, y: rect.top + Math.random() * rect.height,
          vx: (Math.random() - 0.5) * 12, vy: -10 - Math.random() * 20, g: 0,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5), scale: 0.4 + Math.random() * 0.5,
          life: 0, ttl: 1.8 + Math.random() * 1.4, alpha: 0.8
        });
      }
      wake();
    },
    snow(count = 0) {
      snowTarget = reducedMotion() ? Math.min(count, 12) : count;
      if (count) wake();
    },
    clear() { crystals.length = 0; }
  };

  window.XC.FX = FX;
})();
