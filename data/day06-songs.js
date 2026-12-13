/* ==========================================================================
   DAY 06 — The Christmas Bundle
   Paste the approved lyric excerpts into `lyrics` (one line per row; blank
   rows are ignored). Lines still containing "[PASTE" are never shown.

   timings (optional): [{ time: 12.5, line: 0 }, { time: 17.0, line: 1 }]
     time = seconds into the song, line = index of the lyric line.
   Without timings, lines are spread across `autoWindow` (fractions of the
   song's duration).

   `audio` / `sticker` are matched against the real files, so
   "song 1" also finds "song1.png" / "song1.mp3".
   ========================================================================== */
const DAY_06_SONGS = [
  {
    id: 1,
    title: "Cat in the Night",
    artist: "Miraculous",
    audio: "song/song 1.mp3",
    sticker: "main gift/song 1",
    volumeBoost: 1.5, // +50% louder than the other tracks
    lyrics: `
      I'm alone like a cat in the night

      I'm a sad lonely kitty, won't anyone take pity?

      Cat Noir is alone tonight
    `,
    timings: [
      // Optional:
      // { time: 0.0, line: 0 },
      // { time: 4.0, line: 1 }
    ],
    autoWindow: [0.08, 0.85]
  },

  {
    id: 2,
    title: "Snowman",
    artist: "Sia",
    audio: "song/song 2.mp3",
    sticker: "main gift/song 2",
    volumeBoost: 1.5, // +50% louder than the other tracks
    lyrics: `
      I'll love you forever where we'll have some fun

      Yes, let's hit the North Pole and live happily
  
      Please don't cry no tears now, it's Christmas, baby
    `,
    timings: [],
    autoWindow: [0.08, 0.85]
  },

  {
    id: 3,
    title: "Last Christmas",
    artist: "Wham!",
    audio: "song/song 3.mp3",
    sticker: "main gift/song 3",
    lyrics: `
      Last Christmas, I gave you my heart
      But the very next day, you gave it away
      This year, to save me from tears
      I'll give it to someone special
    `,
    timings: [],
    autoWindow: [0.08, 0.85]
  },

  {
    id: 4,
    title: "That Time of Year",
    artist: "Olaf",
    audio: "song/song 4.mp3",
    sticker: "main gift/song 4",
    lyrics: `
      Happy, merry, holly, jolly season's greetings here
  
      I'm wondering what your family does at that time of year (Merry Christmas!)
    `,
    timings: [],
    autoWindow: [0.08, 0.85]
  }
];
window.DAY_06_SONGS = DAY_06_SONGS;
