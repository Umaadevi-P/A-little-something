/* ==========================================================================
   DAY 04 — Frozen sing-along
   entry image → vertical background synced to the song → timed lyrics →
   cutout + greeting.
   ========================================================================== */
(function () {
  const { el, Assets, FX, Audio, CFG, clamp, reducedMotion } = window.XC;
  window.XC.Days = window.XC.Days || {};

  const parseTime = (s) => {
    if (typeof s === "number") return s;
    const m = String(s).match(/^(\d+):(\d+(?:\.\d+)?)$/);
    return m ? +m[1] * 60 + +m[2] : +s || 0;
  };
  const isPlaceholder = (t) => !t || /\[PASTE/i.test(t);

  async function openDayFour(root, scope) {
    const entry = Assets.find("gift", "frozen_entry");
    const songBg = Assets.find("gift", "frozen_song_BG");
    const cutout = Assets.find("gift", "frozen_cutout");
    const audioSrc = Assets.dayAudio(4);
    await Assets.preload([entry, songBg]);
    Assets.preload([cutout]);

    const lyrics = (window.FROZEN_TIMED_LYRICS || [])
      .map((l) => ({ t: parseTime(l.time), text: isPlaceholder(l.text) ? "" : l.text }))
      .sort((a, b) => a.t - b.t);

    const scene = el("div", { class: "d4-scene" });
    root.appendChild(scene);

    /* ---- Part A: entry ------------------------------------------------ */
    const entryEl = el("div", { class: "fz-entry" }, [el("img", { src: entry, alt: "", draggable: "false" })]);
    scene.appendChild(entryEl);
    Audio.stopCurrent(1.2); // quiet before the song begins
    await XC.nextFrame();
    entryEl.classList.add("in");
    await scope.wait(reducedMotion() ? 1500 : 4200);
    entryEl.classList.add("out");
    await scope.wait(1300);
    entryEl.remove();
    if (!scope.alive) return;

    /* ---- Part B + C: song scene -------------------------------------- */
    const bgImg = el("img", { class: "fz-bg-img", src: songBg, alt: "", draggable: "false" });
    const bg = el("div", { class: "fz-bg" }, [bgImg]);
    const line = el("p", { class: "fz-line", "aria-live": "polite" });
    const title = el("p", { class: "fz-title" }, ["Let It Go", el("span", { text: "Day 04 · Sing along" })]);
    const playBtn = el("button", { class: "fz-ctl", type: "button", "aria-label": "Pause" });
    const restartBtn = el("button", { class: "fz-ctl", type: "button", "aria-label": "Restart", html: '<svg viewBox="0 0 24 24"><path d="M5 12 a7 7 0 1 0 2 -5"/><path d="M5 4 v4 h4"/></svg>' });
    const bar = el("span", { class: "fz-bar" }, [el("i")]);
    const timeEl = el("span", { class: "fz-time", text: "0:00" });
    const controls = el("div", { class: "fz-controls" }, [playBtn, restartBtn, bar, timeEl]);
    const song = el("div", { class: "fz-song" }, [bg, el("div", { class: "fz-vignette" }), title, el("div", { class: "fz-lyrics" }, [line]), controls]);
    scene.appendChild(song);

    const lastCue = lyrics.length ? lyrics[lyrics.length - 1].t + 8 : CFG.AUDIO.fallbackSongSeconds;
    const track = Audio.song(audioSrc, { fallbackDuration: Math.max(lastCue, 30) });
    scope.add(() => track.stop(0.6));
    const icon = (playing) => (playBtn.innerHTML = playing
      ? '<svg viewBox="0 0 24 24"><path d="M8 5 v14 M16 5 v14"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 5 l11 7 -11 7z"/></svg>', playBtn.setAttribute("aria-label", playing ? "Pause" : "Play"));
    icon(true);

    let pan = 0;
    const layout = () => {
      const vw = innerWidth, vh = innerHeight;
      const iw = bgImg.naturalWidth || 715, ih = bgImg.naturalHeight || 1536;
      const scale = Math.max(vw / iw, (vh * 1.35) / ih);
      const w = iw * scale, h = ih * scale;
      Object.assign(bgImg.style, { width: w + "px", height: h + "px", left: (vw - w) / 2 + "px" });
      pan = h - vh;
    };
    layout();
    scope.on(window, "resize", layout);
    await XC.nextFrame();
    song.classList.add("in");
    await scope.wait(900);
    track.play();

    let shown = -2, ended = false;
    const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
    scope.loop(() => {
      const t = track.currentTime, d = track.duration || lastCue;
      const p = clamp(t / d, 0, 1);
      bgImg.style.transform = `translate3d(0, ${(-pan * p).toFixed(1)}px, 0)`;
      bar.firstChild.style.transform = `scaleX(${p.toFixed(4)})`;
      timeEl.textContent = fmt(t);
      // active line = last cue at or before t; fades out shortly before the next
      let idx = -1;
      for (let i = 0; i < lyrics.length; i++) if (lyrics[i].t <= t) idx = i;
      const nextT = idx + 1 < lyrics.length ? lyrics[idx + 1].t : Infinity;
      const leaving = nextT - t < 0.35;
      if (idx !== shown) {
        shown = idx;
        line.classList.remove("on");
        const text = idx >= 0 ? lyrics[idx].text : "";
        scope.timeout(() => { line.textContent = text; if (text) line.classList.add("on"); }, 220);
      } else if (leaving && line.classList.contains("on")) line.classList.remove("on");
    });

    playBtn.addEventListener("click", () => {
      if (track.paused) { track.play(); icon(true); } else { track.pause(); icon(false); }
    });
    restartBtn.addEventListener("click", () => { shown = -2; line.classList.remove("on"); track.restart(); icon(true); });

    await new Promise((r) => track.onEnded(r));
    if (!scope.alive || ended) return;
    ended = true;

    /* ---- Part D: ending ---------------------------------------------- */
    song.classList.add("out");
    await scope.wait(1500);
    song.remove();
    Audio.ambient("calendar");
    const greet = el("h2", { class: "fz-greet" }, [
      el("span", { class: "fz-greet-1", text: "Wishing You a Magical," }),
      el("span", { class: "fz-greet-2", text: "Frost-Kissed Christmas!" })
    ]);
    const ending = el("div", { class: "fz-end" }, [
      el("div", { class: "fz-end-sky" }), greet,
      el("img", { class: "fz-cutout", src: cutout, alt: "Anna, Elsa, Kristoff, Olaf and Sven", draggable: "false" }),
      el("div", { class: "fz-end-actions" }, [
        el("button", { class: "btn-line", type: "button", onclick: () => XC.App.openDay(4) }, "SING AGAIN"),
        el("button", { class: "btn-pearl", type: "button", onclick: () => XC.App.showCalendar() }, "BACK TO THE CALENDAR")
      ])
    ]);
    scene.appendChild(ending);
    await XC.nextFrame();
    ending.classList.add("in");
    FX.snow(30);
    scope.timeout(() => FX.burstAt(greet, { count: 30, palette: "ice", speed: 260 }), 1400);
  }

  window.XC.Days.openDayFour = openDayFour;
})();
