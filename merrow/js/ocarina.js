// The fairy ocarina and its songs (Charlie, 2026-12-30): "a Play-Doh ocarina
// that you can play with, and you can play different songs on. And when
// you've learned all the songs, then you can do whatever you want with them.
// The top row of the songs can do stuff, and the bottom row take you
// somewhere." Pure rules.
//
// Five notes, low to high (0 to 4). Seven songs of four notes, all our own.
export const NOTES = 5;
export const SONGS = [
  // Top row: they do something.
  { id: "flowers", row: "top", tune: [0, 2, 4, 2] },
  { id: "sun", row: "top", tune: [2, 3, 4, 3] },
  { id: "rain", row: "top", tune: [3, 1, 3, 0] },
  { id: "night", row: "top", tune: [4, 3, 1, 0] },
  // Bottom row: they take you somewhere.
  { id: "tree", row: "bottom", tune: [0, 0, 2, 3] },
  { id: "inside", row: "bottom", tune: [2, 1, 0, 1] },
  { id: "field", row: "bottom", tune: [1, 3, 4, 4] },
];
// Samo's room teaches this one: it gets you out of the dungeon (Charlie).
export const OUT = { id: "out", tune: [0, 1, 2, 4] };
export const songOf = (id) => [...SONGS, OUT].find((s) => s.id === id);
export const knowsAll = (g) => g.learned.length === SONGS.length;

// In a lesson the stone plays its tune first, one note every BEAT.
export const BEAT = 0.55;
export const LEAD = 0.7;

// g.panel is null, or what the ocarina is doing: `lesson` a song's id, or
// null when you're just playing; `demo` seconds into the stone's turn, or
// null when it's yours; `at` how many notes you've copied; `heard` your
// last four when just playing.
export function openOcarina(g, lesson = null) {
  g.hero.moving = false;
  g.panel = { lesson, demo: lesson ? 0 : null, at: 0, heard: [] };
}
export function closeOcarina(g) {
  if (g.panel?.lesson) g.skip = g.panel.lesson;   // don't start again till you've walked off
  g.panel = null;
}

// The stone's turn. Returns the notes it plays.
export function stepOcarina(g, dt) {
  const p = g.panel, events = [];
  if (p.demo === null) return events;
  const { tune } = songOf(p.lesson), beat = (t) => Math.floor((t - LEAD) / BEAT);
  const before = p.demo;
  p.demo += dt;
  const n = beat(p.demo);
  if (n !== beat(before) && n >= 0 && n < tune.length) events.push({ t: "note", n: tune[n] });
  if (n >= tune.length) p.demo = null;
  return events;
}
// The next note to copy (it glows), or null.
export const nextNote = (g) => (g.panel?.lesson && g.panel.demo === null ? songOf(g.panel.lesson).tune[g.panel.at] : null);

// You press a note. A wrong one in a lesson just sounds: nothing's lost.
export function playNote(g, n) {
  const p = g.panel;
  if (!p || p.demo !== null) return [];
  const events = [{ t: "note", n }];
  if (p.lesson) {
    if (n === nextNote(g)) p.at += 1;
    if (p.at === songOf(p.lesson).tune.length) {
      if (p.lesson === OUT.id) { g.panel = null; return [...events, { t: "song", song: OUT.id }]; }
      g.learned.push(p.lesson);
      events.push({ t: "learned", song: p.lesson });
      g.panel = null;
    }
    return events;
  }
  p.heard = [...p.heard, n].slice(-4);
  const song = SONGS.find((s) => s.tune.join() === p.heard.join());
  if (song) events.push(...playSong(g, song.id));
  return events;
}
// The magic works once you know them all.
export function playSong(g, id) {
  if (!g.panel || !knowsAll(g)) return [];
  g.panel = null;
  return [{ t: "song", song: id }];
}
