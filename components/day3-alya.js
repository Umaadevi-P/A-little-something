/* ==========================================================================
   DAY 03 — Alya: a little secret in Russian (two poses, two lines).
   ========================================================================== */
(function () {
  const { el, Assets, FX, Export, reducedMotion } = window.XC;
  window.XC.Days = window.XC.Days || {};

  const LINES = [
    "Ты всё-таки пришла... Я не говорю, что ждала тебя. Просто без тебя здесь было бы... немного скучнее. Не делай из этого выводов.",
    "Ха? Почему ты так смотришь? Я просто хотела пожелать тебе счастливого Рождества! Это не значит, что я готовилась специально для тебя. ...Ну, может, совсем чуть-чуть."
  ];

  // Split after sentence-ending punctuation; joining with " " restores the text exactly.
  const segments = (s) => s.split(/(?<=[.!?…])\s+/);

  async function openDayThree(root, scope) {
    const p1 = Assets.find("gift", ["Alya_1", "Alia_1"]);
    const p2 = Assets.find("gift", ["Alya_2", "Alia_2"]);
    await Assets.preload([p1, p2]);

    const doll1 = el("img", { class: "alya-doll a", src: p1, alt: "Alya", draggable: "false" });
    const doll2 = el("img", { class: "alya-doll b", src: p2, alt: "Alya, flustered", draggable: "false" });
    const caption = el("p", { class: "alya-line", lang: "ru", "aria-live": "polite" });
    const cont = el("button", { class: "btn-ghost alya-next", type: "button", "aria-label": "Continue" }, ["Дальше", el("span", { html: "&rsaquo;" })]);
    const back = el("button", { class: "btn-line alya-done", type: "button" }, "BACK TO THE CALENDAR");
    const download = el("button", { class: "btn-pearl alya-download", type: "button" }, "DOWNLOAD BOTH DOLLS");
    const scene = el("div", { class: "d3-scene" }, [
      el("div", { class: "d3-moon" }),
      el("div", { class: "alya-stage" }, [el("div", { class: "alya-glow" }), doll1, doll2, el("div", { class: "alya-floor" })]),
      el("div", { class: "alya-talk" }, [
        el("p", { class: "alya-name" }, [el("span", { text: "Alya" }), el("em", { text: "Алиса" })]),
        el("div", { class: "alya-rule" }),
        caption,
        el("div", { class: "alya-foot" }, [cont, download, back])
      ])
    ]);
    root.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add("in", "pose-1"));
    const fast = reducedMotion() ? 0.3 : 1;

    async function say(text) {
      caption.innerHTML = "";
      caption.classList.remove("done");
      const parts = segments(text);
      const spans = parts.map((p, i) => el("span", { class: "seg" }, p + (i < parts.length - 1 ? " " : "")));
      caption.append(...spans);
      for (const s of spans) {
        if (!scope.alive) return;
        await XC.nextFrame();
        s.classList.add("on");
        await scope.wait((900 + s.textContent.length * 38) * fast);
      }
      caption.classList.add("done");
    }

    const waitClick = (btn) => new Promise((r) => btn.addEventListener("click", r, { once: true }));

    await scope.wait(900);
    await say(LINES[0]);
    cont.classList.add("show");
    await waitClick(cont);
    cont.classList.remove("show");

    // she turns away, then back with the second expression
    scene.classList.add("swap");
    caption.classList.add("fade");
    await scope.wait(650);
    scene.classList.remove("pose-1"); scene.classList.add("pose-2");
    caption.classList.remove("fade");
    FX.burstAt(doll2, { count: 16, palette: "rose", speed: 180 });
    await scope.wait(500);
    scene.classList.remove("swap");
    await say(LINES[1]);
    back.classList.add("show");
    download.classList.add("show");
    download.addEventListener("click", async () => {
      const label = download.textContent;
      download.disabled = true; download.textContent = "PACKING…";
      try {
        const files = await Promise.all([
          { name: "Alya_1.png", url: p1 }, { name: "Alya_2.png", url: p2 }
        ].map(async (f) => ({ name: f.name, data: await Export.fetchBytes(f.url) })));
        Export.download(Export.makeZip(files), "Alya-Dolls-Collection.zip");
        FX.burstAt(download, { count: 18, palette: "rose", speed: 180 });
      } catch (error) { console.error(error); download.textContent = "TRY AGAIN"; await scope.wait(1400); }
      download.disabled = false; download.textContent = label;
    });
    back.addEventListener("click", () => XC.App.showCalendar(), { once: true });
  }

  window.XC.Days.openDayThree = openDayThree;
})();
