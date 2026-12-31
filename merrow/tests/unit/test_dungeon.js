// The dungeon in the Great Raru Tree, and Samo (Charlie).
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as D from "../../js/dungeon.js";
import * as O from "../../js/ocarina.js";

const STILL = { x: 0, y: 0 }, DT = 1 / 60;
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function inRoom(n) {
  const g = R.newGame();
  Object.assign(g, { sword: true, tree: { state: "open", line: 4, timer: 0 } });
  g.dungeon.done.fill(true, 0, n);
  R.goInRoom(g, n);
  return g;
}
const d = (g) => g.dungeon;
const solved = (g) => d(g).done[d(g).room];
function wait(g, s, done = () => false) {
  const ev = [];
  for (let t = 0; t < s && !done(); t += DT) ev.push(...R.step(g, { dir: STILL }, DT));
  return ev;
}
const to = (g, p) => { const k = near(g.hero, p) || 1; return { x: (p.x - g.hero.x) / k, y: (p.y - g.hero.y) / k }; };
// Walk straight at p, swinging if asked; gives up after a while.
function walk(g, p, done, sword = false, s = 20) {
  const ev = [];
  for (let t = 0; t < s && !done(); t += DT) ev.push(...R.step(g, { dir: to(g, p), sword }, DT));
  return ev;
}
const reach = (g, p, far = 14) => walk(g, p, () => near(g.hero, p) < far);
function fight(g) {
  for (let t = 0; t < 90 && R.left(g); t += DT) {
    const m = g.mobs.inside.filter((x) => x.state !== "pop").sort((a, b) => near(a, g.hero) - near(b, g.hero))[0];
    R.step(g, { dir: to(g, m), sword: near(m, g.hero) < 115 }, DT);
  }
}
// Push a block home the way a child would: along one way, then the other.
function pushHome(g, b) {
  const pad = d(g).pads.find((p) => p.c === b.c);
  for (const [k, o, gap] of [["y", "x", 75], ["x", "y", 95]]) {
    if (b.home || Math.abs(b[k] - pad[k]) < 8) continue;
    const s = Math.sign(pad[k] - b[k]), behind = { [k]: b[k] - s * (gap + 5), [o]: b[o] };
    // Round it, not through it.
    if ((g.hero[k] - b[k]) * s > -gap) {
      const side = { [o]: b[o] + (g.hero[o] < b[o] ? -110 : 110), [k]: g.hero[k] };
      reach(g, side);
      reach(g, { ...side, [k]: behind[k] });
    }
    reach(g, behind);
    walk(g, { [k]: s * 9999, [o]: b[o] }, () => b.home || (b[k] - pad[k]) * s >= 0, false, 6);
  }
}
// Do whatever the room needs.
function solve(g) {
  const r = d(g);
  fight(g);
  for (const l of r.lamps) walk(g, l, () => l.lit, true);
  for (const b of r.blocks) pushHome(g, b);
  for (let i = 0; i < 12 && r.pots.length && !r.key; i++) { const p = r.pots[0]; walk(g, p, () => !r.pots.includes(p), true); }
  if (r.key) walk(g, r.key, () => r.gotKey);
  if (r.button) walk(g, r.button, () => r.button.down, false, 40);
  if (r.tiles) {
    wait(g, 6, () => r.tiles.show === null);
    for (const i of r.tiles.order) { reach(g, { x: R.PLACES.inside.start.x, y: 535 }); reach(g, r.tiles.spots[i], 30); }
  }
  if (r.boss) for (let t = 0; t < 120 && r.boss; t += DT) R.step(g, { dir: r.boss.state === "dizzy" ? to(g, r.boss) : STILL, sword: r.boss.state === "dizzy" }, DT);
  wait(g, 1);
}
const up = (g) => { reach(g, { x: 700, y: 420 }); walk(g, { x: 700, y: -999 }, () => d(g).time < 0.1, false, 4); };

test("ten rooms, then Samo, then a song, and out by the tree's door (Charlie)", () => {
  assert.eq(D.BOSS_ROOM, 10);
  const g = inRoom(0);
  for (let n = 0; n <= 10; n++) {
    assert.eq([d(g).room, solved(g)], [n, false]);
    solve(g);
    assert.ok(solved(g), `room ${n + 1} can be done`);
    if (n < 10) up(g);
  }
  assert.ok(g.cleared);
  assert.notOk(g.ocarina, "and you don't need to have found the ocarina yet");
  walk(g, D.STONE, () => g.panel);
  assert.eq(g.panel?.lesson, "out");
  wait(g, 6, () => g.panel.demo === null);
  const ev = O.OUT.tune.flatMap((n) => O.playNote(g, n));
  assert.eq(ev.pop(), { t: "song", song: "out" });
  assert.eq(g.learned, [], "not one of the seven");
  R.sing(g, "out");
  assert.eq([g.place, g.hero.x, g.hero.y], ["glade", R.PLACES.glade.back.x, R.PLACES.glade.back.y]);
  const said = wait(g, 25).filter((e) => e.t === "line").map((e) => e.n);
  assert.eq(said, [R.THANKS_LINE, R.GO_LINE], "the tree says thank you, once");
  assert.eq(g.place, "glade");
});

