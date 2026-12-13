/* ==========================================================================
   Ornaments: coded designs (Day 6 ×4, Day 7 royal heart) and the shared
   ornament-reveal ritual that opens every day.
   ========================================================================== */
(function () {
  const { el, Assets, FX, CFG } = window.XC;

  /* ------------------------------------------------ Coded SVG ornaments -- */
  const hook = (cx, top, color = "url(#gold)") => `
    <path d="M${cx} ${top - 34} q -7 -10 0 -16 q 7 6 0 16" fill="none" stroke="#b8975a" stroke-width="2.2"/>
    <rect x="${cx - 9}" y="${top - 18}" width="18" height="14" rx="3" fill="${color}"/>
    <rect x="${cx - 9}" y="${top - 18}" width="18" height="3" rx="1.5" fill="#fff6dc" opacity=".7"/>`;

  const GOLD = `
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff3cf"/><stop offset=".35" stop-color="#e2c486"/>
      <stop offset=".7" stop-color="#b8924f"/><stop offset="1" stop-color="#f4dca0"/>
    </linearGradient>`;

  const SVGS = {
    // Day 6 — 1: pearlescent snow globe with a tiny winter scene
    globe: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 300" width="480" height="600">
  <defs>${GOLD}
    <radialGradient id="glass" cx=".38" cy=".32" r=".75">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".45" stop-color="#e8f1fb" stop-opacity=".55"/>
      <stop offset=".85" stop-color="#c9d9f0" stop-opacity=".55"/><stop offset="1" stop-color="#a9bde0" stop-opacity=".8"/>
    </radialGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d2f2"/><stop offset="1" stop-color="#f6e6ef"/></linearGradient>
    <clipPath id="inside"><circle cx="120" cy="150" r="82"/></clipPath>
  </defs>
  ${hook(120, 70)}
  <g clip-path="url(#inside)">
    <rect x="30" y="60" width="180" height="180" fill="url(#sky)"/>
    <ellipse cx="120" cy="222" rx="110" ry="44" fill="#ffffff"/>
    <path d="M86 205 l16 -46 l16 46z" fill="#7fae95"/><path d="M90 190 l12 -36 l12 36z" fill="#94c2a8"/>
    <path d="M132 210 l12 -34 l12 34z" fill="#6f9f88"/>
    <rect x="98" y="205" width="8" height="8" fill="#8a6d5f"/>
    <g fill="#fff">${Array.from({ length: 18 }, (_, i) => `<circle cx="${50 + ((i * 47) % 140)}" cy="${80 + ((i * 31) % 120)}" r="${1.4 + (i % 3) * 0.7}" opacity=".9"/>`).join("")}</g>
    <path d="M120 150 m -8 0 l 8 -10 l 8 10 l -8 10z" fill="#f6dfa2" opacity=".0"/>
  </g>
  <circle cx="120" cy="150" r="82" fill="url(#glass)" opacity=".55"/>
  <circle cx="120" cy="150" r="82" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".9"/>
  <path d="M68 112 a 60 60 0 0 1 46 -36" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>
  <circle cx="160" cy="118" r="5" fill="#fff" opacity=".8"/>
  <path d="M58 220 h124 l-10 36 h-104z" fill="url(#gold)"/>
  <path d="M64 226 h112" stroke="#fff6dc" stroke-width="2" opacity=".8"/>
  <g fill="#fff6dc" opacity=".9"><circle cx="88" cy="240" r="3"/><circle cx="120" cy="240" r="3"/><circle cx="152" cy="240" r="3"/></g>
  <path d="M52 256 h136 v10 q0 6 -6 6 h-124 q-6 0 -6 -6z" fill="#c9a961"/>
</svg>`,

    // Day 6 — 2: faceted champagne crystal star
    star: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="480" height="560">
  <defs>${GOLD}
    <linearGradient id="f1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ead39c"/></linearGradient>
    <linearGradient id="f2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e2b6"/><stop offset="1" stop-color="#b8924f"/></linearGradient>
  </defs>
  ${hook(120, 52)}
  <g transform="translate(120 160)">
    ${Array.from({ length: 5 }, (_, i) => {
      const a = (i * 72 - 90) * Math.PI / 180, b = ((i * 72 + 36) - 90) * Math.PI / 180, b0 = ((i * 72 - 36) - 90) * Math.PI / 180;
      const R = 108, r = 46;
      const tip = [R * Math.cos(a), R * Math.sin(a)], l = [r * Math.cos(b0), r * Math.sin(b0)], rr = [r * Math.cos(b), r * Math.sin(b)];
      return `<path d="M0 0 L${l[0].toFixed(1)} ${l[1].toFixed(1)} L${tip[0].toFixed(1)} ${tip[1].toFixed(1)}z" fill="url(#f1)"/>
              <path d="M0 0 L${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${rr[0].toFixed(1)} ${rr[1].toFixed(1)}z" fill="url(#f2)"/>`;
    }).join("")}
    <path d="${Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, R = i % 2 ? 46 : 108; return (i ? "L" : "M") + (R * Math.cos(a)).toFixed(1) + " " + (R * Math.sin(a)).toFixed(1); }).join(" ")}z" fill="none" stroke="#fff8e4" stroke-width="2.4" stroke-linejoin="round"/>
    <circle r="14" fill="#fffdf6"/><circle r="8" fill="#f1d9e6"/>
    <path d="M-50 -60 l8 -18" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  </g>
</svg>`,

    // Day 6 — 3: glossy cranberry bauble with gold filigree band
    bauble: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="480" height="560">
  <defs>${GOLD}
    <radialGradient id="ruby" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#f7c3d3"/><stop offset=".3" stop-color="#c8607f"/>
      <stop offset=".75" stop-color="#8f3555"/><stop offset="1" stop-color="#5e1f37"/>
    </radialGradient>
    <clipPath id="ball"><circle cx="120" cy="164" r="90"/></clipPath>
  </defs>
  ${hook(120, 78)}
  <circle cx="120" cy="164" r="90" fill="url(#ruby)"/>
  <g clip-path="url(#ball)">
    <path d="M20 150 Q120 132 220 150 L220 178 Q120 160 20 178z" fill="url(#gold)"/>
    <g fill="none" stroke="#fff3cf" stroke-width="1.6" opacity=".9">
      ${Array.from({ length: 7 }, (_, i) => `<path d="M${36 + i * 28} 164 q 7 -9 14 0 q -7 9 -14 0z"/>`).join("")}
    </g>
    <g fill="#fff3cf">${Array.from({ length: 8 }, (_, i) => `<circle cx="${30 + i * 26}" cy="${i % 2 ? 196 : 124}" r="2.4" opacity=".75"/>`).join("")}</g>
    <path d="M40 210 Q120 250 200 210" stroke="#e7cb8f" stroke-width="1.5" fill="none" opacity=".7"/>
    <path d="M40 116 Q120 76 200 116" stroke="#e7cb8f" stroke-width="1.5" fill="none" opacity=".7"/>
  </g>
  <ellipse cx="86" cy="118" rx="26" ry="15" fill="#fff" opacity=".55" transform="rotate(-30 86 118)"/>
  <circle cx="158" cy="210" r="5" fill="#fff" opacity=".35"/>
</svg>`,

    // Day 6 — 4: frosted lavender crystal bell with satin bow
    bell: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 290" width="480" height="580">
  <defs>${GOLD}
    <linearGradient id="frost" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#b9b1df"/><stop offset=".3" stop-color="#f5f2ff"/>
      <stop offset=".6" stop-color="#d9d3f1"/><stop offset="1" stop-color="#9f94cd"/>
    </linearGradient>
    <linearGradient id="satin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7dbe6"/><stop offset=".5" stop-color="#d79bb3"/><stop offset="1" stop-color="#f3dce8"/></linearGradient>
  </defs>
  <path d="M120 22 q -7 -10 0 -16 q 7 6 0 16" fill="none" stroke="#b8975a" stroke-width="2.2"/>
  <path d="M120 80 C 84 80 76 118 74 160 C 72 200 56 222 40 236 L200 236 C 184 222 168 200 166 160 C 164 118 156 80 120 80z" fill="url(#frost)"/>
  <path d="M96 100 C 88 130 88 180 78 222" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>
  <path d="M40 236 L200 236 Q206 248 196 252 L44 252 Q34 248 40 236z" fill="url(#gold)"/>
  <g fill="#fff" opacity=".85">${Array.from({ length: 6 }, (_, i) => `<path d="M${100 + (i % 3) * 22} ${140 + Math.floor(i / 3) * 34} l3 6 l6 3 l-6 3 l-3 6 l-3 -6 l-6 -3 l6 -3z"/>`).join("")}</g>
  <circle cx="120" cy="262" r="12" fill="url(#gold)"/><circle cx="116" cy="258" r="3.5" fill="#fff" opacity=".7"/>
  <path d="M120 70 C 92 40 66 56 76 76 C 84 90 106 80 120 72z" fill="url(#satin)"/>
  <path d="M120 70 C 148 40 174 56 164 76 C 156 90 134 80 120 72z" fill="url(#satin)"/>
  <path d="M114 74 l-18 54 l12 -6 l6 12z M126 74 l18 54 l-12 -6 l-6 12z" fill="#d79bb3"/>
  <rect x="110" y="62" width="20" height="18" rx="6" fill="#c98da9"/>
</svg>`,

    // Day 7 — the royal heart-and-light heirloom
    royal: `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 400" width="640" height="800">
  <defs>${GOLD}
    <radialGradient id="halo" cx=".5" cy=".55" r=".5">
      <stop offset="0" stop-color="#fff6e0" stop-opacity=".95"/><stop offset=".45" stop-color="#f6dcc0" stop-opacity=".35"/>
      <stop offset="1" stop-color="#f3dce8" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="hA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe4ee"/><stop offset=".5" stop-color="#e59ab6"/><stop offset="1" stop-color="#9c3f62"/></linearGradient>
    <linearGradient id="hB" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd2e0"/><stop offset="1" stop-color="#b85677"/></linearGradient>
    <linearGradient id="hC" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7d2a49"/><stop offset="1" stop-color="#d77b9c"/></linearGradient>
    <linearGradient id="pearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1e7ef"/><stop offset="1" stop-color="#cdbfd0"/></linearGradient>
  </defs>
  <circle cx="160" cy="226" r="150" fill="url(#halo)"/>
  <g stroke="#fff4d8" stroke-linecap="round" opacity=".75">
    ${Array.from({ length: 16 }, (_, i) => { const a = i * 22.5 * Math.PI / 180, r1 = 108, r2 = i % 2 ? 130 : 146; return `<line x1="${(160 + r1 * Math.cos(a)).toFixed(1)}" y1="${(226 + r1 * Math.sin(a)).toFixed(1)}" x2="${(160 + r2 * Math.cos(a)).toFixed(1)}" y2="${(226 + r2 * Math.sin(a)).toFixed(1)}" stroke-width="${i % 2 ? 1.2 : 2}"/>`; }).join("")}
  </g>
  <!-- chain and crown cap -->
  <path d="M160 18 q -8 -12 0 -18 q 8 6 0 18" fill="none" stroke="#b8975a" stroke-width="2.4"/>
  ${Array.from({ length: 4 }, (_, i) => `<ellipse cx="160" cy="${30 + i * 13}" rx="4.5" ry="7" fill="none" stroke="url(#gold)" stroke-width="2.6"/>`).join("")}
  <path d="M130 108 L136 84 L148 98 L160 76 L172 98 L184 84 L190 108z" fill="url(#gold)" stroke="#a8823f" stroke-width="1"/>
  <circle cx="136" cy="82" r="4" fill="url(#pearl)"/><circle cx="160" cy="73" r="5" fill="url(#pearl)"/><circle cx="184" cy="82" r="4" fill="url(#pearl)"/>
  <rect x="128" y="106" width="64" height="10" rx="4" fill="url(#gold)"/>
  <circle cx="160" cy="111" r="3.5" fill="#d77b9c"/>
  <!-- filigree frame -->
  <path d="M160 152 C 132 112 66 120 66 182 C 66 236 124 268 160 304 C 196 268 254 236 254 182 C 254 120 188 112 160 152z" fill="none" stroke="url(#gold)" stroke-width="7"/>
  <path d="M160 152 C 132 112 66 120 66 182 C 66 236 124 268 160 304 C 196 268 254 236 254 182 C 254 120 188 112 160 152z" fill="none" stroke="#fff3cf" stroke-width="1.4" opacity=".9"/>
  <g fill="none" stroke="url(#gold)" stroke-width="2.4" stroke-linecap="round">
    <path d="M70 160 c -18 -8 -24 -30 -8 -36 c 10 -4 18 6 12 14"/><path d="M250 160 c 18 -8 24 -30 8 -36 c -10 -4 -18 6 -12 14"/>
    <path d="M84 238 c -20 4 -32 20 -20 30 c 8 6 18 -2 14 -10"/><path d="M236 238 c 20 4 32 20 20 30 c -8 6 -18 -2 -14 -10"/>
  </g>
  <!-- faceted crystal heart -->
  <g>
    <path d="M160 160 C 138 128 84 134 84 182 C 84 226 132 254 160 286z" fill="url(#hA)"/>
    <path d="M160 160 C 182 128 236 134 236 182 C 236 226 188 254 160 286z" fill="url(#hB)"/>
    <path d="M160 160 L112 176 L160 286z" fill="#fff" opacity=".22"/>
    <path d="M160 160 L208 176 L160 286z" fill="url(#hC)" opacity=".55"/>
    <path d="M84 182 L112 176 L160 286" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/>
    <path d="M236 182 L208 176 L160 286" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5"/>
    <path d="M112 176 L160 160 L208 176 L160 214z" fill="#fff" opacity=".28"/>
    <path d="M100 160 C 108 146 124 142 136 146" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>
  </g>
  <!-- inner light -->
  <circle cx="160" cy="204" r="30" fill="#fff6e6" opacity=".55"/>
  <path d="M160 180 l5 19 l19 5 l-19 5 l-5 19 l-5 -19 l-19 -5 l19 -5z" fill="#fffdf6"/>
  <!-- pearl drop -->
  <line x1="160" y1="304" x2="160" y2="330" stroke="url(#gold)" stroke-width="2"/>
  <path d="M160 330 c -12 12 -14 30 0 36 c 14 -6 12 -24 0 -36z" fill="url(#pearl)"/>
  <circle cx="156" cy="346" r="3" fill="#fff"/>
  <g fill="url(#pearl)">${[[96, 268], [224, 268], [70, 206], [250, 206]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5"/>`).join("")}</g>
</svg>`
  };

  const toDataUrl = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.trim());
  const coded = (name) => toDataUrl(SVGS[name]);

  /** The full list of ornaments, in day order (used by the reveal and the tree). */
  function ornamentsFor(day) {
    switch (day) {
      case 4: return [
        { id: "d4a", day, src: Assets.find("ornaments", ["day 4-1"]), name: "Day 4 · I" },
        { id: "d4b", day, src: Assets.find("ornaments", ["day 4-2"]), name: "Day 4 · II" }
      ];
      case 6: return ["globe", "star", "bauble", "bell"].map((k) => ({ id: "d6" + k, day, src: coded(k), coded: true, name: k }));
      case 7: return [{ id: "d7", day, src: coded("royal"), coded: true, name: "Royal heart" }];
      default: return [{ id: "d" + day, day, src: Assets.ornament(day), name: "Day " + day }];
    }
  }
  const allOrnaments = () => [1, 2, 3, 4, 5, 6, 7].flatMap(ornamentsFor).filter((o) => o.src);

  /* -------------------------------------------------- Reveal ritual -- */
  async function showOrnament(root, scope, day) {
    const items = ornamentsFor(day).filter((o) => o.src);
    const lines = day === 7 ? CFG.ORNAMENT_MESSAGE_DAY7 : CFG.ORNAMENT_MESSAGE;
    await Assets.preload(items.map((o) => o.src));

    const stage = el("div", { class: `orn-scene orn-count-${items.length}` + (day === 7 ? " orn-royal" : "") });
    const row = el("div", { class: "orn-row" });
    items.forEach((o, i) => {
      const fig = el("figure", { class: "orn-item", style: { "--i": i, "--mask": `url("${o.src}")` } }, [
        el("div", { class: "orn-float" }, [
          el("div", { class: "orn-spin" }, [
            el("img", { src: o.src, alt: "", draggable: "false" }),
            el("div", { class: "orn-sheen" })
          ])
        ]),
        el("div", { class: "orn-shadow" })
      ]);
      row.appendChild(fig);
    });
    const kicker = el("p", { class: "orn-kicker", text: day === 7 ? "The Seventh Treasure" : "Day " + String(day).padStart(2, "0") + " · Ornament" });
    const msg = el("div", { class: "orn-msg" }, [
      el("p", { class: "orn-msg-1", text: lines[0] }),
      el("p", { class: "orn-msg-2", text: lines[1] })
    ]);
    const next = el("button", { class: "btn-pearl orn-next", type: "button" }, day === 7 ? "CONTINUE" : "SEE TODAY\u2019S GIFT");
    stage.append(el("div", { class: "orn-glow" }), kicker, row, msg, next);
    root.appendChild(stage);

    await XC.nextFrame();
    stage.classList.add("in");
    scope.timeout(() => {
      const r = row.getBoundingClientRect();
      FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 22, palette: day === 7 ? "champagne" : "pearl", speed: 220 });
    }, 500);
    scope.interval(() => FX.shimmer(row.getBoundingClientRect(), { count: 2, palette: "champagne" }), 2600);

    await new Promise((resolve) => {
      scope.timeout(() => next.classList.add("show"), 2600);
      next.addEventListener("click", resolve, { once: true });
    });

    // exit: float up and dissolve into crystals
    stage.classList.add("out");
    row.querySelectorAll(".orn-item").forEach((f, i) => scope.timeout(() => FX.burstAt(f, { count: 14, palette: "champagne", speed: 160, gravity: -30 }), 250 + i * 90));
    await scope.wait(1100);
    stage.remove();
  }

  window.XC.Ornaments = { coded, ornamentsFor, allOrnaments, showOrnament, SVGS };
})();
