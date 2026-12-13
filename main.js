/* ==========================================================================
   THE CHRISTMAS COLLECTION — scene director
   home → calendar → (ornament → gift) per day → Day 7 → Christmas tree
   ========================================================================== */
(function () {
  const { el, Scope, FX, Audio, Assets, Dates, Calendar, Ornaments, CFG, wait, reducedMotion } = window.XC;
  const app = document.getElementById("stage");
  const hud = document.getElementById("hud");
  const veil = document.getElementById("veil");
  const openedThisSession = new Set();
  let scope = null, calendarApi = null, sceneName = "";

  /* ------------------------------------------------------- Scene swap -- */
  async function swap(name, build, { fade = 700, light = null } = {}) {
    const old = app.firstElementChild;
    if (light) {
      veil.style.setProperty("--x", light.x + "px");
      veil.style.setProperty("--y", light.y + "px");
      veil.className = "veil light";
    } else {
      veil.className = "veil dim";
    }
    await XC.nextFrame();
    veil.classList.add("on");
    await wait(reducedMotion() ? 120 : fade);
    if (scope) scope.dispose();
    FX.snow(0);
    FX.clear();
    if (old) old.remove();
    scope = new Scope();
    sceneName = name;
    document.body.dataset.scene = name;
    const root = el("section", { class: "scene scene-" + name });
    app.appendChild(root);
    hud.classList.toggle("show-back", name !== "home" && name !== "calendar");
    const result = build(root, scope);
    await XC.nextFrame();
    veil.classList.add("done");
    veil.classList.remove("on");
    return result;
  }

  /* ------------------------------------------------------------- Home -- */
  function showHome() {
    swap("home", (root, s) => {
      const cover = el("div", { class: "home-cover" }, [el("img", { src: Assets.cover(), alt: "", draggable: "false" })]);
      const btn = el("button", { class: "btn-pearl home-btn", type: "button" }, [el("span", { text: "LET THE MAGIC BEGIN" })]);
      const copy = el("div", { class: "home-copy" }, [
        el("h1", { class: "home-title" }, [
          ..."Ready for a little Christmas magic?".split(" ").map((w, i) =>
            el("span", { class: "w", style: { "--i": i } }, w))
        ]),
        el("p", { class: "home-from", text: `Something from ${CFG.FROM_NAME}.` }),
        btn
      ]);
      root.append(cover, el("div", { class: "home-veil" }), copy);

      const img = cover.querySelector("img");
      const layout = () => {
        const vw = innerWidth, vh = innerHeight;
        const iw = img.naturalWidth || 1408, ih = img.naturalHeight || 1512;
        // Fill the viewport while keeping enough height for a vertical pan.
        const scale = Math.max(vw / iw, (vh * 1.22) / ih);
        const w = iw * scale, h = ih * scale;
        img.style.width = w + "px"; img.style.height = h + "px";
        img.style.left = (vw - w) / 2 + "px";
        cover.style.setProperty("--pan-from", -(h - vh) + "px");
      };
      const start = async () => {
        layout();
        // Paint the bottom of the image first, then pan up. Without this, a
        // cached image can skip straight to the end of the pan on reload.
        void img.offsetHeight;
        await XC.nextFrame();
        await XC.nextFrame();
        root.classList.add("panning");
        s.timeout(() => root.classList.add("text-in"), reducedMotion() ? 300 : 6400);
        s.timeout(() => root.classList.add("btn-in"), reducedMotion() ? 600 : 8200);
      };
      if (img.complete && img.naturalWidth) start();
      else { img.addEventListener("load", start, { once: true }); img.addEventListener("error", start, { once: true }); }
      s.on(window, "resize", layout);
      // The first gesture anywhere on the cover starts the ambient music.
      const firstGesture = () => { Audio.unlock(); Audio.ambient("home"); };
      s.on(root, "pointerdown", firstGesture, { once: true });
      s.on(window, "keydown", firstGesture, { once: true });

      btn.addEventListener("click", async () => {
        Audio.unlock();
        btn.classList.add("pressed");
        const r = btn.getBoundingClientRect();
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        FX.burst(x, y, { count: 40, palette: "champagne", speed: 420, gravity: 10 });
        await wait(380);
        showCalendar({ x, y });
      }, { once: true });
      FX.snow(28);
    }, { fade: 400 });
  }

  /* --------------------------------------------------------- Calendar -- */
  function showCalendar(light) {
    swap("calendar", (root, s) => {
      Audio.ambient("calendar");
      FX.snow(18);
      calendarApi = Calendar.buildCalendar(root, s, {
        openedThisSession,
        onOpen: (day, rect) => openDay(day, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
      });
      preloadDay(Dates.unlockedCount());
    }, { fade: light ? 900 : 600, light });
  }

  /* -------------------------------------------------------------- Days -- */
  const DAY_FN = () => ({
    1: XC.Days.openDayOne, 2: XC.Days.openDayTwo, 3: XC.Days.openDayThree, 4: XC.Days.openDayFour,
    5: XC.Days.openDayFive, 6: XC.Days.openDaySix, 7: XC.Days.openDaySeven
  });

  function openDay(day, light) {
    if (day > Dates.unlockedCount()) return;
    openedThisSession.add(day);
    swap("day day-" + day, async (root, s) => {
      document.body.dataset.day = day;
      // Day 4 starts "Let It Go" only after its entry image; the others play
      // their day track (Day 6's track is the bundle's intro music).
      if (day === 4) Audio.ambient("calendar");
      else Audio.background(Assets.dayAudio(day), day === 7 ? "tree" : "calendar");
      FX.snow(day === 5 ? 0 : 14);
      await Ornaments.showOrnament(root, s, day);
      if (!s.alive) return;
      await DAY_FN()[day](root, s, api);
    }, { fade: 900, light });
  }

  function preloadDay(day) {
    if (!day) return;
    const list = Ornaments.ornamentsFor(day).map((o) => o.src);
    const g = (n) => Assets.find("gift", n);
    const extra = {
      1: [g("blade_1"), g("blade_2")], 2: Assets.charms().map((c) => c.src),
      3: [g(["Alya_1", "Alia_1"]), g(["Alya_2", "Alia_2"])], 4: [g("frozen_entry"), g("frozen_song_BG")],
      5: [g("claude_1")], 6: [1, 2, 3, 4].map((n) => g("song " + n)), 7: []
    }[day] || [];
    setTimeout(() => Assets.preload(list.concat(extra)), 1500);
  }

  const api = {
    back: () => showCalendar(),
    toTree: () => swap("tree", (root, s) => XC.Tree.buildChristmasTree(root, s, api), { fade: 1100 }),
    get scope() { return scope; }
  };

  /* --------------------------------------------------------------- HUD -- */
  function buildHud() {
    const back = el("button", { class: "hud-btn hud-back", type: "button", "aria-label": "Back to the calendar" },
      [el("span", { html: '<svg viewBox="0 0 24 24"><path d="M14.5 5.5 L8 12 l6.5 6.5"/></svg>' }), el("em", { text: "Calendar" })]);
    const mute = el("button", { class: "hud-btn hud-mute", type: "button", "aria-label": "Mute music", "aria-pressed": "false" });
    const icon = (m) => m
      ? '<svg viewBox="0 0 24 24"><path d="M4 9.5 h3.5 L12 5.5 v13 l-4.5 -4 H4z"/><path d="M16 9.5 l5 5 M21 9.5 l-5 5"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9.5 h3.5 L12 5.5 v13 l-4.5 -4 H4z"/><path d="M15.5 9 a4 4 0 0 1 0 6 M18 6.5 a7.5 7.5 0 0 1 0 11"/></svg>';
    mute.innerHTML = icon(false);
    mute.addEventListener("click", () => { Audio.unlock(); Audio.setMuted(!Audio.muted); });
    Audio.onMute((m) => { mute.innerHTML = icon(m); mute.setAttribute("aria-pressed", String(m)); mute.setAttribute("aria-label", m ? "Unmute music" : "Mute music"); });
    back.addEventListener("click", () => { Audio.stopCurrent(0.8); showCalendar(); });
    hud.append(back, mute);
  }

  /* -------------------------------------------------------------- Boot -- */
  function boot() {
    FX.init();
    buildHud();
    Dates.watchUnlocks(() => { if (sceneName === "calendar" && calendarApi) calendarApi.render(); });
    if (CFG.DEV_MODE) {
      document.body.classList.add("dev");
      console.info("%cDEV MODE — unlocked days: " + Dates.unlockedCount(), "color:#994D68;font-weight:bold");
      // touch every expected asset so the console lists anything missing
      for (let d = 1; d <= 7; d++) { Ornaments.ornamentsFor(d); Assets.dayAudio(d); }
      [1, 2, 3, 4].forEach((n) => Assets.find("song", "song " + n, "audio"));
      Assets.stickers(); Assets.postcard(); Assets.photos();
      Assets.report();
      const q = new URLSearchParams(location.search);
      if (q.get("scene") === "tree") { Audio.unlock(); return api.toTree(); }
      if (q.get("open")) { Audio.unlock(); return openDay(+q.get("open")); }
      if (q.get("scene") === "calendar") return showCalendar();
    }
    showHome();
  }

  document.addEventListener("DOMContentLoaded", boot);
  window.XC.App = { openDay, showCalendar, showHome, api };
})();
