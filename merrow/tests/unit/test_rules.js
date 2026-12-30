// Charlie's start: find the sword, talk to the great tree, go inside it.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import { buttons, buttonAt } from "../../js/controls.js";

const STILL = { x: 0, y: 0 };
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function wait(g, seconds, input = {}) {
  const ev = [];
  for (let t = 0; t < seconds; t += 1 / 60) ev.push(...R.step(g, { dir: STILL, ...input }, 1 / 60).map((e) => e.t));
  return ev;
}
// Walk straight at `to` until `done`; gives up after 30 seconds.
function walk(g, to, done) {
  const ev = [];
  for (let t = 0; t < 30 && !done(); t += 1 / 60) {
    const d = near(g.hero, to) || 1;
    ev.push(...R.step(g, { dir: { x: (to.x - g.hero.x) / d, y: (to.y - g.hero.y) / d } }, 1 / 60).map((e) => e.t));
  }
  return ev;
}
const withSword = () => { const g = R.newGame(); g.sword = true; Object.assign(g.hero, { x: R.TREE.x, y: R.TREE.y + 60 }); return g; };

test("the whole start, in Charlie's order: sword, talk, go inside", () => {
  const g = R.newGame(), ev = [];
  ev.push(...walk(g, R.SWORD_AT, () => g.sword));
  assert.ok(g.sword, "found the sword");
  ev.push(...walk(g, { x: R.TREE.x, y: R.TREE.y + 100 }, () => g.tree.state === "talking"));
  ev.push(...wait(g, 30));
  assert.eq(g.tree.state, "open");
  ev.push(...walk(g, R.TREE, () => g.place === "inside"));
  assert.eq(g.place, "inside");
  assert.eq(ev, ["sword", ...R.LINES.map(() => "line"), "open", "place"]);
});

test("no sword yet: the tree sleeps, shut, and dreams of a sword as a clue", () => {
  const g = R.newGame();
  assert.notOk(R.dreaming(g), "not from far away");
  walk(g, R.TREE, () => R.dreaming(g));
  assert.ok(R.dreaming(g));
  for (let t = 0; t < 5; t += 1 / 60) R.step(g, { dir: { x: 0, y: -1 } }, 1 / 60);
  assert.eq([g.place, g.tree.state], ["glade", "asleep"]);
});

test("the sword isn't in sight at the start: you have to go and find it", () => {
  const g = R.newGame(), v = R.view(1024, 768), c = R.camera(g, v);
  assert.lt(R.SWORD_AT.x + 80, c.x);
});

test("you stand still holding the sword up, and while the tree talks; then you can go", () => {
  const g = R.newGame();
  Object.assign(g.hero, R.SWORD_AT);
  wait(g, 0.1);
  const x = g.hero.x;
  wait(g, 1, { dir: { x: 1, y: 0 } });
  assert.eq(g.hero.x, x);
  wait(g, R.HOLD_UP, { dir: { x: 1, y: 0 } });
  assert.gt(g.hero.x, x);
  const h = withSword();
  R.step(h, { dir: STILL }, 1 / 60);
  wait(h, 1, { dir: { x: 1, y: 0 } });
  assert.eq([h.hero.x, h.tree.state], [R.TREE.x, "talking"]);
});

test("the tree waits for its voice, but never gets stuck if the voice does", () => {
  const g = withSword();
  wait(g, 0.1);
  wait(g, R.lineSeconds(0) + 0.3, { speaking: true });
  assert.eq(g.tree.line, 0, "still saying it");
  wait(g, 60, { speaking: true });
  assert.eq(g.tree.state, "open");
});

test("the sword button hurries the talk on, one line for each press", () => {
  const g = withSword();
  wait(g, 0.1);
  for (let n = 0; n < R.LINES.length; n++) {
    assert.eq(g.tree.line, n);
    wait(g, 0.5);
    R.step(g, { dir: STILL, sword: true }, 1 / 60);
  }
  assert.eq(g.tree.state, "opening");
});

test("the sword swings only once you've found it", () => {
  const g = R.newGame();
  assert.eq(R.step(g, { dir: STILL, sword: true }, 1 / 60).length, 0);
  g.sword = true;
  assert.eq(R.step(g, { dir: STILL, sword: true }, 1 / 60).map((e) => e.t), ["swing"]);
  assert.eq(R.step(g, { dir: STILL, sword: true }, 1 / 60).length, 0, "one at a time");
  wait(g, R.SWING);
  assert.eq(g.swing, 0);
  assert.eq(buttons(1024, 768, false), [], "no button before you find it");
  const [b] = buttons(1024, 768, true);
  assert.ok(b.r >= 60);
  assert.eq(buttonAt([b], b), "sword");
});

test("in and out of the tree as often as you like, and it doesn't pull you back", () => {
  const g = withSword();
  wait(g, 30);
  for (let i = 0; i < 3; i++) {
    walk(g, R.TREE, () => g.place === "inside");
    assert.eq(wait(g, 1), [], "you stay in");
    walk(g, { x: R.ROOM.x, y: 2000 }, () => g.place === "glade");
    assert.eq(g.place, "glade");
    assert.eq(wait(g, 1), [], "you stay out, and it doesn't start talking again");
  }
});

test("you can't walk out of a place or through the tree", () => {
  for (const place of ["glade", "inside"]) for (let a = 0; a < 6.28; a += 0.3) {
    const g = R.newGame();
    g.place = place;
    Object.assign(g.hero, R.PLACES[place].start);
    for (let t = 0; t < 12 && g.place === place; t += 1 / 60) {
      R.step(g, { dir: { x: Math.cos(a), y: Math.sin(a) } }, 1 / 60);
      const h = g.hero, p = R.PLACES[g.place];
      assert.ok(h.x > 0 && h.x < p.w && h.y > 0 && h.y < p.h);
      if (g.place === "glade") for (const s of R.SOLID) assert.ok(Math.hypot((h.x - s.x) / s.rx, (h.y - s.y) / s.ry) > 0.99, s.kind);
    }
  }
});

test("the picture always fills the screen in the glade, and shows you", () => {
  for (const [w, h] of [[1024, 768], [768, 1024], [1440, 900], [844, 390]]) {
    const v = R.view(w, h);
    for (const [x, y] of [[150, 800], [2250, 1670], [1200, 1000], [1200, 1125], [150, 1670]]) {
      const g = R.newGame();
      Object.assign(g.hero, { x, y });
      const c = R.camera(g, v);
      assert.ok(c.x >= 0 && c.y >= 0 && c.x + v.w <= R.PLACES.glade.w + 1 && c.y + v.h <= R.PLACES.glade.h + 1, `${w}x${h}`);
      assert.ok(x > c.x && x < c.x + v.w && y > c.y + 100 && y < c.y + v.h, `you're on screen at ${w}x${h}`);
    }
  }
});
