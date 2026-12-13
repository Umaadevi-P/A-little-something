/* ==========================================================================
   Day 7 winter postcard, designed in code (front illustration + back).
   If an image with "postcard" in its name exists in main gift/, it is used
   as the front instead of the coded illustration.
   ========================================================================== */
(function () {
  const { el, CFG } = window.XC;

  // Deterministic pseudo-random for snow / stars.
  const rnd = (() => { let s = 1220; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const dots = (n, w, h, rMin, rMax, op) => Array.from({ length: n }, () =>
    `<circle cx="${(rnd() * w).toFixed(1)}" cy="${(rnd() * h).toFixed(1)}" r="${(rMin + rnd() * (rMax - rMin)).toFixed(2)}" opacity="${(op[0] + rnd() * (op[1] - op[0])).toFixed(2)}"/>`).join("");
  const pine = (x, y, s, c1, c2) => `
    <g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-3" y="0" width="6" height="12" fill="#5b4148"/>
      <path d="M0 -78 L22 -40 L12 -40 L30 -12 L16 -12 L36 12 L-36 12 L-16 -12 L-30 -12 L-12 -40 L-22 -40Z" fill="${c1}"/>
      <path d="M0 -78 L22 -40 L12 -40 L30 -12 L16 -12 L36 12 L0 12Z" fill="${c2}" opacity=".55"/>
      <path d="M0 -78 L9 -62 L3 -60 L0 -66 L-4 -60 L-9 -62Z M-22 -40 L-12 -40 L-8 -36 L0 -40 L8 -36 L12 -40 L22 -40 L16 -34 L-16 -34Z M-30 -12 L-16 -12 L-10 -8 L0 -12 L10 -8 L16 -12 L30 -12 L22 -6 L-22 -6Z" fill="#fbfdff"/>
    </g>`;

  function frontSvg() {
    return `
<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="pcSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2d3566"/><stop offset=".45" stop-color="#5a5d9c"/><stop offset=".78" stop-color="#c79bb8"/><stop offset="1" stop-color="#f3d6dd"/>
    </linearGradient>
    <radialGradient id="pcMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#fff3dc" stop-opacity=".9"/><stop offset="1" stop-color="#fff3dc" stop-opacity="0"/></radialGradient>
    <linearGradient id="pcAur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d8e9dc" stop-opacity="0"/><stop offset=".4" stop-color="#d8e9dc" stop-opacity=".45"/><stop offset=".7" stop-color="#ded9f2" stop-opacity=".4"/><stop offset="1" stop-color="#ded9f2" stop-opacity="0"/></linearGradient>
    <linearGradient id="pcSnowA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f2fb"/><stop offset="1" stop-color="#d9d6ec"/></linearGradient>
    <linearGradient id="pcSnowB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ebe6f3"/></linearGradient>
    <radialGradient id="pcWin" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff1c8"/><stop offset="1" stop-color="#f0b86c"/></radialGradient>
    <radialGradient id="pcGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd99a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd99a" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="900" height="600" fill="url(#pcSky)"/>
  <g fill="#fff">${dots(70, 900, 300, .6, 1.6, [.35, .9])}</g>
  <path d="M-20 170 C 160 110 300 200 470 140 C 640 80 760 150 920 100 L920 150 C 760 200 640 130 470 190 C 300 250 160 160 -20 220Z" fill="url(#pcAur)"/>
  <circle cx="690" cy="120" r="78" fill="url(#pcMoon)"/>
  <circle cx="690" cy="120" r="34" fill="#fffaf0"/>
  <circle cx="678" cy="112" r="6" fill="#f1e6d6" opacity=".7"/><circle cx="700" cy="132" r="4" fill="#f1e6d6" opacity=".6"/>
  <!-- far hills -->
  <path d="M0 360 C 120 300 230 330 330 300 C 450 262 560 320 680 290 C 780 266 850 300 900 290 L900 600 L0 600Z" fill="url(#pcSnowA)"/>
  ${[60, 140, 230, 610, 720, 820].map((x, i) => pine(x, 330 - (i % 2) * 14, .55 + (i % 3) * .08, "#6f8fa0", "#4f6b7c")).join("")}
  <!-- cottage -->
  <ellipse cx="455" cy="420" rx="150" ry="60" fill="url(#pcGlow)"/>
  <g transform="translate(395 330)">
    <rect x="0" y="40" width="120" height="78" fill="#e9d9cf"/>
    <rect x="86" y="-6" width="16" height="34" fill="#b9989a"/>
    <path d="M-14 46 L60 -14 L134 46Z" fill="#8a3d5a"/>
    <path d="M-18 48 C 10 30 30 24 60 -16 C 90 24 110 30 138 48 C 120 44 100 52 60 40 C 20 52 0 44 -18 48Z" fill="#fff"/>
    <rect x="16" y="62" width="26" height="24" rx="2" fill="url(#pcWin)"/><path d="M29 62 V86 M16 74 H42" stroke="#8a3d5a" stroke-width="2"/>
    <rect x="76" y="62" width="26" height="24" rx="2" fill="url(#pcWin)"/><path d="M89 62 V86 M76 74 H102" stroke="#8a3d5a" stroke-width="2"/>
    <path d="M48 118 V90 a12 12 0 0 1 24 0 V118Z" fill="#69545b"/>
    <circle cx="60" cy="98" r="6" fill="none" stroke="#7fae8f" stroke-width="3"/><circle cx="60" cy="92" r="1.6" fill="#c2405f"/>
    <path d="M-6 118 H126" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  </g>
  <g fill="#ffffff" opacity=".35"><path d="M455 362 c-4 -18 8 -26 4 -42 c10 10 6 24 10 34" /></g>
  <!-- near snow + trees -->
  <path d="M0 450 C 140 410 260 470 420 448 C 580 426 700 470 900 430 L900 600 L0 600Z" fill="url(#pcSnowB)"/>
  ${pine(120, 470, 1.3, "#2f6b52", "#1f4a39")}${pine(210, 494, .95, "#3a7a5d", "#245442")}
  ${pine(760, 468, 1.35, "#2f6b52", "#1f4a39")}${pine(668, 500, .9, "#3a7a5d", "#245442")}
  <path d="M455 448 C 470 500 420 540 470 600 L520 600 C 480 540 520 500 480 448Z" fill="#e6e0ef" opacity=".8"/>
  <g fill="#ffd99a">${[[96, 430], [130, 452], [108, 470], [148, 410], [740, 430], [778, 452], [752, 470], [790, 412]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>
  <g fill="#fff">${dots(110, 900, 600, .8, 2.6, [.45, .95])}</g>
</svg>`;
  }

  const stampSvg = () => `<svg class="pc-stamp-svg" viewBox="0 0 80 96"><rect x="6" y="6" width="68" height="84" fill="#f6e9ee"/><rect x="11" y="11" width="58" height="62" fill="#3a3f78"/><circle cx="52" cy="26" r="7" fill="#fff6e0"/><path d="M11 60 C 26 50 40 58 69 50 V73 H11Z" fill="#fff"/><path d="M28 62 l8 -22 l8 22z" fill="#2f6b52"/><path d="M28 62 l8 -22 l8 22z" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/><text x="40" y="85" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" fill="#8a3d5a" letter-spacing="1.2">NOËL 2026</text></svg>`;
  const postmarkSvg = (z) => `<svg class="pc-postmark-svg" viewBox="0 0 150 90"><circle cx="45" cy="45" r="34" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="45" cy="45" r="27" fill="none" stroke="currentColor" stroke-width=".8"/><text x="45" y="41" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="currentColor" letter-spacing="1">${String(z.day).padStart(2, "0")} DEC</text><text x="45" y="54" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="currentColor" letter-spacing="1">${z.year}</text>${[0, 1, 2, 3].map((i) => `<path d="M84 ${26 + i * 12} q 8 -5 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="currentColor" stroke-width="1.4"/>`).join("")}</svg>`;

  /** Returns the postcard element; flips on click. */
  function buildPostcard(frontImage, letterParts = []) {
    const z = XC.Dates.nowInZone();
    const front = el("div", { class: "pc-face pc-front" }, [
      frontImage ? el("img", { src: frontImage, alt: "Winter postcard", draggable: "false" }) : el("div", { class: "pc-art", html: frontSvg() }),
      frontImage ? null : el("div", { class: "pc-title" }, [
        el("span", { class: "pc-t1", text: "Season\u2019s Greetings" }),
        el("span", { class: "pc-t2", text: "from a snowy little corner of December" })
      ]),
      el("span", { class: "pc-gloss" })
    ]);
    const back = el("div", { class: "pc-face pc-back" }, [
      el("div", { class: "pc-note pc-full-letter" }, letterParts.length ? [
        // stamp + postmark float in the top-right corner; the letter wraps around them
        el("div", { class: "pc-corner", "aria-hidden": "true", html: stampSvg() + postmarkSvg(z) }),
        ...letterParts.map((text, i) => {
          const safe = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/\[italic\]\s*([\s\S]*?)\s*\[italic end\]/gi, "<em>$1</em>");
          return el("p", { class: "pc-hand" + (i === letterParts.length - 1 ? " pc-from" : ""), html: safe });
        })
      ] : [
        el("p", { class: "pc-hand pc-dear", text: `Dear ${CFG.FRIEND_NAME},` }),
        el("p", { class: "pc-hand", text: "Snow on the rooftops, lights in the windows, and one last chapter of your Christmas Collection waiting just inside." }),
        el("p", { class: "pc-hand pc-from", text: `With love, ${CFG.FROM_NAME}` })
      ]),
      el("div", { class: "pc-divider" }),
      el("div", { class: "pc-addr" }, [
        el("div", { class: "pc-stamp", html: `<svg viewBox="0 0 80 96" aria-hidden="true"><rect x="6" y="6" width="68" height="84" fill="#f6e9ee"/><rect x="11" y="11" width="58" height="62" fill="#3a3f78"/><circle cx="52" cy="26" r="7" fill="#fff6e0"/><path d="M11 60 C 26 50 40 58 69 50 V73 H11Z" fill="#fff"/><path d="M28 62 l8 -22 l8 22z" fill="#2f6b52"/><path d="M28 62 l8 -22 l8 22z" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/><text x="40" y="85" text-anchor="middle" font-family="Georgia, serif" font-size="8.5" fill="#8a3d5a" letter-spacing="1.2">NOËL 2026</text></svg>` }),
        el("div", { class: "pc-postmark", html: `<svg viewBox="0 0 150 90" aria-hidden="true"><circle cx="45" cy="45" r="34" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="45" cy="45" r="27" fill="none" stroke="currentColor" stroke-width=".8"/><text x="45" y="41" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="currentColor" letter-spacing="1">${String(z.day).padStart(2, "0")} DEC</text><text x="45" y="54" text-anchor="middle" font-family="Georgia, serif" font-size="9" fill="currentColor" letter-spacing="1">${z.year}</text>${[0, 1, 2, 3].map((i) => `<path d="M84 ${26 + i * 12} q 8 -5 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="currentColor" stroke-width="1.4"/>`).join("")}</svg>` }),
        el("div", { class: "pc-lines" }, [
          el("p", {}, [el("small", { text: "To" }), el("span", { class: "pc-hand", text: CFG.FRIEND_NAME })]),
          el("p", {}, [el("span", { class: "pc-hand", text: "The Christmas Collection" })]),
          el("p", {}, [el("span", { class: "pc-hand", text: "Door No. 07" })])
        ])
      ])
    ]);
    const inner = el("div", { class: "pc-inner" }, [front, back]);
    const card = el("button", { class: "pc-card", type: "button", "aria-label": "Winter postcard. Click to turn it over." }, [inner]);
    card.addEventListener("click", () => card.classList.toggle("flipped"));
    return card;
  }

  window.XC.Postcard = { buildPostcard };
})();
