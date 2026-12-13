/* ==========================================================================
   DAY 01 — Blade: one holographic collectible card with two art states.
   ========================================================================== */
(function () {
  const { el, Assets, FX, Export, clamp, lerp, reducedMotion } = window.XC;
  window.XC.Days = window.XC.Days || {};

  async function openDayOne(root, scope) {
    const src1 = Assets.find("gift", "Blade_1"), src2 = Assets.find("gift", "Blade_2");
    const [img1, img2] = await Assets.preload([src1, src2]);

    const card = el("div", { class: "holo-card", tabindex: "0", "aria-label": "Blade holographic collectible card. Move the pointer to tilt." }, [
      el("div", { class: "holo-bezel" }),
      el("div", { class: "holo-face" }, [
        el("img", { class: "holo-art a", src: src1, alt: "Blade collectible card", draggable: "false" }),
        el("img", { class: "holo-art b", src: src2, alt: "", draggable: "false" }),
        el("div", { class: "holo-foil" }),
        el("div", { class: "holo-glare" }),
        el("div", { class: "holo-sparkle" })
      ])
    ]);
    const wrap = el("div", { class: "holo-wrap" }, [card, el("div", { class: "holo-floor" })]);
    const actions = el("div", { class: "gift-actions" }, [
      el("button", { class: "btn-line", type: "button", "data-x": "png" }, "DOWNLOAD PNG"),
      el("button", { class: "btn-line", type: "button", "data-x": "gif" }, "DOWNLOAD GIF")
    ]);
    const scene = el("div", { class: "d1-scene" }, [
      el("div", { class: "d1-aura" }),
      el("header", { class: "gift-head" }, [
        el("h2", { class: "gift-title", text: "The Blade Collectible" }),
        el("p", { class: "gift-hint", text: XC.isTouch() ? "Drag across the card to tilt it." : "Move across the card to tilt it." })
      ]),
      wrap, actions
    ]);
    root.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add("in"));
    scope.timeout(() => FX.burstAt(card, { count: 28, palette: "lavender", speed: 260 }), 600);

    /* ---- tilt ------------------------------------------------------- */
    let tx = 0.5, ty = 0.5, cx = 0.5, cy = 0.5, active = false, idleT = 0;
    const setTarget = (clientX, clientY) => {
      const r = card.getBoundingClientRect();
      tx = clamp((clientX - r.left) / r.width, 0, 1);
      ty = clamp((clientY - r.top) / r.height, 0, 1);
      active = true; idleT = 0;
    };
    scope.on(wrap, "pointermove", (e) => setTarget(e.clientX, e.clientY));
    scope.on(wrap, "pointerdown", (e) => setTarget(e.clientX, e.clientY));
    scope.on(wrap, "pointerleave", () => { active = false; });
    scope.on(card, "keydown", (e) => {
      const k = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
      if (k) { tx = clamp(tx + k[0], 0, 1); ty = clamp(ty + k[1], 0, 1); active = true; idleT = 0; e.preventDefault(); }
    });

    scope.loop((dt, now) => {
      idleT += dt;
      if (!active || idleT > 4) {
        // slow idle sway so the foil is alive even without input
        const t = now / 1000;
        tx = reducedMotion() ? 0.5 : 0.5 + Math.sin(t * 0.55) * 0.42;
        ty = reducedMotion() ? 0.5 : 0.5 + Math.cos(t * 0.4) * 0.22;
      }
      const k = 1 - Math.pow(0.0015, dt);
      cx = lerp(cx, tx, k); cy = lerp(cy, ty, k);
      const ry = (cx - 0.5) * 26, rx = (0.5 - cy) * 18;
      card.style.setProperty("--rx", rx.toFixed(2) + "deg");
      card.style.setProperty("--ry", ry.toFixed(2) + "deg");
      card.style.setProperty("--px", (cx * 100).toFixed(1) + "%");
      card.style.setProperty("--py", (cy * 100).toFixed(1) + "%");
      // second art state fades in as the card tilts to the right
      const mix = clamp((cx - 0.32) / 0.36, 0, 1);
      card.style.setProperty("--mix", (mix * mix * (3 - 2 * mix)).toFixed(3));
      card.style.setProperty("--hyp", Math.min(1, Math.hypot(cx - 0.5, cy - 0.5) * 2.2).toFixed(3));
    });

    /* ---- export ----------------------------------------------------- */
    actions.addEventListener("click", async (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const label = b.textContent;
      b.disabled = true; b.textContent = b.dataset.x === "gif" ? "CRAFTING GIF…" : "PREPARING…";
      try {
        if (b.dataset.x === "png") Export.download(await Export.canvasToBlob(renderCardFrame(img1, img2, { w: 1024, mix: 0, foil: 0.15, tilt: 0, transparent: true })), "Blade-Collectible-Card.png");
        else Export.download(await makeGif(img1, img2), "Blade-Collectible-Card.gif");
      } catch (err) { console.error(err); b.textContent = "TRY AGAIN"; await scope.wait(1600); }
      b.disabled = false; b.textContent = label;
    });
  }

  /* Draws the card (art + foil + bezel) onto a canvas. */
  function renderCardFrame(img1, img2, { w = 1024, mix = 0, foil = 0.2, tilt = 0, transparent = true, canvas, bg }) {
    const aspect = img1.naturalHeight / img1.naturalWidth;
    const bez = Math.round(w * 0.022), r = Math.round(w * 0.045);
    const cw = w + bez * 2, ch = Math.round(w * aspect) + bez * 2;
    const pad = transparent ? 0 : Math.round(cw * 0.14);
    const c = canvas || document.createElement("canvas");
    c.width = cw + pad * 2; c.height = ch + pad * 2;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    if (bg) bg(g, c.width, c.height);

    g.save();
    g.translate(c.width / 2, c.height / 2);
    // Fake a gentle 3D tilt with an affine squeeze + vertical shear.
    const sx = Math.cos(tilt * 0.45), shear = Math.sin(tilt) * 0.06;
    g.transform(sx, shear, 0, 1, 0, 0);
    g.translate(-cw / 2, -ch / 2);
    if (!transparent) { g.shadowColor = "rgba(40,20,70,0.45)"; g.shadowBlur = cw * 0.06; g.shadowOffsetY = cw * 0.03; }

    // bezel
    Export.roundRect(g, 0, 0, cw, ch, r + bez);
    const bz = g.createLinearGradient(0, 0, cw, ch);
    bz.addColorStop(0, "#f5f1ea"); bz.addColorStop(0.3, "#c9c3d6"); bz.addColorStop(0.5, "#fff9ec");
    bz.addColorStop(0.7, "#b8b0c8"); bz.addColorStop(1, "#e8dcc0");
    g.fillStyle = bz; g.fill();
    g.shadowColor = "transparent";

    // art
    g.save();
    Export.roundRect(g, bez, bez, w, ch - bez * 2, r);
    g.clip();
    g.drawImage(img1, bez, bez, w, ch - bez * 2);
    if (mix > 0) { g.globalAlpha = mix; g.drawImage(img2, bez, bez, w, ch - bez * 2); g.globalAlpha = 1; }
    // holographic foil band
    if (foil > 0) {
      const t = (tilt + 1) / 2;
      const gx = cw * (t * 1.6 - 0.3);
      const fg = g.createLinearGradient(gx - cw * 0.6, 0, gx + cw * 0.6, ch);
      const cols = ["#ff9ad5", "#ffe39a", "#9affd8", "#9ad0ff", "#c49aff", "#ff9ad5"];
      cols.forEach((col, i) => fg.addColorStop(i / (cols.length - 1), col));
      g.globalCompositeOperation = "soft-light";
      g.globalAlpha = foil * 2.2;
      g.fillStyle = fg; g.fillRect(0, 0, cw, ch);
      g.globalCompositeOperation = "screen";
      g.globalAlpha = foil * 0.9;
      const gl = g.createLinearGradient(gx - cw * 0.25, 0, gx + cw * 0.25, ch * 0.6);
      gl.addColorStop(0, "rgba(255,255,255,0)"); gl.addColorStop(0.5, "rgba(255,255,255,0.9)"); gl.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gl; g.fillRect(0, 0, cw, ch);
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    }
    g.restore();
    // inner hairline
    g.strokeStyle = "rgba(255,248,230,0.85)"; g.lineWidth = Math.max(1, w * 0.002);
    Export.roundRect(g, bez - 1, bez - 1, w + 2, ch - bez * 2 + 2, r + 1); g.stroke();
    g.restore();
    return c;
  }

  async function makeGif(img1, img2) {
    const frames = [], N = 24, w = 320;
    const bg = (g, W, H) => {
      const grd = g.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
      grd.addColorStop(0, "#3a3360"); grd.addColorStop(1, "#14122a");
      g.fillStyle = grd; g.fillRect(0, 0, W, H);
    };
    const c = document.createElement("canvas");
    for (let i = 0; i < N; i++) {
      const p = i / N;
      const mix = 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
      const tilt = Math.sin(p * Math.PI * 2);
      renderCardFrame(img1, img2, { w, mix, foil: 0.22, tilt, transparent: false, canvas: c, bg });
      frames.push(c.getContext("2d").getImageData(0, 0, c.width, c.height));
      if (i % 6 === 5) await new Promise((r) => setTimeout(r, 0)); // keep the UI responsive
    }
    await new Promise((r) => setTimeout(r, 0));
    return Export.encodeGif(frames, 8);
  }

  window.XC.Days.openDayOne = openDayOne;
  window.XC.Days._renderCardFrame = renderCardFrame;
  window.XC.Days._makeCardGif = makeGif;
})();
