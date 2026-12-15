/* ==========================================================================
   The advent cabinet: seven quilted couture doors (3 + 3 + 1 wide).
   ========================================================================== */
(function () {
  const { el, Dates, FX, CFG, wait, reducedMotion } = window.XC;

  // Small gold line motifs, one per door.
  const MOTIFS = {
    1: '<path d="M20 4 L22.4 15.2 L33 13 L24.6 20 L33 27 L22.4 24.8 L20 36 L17.6 24.8 L7 27 L15.4 20 L7 13 L17.6 15.2Z"/>',
    2: '<path d="M20 6 c-6 0-9 5-9 11 v7 l-3 4 h24 l-3-4 v-7 c0-6-3-11-9-11z M17 30 a3 3 0 0 0 6 0"/><path d="M20 3 v3"/>',
    3: '<path d="M20 4 v32 M6 12 l28 16 M6 28 l28 -16 M16 6 l4 4 l4 -4 M16 34 l4 -4 l4 4 M6 17 l5 -1 l-2 -5 M34 23 l-5 1 l2 5 M34 17 l-5 -1 l2 -5 M6 23 l5 1 l-2 5"/>',
    4: '<path d="M20 4 L30 14 L26 34 L14 34 L10 14Z M10 14 H30 M20 4 L16 14 L20 34 L24 14Z"/>',
    5: '<path d="M26 6 a14 14 0 1 0 8 22 a11 11 0 1 1 -8 -22z"/><path d="M12 8 l1 2.5 l2.5 1 l-2.5 1 l-1 2.5 l-1 -2.5 l-2.5 -1 l2.5 -1z"/>',
    6: '<path d="M15 28 V9 l16 -4 v19"/><ellipse cx="11.5" cy="28" rx="4.5" ry="3.5"/><ellipse cx="27.5" cy="24" rx="4.5" ry="3.5"/><path d="M15 14 l16 -4"/>',
    7: '<path d="M8 15 L12 6 L17 12 L20 4 L23 12 L28 6 L32 15Z"/><path d="M20 36 C 12 29 6 25 6 19.5 C 6 16 9 14 12 14 C 15 14 18 16 20 19 C 22 16 25 14 28 14 C 31 14 34 16 34 19.5 C 34 25 28 29 20 36Z" transform="translate(0 2) scale(1 .9) translate(0 3)"/>'
  };

  const NAMES = ["", "The Blade", "The Bracelet", "The Secret", "The Frost", "The Emperor", "The Bundle", "The Finale"];

  const bow = () => `
    <svg viewBox="0 0 120 70" class="bow-svg" aria-hidden="true">
      <path class="loop l" d="M60 34 C 40 6 8 8 10 28 C 12 46 40 44 60 36z"/>
      <path class="loop r" d="M60 34 C 80 6 112 8 110 28 C 108 46 80 44 60 36z"/>
      <path class="tail l" d="M56 38 L36 68 L46 64 L50 70 L60 40z"/>
      <path class="tail r" d="M64 38 L84 68 L74 64 L70 70 L60 40z"/>
      <rect class="knot" x="52" y="27" width="16" height="16" rx="5"/>
      <path class="sheen" d="M22 22 C 30 16 42 18 50 28" />
      <path class="sheen" d="M98 22 C 90 16 78 18 70 28" />
    </svg>`;

  const lockSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5 V8 a4 4 0 0 1 8 0 v2.5" fill="none"/><circle cx="12" cy="15.3" r="1.4"/></svg>';

  const corner = '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M4 56 V22 C4 12 12 4 22 4 H56"/><path d="M12 56 V26 C12 18 18 12 26 12 H56"/><path d="M4 4 c10 0 14 4 14 14 c-6 -6 -8 -8 -14 -14z"/><circle cx="22" cy="22" r="2.4"/></svg>';

  function doorEl(day, state) {
    const d = Dates.unlockDate(day);
    const wide = day === 7;
    const label = state === "locked"
      ? `Day ${day}, opens on ${d.day} ${d.month}`
      : `Day ${day}, ${NAMES[day]}${state === "opened" ? ", open again" : ""}`;
    const btn = el("button", {
      class: `door door-${day} is-${state}` + (wide ? " door-wide" : ""),
      type: "button", "data-day": day, "aria-label": label,
      "aria-disabled": state === "locked" ? "true" : null,
      style: { "--d": day }
    });
    btn.innerHTML = `
      <span class="door-cavity" aria-hidden="true"><span class="cavity-light"></span></span>
      <span class="door-leaf" aria-hidden="true">
        <span class="quilt"></span>
        <span class="piping"></span>
        <span class="ribbon ribbon-v"></span>
        <span class="ribbon ribbon-h"></span>
        <span class="bow">${bow()}</span>
        <span class="cartouche">
          <span class="num">${String(day).padStart(2, "0")}</span>
          <span class="motif"><svg viewBox="0 0 40 40">${MOTIFS[day]}</svg></span>
          <span class="dname">${wide ? "Le Grand Final" : NAMES[day]}</span>
        </span>
        <span class="date">${d.day} ${d.month.toUpperCase()}</span>
        <span class="lock">${lockSvg}</span>
        <span class="seal" title="Opened"><svg viewBox="0 0 24 24"><path d="M12 3 l2.2 5.4 5.8 .4 -4.4 3.8 1.4 5.6 -5 -3 -5 3 1.4 -5.6 -4.4 -3.8 5.8 -.4z"/></svg></span>
        <span class="glints"><i></i><i></i><i></i></span>
        <span class="leaf-sheen"></span>
        <span class="handle"></span>
      </span>`;
    return btn;
  }

  /**
   * Builds the calendar scene. onOpen(day, doorRect) is called after the
   * opening animation has played.
   */
  function buildCalendar(root, scope, { onOpen, openedThisSession }) {
    const scene = el("div", { class: "cal-scene" });
    scene.innerHTML = `
      <div class="cal-room" aria-hidden="true"><span class="cal-spot"></span><span class="cal-bokeh"></span></div>
      <header class="cal-head">
        <p class="cal-eyebrow">Maison ${CFG.FROM_NAME} <span>·</span> Noël 2026</p>
        <h1 class="cal-title">Advent Calendar</h1>
        <div class="cal-rule"><i></i><b></b><i></i></div>
      </header>`;
    const cabinet = el("div", { class: "cabinet" });
    cabinet.innerHTML = `<span class="cab-frame"></span>
      <span class="cab-corner tl">${corner}</span><span class="cab-corner tr">${corner}</span>
      <span class="cab-corner bl">${corner}</span><span class="cab-corner br">${corner}</span>`;
    const grid = el("div", { class: "cab-grid" });
    cabinet.appendChild(grid);
    scene.appendChild(cabinet);
    scene.appendChild(el("p", { class: "cal-foot", text: "A new door opens every morning, Indian time." }));
    root.appendChild(scene);

    let busy = false;

    function render() {
      const unlocked = Dates.unlockedCount();
      grid.innerHTML = "";
      for (let day = 1; day <= 7; day++) {
        // With every door open, each one keeps its ribbon and bow until she
        // opens it; otherwise past days show as "opened" from the start.
        const state = day > unlocked ? "locked"
          : openedThisSession.has(day) || (!CFG.OPEN_ALL_DOORS && day < unlocked) ? "opened" : "available";
        const door = doorEl(day, state);
        door.addEventListener("click", () => open(door, day, state));
        door.addEventListener("pointerenter", () => {
          if (state !== "locked" && !reducedMotion()) door.classList.add("hovered");
        });
        door.addEventListener("pointerleave", () => door.classList.remove("hovered"));
        grid.appendChild(door);
      }
      scene.classList.toggle("all-locked", unlocked === 0);
    }

    async function open(door, day, state) {
      if (busy) return;
      if (state === "locked") {
        door.classList.remove("nudge"); void door.offsetWidth; door.classList.add("nudge");
        return;
      }
      busy = true;
      XC.Audio.unlock();
      scene.classList.add("opening-one");
      door.classList.add("opening");
      const r = door.getBoundingClientRect();
      await wait(reducedMotion() ? 50 : 520);           // lift + ribbon unties
      door.classList.add("swing");                       // leaf swings, light emerges
      await wait(reducedMotion() ? 50 : 420);
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 34, palette: "champagne", speed: 300 });
      await wait(reducedMotion() ? 50 : 600);
      busy = false;
      onOpen(day, r);
    }

    render();
    requestAnimationFrame(() => scene.classList.add("in"));
    return { render };
  }

  window.XC.Calendar = { buildCalendar };
})();
