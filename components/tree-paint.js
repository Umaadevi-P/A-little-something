/* ==========================================================================
   Tree painting (shared by the on-screen view and the PNG export).
   All geometry is seeded so every repaint and the export look identical.
   ========================================================================== */
(function () {
  function rng(seed) {
    let s = seed >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  /** Stage layout in pixels for a w×h frame. */
  function layout(w, h) {
    // The top ~22% of the frame is kept clear for the "Merry Christmas" greeting.
    let th = h * 0.68, tw = th * 0.66;
    if (tw > w * 0.84) { tw = w * 0.84; th = tw / 0.66; }
    const top = h * 0.92 - th;
    return { w, h, tw, th, left: w / 2 - tw / 2, top, floor: h * 0.82 };
  }

  const TIERS = 8;
  const tierGeom = (i) => {
    const y0 = 0.02 + i * 0.098, y1 = 0.17 + i * 0.1;
    const hw = 0.5 * (0.16 + 0.84 * (i + 1) / TIERS);
    return { y0, y1, hw };
  };
  /** Half-width of the silhouette at normalized height ny (0 = apex). */
  function halfWidthAt(ny) {
    if (ny < 0.02) return 0;
    for (let i = 0; i < TIERS; i++) {
      const g = tierGeom(i);
      if (ny <= g.y1) return Math.max(0.02, g.hw * Math.min(1, (ny - g.y0 + 0.06) / (g.y1 - g.y0 + 0.06)));
    }
    return 0;
  }

  /* ----------------------------------------------------------- room -- */
  function paintRoom(g, L, lit) {
    const { w, h, floor } = L;
    const wall = g.createLinearGradient(0, 0, 0, floor);
    wall.addColorStop(0, lit ? "#f6dccd" : "#f3e3dc");
    wall.addColorStop(1, lit ? "#efc9b9" : "#ead3cb");
    g.fillStyle = wall; g.fillRect(0, 0, w, floor);
    // satin stripes
    g.globalAlpha = 0.18;
    for (let x = 0; x < w; x += w / 26) { g.fillStyle = "#fff8f1"; g.fillRect(x, 0, w / 60, floor); }
    g.globalAlpha = 1;
    // windows
    const win = (cx) => {
      const ww = Math.min(w * 0.15, h * 0.24), wh = h * 0.44, x = cx - ww / 2, y = h * 0.14;
      g.save();
      g.beginPath(); g.moveTo(x, y + ww / 2); g.arc(cx, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + wh); g.lineTo(x, y + wh); g.closePath();
      const sky = g.createLinearGradient(0, y, 0, y + wh);
      sky.addColorStop(0, "#3b4a7a"); sky.addColorStop(0.7, "#7f8fbf"); sky.addColorStop(1, "#c7cfe8");
      g.fillStyle = sky; g.fill(); g.clip();
      g.fillStyle = "#eef2fb"; g.beginPath(); g.ellipse(cx - ww * 0.2, y + wh, ww * 0.7, wh * 0.16, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#dfe6f5"; g.beginPath(); g.ellipse(cx + ww * 0.35, y + wh * 1.02, ww * 0.6, wh * 0.14, 0, 0, Math.PI * 2); g.fill();
      const r = rng(Math.round(cx));
      g.fillStyle = "#ffffff";
      for (let i = 0; i < 40; i++) { g.globalAlpha = 0.4 + r() * 0.6; g.beginPath(); g.arc(x + r() * ww, y + r() * wh, 0.6 + r() * 1.8 * (w / 1600), 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 1;
      g.restore();
      g.strokeStyle = "#fffaf4"; g.lineWidth = Math.max(3, ww * 0.06);
      g.beginPath(); g.moveTo(x, y + ww / 2); g.arc(cx, y + ww / 2, ww / 2, Math.PI, 0); g.lineTo(x + ww, y + wh); g.lineTo(x, y + wh); g.closePath(); g.stroke();
      g.lineWidth = Math.max(2, ww * 0.025);
      g.beginPath(); g.moveTo(cx, y); g.lineTo(cx, y + wh); g.moveTo(x, y + wh * 0.55); g.lineTo(x + ww, y + wh * 0.55); g.stroke();
      g.fillStyle = "#fffaf4"; g.fillRect(x - ww * 0.08, y + wh, ww * 1.16, ww * 0.07);
    };
    if (w / h > 1.05) { win(w * 0.15); win(w * 0.85); }
    // garland swag along the top
    g.strokeStyle = "#3f6b55"; g.lineWidth = h * 0.018; g.lineCap = "round";
    const swags = 4;
    for (let i = 0; i < swags; i++) {
      const x0 = (w / swags) * i, x1 = x0 + w / swags;
      g.beginPath(); g.moveTo(x0, h * 0.03); g.quadraticCurveTo((x0 + x1) / 2, h * 0.11, x1, h * 0.03); g.stroke();
    }
    // floor
    const fl = g.createLinearGradient(0, floor, 0, h);
    fl.addColorStop(0, "#b98b78"); fl.addColorStop(1, "#8c6458");
    g.fillStyle = fl; g.fillRect(0, floor, w, h - floor);
    g.fillStyle = "rgba(255,240,230,0.08)";
    for (let y = floor; y < h; y += h * 0.035) g.fillRect(0, y, w, 1.5);
    g.fillStyle = "rgba(255,248,241,0.55)";
    g.beginPath(); g.ellipse(w / 2, floor + (h - floor) * 0.55, L.tw * 0.95, (h - floor) * 0.34, 0, 0, Math.PI * 2); g.fill();
    // warm room glow
    const glow = g.createRadialGradient(w / 2, L.top + L.th * 0.55, 0, w / 2, L.top + L.th * 0.55, Math.max(w, h) * 0.7);
    glow.addColorStop(0, lit ? "rgba(255,214,150,0.38)" : "rgba(255,230,200,0.18)");
    glow.addColorStop(1, "rgba(255,220,180,0)");
    g.fillStyle = glow; g.fillRect(0, 0, w, h);
  }

  /* ----------------------------------------------------------- tree -- */
  function paintTree(g, L) {
    const { tw, th, left, top } = L;
    const cx = left + tw / 2, X = (nx) => left + nx * tw, Y = (ny) => top + ny * th;
    const r = rng(20261220);
    // trunk + velvet skirt
    g.fillStyle = "#6e4a3a"; g.fillRect(cx - tw * 0.045, Y(0.86), tw * 0.09, th * 0.08);
    const skirt = g.createLinearGradient(0, Y(0.92), 0, Y(1.0));
    skirt.addColorStop(0, "#a8546f"); skirt.addColorStop(1, "#7c3550");
    g.fillStyle = skirt; g.beginPath(); g.ellipse(cx, Y(0.95), tw * 0.42, th * 0.045, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff5ea"; g.lineWidth = th * 0.008; g.beginPath(); g.ellipse(cx, Y(0.952), tw * 0.42, th * 0.045, 0, 0.1, Math.PI - 0.1); g.stroke();
    // little wrapped boxes
    [[-0.3, 0.09, "#f3dce8", "#c98da9"], [0.27, 0.11, "#ded9f2", "#d8bd83"], [0.16, 0.07, "#d8e9dc", "#994d68"]].forEach(([dx, s, c1, c2]) => {
      const bw = tw * s, bh = bw * 0.8, bx = cx + dx * tw - bw / 2, by = Y(0.965) - bh;
      g.fillStyle = c1; g.fillRect(bx, by, bw, bh);
      g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(bx + bw * 0.7, by, bw * 0.3, bh);
      g.fillStyle = c2; g.fillRect(bx + bw * 0.44, by, bw * 0.12, bh); g.fillRect(bx, by + bh * 0.35, bw, bh * 0.12);
      g.beginPath(); g.ellipse(bx + bw * 0.4, by, bw * 0.14, bw * 0.08, -0.5, 0, Math.PI * 2); g.ellipse(bx + bw * 0.6, by, bw * 0.14, bw * 0.08, 0.5, 0, Math.PI * 2); g.fill();
    });

    const greens = ["#1f4a39", "#26574320", "#2d644b", "#367456", "#438364", "#5a9877"];
    // bottom tier first, so upper tiers hang over lower ones
    for (let i = TIERS - 1; i >= 0; i--) {
      const { y0, y1, hw } = tierGeom(i);
      const scallops = 3 + i;
      const path = new Path2D();
      path.moveTo(cx, Y(y0));
      path.quadraticCurveTo(X(0.5 - hw * 0.55), Y(y0 + (y1 - y0) * 0.55), X(0.5 - hw), Y(y1));
      for (let k = 0; k < scallops; k++) {
        const a = 0.5 - hw + (2 * hw * k) / scallops, b = 0.5 - hw + (2 * hw * (k + 1)) / scallops;
        const sag = 0.028 + (i % 2) * 0.006;
        path.quadraticCurveTo(X((a + b) / 2), Y(y1 - sag), X(b), Y(y1 + (k % 2 ? 0.006 : -0.004)));
      }
      path.quadraticCurveTo(X(0.5 + hw * 0.55), Y(y0 + (y1 - y0) * 0.55), cx, Y(y0));
      // shadow this tier casts on the one below
      g.save();
      g.shadowColor = "rgba(20,40,30,0.45)"; g.shadowBlur = th * 0.03; g.shadowOffsetY = th * 0.012;
      const base = g.createLinearGradient(X(0.5 - hw), 0, X(0.5 + hw), 0);
      base.addColorStop(0, "#356e52"); base.addColorStop(0.45, "#2a5c45"); base.addColorStop(1, "#1d4434");
      g.fillStyle = base; g.fill(path);
      g.restore();
      // needles
      g.save(); g.clip(path);
      const n = 260 + i * 210;
      g.lineCap = "round";
      for (let k = 0; k < n; k++) {
        const v = r(), u = r() * 2 - 1;
        const ny = y0 + (y1 - y0 + 0.03) * Math.sqrt(v);
        const nx = 0.5 + u * hw * Math.min(1, (ny - y0 + 0.05) / (y1 - y0 + 0.05));
        const out = (nx - 0.5) / Math.max(hw, 0.01);
        const ang = Math.PI / 2 - out * 1.05 + (r() - 0.5) * 0.5;
        const len = th * (0.012 + r() * 0.02);
        const light = (1 - (ny - y0) / (y1 - y0 + 0.03)) * 0.5 + (out < 0 ? 0.25 : 0) + r() * 0.3;
        g.strokeStyle = greens[Math.min(greens.length - 1, Math.floor(light * greens.length))].slice(0, 7);
        g.globalAlpha = 0.55 + r() * 0.4;
        g.lineWidth = Math.max(1, th * 0.0028);
        const x = X(nx), y = Y(ny);
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); g.stroke();
      }
      // frosted tips along the lower edge
      g.globalAlpha = 0.5; g.strokeStyle = "#e9f3ec";
      for (let k = 0; k < 14 + i * 6; k++) {
        const nx = 0.5 - hw + r() * hw * 2, ny = y1 - 0.012 - r() * 0.02;
        g.beginPath(); g.moveTo(X(nx), Y(ny)); g.lineTo(X(nx) + (r() - 0.5) * th * 0.012, Y(ny) + th * 0.008); g.stroke();
      }
      g.globalAlpha = 1;
      // soft darkening toward the tier's right side
      const sh = g.createLinearGradient(X(0.5), 0, X(0.5 + hw), 0);
      sh.addColorStop(0, "rgba(10,30,20,0)"); sh.addColorStop(1, "rgba(10,30,20,0.28)");
      g.fillStyle = sh; g.fillRect(X(0.5), Y(y0), tw * hw, th * (y1 - y0 + 0.04));
      g.restore();
    }
    // light-strand wires
    g.strokeStyle = "rgba(40,50,40,0.55)"; g.lineWidth = Math.max(1, th * 0.002);
    strands().forEach((s) => {
      g.beginPath();
      s.forEach((p, i) => (i ? g.lineTo(X(p.x), Y(p.y)) : g.moveTo(X(p.x), Y(p.y))));
      g.stroke();
    });
  }

  /** Light bulb positions (normalized), ordered top→bottom for the lighting sequence. */
  let _strands = null;
  function strands() {
    if (_strands) return _strands;
    _strands = [];
    for (let i = 1; i < TIERS; i++) {
      const { y0, y1 } = tierGeom(i);
      const yA = y0 + (y1 - y0) * 0.45, yB = y0 + (y1 - y0) * 0.85;
      const pts = [];
      const N = 6 + i * 2;
      for (let k = 0; k <= N; k++) {
        const t = k / N;
        const y = yA + (yB - yA) * t + Math.sin(t * Math.PI) * 0.03;
        const hw = halfWidthAt(y) * 0.92;
        pts.push({ x: 0.5 - hw + 2 * hw * t, y });
      }
      _strands.push(i % 2 ? pts : pts.reverse());
    }
    return _strands;
  }
  function bulbs() {
    const colors = ["#ffd99a", "#ffe9c6", "#ffcf8a", "#ffe0ea", "#fff3d6"];
    const out = [];
    strands().forEach((s, si) => s.forEach((p, k) => out.push({ ...p, c: colors[(k + si) % colors.length], ph: (k * 1.7 + si) % 6.28, sp: 1.2 + ((k * 7 + si) % 5) * 0.35, order: out.length })));
    return out;
  }

  /** Draws bulbs. ignite = number of lit bulbs (Infinity for all); t = time. */
  function paintLights(g, L, list, ignite, t, scale = 1) {
    const X = (nx) => L.left + nx * L.tw, Y = (ny) => L.top + ny * L.th;
    const r = L.th * 0.0075 * scale;
    g.save();
    list.forEach((b, i) => {
      const x = X(b.x), y = Y(b.y);
      const on = i < ignite;
      if (on) {
        const tw = 0.75 + 0.25 * Math.sin(t * b.sp + b.ph);
        g.globalCompositeOperation = "lighter";
        const gl = g.createRadialGradient(x, y, 0, x, y, r * 7);
        gl.addColorStop(0, `rgba(255,214,150,${0.55 * tw})`); gl.addColorStop(1, "rgba(255,200,140,0)");
        g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 7, 0, Math.PI * 2); g.fill();
        g.globalCompositeOperation = "source-over";
        g.fillStyle = b.c; g.globalAlpha = 0.85 + 0.15 * tw;
      } else { g.fillStyle = "#8a7a60"; g.globalAlpha = 0.85; }
      g.beginPath(); g.ellipse(x, y + r * 0.3, r * 0.75, r, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 1;
    });
    g.restore();
  }

  /** Gold faceted star topper. glow 0..1 */
  function paintTopper(g, L, glow) {
    const cx = L.left + L.tw / 2, cy = L.top + L.th * 0.005, R = L.th * 0.055, r = R * 0.45;
    if (glow > 0) {
      g.save(); g.globalCompositeOperation = "lighter";
      const gl = g.createRadialGradient(cx, cy, 0, cx, cy, R * 4);
      gl.addColorStop(0, `rgba(255,226,160,${0.6 * glow})`); gl.addColorStop(1, "rgba(255,220,160,0)");
      g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 4, 0, Math.PI * 2); g.fill(); g.restore();
    }
    for (let i = 0; i < 5; i++) {
      const a = (i * 72 - 90) * Math.PI / 180, b0 = a - Math.PI / 5, b1 = a + Math.PI / 5;
      const tip = [cx + R * Math.cos(a), cy + R * Math.sin(a)];
      g.fillStyle = "#f6dfa2";
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + r * Math.cos(b0), cy + r * Math.sin(b0)); g.lineTo(tip[0], tip[1]); g.closePath(); g.fill();
      g.fillStyle = "#c79d52";
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(tip[0], tip[1]); g.lineTo(cx + r * Math.cos(b1), cy + r * Math.sin(b1)); g.closePath(); g.fill();
    }
    g.fillStyle = "#fffaf0"; g.beginPath(); g.arc(cx, cy, R * 0.14, 0, Math.PI * 2); g.fill();
  }

  /** Candidate resting points for ornaments (normalized to the tree box). */
  function anchors() {
    const out = [];
    for (let i = 1; i < TIERS; i++) {
      const { y0, y1 } = tierGeom(i);
      [0.55, 0.92].forEach((f) => {
        const y = y0 + (y1 - y0) * f, hw = halfWidthAt(y) * 0.82;
        const n = Math.max(2, Math.round(hw * 12));
        for (let k = 0; k <= n; k++) out.push({ x: 0.5 - hw + (2 * hw * k) / n, y });
      });
    }
    return out;
  }

  window.XC.TreePaint = { layout, paintRoom, paintTree, paintLights, paintTopper, bulbs, anchors, halfWidthAt };
})();
