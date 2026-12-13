/* ==========================================================================
   DAY 05 — Claude: an imperial challenge (4 questions) → two full-screen rewards.
   ========================================================================== */
(function () {
  const { el, Assets, FX, CFG, Export } = window.XC;
  window.XC.Days = window.XC.Days || {};

  const QUESTIONS = [
    { q: "What is Claude\u2019s title in the Obelian Empire?", a: ["Emperor of Obelia", "Duke of Alpheus", "Crown Prince", "Grand Magister"], correct: 0 },
    { q: "What is the name of Claude\u2019s daughter?", a: ["Athanasia", "Jennette", "Diana", "Anastacius"], correct: 0 },
    { q: "What is Claude\u2019s recognizable eye colour?", a: ["Blue", "Green", "Red", "Violet"], correct: 0 },
    { q: "Which description best matches Claude\u2019s personality?", a: ["Cold, commanding and emotionally guarded", "Cheerful, talkative and carefree", "Timid and easily intimidated", "Impulsive and reckless"], correct: 0 }
  ];
  const NUMERALS = ["I", "II", "III", "IV"];

  async function openDayFive(root, scope) {
    const img1 = Assets.find("gift", "Claude_1"), img2 = Assets.find("gift", "Claude_2");
    Assets.preload([img1, img2]);
    const scene = el("div", { class: "d5-scene" });
    root.appendChild(scene);
    requestAnimationFrame(() => scene.classList.add("in"));

    while (scope.alive) {
      const score = await quiz(scene, scope);
      if (!scope.alive) return;
      const pass = score >= 3;
      const again = await verdict(scene, scope, score, pass);
      if (!scope.alive) return;
      if (pass) break;
      if (!again) return;
    }
    await reward(scene, scope, img1, img2);
  }

  // A slowly turning gold astrolabe; the question floats at its centre.
  const sigil = () => `
    <svg class="mq-sigil" viewBox="0 0 400 400" aria-hidden="true">
      <defs>
        <linearGradient id="mqGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3cf"/><stop offset=".5" stop-color="#d8bd83"/><stop offset="1" stop-color="#9c7a3c"/></linearGradient>
        <radialGradient id="mqCore" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6a5bc4" stop-opacity=".35"/><stop offset=".6" stop-color="#2a2160" stop-opacity=".18"/><stop offset="1" stop-color="#2a2160" stop-opacity="0"/></radialGradient>
      </defs>
      <circle cx="200" cy="200" r="196" fill="url(#mqCore)"/>
      <g class="ring outer" fill="none" stroke="url(#mqGold)">
        <circle cx="200" cy="200" r="190" stroke-width="1.2" opacity=".85"/>
        <circle cx="200" cy="200" r="178" stroke-width=".6" opacity=".55" stroke-dasharray="2 6"/>
        ${Array.from({ length: 72 }, (_, k) => { const a = k * 5 * Math.PI / 180, r1 = k % 6 ? 184 : 172; return `<line x1="${(200 + r1 * Math.cos(a)).toFixed(1)}" y1="${(200 + r1 * Math.sin(a)).toFixed(1)}" x2="${(200 + 190 * Math.cos(a)).toFixed(1)}" y2="${(200 + 190 * Math.sin(a)).toFixed(1)}" stroke-width="${k % 6 ? .6 : 1.2}"/>`; }).join("")}
        ${Array.from({ length: 12 }, (_, k) => { const a = (k * 30 + 15) * Math.PI / 180, x = 200 + 165 * Math.cos(a), y = 200 + 165 * Math.sin(a); return `<path d="M${x.toFixed(1)} ${(y - 4).toFixed(1)} l3 4 -3 4 -3 -4z" fill="url(#mqGold)" stroke="none"/>`; }).join("")}
      </g>
      <g class="ring inner" fill="none" stroke="url(#mqGold)" opacity=".6">
        <rect x="95" y="95" width="210" height="210" stroke-width=".7"/>
        <rect x="95" y="95" width="210" height="210" stroke-width=".7" transform="rotate(45 200 200)"/>
        <circle cx="200" cy="200" r="148" stroke-width=".8"/>
        <circle cx="200" cy="200" r="104" stroke-width=".5" stroke-dasharray="1 4"/>
      </g>
    </svg>`;

  const moon = () => el("i", { class: "mq-moon" }, [el("b")]);

  function quiz(scene, scope) {
    return new Promise((resolve) => {
      let i = 0, score = 0;
      const moons = el("div", { class: "mq-moons", "aria-hidden": "true" }, QUESTIONS.map(moon));
      const num = el("p", { class: "mq-num" });
      const qText = el("h3", { class: "mq-q", "aria-live": "polite" });
      const left = el("div", { class: "mq-col left" });
      const right = el("div", { class: "mq-col right" });
      const orb = el("div", { class: "mq-orb" }, [el("div", { class: "mq-sigil-wrap", html: sigil() }), el("div", { class: "mq-qwrap" }, [num, qText])]);
      const stage = el("div", { class: "mq-stage" }, [left, orb, right]);
      const root = el("div", { class: "mq" }, [
        el("header", { class: "mq-head" }, [el("h2", { class: "mq-title", text: "An Imperial Challenge" }), moons]),
        stage
      ]);
      scene.innerHTML = "";
      scene.append(el("div", { class: "mq-sky", "aria-hidden": "true" }, [el("i", { class: "n1" }), el("i", { class: "n2" }), el("i", { class: "dust" })]), root);
      requestAnimationFrame(() => root.classList.add("in"));

      const show = () => {
        const Q = QUESTIONS[i];
        moons.querySelectorAll(".mq-moon").forEach((m, n) => m.classList.toggle("now", n === i));
        num.textContent = NUMERALS[i];
        qText.textContent = Q.q;
        left.innerHTML = ""; right.innerHTML = "";
        Q.a.forEach((text, n) => {
          const b = el("button", { class: "mq-opt", type: "button", style: { "--n": n } }, [el("i", { class: "mq-star", "aria-hidden": "true" }), el("span", { text })]);
          b.addEventListener("click", () => choose(n, b));
          (n % 2 === 0 ? left : right).appendChild(b);
        });
        stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap");
      };
      const choose = (n, btn) => {
        const Q = QUESTIONS[i], ok = n === Q.correct;
        const all = [...stage.querySelectorAll(".mq-opt")];
        all.forEach((b) => (b.disabled = true));
        stage.classList.add("answered");
        btn.classList.add(ok ? "right" : "wrong");
        if (!ok) all.find((b) => +b.style.getPropertyValue("--n") === Q.correct)?.classList.add("hint");
        orb.classList.remove("flare-ok", "flare-no"); void orb.offsetWidth;
        orb.classList.add(ok ? "flare-ok" : "flare-no");
        if (ok) { score++; FX.burstAt(btn.querySelector(".mq-star"), { count: 16, palette: "champagne", speed: 170 }); }
        moons.children[i].classList.add(ok ? "won" : "lost");
        scope.timeout(() => {
          stage.classList.remove("answered");
          i++;
          if (i < QUESTIONS.length) show();
          else { root.classList.add("out"); scope.timeout(() => resolve(score), 650); }
        }, 1400);
      };
      show();
    });
  }

  function verdict(scene, scope, score, pass) {
    return new Promise((resolve) => {
      const btn = el("button", { class: "mq-action", type: "button" }, [el("i", { text: "\u2726" }), pass ? "Receive your reward" : "Try again", el("i", { text: "\u2726" })]);
      const line = pass
        ? (score === 4 ? "Flawless. His Majesty is\u2026 not displeased." : "Three of four. His Majesty will allow it.")
        : "His Majesty grants you one more attempt. Do not make him wait.";
      const root = el("div", { class: "mq mq-verdict" + (pass ? " pass" : "") }, [
        el("div", { class: "mq-orb big" }, [
          el("div", { class: "mq-sigil-wrap", html: sigil() }),
          el("p", { class: "mq-score" }, [el("b", { text: String(score) }), el("span", { text: "/4" })])
        ]),
        el("p", { class: "mq-line", text: line }),
        btn
      ]);
      scene.querySelector(".mq")?.remove();
      scene.appendChild(root);
      requestAnimationFrame(() => root.classList.add("in"));
      if (pass) scope.timeout(() => FX.burstAt(root.querySelector(".mq-orb"), { count: 40, palette: "champagne", speed: 320 }), 400);
      btn.addEventListener("click", () => { root.classList.add("out"); scope.timeout(() => resolve(true), 600); }, { once: true });
    });
  }

  async function reward(scene, scope, img1, img2) {
    scene.innerHTML = "";
    scene.classList.add("reward");
    const frame = el("div", { class: "cl-full" });
    const pic = el("img", { class: "cl-img", src: img1, alt: "Claude", draggable: "false" });
    const overlay = el("div", { class: "cl-overlay" });
    const next = el("button", { class: "cl-next", type: "button", "aria-label": "Next image" }, ["Next ", el("span", { html: "&rsaquo;" })]);
    frame.append(pic, overlay, next);
    scene.appendChild(frame);

    // Matches the overlay box to the image's rendered rectangle (object-fit aware).
    const fit = () => {
      const iw = pic.naturalWidth || 1672, ih = pic.naturalHeight || 941;
      const vw = frame.clientWidth, vh = frame.clientHeight, ar = vw / vh;
      const cover = ar >= 1.5 && ar <= 2.05;
      pic.style.objectFit = cover ? "cover" : "contain";
      const s = cover ? Math.max(vw / iw, vh / ih) : Math.min(vw / iw, vh / ih);
      const w = iw * s, h = ih * s;
      Object.assign(overlay.style, { width: w + "px", height: h + "px", left: (vw - w) / 2 + "px", top: (vh - h) / 2 + "px" });
    };
    scope.on(window, "resize", fit);
    await Assets.loadImage(img1).catch(() => null);
    fit();
    await XC.nextFrame();
    frame.classList.add("in");

    await new Promise((resolve) => {
      scope.timeout(resolve, CFG.CLAUDE_AUTO_ADVANCE_MS);
      next.addEventListener("click", resolve, { once: true });
    });
    if (!scope.alive) return;
    next.remove();
    pic.src = img2; // immediate swap, no loading effect
    frame.classList.add("second");
    fit();
    overlay.appendChild(el("p", { class: "cl-msg", text: CFG.CLAUDE_MESSAGE }));
    scope.timeout(() => overlay.firstChild.classList.add("in"), 900);
    const back = el("button", { class: "cl-next cl-back", type: "button", onclick: () => XC.App.showCalendar() }, ["Calendar ", el("span", { html: "&rsaquo;" })]);
    scope.timeout(() => frame.appendChild(back), 4000);

    // Small save button (top-right): both reward images in one ZIP.
    const save = el("button", { class: "cl-save", type: "button", "aria-label": "Save both images" },
      [el("span", { html: '<svg viewBox="0 0 24 24"><path d="M12 4 v11 M7 10.5 l5 5 5 -5 M5 19.5 h14"/></svg>' }), "Save"]);
    save.addEventListener("click", async () => {
      save.disabled = true;
      try {
        const files = await Promise.all([{ name: "Claude_1.png", url: img1 }, { name: "Claude_2.png", url: img2 }]
          .map(async (f) => ({ name: f.name, data: await Export.fetchBytes(f.url) })));
        Export.download(Export.makeZip(files), "Imperial-Reward.zip");
        FX.burstAt(save, { count: 14, palette: "champagne", speed: 140 });
      } catch (e) { console.error(e); }
      save.disabled = false;
    });
    scope.timeout(() => frame.appendChild(save), 1800);
  }

  window.XC.Days.openDayFive = openDayFive;
})();
