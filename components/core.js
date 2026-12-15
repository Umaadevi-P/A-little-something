/* ==========================================================================
   Core helpers: DOM, timing, lifecycle scopes, asset resolution, dates.
   ========================================================================== */
(function () {
  const CFG = window.XMAS_CONFIG;
  const MANIFEST = window.XMAS_MANIFEST || { song: [], ornaments: [], "main gift": [] };

  /* ---------------------------------------------------------------- DOM -- */
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        const v = attrs[k];
        if (v == null || v === false) continue;
        if (k === "class") node.className = v;
        else if (k === "html") node.innerHTML = v;
        else if (k === "text") node.textContent = v;
        else if (k === "style" && typeof v === "object") {
          // CSS custom properties (--x) must go through setProperty;
          // plain assignment silently ignores them.
          for (const p in v) {
            if (v[p] == null) continue;
            if (p.startsWith("--")) node.style.setProperty(p, String(v[p]));
            else node.style[p] = v[p];
          }
        }
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : v);
      }
    }
    if (children != null) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c == null || c === false) return;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return node;
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = () => window.matchMedia("(hover: none)").matches;
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* A Scope owns timers, listeners and animation loops for one scene, so
     leaving a scene always cleans everything up in one call. */
  class Scope {
    constructor() { this.items = []; this.alive = true; }
    timeout(fn, ms) {
      const id = setTimeout(() => { if (this.alive) fn(); }, ms);
      this.items.push(() => clearTimeout(id));
      return id;
    }
    interval(fn, ms) {
      const id = setInterval(() => { if (this.alive) fn(); }, ms);
      this.items.push(() => clearInterval(id));
      return id;
    }
    wait(ms) { return new Promise((r) => this.timeout(r, ms)); }
    on(target, evt, fn, opts) {
      target.addEventListener(evt, fn, opts);
      this.items.push(() => target.removeEventListener(evt, fn, opts));
    }
    loop(fn) {
      let id = 0, last = performance.now();
      const tick = (now) => {
        if (!this.alive) return;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (fn(dt, now) === false) return;
        id = requestAnimationFrame(tick);
      };
      id = requestAnimationFrame(tick);
      this.items.push(() => cancelAnimationFrame(id));
    }
    add(fn) { this.items.push(fn); }
    dispose() {
      this.alive = false;
      this.items.splice(0).reverse().forEach((f) => { try { f(); } catch (e) { console.warn(e); } });
    }
  }

  /* -------------------------------------------------------------- Assets -- */
  const IMAGE_EXT = ["png", "webp", "jpg", "jpeg", "gif", "avif", "svg"];
  const AUDIO_EXT = ["mp3", "m4a", "ogg", "wav", "aac"];
  const missing = new Set();

  const splitExt = (name) => {
    const i = name.lastIndexOf(".");
    return i > 0 ? [name.slice(0, i), name.slice(i + 1).toLowerCase()] : [name, ""];
  };
  // "Song 1", "song_1" and "song1" all compare equal; hyphens are kept so
  // "day4-1" never collides with "day41".
  const norm = (s) => s.toLowerCase().replace(/[\s_]+/g, "");

  const toUrl = (folder, file) =>
    (folder ? folder.split("/").map(encodeURIComponent).join("/") + "/" : "") + encodeURIComponent(file);

  function files(folderKey) {
    const folder = CFG.FOLDERS[folderKey] || folderKey;
    return { folder, list: MANIFEST[folder] || [] };
  }

  /** Find a file by intended base name(s). Returns an encoded relative URL or null. */
  function find(folderKey, bases, kind) {
    const { folder, list } = files(folderKey);
    const exts = kind === "audio" ? AUDIO_EXT : IMAGE_EXT;
    const wanted = (Array.isArray(bases) ? bases : [bases]).map((b) => norm(splitExt(b)[0]));
    for (const w of wanted) {
      const hit = list.find((f) => {
        const [b, e] = splitExt(f);
        return norm(b) === w && exts.includes(e);
      });
      if (hit) return toUrl(folder, hit);
    }
    missing.add(`${folder}/${Array.isArray(bases) ? bases[0] : bases}${kind === "audio" ? ".mp3" : ""}`);
    return null;
  }

  /** Accepts config paths like "main gift/song 1" or "song/song 1.mp3". */
  function fromPath(path, kind) {
    const i = path.indexOf("/");
    const folder = path.slice(0, i);
    const key = Object.keys(CFG.FOLDERS).find((k) => CFG.FOLDERS[k] === folder) || folder;
    return find(key, path.slice(i + 1), kind);
  }

  const naturalSort = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

  const isImage = (f) => IMAGE_EXT.includes(splitExt(f)[1]);

  function charms() {
    const { folder, list } = files("gift");
    return list
      .filter((f) => isImage(f) && /_charm$/i.test(splitExt(f)[0]))
      .sort(naturalSort)
      .map((f) => {
        const key = splitExt(f)[0].replace(/_charm$/i, "");
        const label = CFG.CHARM_LABELS[key.toLowerCase()] ||
          key.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        return { key, label, src: toUrl(folder, f), file: f };
      });
  }

  function stickers() {
    const { folder, list } = files("gift");
    const out = [];
    for (let n = 1; n <= 12; n++) {
      const f = list.find((x) => isImage(x) && norm(splitExt(x)[0]) === "sticker" + n);
      if (f) out.push({ n, file: f, src: toUrl(folder, f) });
      else missing.add(`${folder}/sticker ${n}`);
    }
    return out;
  }

  // Image files in "main gift" that already have a role elsewhere.
  const KNOWN_ROLE = /^(blade|alya|alia|claude|frozen|song|sticker)[\s_-]*\d*|_charm$|^(frozen_entry|frozen_song_bg|frozen_cutout)$/i;
  const POSTCARD = /postcard|winter[\s_-]*card/i;

  function postcard() {
    const { folder, list } = files("gift");
    const f = list.find((x) => isImage(x) && POSTCARD.test(splitExt(x)[0]));
    if (!f) return null; // optional: the coded postcard design is used instead
    return toUrl(folder, f);
  }

  const VIDEO_EXT = ["mp4", "webm", "mov", "m4v"];
  const isVideo = (f) => VIDEO_EXT.includes(splitExt(f)[1]);

  /** Day 7 photo-stack items: [{src, video}] in natural numeric order. */
  function photos() {
    if (CFG.PHOTO_SEQUENCE && CFG.PHOTO_SEQUENCE.length) {
      return CFG.PHOTO_SEQUENCE.map((p) => {
        const i = p.indexOf("/");
        return { src: toUrl(p.slice(0, i), p.slice(i + 1)), video: isVideo(p) };
      });
    }
    const { folder, list } = files("gift");
    const out = list
      .filter((f) => isImage(f) || isVideo(f))
      .filter((f) => { const b = splitExt(f)[0]; return !KNOWN_ROLE.test(b) && !POSTCARD.test(b); })
      .sort((a, b) => (isVideo(b) - isVideo(a)) || naturalSort(a, b))
      .map((f) => ({ src: toUrl(folder, f), video: isVideo(f) }));
    if (!out.length) missing.add(`${folder}/(Day 7 photographs)`);
    return out;
  }

  async function letterText() {
    const { folder } = files("gift");
    try {
        const res = await fetch(toUrl(folder, "letter.txt"), { cache: "no-cache" });
      if (res.ok) return (await res.text()).replace(/^\uFEFF/, "");
    } catch (e) { /* file:// or offline — fall back to the embedded copy */ }
    if (MANIFEST.letter) return MANIFEST.letter;
    missing.add(`${folder}/letter.txt`);
    return "";
  }

  const imageCache = new Map();
  function loadImage(src) {
    if (!src) return Promise.reject(new Error("No image source"));
    if (imageCache.has(src)) return imageCache.get(src);
    const p = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => { imageCache.delete(src); reject(new Error("Failed to load " + src)); };
      img.src = src;
    });
    imageCache.set(src, p);
    return p;
  }
  const preload = (srcs) => Promise.all(srcs.filter(Boolean).map((s) => loadImage(s).catch(() => null)));

  const Assets = {
    find, fromPath, charms, stickers, photos, postcard, letterText, loadImage, preload, missing, toUrl,
    cover: () => CFG.COVER,
    ornament: (day) => find("ornaments", ["day " + day]),
    /** Audio by expected path, e.g. "song/day 1.mp3". If the manifest has a
        matching file (spacing/case-insensitive) that file is used; otherwise
        the expected path itself is requested, so dropping a correctly named
        file into song/ works even before the manifest is regenerated. */
    audio(path) {
      const hit = fromPath(path, "audio");
      if (hit) return hit;
      const i = path.indexOf("/");
      return toUrl(path.slice(0, i), path.slice(i + 1));
    },
    dayAudio: (day) => Assets.audio(CFG.DAILY_AUDIO[day]),
    report() {
      if (missing.size) {
        console.groupCollapsed("%cChristmas Collection — missing assets (" + missing.size + ")", "color:#994D68");
        [...missing].forEach((m) => console.warn("Missing:", m));
        console.groupEnd();
      }
      return [...missing];
    }
  };

  /* --------------------------------------------------------------- Dates -- */
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: CFG.TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
  });

  function nowInZone(date = new Date()) {
    const p = {};
    fmt.formatToParts(date).forEach((x) => { if (x.type !== "literal") p[x.type] = +x.value; });
    return p; // {year, month, day, hour, minute, second}
  }

  function devOverride() {
    if (!CFG.DEV_MODE) return null;
    const q = new URLSearchParams(location.search).get("day");
    if (q != null && q !== "" && !isNaN(+q)) return clamp(+q, 0, CFG.TOTAL_DAYS);
    return CFG.DEV_DAY_OVERRIDE;
  }

  // Doors open at UNLOCK_HOUR (e.g. 6:00 AM), not midnight: shifting the clock
  // back by that many hours makes "today" begin at the unlock time.
  const unlockShiftMs = () => (CFG.UNLOCK_HOUR || 0) * 3600000;
  const unlockClock = (date) => nowInZone(new Date((date || new Date()).getTime() - unlockShiftMs()));

  /** Number of unlocked days (0–7), computed purely from the date in the timezone. */
  function unlockedCount(date) {
    if (CFG.OPEN_ALL_DOORS) return CFG.TOTAL_DAYS;
    const o = devOverride();
    if (o != null) return o;
    const z = unlockClock(date);
    const s = CFG.START_DATE;
    const diff = Math.round((Date.UTC(z.year, z.month - 1, z.day) - Date.UTC(s.year, s.month - 1, s.day)) / 86400000);
    // Before Day 1, optionally open everything so the gift can be previewed.
    if (diff < 0 && CFG.PREVIEW_ALL_BEFORE_START) return CFG.TOTAL_DAYS;
    return clamp(diff + 1, 0, CFG.TOTAL_DAYS);
  }

  /** Milliseconds until the next door-opening moment (next UNLOCK_HOUR in the timezone). */
  function msUntilMidnight() {
    const z = unlockClock();
    const secs = z.hour * 3600 + z.minute * 60 + z.second;
    return Math.max(1000, (86400 - secs) * 1000 - new Date().getMilliseconds() + 500);
  }

  function unlockDate(day) {
    const s = CFG.START_DATE;
    const d = new Date(Date.UTC(s.year, s.month - 1, s.day + day - 1));
    return { day: d.getUTCDate(), month: d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" }) };
  }

  /** Calls cb(count) whenever the unlocked count may have changed. */
  function watchUnlocks(cb) {
    let last = unlockedCount();
    let timer = 0;
    const check = () => {
      const c = unlockedCount();
      if (c !== last) { last = c; cb(c); }
    };
    const arm = () => { clearTimeout(timer); timer = setTimeout(() => { check(); arm(); }, msUntilMidnight()); };
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { check(); arm(); } });
    arm();
    return () => last;
  }

  window.XC = {
    CFG, el, wait, clamp, lerp, shuffle, reducedMotion, isTouch, nextFrame, Scope, Assets,
    Dates: { nowInZone, unlockedCount, watchUnlocks, unlockDate, msUntilMidnight }
  };
})();
