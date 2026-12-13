/* ==========================================================================
   DAY 02 — Make your Christmas bracelet
   Mystery baubles → five charm reveals → a 3D pearl bracelet (canvas).
   ========================================================================== */
(function () {
  const { el, Assets, FX, Export, clamp, shuffle, reducedMotion } = window.XC;
  window.XC.Days = window.XC.Days || {};

  // Pastel pearl-glass orbs: a light tint (rim) and three soft swirl colours.
  // The charm inside stays a secret until the orb opens.
  const BALLS = [
    { name: "rose", rim: "#e9a9c4", c1: "#ffc9dc", c2: "#d9c4ff", c3: "#ffe3b8" },
    { name: "lavender", rim: "#b9a8e8", c1: "#d8cbff", c2: "#bfe3ff", c3: "#ffd0e6" },
    { name: "mint", rim: "#9fd3bb", c1: "#c8f2dc", c2: "#d5f1ff", c3: "#fff0bf" },
    { name: "frost", rim: "#9cc3e6", c1: "#cde7ff", c2: "#e4d9ff", c3: "#d8fff2" },
    { name: "champagne", rim: "#dcc08a", c1: "#ffe7b5", c2: "#ffd6cf", c3: "#fff6d8" },
    { name: "blush", rim: "#e7b3bf", c1: "#ffd6df", c2: "#ffe9cf", c3: "#e2d6ff" },
    { name: "ruby", rim: "#d98aa3", c1: "#ffb8cb", c2: "#ffd9b0", c3: "#e4c2ff" },
    { name: "aurora", rim: "#a5d6d0", c1: "#c4f3ea", c2: "#cdd8ff", c3: "#ffd3ec" },
    { name: "peach", rim: "#e9b394", c1: "#ffd8c2", c2: "#ffeec4", c3: "#f9cde0" },
    { name: "lilac", rim: "#c7a6d9", c1: "#ebd2ff", c2: "#ffd2e7", c3: "#cfe8ff" },
    { name: "pearl", rim: "#cdbfcf", c1: "#f2e9f6", c2: "#e1f0ff", c3: "#fff0e0" },
    { name: "sage", rim: "#b3c99f", c1: "#ddf0c9", c2: "#fff1c9", c3: "#d2ecff" }
  ];

  /** A pearl-glass orb on a gold stand. */
  function orbHtml(b) {
    const style = `--rim:${b.rim};--c1:${b.c1};--c2:${b.c2};--c3:${b.c3}`;
    return `
      <span class="orb" style="${style}">
        <span class="orb-smoke s1"></span><span class="orb-smoke s2"></span><span class="orb-smoke s3"></span>
        <span class="orb-shine"></span>
      </span>
      <span class="orb-base"></span>`;
  }

  const POS_WIDE = [[9, 30], [23, 13], [37, 38], [51, 12], [65, 37], [79, 14], [92, 34], [15, 74], [31, 82], [50, 66], [68, 84], [86, 72]];
  const POS_TALL = [[18, 10], [50, 6], [82, 12], [30, 30], [70, 31], [12, 50], [50, 48], [88, 52], [28, 70], [72, 70], [20, 90], [80, 90]];

  async function openDayTwo(root, scope) {
    const pool = Assets.charms();
    if (pool.length < 5) console.warn("Day 2 needs at least five *_charm images; found", pool.length);
    await Assets.preload(pool.map((c) => c.src));

    const scene = el("div", { class: "d2-scene" });
    root.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add("in"));

    const run = async () => {
      scene.innerHTML = "";
      const selected = await pickPhase(scene, scope, pool);
      if (!scope.alive) return;
      const chosen = selected.map((s) => s.charm);
      await revealPhase(scene, scope, selected.map((s) => s.ball), chosen);
      if (!scope.alive) return;
      braceletPhase(scene, scope, chosen, run);
    };
    run();
  }

  /* ---------------------------------------------------- 1. selection -- */
  function pickPhase(scene, scope, pool) {
    return new Promise((resolve) => {
      const head = el("header", { class: "gift-head" }, [
        el("h2", { class: "gift-title", text: "Let\u2019s Make Your Christmas Bracelet!" }),
        el("p", { class: "gift-hint", text: "Five little mysteries are waiting to be discovered." })
      ]);
      const field = el("div", { class: "ball-field" });
      const counter = el("p", { class: "ball-count", "aria-live": "polite" }, [el("b", { text: "0" }), " / 5 selected"]);
      const go = el("button", { class: "btn-pearl reveal-btn", type: "button", disabled: true }, "REVEAL MY CHARMS");
      const wrap = el("div", { class: "d2-pick" }, [head, field, el("div", { class: "pick-foot" }, [counter, go])]);
      scene.appendChild(wrap);
      requestAnimationFrame(() => wrap.classList.add("in"));

      const tall = field.clientWidth < 640;
      const pos = shuffle(tall ? POS_TALL : POS_WIDE);
      const order = [];
      // Every one of the charms is hidden in the orbs (each at least once).
      const contents = [];
      while (contents.length < BALLS.length) contents.push(...shuffle(pool));
      const fill = shuffle(contents.slice(0, BALLS.length));
      shuffle(BALLS).forEach((b, i) => {
        const [x, y] = pos[i];
        const jitter = () => (Math.random() - 0.5) * 3;
        const btn = el("button", {
          class: "mball", type: "button", "aria-pressed": "false", "aria-label": `${b.name} crystal orb`,
          style: { left: x + jitter() + "%", top: y + jitter() + "%", "--s": (0.86 + Math.random() * 0.26).toFixed(2), "--i": i, "--fl": (3.6 + Math.random() * 2).toFixed(2) + "s", "--sp": (11 + Math.random() * 8).toFixed(1) + "s" }
        });
        btn._ball = b;
        btn._charm = fill[i];
        btn.innerHTML = `<span class="mball-float">${orbHtml(b)}<span class="mball-badge"></span></span>`;
        btn.addEventListener("click", () => {
          const idx = order.indexOf(btn);
          if (idx >= 0) { order.splice(idx, 1); btn.classList.remove("sel"); btn.setAttribute("aria-pressed", "false"); }
          else if (order.length < 5) {
            // A bracelet never repeats a charm: if this orb holds one already
            // chosen, its smoke swirls and it quietly becomes an unused one.
            const used = order.map((o) => o._charm.key);
            if (used.includes(btn._charm.key)) {
              const free = pool.filter((c) => !used.includes(c.key));
              if (free.length) btn._charm = free[Math.floor(Math.random() * free.length)];
            }
            order.push(btn); btn.classList.add("sel"); btn.setAttribute("aria-pressed", "true");
            FX.burstAt(btn, { count: 12, palette: "lavender", speed: 150 });
          } else { btn.classList.remove("nope"); void btn.offsetWidth; btn.classList.add("nope"); return; }
          order.forEach((o, n) => (o.querySelector(".mball-badge").textContent = n + 1));
          counter.firstChild.textContent = order.length;
          field.classList.toggle("full", order.length === 5);
          go.disabled = order.length !== 5;
          go.classList.toggle("show", order.length === 5);
        });
        field.appendChild(btn);
      });

      go.addEventListener("click", async () => {
        if (order.length !== 5) return;
        wrap.classList.add("out");
        await scope.wait(600);
        wrap.remove();
        resolve(order.map((o) => ({ ball: o._ball, charm: o._charm })));
      }, { once: true });
    });
  }

  /* ------------------------------------------------------- 2. reveal -- */
  async function revealPhase(scene, scope, balls, charms) {
    const stage = el("div", { class: "d2-reveal" });
    const queue = el("div", { class: "rv-queue" });
    const center = el("div", { class: "rv-center" });
    const label = el("p", { class: "rv-label", "aria-live": "polite" });
    const tray = el("div", { class: "rv-tray" });
    balls.forEach((b) => {
      queue.appendChild(el("span", { class: "rv-q", html: orbHtml(b) }));
      tray.appendChild(el("span", { class: "rv-slot" }));
    });
    stage.append(queue, center, label, tray);
    scene.appendChild(stage);
    requestAnimationFrame(() => stage.classList.add("in"));
    await scope.wait(700);
    const slow = reducedMotion() ? 0.3 : 1;

    for (let i = 0; i < 5; i++) {
      if (!scope.alive) return;
      queue.children[i].classList.add("gone");
      center.innerHTML = `<div class="rv-ball">${orbHtml(balls[i])}</div>`;
      const ball = center.firstChild;
      await XC.nextFrame();
      ball.classList.add("arrive");
      await scope.wait(750 * slow);
      ball.classList.add("wobble");
      await scope.wait(650 * slow);
      ball.classList.add("split");
      FX.burstAt(ball, { count: 30, palette: ["champagne", "rose", "lavender", "ice", "pearl"][i], speed: 280 });
      const charm = el("img", { class: "rv-charm", src: charms[i].src, alt: charms[i].label, draggable: "false" });
      center.appendChild(charm);
      await XC.nextFrame();
      charm.classList.add("in");
      label.textContent = charms[i].label;
      label.classList.add("in");
      await scope.wait(1900 * slow);
      label.classList.remove("in");
      charm.classList.add("away");
      const slot = tray.children[i];
      slot.appendChild(el("img", { src: charms[i].src, alt: "" }));
      slot.classList.add("filled");
      await scope.wait(450 * slow);
    }
    await scope.wait(500);
    stage.classList.add("out");
    await scope.wait(650);
    stage.remove();
  }

  /* ------------------------------------------------------ 3. bracelet -- */
  function whiteSilhouette(img, maxSide) {
    const k = maxSide / Math.max(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = Math.ceil(img.naturalWidth * k); c.height = Math.ceil(img.naturalHeight * k);
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, c.width, c.height);
    g.globalCompositeOperation = "source-in";
    g.fillStyle = "#f4eee9"; g.fillRect(0, 0, c.width, c.height);
    return c;
  }

  function pearlSprite(size) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), r = size / 2;
    const grd = g.createRadialGradient(r * 0.72, r * 0.62, r * 0.05, r, r, r);
    grd.addColorStop(0, "#ffffff"); grd.addColorStop(0.35, "#fbf6f4"); grd.addColorStop(0.75, "#e6dbe2"); grd.addColorStop(1, "#b9a9b9");
    g.fillStyle = grd; g.beginPath(); g.arc(r, r, r * 0.97, 0, Math.PI * 2); g.fill();
    // iridescent rim
    const rim = g.createRadialGradient(r, r, r * 0.7, r, r, r);
    rim.addColorStop(0, "rgba(255,255,255,0)"); rim.addColorStop(0.8, "rgba(222,217,242,0.35)"); rim.addColorStop(1, "rgba(243,220,232,0.5)");
    g.fillStyle = rim; g.beginPath(); g.arc(r, r, r * 0.97, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.ellipse(r * 0.68, r * 0.58, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2); g.fill();
    return c;
  }

  function goldSprite(size) {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), r = size / 2;
    const grd = g.createRadialGradient(r * 0.7, r * 0.6, 0, r, r, r);
    grd.addColorStop(0, "#fff6d8"); grd.addColorStop(0.5, "#ddb96f"); grd.addColorStop(1, "#8f6a2c");
    g.fillStyle = grd; g.beginPath(); g.arc(r, r, r * 0.95, 0, Math.PI * 2); g.fill();
    return c;
  }

  /** Draws the bracelet. yaw in radians; t = time for gentle charm sway. */
  function drawBracelet(g, W, H, parts, yaw, t, opts = {}) {
    const R = Math.min(W * 0.3, H * 0.34), cx = W / 2, cy = H * (opts.cy || 0.38);
    const phi = (opts.tilt || 62) * Math.PI / 180, D = R * 5.5;
    const N = 34, items = [];
    const project = (a) => {
      const x = R * Math.cos(a), z = R * Math.sin(a);
      const x1 = x * Math.cos(yaw) - z * Math.sin(yaw), z1 = x * Math.sin(yaw) + z * Math.cos(yaw);
      const depth = z1 * Math.cos(phi), s = D / (D - depth);
      return { X: cx + x1 * s, Y: cy + z1 * Math.sin(phi) * s, s, depth, x1 };
    };
    // charms evenly across the front arc
    const charmAngles = parts.charms.map((_, i) => Math.PI / 2 + (i - 2) * 0.62);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const p = project(a);
      const nearCharm = charmAngles.some((ca) => Math.abs(Math.atan2(Math.sin(a - ca), Math.cos(a - ca))) < (Math.PI * 2 / N) * 1.1);
      items.push({ type: nearCharm ? "gold" : "pearl", p, z: p.depth });
    }
    parts.charms.forEach((c, i) => {
      const p = project(charmAngles[i]);
      items.push({ type: "charm", c, i, p, z: p.depth - 0.5 });
    });

    // soft contact shadow
    if (!opts.noShadow) {
      g.save();
      const sh = g.createRadialGradient(cx, cy + R * 1.18, 0, cx, cy + R * 1.18, R * 1.25);
      sh.addColorStop(0, "rgba(105,84,91,0.22)"); sh.addColorStop(1, "rgba(105,84,91,0)");
      g.fillStyle = sh; g.scale(1, 0.28); g.beginPath(); g.arc(cx, (cy + R * 1.18) / 0.28, R * 1.25, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // elastic thread (back half first, front half later)
    const thread = (front) => {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2, p = project(a);
        if ((p.depth >= 0) !== front) { g.moveTo(p.X, p.Y); continue; }
        g.lineTo(p.X, p.Y);
      }
      g.strokeStyle = "rgba(226,214,220,0.9)"; g.lineWidth = R * 0.012; g.stroke();
    };
    thread(false);
    items.sort((a, b) => a.z - b.z);
    let threadFrontDrawn = false;
    items.forEach((it) => {
      if (!threadFrontDrawn && it.z >= 0) { thread(true); threadFrontDrawn = true; }
      const { X, Y, s } = it.p;
      if (it.type === "pearl" || it.type === "gold") {
        const size = (it.type === "pearl" ? R * 0.19 : R * 0.11) * s;
        g.drawImage(it.type === "pearl" ? parts.pearl : parts.gold, X - size / 2, Y - size / 2, size, size);
      } else {
        const { c } = it;
        const img = c.img, k = (R * 0.44 * s) / Math.max(img.naturalWidth, img.naturalHeight);
        const w = img.naturalWidth * k, h = img.naturalHeight * k;
        const sway = Math.sin(t * 1.3 + it.i * 1.7) * 0.05 + (it.p.x1 / R) * -0.08;
        g.save();
        g.translate(X, Y + R * 0.04 * s);
        // jump ring
        g.strokeStyle = "#c9a35a"; g.lineWidth = R * 0.014 * s;
        g.beginPath(); g.ellipse(0, R * 0.035 * s, R * 0.03 * s, R * 0.045 * s, 0, 0, Math.PI * 2); g.stroke();
        g.rotate(sway);
        g.translate(0, R * 0.075 * s);
        // acrylic-style thickness: stacked pale silhouettes
        const dx = clamp(-it.p.x1 / R, -1, 1) * R * 0.006 * s;
        for (let k2 = 4; k2 >= 1; k2--) g.drawImage(c.white, -w / 2 + dx * k2, k2 * R * 0.004 * s, w, h);
        g.shadowColor = "rgba(105,84,91,0.25)"; g.shadowBlur = R * 0.03; g.shadowOffsetY = R * 0.012;
        g.drawImage(img, -w / 2, 0, w, h);
        g.restore();
      }
    });
    if (!threadFrontDrawn) thread(true);
  }

  function braceletPhase(scene, scope, chosen, retry) {
    const parts = {
      pearl: pearlSprite(128), gold: goldSprite(64),
      charms: [] // filled below
    };
    const head = el("header", { class: "gift-head" }, [
      el("h2", { class: "gift-title", text: "Your Little Christmas Creation" })
    ]);
    const canvas = el("canvas", { class: "bracelet-canvas", "aria-label": "Your bracelet with five charms. Drag to turn it." });
    const actions = el("div", { class: "gift-actions" }, [
      el("button", { class: "btn-line", type: "button", "data-a": "retry" }, "TRY ANOTHER BRACELET"),
      el("button", { class: "btn-pearl", type: "button", "data-a": "png" }, "DOWNLOAD PNG")
    ]);
    const wrap = el("div", { class: "d2-bracelet" }, [head, el("div", { class: "bracelet-stage" }, [canvas]), actions]);
    scene.appendChild(wrap);

    Promise.all(chosen.map((c) => Assets.loadImage(c.src))).then((imgs) => {
      parts.charms = imgs.map((img) => ({ img, white: whiteSilhouette(img, 320) }));
      requestAnimationFrame(() => wrap.classList.add("in"));
      FX.burstAt(canvas, { count: 30, palette: "rose", speed: 300 });

      let yaw = 0, target = 0, drag = null, idle = 0, t = 0;
      const g = canvas.getContext("2d");
      const size = () => {
        const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
        canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      };
      size();
      scope.on(window, "resize", size);
      scope.on(canvas, "pointerdown", (e) => { drag = { x: e.clientX, y: target }; canvas.setPointerCapture(e.pointerId); });
      scope.on(canvas, "pointermove", (e) => {
        if (!drag) return;
        target = clamp(drag.y + (e.clientX - drag.x) / 260, -0.62, 0.62); idle = 0;
      });
      const end = () => { drag = null; };
      scope.on(canvas, "pointerup", end); scope.on(canvas, "pointercancel", end);
      scope.loop((dt) => {
        t += dt; idle += dt;
        if (!drag && idle > 2.5 && !reducedMotion()) target = Math.sin(t * 0.45) * 0.3;
        yaw += (target - yaw) * (1 - Math.pow(0.004, dt));
        g.clearRect(0, 0, canvas.width, canvas.height);
        drawBracelet(g, canvas.width, canvas.height, parts, yaw, t);
      });
    });

    actions.addEventListener("click", async (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.a === "retry") {
        wrap.classList.add("out");
        await scope.wait(550);
        retry();
        return;
      }
      b.disabled = true;
      try { Export.download(await Export.canvasToBlob(exportBracelet(parts)), "My-Christmas-Bracelet.png"); }
      catch (err) { console.error(err); }
      b.disabled = false;
    });
  }

  /** Renders at high resolution on a transparent canvas, then trims to content. */
  function exportBracelet(parts) {
    const W = 2400, H = 2200;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    drawBracelet(g, W, H, parts, 0, 0.6, { cy: 0.36 });
    const data = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    const m = 80;
    x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W, x1 + m); y1 = Math.min(H, y1 + m);
    const out = document.createElement("canvas"); out.width = x1 - x0; out.height = y1 - y0;
    out.getContext("2d").drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  window.XC.Days.openDayTwo = openDayTwo;
  window.XC.Days._orbHtml = orbHtml;
})();
