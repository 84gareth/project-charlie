// Charlie's start: find the sword, talk to the great tree, go inside it.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import { KINDS, newMob, HITS } from "../../js/mobs.js";
import { buttons, buttonAt } from "../../js/controls.js";

const STILL = { x: 0, y: 0 };
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function wait(g, seconds, input = {}, done = () => false) {
  const ev = [];
  for (let t = 0; t < seconds && !done(); t += 1 / 60) ev.push(...R.step(g, { dir: STILL, ...input }, 1 / 60).map((e) => e.t));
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
// Fight whatever's here: walk at the nearest baddie, swinging when close.
// Gives up after 60 seconds.
function battle(g) {
  const ev = [];
  for (let t = 0; t < 60 && R.left(g) > 0; t += 1 / 60) {
    const m = g.mobs[g.place].filter((x) => x.state !== "pop").sort((a, b) => near(a, g.hero) - near(b, g.hero))[0], d = near(m, g.hero) || 1;
    ev.push(...R.step(g, { dir: { x: (m.x - g.hero.x) / d, y: (m.y - g.hero.y) / d }, sword: d < 115 }, 1 / 60).map((e) => e.t));
  }
  return ev;
}
// Talk, beat the ones outside, and the door is open.
function openDoor(g) {
  const ev = wait(g, 25, {}, () => g.tree.state === "fighting");
  ev.push(...battle(g), ...wait(g, 12));
  return ev;
}
const withSword = () => { const g = R.newGame(); g.sword = true; Object.assign(g.hero, { x: R.TREE.x, y: R.TREE.y + 60 }); return g; };

test("the whole start, in Charlie's order: sword, talk, go inside", () => {
  const g = R.newGame(), ev = [];
  ev.push(...walk(g, R.SWORD_AT, () => g.sword));
  assert.ok(g.sword, "found the sword");
  ev.push(...walk(g, { x: R.TREE.x, y: R.TREE.y + 100 }, () => g.tree.state === "talking"));
  ev.push(...openDoor(g));
  assert.eq(g.tree.state, "open");
  ev.push(...walk(g, R.TREE, () => g.place === "inside"));
  assert.eq(g.place, "inside");
  assert.eq(ev.filter((t) => t === "beaten").length, R.OUTSIDE.length);
  assert.eq(ev.filter((t) => !["hit", "beaten", "bump", "swing"].includes(t)),
    ["sword", "line", "line", "line", "line", "burst", "line", "open", "place"]);
});

test("baddies jump out of the tree and its door shuts: beat them all to go in", () => {
  const g = withSword();
  wait(g, 25, {}, () => g.tree.state === "burst");
  assert.eq(g.mobs.glade.length, R.OUTSIDE.length);
  for (const m of g.mobs.glade) assert.lt(near(m, R.TREE), 40, "out of its door");
  wait(g, 8, {}, () => g.tree.state === "fighting");
  g.mobs.glade.splice(1);
  for (let t = 0; t < 4; t += 1 / 60) { g.hero.x = R.TREE.x; R.step(g, { dir: { x: 0, y: -1 } }, 1 / 60); }
  assert.eq([g.place, g.tree.state], ["glade", "fighting"]);
  battle(g);
  wait(g, 12);
  assert.eq(g.tree.state, "open");
});

test("only the sword beats a baddie, and one swing counts once", () => {
  const g = withSword();
  g.tree.state = "fighting";
  Object.assign(g.hero, { x: 1000, y: 1300, facing: "right" });
  g.mobs.glade = [newMob(1080, 1300)];
  const [m] = g.mobs.glade;
  wait(g, 5);
  assert.eq(m.hits, HITS, "bumping it does nothing");
  Object.assign(m, { x: g.hero.x + 80, y: g.hero.y, state: "rest", timer: 0 });
  g.hero.facing = "right";
  R.step(g, { dir: STILL, sword: true }, 1 / 60);
  wait(g, R.SWING);
  assert.eq(m.hits, HITS - 1);
  Object.assign(m, { x: g.hero.x - 100, y: g.hero.y, state: "rest", timer: 0 });
  R.step(g, { dir: STILL, sword: true }, 1 / 60);
  assert.eq(m.hits, HITS - 1, "not behind your back");
});

test("a bump knocks you back but you lose nothing, and you get a moment's peace", () => {
  const g = withSword();
  g.tree.state = "fighting";
  Object.assign(g.hero, { x: 1000, y: 1300 });
  g.mobs.glade = [newMob(1060, 1300), newMob(1000, 1370), newMob(930, 1300)];
  const ev = wait(g, 10);
  const bumps = ev.filter((t) => t === "bump").length;
  assert.ok(bumps >= 1 && bumps <= 10 / R.SAFE + 1, `${bumps} bumps`);
  assert.ok(g.sword);
});

test("the pools are full of baddies: they wait till you're near, and you can beat them all (Charlie)", () => {
  const g = R.newGame();
  g.place = "pools";
  Object.assign(g.hero, R.PLACES.pools.start);
  assert.ok(R.left(g) >= 20, "a lot");
  for (const m of R.IN_POOLS) {
    assert.gt(near(m, R.PLACES.pools.start), R.SIGHT, "none at the way in");
    const p = { ...m };
    R.keepIn("pools", p);
    assert.eq(p, m, "none stuck in a tree");
  }
  Object.assign(g.hero, { x: 1250, y: 900 });
  assert.eq(wait(g, 3), [], "they leave you be while you've no sword");
  g.sword = true;
  Object.assign(g.hero, R.PLACES.pools.start);
  wait(g, 3);
  assert.ok(g.mobs.pools.every((m) => m.state === "wait"), "too far off to see you");
  const ev = [];
  for (let i = 0; i < 8 && R.left(g); i++) ev.push(...battle(g));
  ev.push(...wait(g, 1));
  assert.eq(ev.filter((t) => t === "beaten").length, R.IN_POOLS.length);
  assert.eq(ev.filter((t) => t === "won").length, 1);
  R.sing(g, "tree");
  assert.eq(g.place, "glade", "the tree song takes you back to the forest");
  assert.eq(g.mobs.pools, [], "and they stay beaten");
});

test("leave the pools and the ones left go back to waiting", () => {
  const g = R.newGame();
  Object.assign(g, { place: "pools", sword: true });
  Object.assign(g.hero, { x: 1250, y: 720 });
  wait(g, 2);
  assert.ok(g.mobs.pools.some((m) => m.state !== "wait"));
  Object.assign(g.hero, R.PLACES.pools.start);
  walk(g, { x: 9999, y: 1080 }, () => g.place === "field");
  walk(g, { x: -9999, y: 980 }, () => g.place === "pools");
  assert.ok(g.mobs.pools.every((m) => m.state === "wait" && near(m, m.spot) === 0));
});

test("no baddies where you learn the songs (Charlie)", () => {
  const g = R.newGame();
  Object.assign(g, { place: "field", sword: true });
  assert.eq([R.left(g), wait(g, 1)], [0, []]);
});

test("Charlie's map: forest, up to the field, right to the castle, down to the town, and all the way back", () => {
  const g = R.newGame(), go = (x, y, to) => {
    walk(g, { x, y }, () => g.place === to);
    assert.eq(g.place, to);
    assert.eq(wait(g, 1), [], "and you stay there");
    assert.eq(g.place, to);
  };
  const via = (x, y) => { walk(g, { x, y }, () => near(g.hero, { x, y }) < 20); assert.lt(near(g.hero, { x, y }), 20, `to ${x},${y}`); };
  via(1200, 1160); via(1700, 1160); via(1980, 1090);
  go(1990, -999, "field");
  via(1640, 1400); via(1640, 860); via(2100, 870); via(2450, 1060);
  go(9999, 1060, "east");
  via(2050, 1200);
  go(2050, -999, "hall");
  go(700, 9999, "east");
  assert.lt(near(g.hero, R.CASTLE_DOOR), 150, "out by the castle door");
  via(2050, 1200); via(1100, 1200);
  go(1100, 9999, "town");
  go(760, -999, "east");
  via(1100, 1200);
  go(-999, 1200, "field");
  via(2450, 1060); via(2100, 870); via(1640, 860); via(1000, 860); via(600, 980);
  go(-999, 980, "pools");
  go(9999, 1080, "field");
  via(600, 980); via(1000, 860); via(1360, 860); via(1360, 1400); via(1500, 1500);
  go(1500, 9999, "glade");
});

test("Princess Merrow, Singla and Raru each say hello once as you come up (Charlie)", () => {
  const g = R.newGame();
  g.place = "hall";
  for (const p of R.PEOPLE) {
    Object.assign(g.hero, R.PLACES.hall.start);
    assert.eq(wait(g, 0.2), []);
    const ev = [];
    for (let t = 0; t < 3; t += 1 / 60) ev.push(...R.step(g, { dir: { x: (p.x - g.hero.x) / near(p, g.hero), y: (p.y - g.hero.y) / near(p, g.hero) } }, 1 / 60));
    assert.eq(ev, [{ t: "hello", who: p.id }]);
    assert.gt(near(p, g.hero), 20, "you can't walk through them");
  }
});

test("Garanu's gate is shut: it says so once, and you stay in the town", () => {
  const g = R.newGame();
  g.place = "town";
  const push = () => { Object.assign(g.hero, { x: R.GARANU_GATE.x, y: 850 }); return wait(g, 2, { dir: { x: 0, y: -1 } }); };
  assert.eq(push(), ["shut"]);
  assert.eq(push(), []);
  Object.assign(g.hero, { x: 1500, y: 1700 });
  wait(g, 0.1);
  assert.eq(push(), ["shut"], "again once you've been away");
  assert.eq(g.place, "town");
});

test("into the puddles, but never the swimming pools (Charlie)", () => {
  const go = (to) => {
    const g = R.newGame();
    Object.assign(g, { place: "pools" });
    Object.assign(g.hero, { x: to.x, y: to.y + to.ry + 90 });
    let wet = false;
    for (let t = 0; t < 2; t += 1 / 60) { R.step(g, { dir: { x: 0, y: -1 } }, 1 / 60); wet = wet || Math.hypot((g.hero.x - to.x) / to.rx, (g.hero.y - to.y) / to.ry) < 0.9; }
    return wet;
  };
  for (const p of R.PUDDLES) assert.ok(go(p), `puddle at ${p.x}`);
  const pools = R.POOLS_SOLID.filter((s) => s.kind === "pool");
  assert.ok(pools.length >= 3);
  for (const p of pools) assert.notOk(go(p), `pool at ${p.x}`);
});

test("pool baddies come in different shapes, each shouts its own thing, and they get round a pool", () => {
  assert.eq(new Set(R.IN_POOLS.map((m) => m.kind)).size, 4);
  assert.eq(new Set(Object.values(KINDS).map((k) => k.hello)).size, 4);
  assert.eq(new Set(Object.values(KINDS).map((k) => k.pitch)).size, 4);
  const p = R.POOLS_SOLID[2], g = R.newGame();
  Object.assign(g, { place: "pools", sword: true });
  for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
    Object.assign(g.hero, { x: p.x + dx * (p.rx + 50), y: p.y + dy * (p.ry + 50) });
    g.mobs.pools = [{ ...newMob(p.x - dx * (p.rx + 20), p.y - dy * (p.ry + 20)), kind: "star", state: "wait" }];
    Object.assign(g, { safe: 0, knock: { x: 0, y: 0, t: 0 } });
    const seen = R.step(g, { dir: STILL }, 1 / 60);
    if (dy) assert.eq(seen, [{ t: "shout", kind: "star" }]);
    else g.mobs.pools[0].state = "chase";
    assert.ok(wait(g, 12).includes("bump"), `round it from ${dx},${dy}`);
  }
});

