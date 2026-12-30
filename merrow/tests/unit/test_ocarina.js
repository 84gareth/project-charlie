// The field, the fairy ocarina, and its songs (Charlie).
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as O from "../../js/ocarina.js";

const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Walk straight at `to` until `done`; gives up after 30 seconds.
function walk(g, to, done) {
  for (let t = 0; t < 30 && !done(); t += 1 / 60) {
    const d = near(g.hero, to) || 1;
    R.step(g, { dir: { x: (to.x - g.hero.x) / d, y: (to.y - g.hero.y) / d } }, 1 / 60);
  }
}
const rest = (g, s) => { const ev = []; for (let t = 0; t < s; t += 1 / 60) ev.push(...R.step(g, { dir: { x: 0, y: 0 } }, 1 / 60)); return ev; };
const inField = () => { const g = R.newGame(); g.place = "field"; Object.assign(g.hero, R.PLACES.field.start); return g; };
const master = (place = "field") => Object.assign(inField(), { place, ocarina: true, learned: O.SONGS.map((s) => s.id) });
const play = (g, tune) => tune.flatMap((n) => O.playNote(g, n));

test("walk out of the forest into the field, and back in; you're not bounced between them", () => {
  const g = R.newGame();
  walk(g, { x: 1200, y: 3000 }, () => g.place === "field");
  assert.eq(g.place, "field");
  walk(g, { x: 1500, y: -999 }, () => g.place === "glade");
  assert.eq(g.place, "glade");
  assert.eq(rest(g, 1), []);
  assert.eq(g.place, "glade");
});

test("find the ocarina, then learn all six songs from the stones", () => {
  const g = inField();
  g.hero.x = R.STONES[0].x;
  g.hero.y = R.STONES[0].y + 40;
  rest(g, 1);
  assert.eq(g.panel, null, "stones are quiet until you have it");
  walk(g, R.OCARINA_AT, () => g.ocarina);
  assert.ok(g.ocarina);
  rest(g, 2);
  for (const s of R.STONES) {
    walk(g, s, () => g.panel);
    assert.eq(g.panel?.lesson, s.song, "you can walk to its stone");
    const { tune } = O.songOf(s.song);
    assert.eq(O.playNote(g, tune[0]), [], "its turn first");
    assert.eq(rest(g, 5).map((e) => e.n), tune, "it plays you the tune");
    for (const n of tune) { assert.eq(O.nextNote(g), n, "the next note glows"); O.playNote(g, n); }
    assert.eq(g.panel, null);
    assert.ok(g.learned.includes(s.song));
  }
  assert.ok(O.knowsAll(g));
});

test("a wrong note does no harm: try again", () => {
  const g = inField();
  O.openOcarina(g, "flowers");
  rest(g, 5);
  O.playNote(g, 0);
  O.playNote(g, 0);
  O.playNote(g, 3);
  assert.eq([g.panel.at, O.nextNote(g)], [1, 2]);
});

test("leave a lesson and it waits till you've walked away and come back", () => {
  const g = inField(), s = R.STONES[0];
  g.ocarina = true;
  walk(g, s, () => g.panel);
  O.closeOcarina(g);
  rest(g, 1);
  assert.eq(g.panel, null);
  walk(g, R.OCARINA_AT, () => near(g.hero, s) > 200);
  walk(g, s, () => g.panel);
  assert.eq(g.panel?.lesson, s.song);
});

test("three songs on each row, and no two alike", () => {
  assert.eq(O.SONGS.map((s) => s.row), ["top", "top", "top", "bottom", "bottom", "bottom"]);
  assert.eq(new Set(O.SONGS.map((s) => s.tune.join())).size, 6);
  for (const s of O.SONGS) assert.ok(s.tune.length === 4 && s.tune.every((n) => n >= 0 && n < O.NOTES));
});

test("the songs' magic waits until you know them all (Charlie)", () => {
  const g = master();
  g.learned.pop();
  O.openOcarina(g);
  assert.eq(O.playSong(g, "rain"), []);
  assert.notOk(play(g, O.songOf("rain").tune).some((e) => e.t === "song"));
  g.learned.push("field");
  assert.eq(play(g, O.songOf("rain").tune).pop(), { t: "song", song: "rain" });
  O.openOcarina(g);
  assert.eq(O.playSong(g, "night"), [{ t: "song", song: "night" }], "or tap its picture");
  O.openOcarina(g);
  assert.ok(play(g, [4, 4, ...O.songOf("tree").tune]).some((e) => e.song === "tree"), "even after other notes");
});

test("top row: flowers, rain, and night, each there and back", () => {
  const g = master();
  R.sing(g, "flowers");
  assert.eq([g.blooms.length, g.blooms[0].x], [1, g.hero.x]);
  for (const what of ["rain", "night"]) {
    R.sing(g, what);
    assert.ok(g[what]);
    R.sing(g, what);
    assert.notOk(g[what]);
  }
  assert.eq(g.place, "field");
});

test("bottom row: each takes you somewhere, from anywhere", () => {
  for (const from of ["glade", "inside", "field"]) for (const [song, to] of [["tree", "glade"], ["inside", "inside"], ["field", "field"]]) {
    const g = master(from);
    Object.assign(g, { cleared: true, tree: { state: "open", line: 6, timer: 0 } });
    g.mobs.inside = [];
    assert.eq(R.sing(g, song).map((e) => e.t), ["place"]);
    assert.eq(g.place, to);
    rest(g, 1);
    assert.eq(g.place, to, "and you stay there");
  }
  const g = master();
  R.sing(g, "inside");
  assert.eq(g.place, "glade", "to the tree's door while it's still shut");
});

test("everything stands still while you play, baddies too", () => {
  const g = master("inside");
  Object.assign(g.hero, R.PLACES.inside.start);
  rest(g, 1);
  O.openOcarina(g);
  const before = JSON.stringify([g.hero, g.mobs]);
  for (let i = 0; i < 60; i++) R.step(g, { dir: { x: 1, y: 0 }, sword: true }, 1 / 60);
  assert.eq(JSON.stringify([g.hero, g.mobs]), before);
});