test("a door stays shut until its room is done", () => {
  for (let n = 0; n < 10; n++) {
    const g = inRoom(n);
    g.safe = 99;
    d(g).time = 1;
    Object.assign(g.hero, { x: 700, y: 300 });
    for (let i = 0; i < 30; i++) { g.hero.x = 700; R.step(g, { dir: { x: 0, y: -1 } }, DT); }
    assert.eq([d(g).room, g.place], [n, "inside"], `room ${n + 1}`);
  }
});

test("go back: rooms you've done stay done, others start afresh", () => {
  const g = inRoom(1);
  d(g).lamps[0].lit = true;
  walk(g, { x: 700, y: 9999 }, () => d(g).room === 0);
  assert.eq([d(g).room, solved(g), R.left(g)], [0, true, 0]);
  assert.eq(wait(g, 1), [], "you stay there");
  up(g);
  assert.eq([d(g).room, d(g).lamps.filter((l) => l.lit).length], [1, 0]);
  const h = inRoom(0);
  walk(h, { x: 700, y: 9999 }, () => h.place === "glade");
  assert.eq(h.place, "glade");
});

test("a block can always be got behind, wherever it's pushed", () => {
  for (const n of [2, 8]) for (let a = 0; a < 6.28; a += 0.4) {
    const g = inRoom(n), [b] = d(g).blocks;
    d(g).pads.forEach((p) => { p.x = -999; });
    Object.assign(g.hero, { x: b.x - Math.cos(a) * 110, y: b.y - Math.sin(a) * 80 });
    for (let t = 0; t < 5; t += DT) R.step(g, { dir: { x: Math.cos(a), y: Math.sin(a) } }, DT);
    const f = D.FLOOR;
    assert.ok(b.x - f.x > D.BLOCK.w && f.x + f.w - b.x > D.BLOCK.w && b.y - f.y > D.BLOCK.h && f.y + f.h - b.y > D.BLOCK.h, `${b.x},${b.y}`);
    assert.ok(Math.abs(g.hero.x - b.x) >= D.BLOCK.w - 1 || Math.abs(g.hero.y - b.y) >= D.BLOCK.h - 1, "never inside it");
  }
});

test("a wrong tile shows you again, then the next one glows", () => {
  const g = inRoom(6), t = d(g).tiles;
  wait(g, 6, () => t.show === null);
  reach(g, { x: 700, y: 535 });
  reach(g, t.spots[t.order[0]], 30);
  assert.eq([t.at, t.hint], [1, false]);
  reach(g, { x: 700, y: 535 });
  reach(g, t.spots[t.order[2]], 30);
  assert.eq([t.at, t.hint], [0, true]);
  assert.eq(wait(g, 6).filter((e) => e.t === "note").map((e) => e.n), t.order, "shown again");
  assert.notOk(solved(g));
});

test("the key is in one pot, and it's a different one each time", () => {
  const where = new Set();
  for (let i = 0; i < 40; i++) { const g = inRoom(4); where.add(d(g).pots.indexOf(d(g).keyPot)); }
  assert.ok(where.size > 2 && !where.has(-1));
});

test("rolling acorns bump you back, and you lose nothing", () => {
  const g = inRoom(5);
  Object.assign(g.hero, { x: 700, y: 525 });
  assert.ok(wait(g, 6).some((e) => e.t === "bump"));
  assert.ok(g.hero.y > 540 && g.sword);
});

test("Samo can only be bonked while dizzy, once each time, five in all", () => {
  const g = inRoom(10), b = d(g).boss;
  for (let t = 0; t < D.ROAR; t += DT) { Object.assign(g.hero, { x: b.x, y: b.y + 130 }); g.safe = 1; R.step(g, { dir: STILL, sword: true }, DT); }
  assert.eq(b.hits, D.BONKS, "not while it roars");
  const ev = [];
  for (let t = 0; t < 120 && d(g).boss; t += DT) {
    const was = b.state;
    if (was === "dizzy") Object.assign(g.hero, { x: b.x, y: b.y + 130 });
    const now = R.step(g, { dir: STILL, sword: true }, DT);
    if (now.some((e) => e.t === "bonk")) assert.eq(was, "dizzy");
    ev.push(...now);
  }
  assert.eq(ev.filter((e) => e.t === "bonk").map((e) => e.left), [4, 3, 2, 1, 0]);
  assert.eq(ev.filter((e) => e.t === "solved").length, 1);
  assert.eq(R.left(g), 0, "its moths go too");
});

test("Samo leaps and charges, bumps you, and stays in the room", () => {
  const g = inRoom(10), b = d(g).boss, did = new Set();
  let bumps = 0;
  for (let t = 0; t < 40; t += DT) {
    did.add(b.state);
    bumps += R.step(g, { dir: STILL }, DT).filter((e) => e.t === "bump").length;
    assert.ok(b.x >= 290 && b.x <= 1110 && b.y >= 400 && b.y <= 730, "in the room");
  }
  assert.ok(did.has("leap") && did.has("charge") && bumps > 0);
  assert.eq(g.place, "inside");
});
