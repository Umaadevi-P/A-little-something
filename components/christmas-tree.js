/* ==========================================================================
   The final Christmas tree: decorate (drag or tap-to-place), light it up,
   save it as a PNG.
   ========================================================================== */
(function () {
  const { el, FX, Audio, Export, Ornaments, CFG, clamp, reducedMotion } = window.XC;
  const P = () => window.XC.TreePaint;

  // Tasteful starting arrangement (normalized to the tree box) and sizes.
  const START = {
    d7: [0.5, 0.35, 1.3], d1: [0.35, 0.53, 1.25], d5: [0.65, 0.5, 1.05], d6star: [0.56, 0.22, 0.85],
    d6globe: [0.5, 0.62, 0.95], d2: [0.29, 0.72, 1.05], d3: [0.71, 0.7, 1.05], d4a: [0.41, 0.82, 1.0],
    d4b: [0.6, 0.83, 1.0], d6bauble: [0.2, 0.87, 0.9], d6bell: [0.81, 0.87, 0.9]
  };
  const BASE = 0.1; // ornament box size as a fraction of tree height

  function buildChristmasTree(root, scope) {
    Audio.ambient("tree");
    const ornaments = Ornaments.allOrnaments().map((o, i) => {
      const s = START[o.id] || [0.3 + (i % 5) * 0.1, 0.4 + Math.floor(i / 5) * 0.15, 1];
      return { ...o, nx: s[0], ny: s[1], scale: s[2], placed: false };
    });

    const bgCanvas = el("canvas", { class: "tree-bg" });
    const lightCanvas = el("canvas", { class: "tree-lights" });
    const layer = el("div", { class: "tree-orns" });
    const warm = el("div", { class: "tree-warm" });
    const stage = el("div", { class: "tree-stage", role: "application", "aria-label": "Your Christmas tree. Drag ornaments to move them." }, [bgCanvas, warm, lightCanvas, layer]);
    const tools = el("div", { class: "orn-tools", "aria-hidden": "true" }, [
      el("button", { type: "button", "data-s": "-1", "aria-label": "Smaller" }, "\u2212"),
      el("button", { type: "button", "data-s": "1", "aria-label": "Larger" }, "+")
    ]);
    layer.appendChild(tools);
    const hint = el("p", { class: "tree-hint", text: XC.isTouch() ? "Drag each floating ornament onto the tree, one at a time." : "Drag each floating ornament onto a branch, one at a time." });
    const lightBtn = el("button", { class: "btn-pearl tree-light-btn", type: "button" }, "LIGHT UP MY TREE");
    const saveBtn = el("button", { class: "btn-line tree-save", type: "button" }, "SAVE MY CHRISTMAS TREE");
    const greet = el("div", { class: "tree-greet" }, [
      el("h2", { text: `Merry Christmas, ${CFG.FRIEND_NAME}!` }),
      el("p", { text: CFG.FINAL_MESSAGE })
    ]);
    const ui = el("div", { class: "tree-ui" }, [hint, el("div", { class: "gift-actions" }, [lightBtn, saveBtn])]);
    root.append(stage, greet, ui);

    let L = null, lit = false, ignite = 0, selected = null, activeIndex = 0, bulbList = P().bulbs();
    const anchorList = P().anchors();

    /* ---- layout & paint ------------------------------------------- */
    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
      [bgCanvas, lightCanvas].forEach((c) => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); });
      L = P().layout(w, h);
      const g = bgCanvas.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      P().paintRoom(g, L, false);
      P().paintTree(g, L);
      lightCanvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
      ornaments.filter((o) => o.node.style.display !== "none").forEach(place);
    }

    function place(o) {
      const size = L.th * BASE * o.scale;
      Object.assign(o.node.style, {
        left: L.left + o.nx * L.tw + "px", top: L.top + o.ny * L.th + "px",
        width: size + "px", height: size + "px", zIndex: Math.round(o.ny * 100)
      });
      if (o === selected) positionTools();
    }

    ornaments.forEach((o) => {
      o.node = el("button", { class: "tree-orn", type: "button", "aria-label": "Ornament from day " + o.day }, [el("img", { src: o.src, alt: "", draggable: "false" })]);
      o.node.style.display = "none";
      layer.appendChild(o.node);
      bindDrag(o);
    });

    function showNextOrnament() {
      const o = ornaments[activeIndex];
      if (!o) {
        hint.textContent = "Your collection is complete. Light up your tree when you are ready.";
        lightBtn.classList.add("show");
        return;
      }
      // Each treasure arrives alone in a small floating presentation above the tree.
      o.node.style.display = "block";
      o.node.classList.add("awaiting");
      // Float beside the tree when there is room (desktop), otherwise above it.
      const roomBeside = L.left > L.th * BASE * 1.8;
      if (roomBeside) { o.nx = -L.left / (2 * L.tw); o.ny = 0.42; }
      else { o.nx = 0.5; o.ny = 0.06; }
      place(o);
      hint.textContent = `Place ornament ${activeIndex + 1} of ${ornaments.length} on the tree.`;
      selected = o;
      FX.burstAt(o.node, { count: 16, palette: "champagne", speed: 160 });
    }

    /* ---- interaction ---------------------------------------------- */
    const toTree = (clientX, clientY) => {
      const r = stage.getBoundingClientRect();
      return { nx: (clientX - r.left - L.left) / L.tw, ny: (clientY - r.top - L.top) / L.th };
    };

    // Keeps a point on the tree, then eases it onto the nearest free branch spot.
    function snap(o, nx, ny) {
      ny = clamp(ny, 0.12, 0.9);
      const hw = P().halfWidthAt(ny) * 0.9;
      nx = clamp(nx, 0.5 - hw, 0.5 + hw);
      let best = null, bd = 0.0035;
      anchorList.forEach((a) => {
        const taken = ornaments.some((q) => q !== o && q.placed && Math.hypot(q.nx - a.x, (q.ny - a.y) * 0.66) < 0.07);
        const d = (a.x - nx) ** 2 + ((a.y - ny) * 0.66) ** 2;
        if (!taken && d < bd) { bd = d; best = a; }
      });
      if (best) { nx = best.x; ny = best.y; }
      const firstPlacement = !o.placed;
      o.nx = nx; o.ny = ny;
      o.placed = true;
      o.node.classList.remove("awaiting");
      o.node.classList.add("settling");
      place(o);
      scope.timeout(() => o.node.classList.remove("settling"), 320);
      // The waiting ornament has found its branch: bring in the next one.
      if (firstPlacement) {
        select(null);
        FX.burstAt(o.node, { count: 10, palette: "champagne", speed: 120 });
        activeIndex++;
        scope.timeout(showNextOrnament, 520);
      }
    }

    function select(o) {
      if (selected) selected.node.classList.remove("selected");
      selected = o;
      if (o) { o.node.classList.add("selected"); positionTools(); }
      tools.classList.toggle("show", !!o);
    }
    function positionTools() {
      const s = L.th * BASE * selected.scale;
      tools.style.left = L.left + selected.nx * L.tw + "px";
      tools.style.top = L.top + selected.ny * L.th + s * 0.62 + "px";
    }
    tools.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || !selected) return;
      selected.scale = clamp(selected.scale + +b.dataset.s * 0.1, 0.7, 1.45);
      place(selected);
    });

    function bindDrag(o) {
      let start = null;
      o.node.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        o.node.setPointerCapture(e.pointerId);
        start = { x: e.clientX, y: e.clientY, nx: o.nx, ny: o.ny, moved: false };
      });
      o.node.addEventListener("pointermove", (e) => {
        if (!start) return;
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (!start.moved && Math.hypot(dx, dy) < 5) return;
        if (!start.moved) { start.moved = true; o.node.classList.add("dragging"); tools.classList.remove("show"); }
        o.nx = start.nx + dx / L.tw; o.ny = start.ny + dy / L.th;
        place(o);
        o.node.style.zIndex = 200;
      });
      const end = (e) => {
        if (!start) return;
        const moved = start.moved; start = null;
        o.node.classList.remove("dragging");
        if (moved) snap(o, o.nx, o.ny);
        else if (!o.placed) select(o); // tapped the waiting ornament: now tap a branch
        else select(selected === o ? null : o);
      };
      o.node.addEventListener("pointerup", end);
      o.node.addEventListener("pointercancel", end);
      o.node.addEventListener("keydown", (e) => {
        const k = { ArrowLeft: [-0.03, 0], ArrowRight: [0.03, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[e.key];
        if (k) { e.preventDefault(); select(o); snap(o, o.nx + k[0], o.ny + k[1]); }
      });
    }

    // click-to-place: tap an empty spot while an ornament is selected
    scope.on(stage, "pointerup", (e) => {
      if (e.target.closest(".tree-orn, .orn-tools") || !selected) return;
      const p = toTree(e.clientX, e.clientY);
      if (p.ny > 0.08 && p.ny < 0.95 && Math.abs(p.nx - 0.5) < P().halfWidthAt(clamp(p.ny, 0, 0.9)) + 0.05) snap(selected, p.nx, p.ny);
      else select(null);
    });

    /* ---- lights loop ---------------------------------------------- */
    const lg = lightCanvas.getContext("2d");
    scope.loop((dt, now) => {
      if (!L) return;
      if (lit && ignite < bulbList.length) ignite += dt * (reducedMotion() ? 400 : bulbList.length / 2.6);
      lg.clearRect(0, 0, L.w, L.h);
      P().paintLights(lg, L, bulbList, Math.floor(ignite), now / 1000);
      P().paintTopper(lg, L, lit ? Math.min(1, ignite / bulbList.length) : 0);
    });

    /* ---- light up --------------------------------------------------- */
    lightBtn.addEventListener("click", async () => {
      if (lit) return;
      lit = true;
      select(null);
      lightBtn.classList.add("used");
      root.classList.add("lit");
      const g = bgCanvas.getContext("2d");
      scope.timeout(() => { P().paintRoom(g, L, true); P().paintTree(g, L); }, 1400);
      const r = stage.getBoundingClientRect();
      [0, 500, 1100, 1800].forEach((d, i) => scope.timeout(() =>
        FX.burst(r.left + L.left + L.tw * (0.3 + 0.4 * Math.random()), r.top + L.top + L.th * (0.2 + i * 0.18), { count: 16, palette: "champagne", speed: 200 }), d));
      scope.timeout(() => FX.snow(46), 1600);
      scope.timeout(() => { greet.classList.add("in"); saveBtn.classList.add("show"); }, 2800);
    });

    saveBtn.addEventListener("click", async () => {
      saveBtn.disabled = true;
      const label = saveBtn.textContent;
      saveBtn.textContent = "SAVING…";
      try { Export.download(await Export.canvasToBlob(await renderExport()), "My-Christmas-Tree.png"); }
      catch (e) { console.error(e); }
      saveBtn.disabled = false; saveBtn.textContent = label;
    });

    /** Paints only the artwork (room, tree, lights, ornaments) at high resolution. */
    async function renderExport() {
      const W = 2400, H = Math.round(W * (L.h / L.w));
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d");
      const E = P().layout(W, H);
      P().paintRoom(g, E, lit);
      P().paintTree(g, E);
      P().paintLights(g, E, bulbList, lit ? Infinity : 0, 1.3);
      P().paintTopper(g, E, lit ? 1 : 0);
      const imgs = await Promise.all(ornaments.map((o) => XC.Assets.loadImage(o.src)));
      ornaments.slice().sort((a, b) => a.ny - b.ny).forEach((o) => {
        const img = imgs[ornaments.indexOf(o)];
        const box = E.th * BASE * o.scale, k = box / Math.max(img.naturalWidth, img.naturalHeight);
        const w = img.naturalWidth * k, h = img.naturalHeight * k;
        const x = E.left + o.nx * E.tw - w / 2, y = E.top + o.ny * E.th - h / 2;
        g.save();
        g.shadowColor = lit ? "rgba(255,200,120,0.55)" : "rgba(30,40,30,0.35)";
        g.shadowBlur = box * (lit ? 0.18 : 0.08); g.shadowOffsetY = lit ? 0 : box * 0.04;
        g.drawImage(img, x, y, w, h);
        g.restore();
      });
      if (lit) {
        g.fillStyle = "#ffffff";
        for (let i = 0; i < 90; i++) {
          const rx = ((i * 7919) % 1000) / 1000, ry = ((i * 104729) % 1000) / 1000;
          g.globalAlpha = 0.25 + ((i * 31) % 10) / 20;
          g.beginPath(); g.arc(rx * W, ry * H, 1.5 + (i % 4), 0, Math.PI * 2); g.fill();
        }
        g.globalAlpha = 1;
      }
      return c;
    }

    resize();
    showNextOrnament();
    scope.on(window, "resize", resize);
    requestAnimationFrame(() => root.classList.add("in"));
    FX.snow(10);
  }

  window.XC.Tree = { buildChristmasTree };
})();