test("baddies always find you, even from behind the tree", () => {
  for (const [mx, hx] of [[1560, 840], [840, 1560]]) {
    const g = withSword();
    g.tree.state = "fighting";
    Object.assign(g.hero, { x: hx, y: 850 });
    g.mobs.glade = [newMob(mx, 850)];
    assert.ok(wait(g, 15).includes("bump"), `from ${mx} to ${hx}`);
  }
});

test("leave the tree and come back: beaten ones stay beaten", () => {
  const g = withSword();
  g.tree.state = "open";
  walk(g, R.TREE, () => g.place === "inside");
  battle(g);
  wait(g, 1);
  walk(g, { x: 700, y: 2000 }, () => g.place === "glade");
  assert.eq(g.place, "glade");
  wait(g, 1);
  walk(g, R.TREE, () => g.place === "inside");
  assert.eq(R.left(g), 0);
  assert.notOk(g.cleared);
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
  assert.eq(g.tree.state, "fighting");
});

test("the sword button hurries the talk on, one line for each press", () => {
  const g = withSword();
  wait(g, 0.1);
  for (let n = 0; n <= R.BURST_LINE; n++) {
    assert.eq(g.tree.line, n);
    wait(g, R.HURRY + 0.1);
    R.step(g, { dir: STILL, sword: true }, 1 / 60);
  }
  assert.eq(g.tree.state, "burst");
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
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const [s, i] = buttons(w, h, true, true);
    assert.ok(i.r >= 60 && Math.hypot(s.x - i.x, s.y - i.y) > (s.r + i.r) * 1.15, "big, and well apart");
    assert.eq(buttonAt([s, i], i), "item");
  }
});

