/* ==========================================================================
   THE CHRISTMAS COLLECTION — central configuration
   Everything a non-developer may want to change lives here.
   ========================================================================== */
window.XMAS_CONFIG = {
  FRIEND_NAME: "Krithika",
  FROM_NAME: "Uma",

  /* ---- Date-based unlocking (evaluated in this timezone) ---------------- */
  TIMEZONE: "Asia/Kolkata",
  START_DATE: { year: 2026, month: 12, day: 14 }, // Day 1
  UNLOCK_HOUR: 6, // each door opens at 6:00 AM India time on its date
  TOTAL_DAYS: 7,

  /* ---- Open every door, no date limits ----------------------------------
     true  → all seven doors are open for everyone, always.
     false → the one-door-per-day schedule below applies again.            */
  OPEN_ALL_DOORS: true,

  /* ---- Preview before launch --------------------------------------------
     true  → until 14 Dec 2026, 6:00 AM (India time) every door is open for
             checking. From then on, one door opens each day at 6:00 AM,
             automatically, even if the page is left open.
     false → doors stay locked until their dates.
     Anyone visiting before 14 Dec also sees everything, so set this to
     false (or share the link only on the 14th) if that matters.          */
  PREVIEW_ALL_BEFORE_START: true,

  /* ---- Development override ---------------------------------------------
     Keep DEV_MODE false for the real gift. When DEV_MODE is true you can
     set DEV_DAY_OVERRIDE (0–7) or add ?day=N to the URL to simulate a day. */
  DEV_MODE: false,
  DEV_DAY_OVERRIDE: null,

  /* ---- Asset folders (never rename the folders themselves) --------------- */
  COVER: "cover_image.png",
  FOLDERS: { song: "song", ornaments: "ornaments", gift: "main gift" },

  /* ---- Day 7 photo sequence ---------------------------------------------
     Leave empty to use every unassigned image in "main gift/" in natural
     numeric order. To force an order, list paths, e.g.
     ["main gift/photo 1.jpg", "main gift/photo 2.jpg"]                      */
  PHOTO_SEQUENCE: [],
  PHOTO_ROTATIONS: [-7, 6, -4, 8, -6, 5, -9, 4, -5, 7, -8, 3, -6, 6],
  PHOTO_INTERVAL_MS: 2000,
  PHOTO_HOLD_MS: 3200,

  /* ---- Day 2 charm labels (key = filename before "_charm") -------------- */
  CHARM_LABELS: { ku: "K♡U", dog: "Puppy", dress: "Dress For Ya", flower: "Snow Flower", panda: "Panda", saturn: "Saturn" },

  /* ---- Day 5 ------------------------------------------------------------- */
  CLAUDE_AUTO_ADVANCE_MS: 50000,
  CLAUDE_MESSAGE: "Enjoy your Christmas. Consider that an imperial order.",

  /* ---- Audio ------------------------------------------------------------- 
     Daily background songs. Put the files in song/ with these names (spaces
     or no spaces both work, e.g. "day 1.mp3" or "day1.mp3"). Until a file
     exists, that day falls back to the soft generated ambient music.
     Day 4 = "Let It Go"; Day 6 songs are set in data/day06-songs.js.       */
  DAILY_AUDIO: {
    1: "song/day 1.mp3",
    2: "song/day 2.mp3",
    3: "song/day 3.mp3",
    4: "song/day 4.mp3",
    5: "song/day 5.mp3",
    6: "song/day 6.mp3",
    7: "song/day 7.mp3"
  },
  AUDIO: {
    dailyVolume: 0.85,
    ambientVolume: 0.5,
    // Used only when an expected song file is missing, so timed visuals still run.
    fallbackSongSeconds: 105
  },

  /* ---- Ornament reveal copy ---------------------------------------------- */
  ORNAMENT_MESSAGE: [
    "Another little treasure for your Christmas collection.",
    "Keep coming back. There\u2019s one final surprise waiting for you on the seventh day."
  ],
  ORNAMENT_MESSAGE_DAY7: [
    "I know you like it, it's from Umaa duhh",
    "Seven days, seven treasures. Now let\u2019s bring them all together. 😉"
  ],

  FINAL_MESSAGE: "Hope you enjoyed it! I did~ see ya nxt Christmas 🎅"
};
