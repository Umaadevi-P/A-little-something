/* ==========================================================================
   DAY 07 — postcard (with the full letter) → video + photo stack →
   sticker gift → tree. The royal ornament is shown first by the shared
   ornament ritual.
   ========================================================================== */
(function () {
  const { el, Assets, FX, Export, CFG, reducedMotion } = window.XC;
  window.XC.Days = window.XC.Days || {};

  const continueBtn = (label) => el("button", { class: "btn-ghost d7-next", type: "button" }, [label, el("span", { html: "&rsaquo;" })]);
  const clicked = (btn) => new Promise((r) => btn.addEventListener("click", r, { once: true }));

  async function openDaySeven(root, scope, api) {
    const scene = el("div", { class: "d7-scene" });
    root.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add("in"));

    await postcard(scene, scope);
    if (!scope.alive) return;
    await photoStack(scene, scope);
    if (!scope.alive) return;
    await stickers(scene, scope);
    if (!scope.alive) return;
    api.toTree();
  }

  /* ---- B. postcard ----------------------------------------------------- */
  async function postcard(scene, scope) {
    const src = Assets.postcard(); // optional supplied artwork for the front
    const rawLetter = (await Assets.letterText()).replace(/\r\n/g, "\n").trim();
    const paragraphs = rawLetter.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (src) await Assets.loadImage(src).catch(() => null);
    const card = XC.Postcard.buildPostcard(src, paragraphs);
    const next = continueBtn("Continue");
    const part = el("div", { class: "d7-part pc-part" }, [
      card,
      el("p", { class: "pc-tip", text: "Tap the postcard to turn it over." }),
      next
    ]);
    scene.appendChild(part);
    await XC.nextFrame();
    part.classList.add("in");
    scope.timeout(() => FX.shimmer(card.getBoundingClientRect(), { count: 8, palette: "pearl" }), 1300);
    scope.timeout(() => card.classList.add("flipped"), 4200); // shows the back once by itself
    scope.timeout(() => next.classList.add("show"), 5200);
    await clicked(next);
    part.classList.add("out");
    await scope.wait(800);
    part.remove();
  }

  /* ---- C. photo stack -------------------------------------------------- */
  async function photoStack(scene, scope) {
    const list = Assets.photos();
    if (!list.length) { console.warn("Day 7: no photographs found for the photo sequence."); return; }

    // Load every item first so each one appears exactly on its 2-second beat.
    const loadVideo = (src) => new Promise((resolve) => {
      const v = el("video", { src, muted: true, playsinline: true, preload: "auto" });
      v.muted = true; // unmuted when it actually plays
      let done = false;
      const finish = (val) => { if (!done) { done = true; resolve(val); } };
      v.addEventListener("loadedmetadata", () => finish({ node: v, w: v.videoWidth || 9, h: v.videoHeight || 16, video: true }), { once: true });
      v.addEventListener("error", () => { console.warn("Day 7: could not load video", decodeURIComponent(src)); finish(null); }, { once: true });
      // never let a slow video stall the whole sequence
      setTimeout(() => finish(v.videoWidth ? { node: v, w: v.videoWidth, h: v.videoHeight, video: true } : null), 10000);
    });
    const media = await Promise.all(list.map((m) => m.video
      ? loadVideo(m.src)
      : Assets.loadImage(m.src).then((img) => ({ node: el("img", { src: img.src, alt: "", draggable: "false" }), w: img.naturalWidth, h: img.naturalHeight })).catch(() => null)));
    const items = media.filter(Boolean);
    scope.add(() => { items.forEach((m) => m.video && m.node.pause()); XC.Audio.duck(false); });

    const stack = el("div", { class: "photo-stack" });
    const part = el("div", { class: "d7-part ps-part" }, [stack]);
    scene.appendChild(part);
    await XC.nextFrame();
    part.classList.add("in");
    const rot = CFG.PHOTO_ROTATIONS;
    for (let i = 0; i < items.length; i++) {
      if (!scope.alive) return;
      const m = items[i];
      const ph = el("figure", {
        class: "photo " + (m.h >= m.w ? "portrait" : "landscape") + (m.video ? " is-video" : ""),
        style: { "--r": (rot[i % rot.length] || 0) + "deg", "--z": i, "--dx": "0px", "--dy": "0px", "--ar": (m.w / m.h).toFixed(4) }
      }, [m.node]);
      stack.appendChild(ph);
      await XC.nextFrame();
      ph.classList.add("in");
      if (m.video) {
        // Play the clip with its own sound; the background music softens meanwhile.
        m.node.muted = XC.Audio.muted;
        XC.Audio.duck(true);
        m.node.play().catch(() => { m.node.muted = true; m.node.play().catch(() => {}); });
        // The video is first and receives its full natural runtime before
        // the photo stack begins building over it.
        await new Promise((resolve) => {
          m.node.addEventListener("ended", resolve, { once: true });
          // safety net only: well after the clip's real length
          scope.timeout(resolve, Math.max(4000, (m.node.duration || 30) * 1000 + 1500));
        });
        XC.Audio.duck(false);
      }
      if (i < items.length - 1) await scope.wait(reducedMotion() ? 600 : CFG.PHOTO_INTERVAL_MS);
    }
    await scope.wait(CFG.PHOTO_HOLD_MS);
    part.classList.add("out");
    await scope.wait(900);
    part.remove();
  }

  /* ---- E. twelve stickers + ZIP ---------------------------------------- */
  async function stickers(scene, scope) {
    const list = Assets.stickers();
    await Assets.preload(list.map((s) => s.src));
    const dl = el("button", { class: "btn-pearl", type: "button" }, "DOWNLOAD YOUR STICKER COLLECTION");
    const next = continueBtn("To your Christmas tree");
    const grid = el("div", { class: "sticker-grid" }, list.map((s, i) =>
      el("figure", { class: "sticker", style: { "--i": i, "--r": ((i * 37) % 9) - 4 + "deg" } }, [el("img", { src: s.src, alt: "Sticker " + s.n, draggable: "false" })])));
    const part = el("div", { class: "d7-part st-part" }, [
      el("header", { class: "gift-head" }, [
        el("h2", { class: "gift-title", text: "A Little Something to Keep!" })
      ]),
      grid,
      el("div", { class: "gift-actions" }, [dl, next])
    ]);
    scene.appendChild(part);
    await XC.nextFrame();
    part.classList.add("in");
    scope.timeout(() => next.classList.add("show"), 1800);

    dl.addEventListener("click", async () => {
      const label = dl.textContent;
      dl.disabled = true; dl.textContent = "PACKING…";
      try {
        const files = await Promise.all(list.map(async (s) => ({ name: s.file, data: await Export.fetchBytes(s.src) })));
        Export.download(Export.makeZip(files), "Christmas-Sticker-Collection.zip");
        FX.burstAt(dl, { count: 22, palette: "champagne" });
      } catch (e) { console.error(e); dl.textContent = "TRY AGAIN"; await scope.wait(1500); }
      dl.disabled = false; dl.textContent = label;
    });

    await clicked(next);
    part.classList.add("out");
    await scope.wait(700);
  }

  window.XC.Days.openDaySeven = openDaySeven;
})();