test("in and out of the tree as often as you like, and it doesn't pull you back", () => {
  const g = withSword();
  g.tree.state = "open";
  g.dungeon.done[0] = true;
  for (let i = 0; i < 3; i++) {
    walk(g, R.TREE, () => g.place === "inside");
    assert.eq(wait(g, 1), [], "you stay in");
    walk(g, { x: 700, y: 2000 }, () => g.place === "glade");
    assert.eq(g.place, "glade");
    assert.eq(wait(g, 1), [], "you stay out, and it doesn't start talking again");
  }
});

test("you can't walk out of a place or through the tree", () => {
  for (const place of ["glade", "inside", "field", "pools", "east", "town", "hall", "crag", "swirl"]) for (let a = 0; a < 6.28; a += 0.3) {
    const g = R.newGame();
    g.place = place;
    Object.assign(g.hero, R.PLACES[place].start);
    for (let t = 0; t < 12 && g.place === place; t += 1 / 60) {
      R.step(g, { dir: { x: Math.cos(a), y: Math.sin(a) } }, 1 / 60);
      const h = g.hero, p = R.PLACES[g.place];
      assert.ok(h.x > 0 && h.x < p.w && h.y > 0 && h.y < p.h);
      if (!g.place.match(/inside|castle|upside/)) for (const s of { glade: R.SOLID, field: R.FIELD_SOLID, pools: R.POOLS_SOLID, east: R.EAST_SOLID, town: R.TOWN_SOLID, hall: [], crag: R.CRAG_SOLID, swirl: R.SWIRL_SOLID }[g.place]) assert.ok(Math.hypot((h.x - s.x) / s.rx, (h.y - s.y) / s.ry) > 0.99, s.kind);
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
