/* ==========================================================================
   DAY 06 — The Christmas Bundle: four songs, one collectible card each.
   ========================================================================== */
(function () {
  const { el, Assets, FX, Audio, clamp } = window.XC;
  window.XC.Days = window.XC.Days || {};

  const isPlaceholder = (t) => /\[PASTE/i.test(t);
  const linesOf = (s) => String(s || "").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !isPlaceholder(l));

  async function openDaySix(root, scope) {
    const songs = (window.DAY_06_SONGS || []).map((s) => ({
      ...s,
      audioSrc: Assets.audio(s.audio),
      stickerSrc: Assets.fromPath(s.sticker),
      lines: linesOf(s.lyrics)
    }));
    await Assets.preload(songs.map((s) => s.stickerSrc));

    const scene = el("div", { class: "d6-scene theme-intro" });
    root.appendChild(scene);

    // The bundle begins immediately after the ornament reveal. Each title is
    // introduced only when its collectible song card arrives.
    requestAnimationFrame(() => scene.classList.add("in"));

    /* ---- player -------------------------------------------------------- */
    const view = el("div", { class: "song-view" });
    const ctl = (label, svg) => el("button", { class: "s-ctl", type: "button", "aria-label": label, html: svg });
    const prev = ctl("Previous song", '<svg viewBox="0 0 24 24"><path d="M7 5 v14 M18 5 l-9 7 9 7z"/></svg>');
    const pp = ctl("Pause", "");
    const replay = ctl("Replay song", '<svg viewBox="0 0 24 24"><path d="M5 12 a7 7 0 1 0 2 -5"/><path d="M5 4 v4 h4"/></svg>');
    const nxt = ctl("Next song", '<svg viewBox="0 0 24 24"><path d="M17 5 v14 M6 5 l9 7 -9 7z"/></svg>');
    const dots = el("div", { class: "s-dots", "aria-hidden": "true" }, songs.map(() => el("i")));
    const controls = el("div", { class: "s-controls" }, [prev, pp, replay, nxt, dots]);
    scene.append(view, controls);
    const setIcon = (playing) => {
      pp.innerHTML = playing ? '<svg viewBox="0 0 24 24"><path d="M8 5 v14 M16 5 v14"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5 l11 7 -11 7z"/></svg>';
      pp.setAttribute("aria-label", playing ? "Pause" : "Play");
    };

    let index = -1, track = null, card = null, lineEls = [], bar = null, token = 0;
    scope.add(() => track && track.stop(0.5));

    async function load(i) {
      if (i < 0 || i >= songs.length) return;
      const my = ++token;
      const s = songs[i];
      index = i;
      if (track) track.stop(0.7);
      dots.querySelectorAll("i").forEach((d, n) => d.classList.toggle("now", n === i));
      prev.disabled = i === 0;
      nxt.disabled = i === songs.length - 1;

      if (card) { card.classList.add("out"); const old = card; scope.timeout(() => old.remove(), 800); }
      scene.className = "d6-scene in theme-" + s.id;
      await scope.wait(card ? 550 : 100);
      if (my !== token) return;

      lineEls = s.lines.map((l, k) => el("p", { class: "lc-line", style: { "--k": k }, text: l }));
      bar = el("span", { class: "lc-bar" }, [el("i")]);
      card = el("article", { class: "song-card" }, [
        el("div", { class: "sticker-wrap" }, [s.stickerSrc ? el("img", { class: "song-sticker", src: s.stickerSrc, alt: s.title + " sticker", draggable: "false" }) : null]),
        el("div", { class: "lyric-card" + (lineEls.length ? "" : " no-lyrics") }, [
          el("h3", { class: "lc-title", text: s.title }),
          el("p", { class: "lc-artist", text: s.artist }),
          el("div", { class: "lc-lines" }, lineEls),
          el("div", { class: "lc-foot" }, [bar])
        ])
      ]);
      view.appendChild(card);
      await XC.nextFrame();
      card.classList.add("in");
      scope.timeout(() => card && FX.burstAt(card.querySelector(".sticker-wrap"), { count: 18, palette: ["lavender", "ice", "rose", "champagne"][i % 4], speed: 220 }), 450);

      track = Audio.song(s.audioSrc, { boost: s.volumeBoost || 1 });
      const t = track;
      t.onEnded(() => { if (t === track) (index < songs.length - 1 ? load(index + 1) : finish()); });
      t.play();
      setIcon(true);
    }

    // Lyrics are shown as a still card; only the small progress line moves.
    scope.loop(() => {
      if (!track || index < 0 || !bar) return;
      bar.firstChild.style.transform = `scaleX(${clamp(track.currentTime / track.duration, 0, 1).toFixed(4)})`;
    });

    pp.addEventListener("click", () => {
      if (!track) return;
      if (track.paused) { track.play(); setIcon(true); } else { track.pause(); setIcon(false); }
    });
    replay.addEventListener("click", () => { if (track) { track.restart(); setIcon(true); } });
    prev.addEventListener("click", () => load(index - 1));
    nxt.addEventListener("click", () => load(index + 1));

    function finish() {
      token++;
      setIcon(false);
      if (card) card.classList.add("out");
      controls.classList.add("out");
      scene.className = "d6-scene in theme-intro";
      Audio.ambient("calendar");
      const end = el("div", { class: "bundle-end" }, [
        el("h2", { class: "gift-title", text: "That\u2019s the whole bundle." }),
        el("div", { class: "gift-actions" }, [
          el("button", { class: "btn-line", type: "button", onclick: () => { end.remove(); controls.classList.remove("out"); load(0); } }, "PLAY IT AGAIN"),
          el("button", { class: "btn-pearl", type: "button", onclick: () => XC.App.showCalendar() }, "BACK TO THE CALENDAR")
        ])
      ]);
      scope.timeout(() => { view.innerHTML = ""; card = null; scene.appendChild(end); requestAnimationFrame(() => end.classList.add("in")); }, 700);
    }

    load(0);
  }

  window.XC.Days.openDaySix = openDaySix;
})();
