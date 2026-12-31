// The dungeon in the Great Raru Tree, and Samo (Charlie).
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as D from "../../js/dungeon.js";
import * as I from "../../js/items.js";
import * as O from "../../js/ocarina.js";

const STILL = { x: 0, y: 0 }, DT = 1 / 60;
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function inRoom(n, place = "inside") {
  const g = R.newGame();
  Object.assign(g, { sword: true, tree: { state: "open", line: 4, timer: 0 } });
  Object.assign(g, { cleared: place !== "inside", thanked: place !== "inside" });
  if (place === "upside") g.dungeons.castle.done.fill(true);
  g.dungeons[place].done.fill(true, 0, n);
  R.goInRoom(g, n, "start", place);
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
    const m = g.mobs[g.place].filter((x) => x.state !== "pop").sort((a, b) => near(a, g.hero) - near(b, g.hero))[0];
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
  for (const s of r.statues) for (let i = 0; i < 4 && s.turn !== s.want; i++) { const was = s.turn; walk(g, s, () => s.turn !== was, true); }
  for (const l of r.lamps) walk(g, l, () => l.lit, true);
  for (const b of r.blocks) pushHome(g, b);
  for (let i = 0; i < 12 && r.pots.length && !r.key; i++) { const p = r.pots[0]; walk(g, p, () => !r.pots.includes(p), true); }
  if (r.key) walk(g, r.key, () => r.gotKey);
  // Walk to the opposite side, so your twin gets there.
  for (const s of r.stars) walk(g, D.twin(s), () => s.got);
  if (r.button) walk(g, r.button, () => r.button.down, false, 40);
  if (r.tiles) {
    wait(g, 6, () => r.tiles.show === null);
    for (const i of r.tiles.order) { reach(g, { x: R.PLACES.inside.start.x, y: 535 }); reach(g, r.tiles.spots[i], 30); }
  }
  for (let t = 0; t < 180 && r.boss; t += DT) {
    // Use what you found when its button glows; bonk it while it's dizzy; walk round and round from the hands.
    const go = r.boss.state === "dizzy", round = { x: 700 + Math.cos(t * 1.1) * 330, y: 580 + Math.sin(t * 1.1) * 130 };
    R.step(g, { item: I.itemReady(g), dir: go ? to(g, r.boss) : r.place !== "inside" ? to(g, round) : STILL, sword: true }, DT);
    assert.eq(g.grab, 0, "you can keep away from the hands");
  }
  if (r.chest) {
    assert.notOk(solved(g), "not till you open the chest");
    walk(g, D.CHEST, () => r.chest.open);
    assert.ok(g.items.includes(D.DUNGEONS[r.place].item));
    wait(g, R.HOLD_UP);
  }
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
  assert.eq(said, [R.THANKS_LINE, R.GO_LINE, R.NEXT_LINE], "the tree says thank you, once, and where to go next");
  assert.eq(g.place, "glade");
});

test("a door stays shut until its room is done", () => {
  for (const place of ["inside", "castle", "upside"]) for (let n = 0; n < 10; n++) {
    const g = inRoom(n, place);
    g.safe = 99;
    d(g).time = 1;
    Object.assign(g.hero, { x: 700, y: 300 });
    for (let i = 0; i < 30; i++) { g.hero.x = 700; R.step(g, { dir: { x: 0, y: -1 } }, DT); }
    assert.eq([d(g).room, g.place], [n, place], `room ${n + 1}`);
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
  for (const [n, place] of [[2, "inside"], [8, "inside"], [8, "castle"]]) for (let a = 0; a < 6.28; a += 0.4) {
    const g = inRoom(n, place), [b] = d(g).blocks;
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

test("the tree trunk blows Samo's mind, only while dizzy, five times (Charlie); the sword doesn't", () => {
  const g = inRoom(10), b = d(g).boss;
  for (let t = 0; t < D.ROAR; t += DT) { Object.assign(g.hero, { x: b.x, y: b.y + 130 }); g.safe = 1; R.step(g, { dir: STILL, sword: true, item: true }, DT); }
  assert.eq(b.hits, D.BONKS, "not while it roars");
  const ev = [];
  for (let t = 0; t < 120 && d(g).boss; t += DT) {
    const was = b.state;
    if (was === "dizzy") Object.assign(g.hero, { x: b.x, y: b.y + 130 });
    // Try the sword first: it only tells you what to use.
    const early = was === "dizzy" && b.timer < 0.5, now = R.step(g, { dir: STILL, sword: early, item: !early }, DT);
    if (now.some((e) => e.t === "bonk")) assert.ok(was === "dizzy" && !early);
    ev.push(...now);
  }
  assert.ok(ev.some((e) => e.t === "hint" && e.item === "trunk"));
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

test("dungeons go in order: the castle is shut till Samo is beaten (Charlie)", () => {
  const g = R.newGame();
  Object.assign(g, { place: "pools", sword: false });
  Object.assign(g.hero, { x: 400, y: 1080 });
  walk(g, { x: -999, y: 1080 }, () => g.place === "crag");
  assert.eq(g.place, "crag");
  assert.eq(wait(g, 1), []);
  reach(g, { x: 1000, y: 1240 });
  walk(g, { x: 1000, y: -999 }, () => g.place !== "crag", false, 5);
  assert.eq(g.place, "crag", "shut");
  g.cleared = true;
  walk(g, { x: 1000, y: -999 }, () => g.place !== "crag", false, 5);
  assert.eq([g.place, d(g).room], ["castle", 0]);
  walk(g, { x: 700, y: 9999 }, () => g.place === "crag");
  assert.eq([g.place, g.hero.x], ["crag", 1000]);
  reach(g, { x: 1000, y: 1240 });
  walk(g, { x: 9999, y: 1240 }, () => g.place === "pools");
  assert.eq(g.place, "pools");
});

test("the dark castle: ten rooms, then Squay, then the song takes you outside", () => {
  const g = inRoom(0, "castle");
  for (let n = 0; n <= 10; n++) {
    assert.eq([g.place, d(g).room, solved(g)], ["castle", n, false]);
    solve(g);
    assert.ok(solved(g), `castle room ${n + 1} can be done`);
    if (n < 10) up(g);
  }
  assert.notOk(g.dungeons.inside.done.some((x) => x), "the tree's rooms are its own");
  walk(g, D.STONE, () => g.panel);
  assert.eq(g.panel?.lesson, "out");
  R.sing(g, "out");
  assert.eq([g.place, g.hero.x], ["crag", 1000]);
});

test("Squay's hands: walk off the ring and you're fine; stay and they take you back to the start (Charlie)", () => {
  const g = inRoom(10, "castle");
  d(g).boss.hits = d(g).bonks = 2;
  Object.assign(g.hero, { x: 400, y: 700 });
  const ev = wait(g, 30, () => g.grab > 0);
  assert.ok(ev.some((e) => e.t === "grab"));
  const back = wait(g, 3, () => d(g).room === 0);
  assert.eq(back.filter((e) => e.t === "place").length, 1);
  assert.eq([g.place, d(g).room, solved(g)], ["castle", 0, true], "the start, with every door still open");
  assert.ok(d(g).portal);
  walk(g, D.PORTAL, () => d(g).room === 10);
  assert.eq([d(g).room, d(g).boss.hits], [10, 2], "the magic ring goes straight back, and your bonks still count");
  assert.notOk(d(inRoom(0, "castle")).portal, "no ring before you've met Squay");
});

test("Squay calls helpers, never more than four, and can't be bonked up in the air", () => {
  const g = inRoom(10, "castle"), kinds = new Set();
  let most = 0;
  for (let t = 0; t < 60; t += DT) {
    const b = d(g).boss;
    if (!b || g.place !== "castle" || d(g).room !== 10) break;
    b.hands = [];
    if (b.state !== "dizzy") Object.assign(g.hero, { x: b.x, y: b.y + 120, facing: "up" });
    else Object.assign(g.hero, { x: 200, y: 760 });
    g.safe = 9;
    const ev = R.step(g, { dir: STILL, sword: b.state !== "dizzy" }, DT);
    assert.notOk(ev.some((e) => e.t === "bonk"));
    for (const m of g.mobs.castle) kinds.add(m.kind);
    most = Math.max(most, R.left(g));
  }
  assert.ok(kinds.size >= 2 && most >= 2 && most <= 4, `${kinds.size} kinds, ${most} at once`);
});

test("the upside down dungeon: out of the bottom of the pools, shut till Squay is beaten", () => {
  const g = R.newGame();
  Object.assign(g, { place: "pools", cleared: true });
  Object.assign(g.hero, { x: 1800, y: 2000 });
  walk(g, { x: 1800, y: 9999 }, () => g.place === "swirl");
  assert.eq(g.place, "swirl");
  assert.eq(wait(g, 1), []);
  const door = () => { reach(g, { x: 420, y: 1200 }); reach(g, { x: 1300, y: 1200 }); walk(g, { x: 1300, y: -999 }, () => g.place !== "swirl", false, 5); };
  door();
  assert.eq(g.place, "swirl", "shut");
  g.dungeons.castle.done[D.BOSS_ROOM] = true;
  door();
  assert.eq([g.place, d(g).room], ["upside", 0]);
  walk(g, { x: 700, y: 9999 }, () => g.place === "swirl");
  assert.eq([g.place, g.hero.x], ["swirl", 1300]);
  reach(g, { x: 1300, y: 1200 }); reach(g, { x: 420, y: 1200 });
  walk(g, { x: 420, y: -999 }, () => g.place === "pools");
  assert.eq([g.place, g.hero.x], ["pools", 1800]);
});

test("upside down: ten rooms, then Braino, then the song takes you outside (Charlie)", () => {
  const g = inRoom(0, "upside");
  for (let n = 0; n <= 10; n++) {
    assert.eq([g.place, d(g).room, solved(g)], ["upside", n, false]);
    solve(g);
    assert.ok(solved(g), `upside down room ${n + 1} can be done`);
    if (n < 10) up(g);
  }
  walk(g, D.STONE, () => g.panel);
  assert.eq(g.panel?.lesson, "out");
  R.sing(g, "out");
  assert.eq([g.place, g.hero.x], ["swirl", 1300]);
});

test("your upside down twin goes the other way, and only it gets the stars", () => {
  const g = inRoom(3, "upside"), [s] = d(g).stars, was = D.twin(g.hero);
  R.step(g, { dir: { x: 1, y: 0 } }, DT);
  assert.lt(D.twin(g.hero).x, was.x);
  walk(g, s, () => near(g.hero, s) < 10);
  assert.notOk(s.got, "not you");
  walk(g, D.twin(s), () => s.got);
  assert.ok(s.got);
});

test("Braino bonks you with its brain, sends its hands, looks about, and goes round again", () => {
  const g = inRoom(10, "upside"), b = d(g).boss, did = new Set(), ev = [];
  for (let t = 0; t < 20 && !(b.state === "aim" && did.has("look")); t += DT) {
    did.add(b.state);
    b.hands = [];
    ev.push(...R.step(g, { dir: STILL, sword: true }, DT));
    assert.ok(b.x >= 290 && b.x <= 1110 && b.y >= 390 && b.y <= 730, "in the room");
  }
  assert.eq([...did], ["roar", "aim", "leap", "flipped", "home", "hands", "look"]);
  assert.ok(ev.some((e) => e.t === "bump"));
  assert.eq([ev.filter((e) => e.t === "stomp").length, b.hits, b.state], [2, D.BONKS, "aim"], "the sword alone does nothing");
});

test("Braino's hands take you back to the start, and it remembers its bonks (Charlie)", () => {
  const g = inRoom(10, "upside");
  d(g).boss.hits = d(g).bonks = 3;
  const ev = wait(g, 30, () => g.grab > 0);
  assert.eq(ev.filter((e) => e.t === "grab").map((e) => e.kind), ["braino"]);
  wait(g, 3, () => d(g).room === 0);
  assert.eq([g.place, d(g).room, d(g).portal], ["upside", 0, true]);
  walk(g, D.PORTAL, () => d(g).room === 10);
  assert.eq([d(g).room, d(g).boss.kind, d(g).boss.hits], [10, "braino", 3]);
});

test("Braino's brain bonk: in the ring it bumps you, outside it you're fine", () => {
  for (const [dx, dy, hit] of [[135, 0, true], [165, 0, false], [0, -118, false]]) {
    const g = inRoom(10, "upside"), b = d(g).boss;
    Object.assign(g.hero, { x: 600, y: 600 });
    wait(g, 10, () => b.state === "leap");
    Object.assign(g.hero, { x: b.to.x + dx, y: b.to.y + dy });
    const ev = wait(g, 2, () => b.state === "flipped");
    assert.eq([ev.some((e) => e.t === "stomp"), ev.some((e) => e.t === "bump")], [true, hit], `${dx},${dy}`);
  }
});

test("testing rings: each skips to its dungeon, with the ones before it done", () => {
  R.SKIPS.forEach(({ to: place, x, y }, n) => {
    const g = R.newGame();
    walk(g, { x, y }, () => g.place !== "glade", false, 5);
    assert.eq([g.place, d(g).room, solved(g), g.sword, g.cleared], [place, 0, false, true, n > 0]);
    assert.eq(R.SKIPS.map((s) => g.dungeons[s.to].done[10]), [n > 0, n > 1, false]);
    // Out, and back in by its own door.
    walk(g, { x: 700, y: 9999 }, () => g.place !== place);
    assert.eq(g.place, D.DUNGEONS[place].out);
    assert.eq(wait(g, 1), [], "nothing else starts");
    walk(g, { x: g.hero.x, y: -999 }, () => g.place === place, false, 5);
    assert.eq(g.place, place);
  });
});

test("an arrow shuts Squay's open eyes and brings it down; then the sword bonks it (Charlie)", () => {
  const g = inRoom(10, "castle"), b = d(g).boss;
  g.safe = 999;
  const shoot = () => { const ev = R.step(g, { dir: STILL, item: true }, DT); for (let i = 0; i < 90 && g.shot; i++) { b.hands = []; ev.push(...R.step(g, { dir: STILL }, DT)); } return ev.map((e) => e.t); };
  assert.eq(g.item, "bow");
  wait(g, 9, () => b.state === "call");
  assert.ok(shoot().includes("clang"), "its eyes are shut");
  assert.eq(b.hits, 5);
  wait(g, 9, () => b.state === "hands");
  assert.ok(I.itemReady(g));
  assert.ok(shoot().includes("got"));
  assert.eq([b.state, b.hits], ["dizzy", 5], "the arrow alone isn't a bonk");
  const ev = walk(g, b, () => b.state !== "dizzy", true);
  assert.eq(ev.filter((e) => e.t === "bonk").map((e) => e.left), [4]);
  // Left alone, its eyes never shut by themselves.
  for (let t = 0; t < 25; t += DT) { b.hands = []; R.step(g, { dir: STILL, sword: true }, DT); assert.ok(b.state !== "dizzy"); }
});

test("the long shot hooks Braino's brain and pulls it in for the sword (Charlie)", () => {
  const g = inRoom(10, "upside"), b = d(g).boss;
  g.safe = 999;
  assert.eq(g.item, "hook");
  wait(g, 9, () => b.state === "aim");
  R.step(g, { dir: STILL, item: true }, DT);
  const x = g.hero.x;
  let ev = [];
  for (let i = 0; i < 200 && g.shot; i++) ev.push(...R.step(g, { dir: { x: 1, y: 0 } }, DT));
  assert.eq(g.hero.x, x, "you stand still while it's out");
  assert.ok(!ev.some((e) => e.t === "got") && !g.shot, "not while it's thinking, and the hook comes back");
  wait(g, 20, () => { b.hands = []; return b.state === "look"; });
  Object.assign(g.hero, { x: 700, y: 760 });
  ev = R.step(g, { dir: STILL, item: true }, DT);
  for (let i = 0; i < 200 && g.shot; i++) ev.push(...R.step(g, { dir: STILL }, DT));
  assert.ok(ev.some((e) => e.t === "got"));
  assert.eq([b.state, b.hits], ["dizzy", 5]);
  assert.lt(near(b, g.hero), D.BOSS_REACH);
  assert.eq(R.step(g, { dir: STILL, sword: true }, DT).filter((e) => e.t === "bonk").map((e) => e.left), [4]);
});

test("no item, no button; and they work on ordinary baddies too", () => {
  const g = R.newGame();
  g.sword = true;
  assert.eq(g.item, null);
  assert.eq(R.step(g, { dir: STILL, item: true }, DT), []);
  for (const [place, n] of [["castle", 7], ["upside", 6]]) {
    const h = inRoom(n, place), all = R.left(h);
    h.safe = 999;
    if (place === "upside") d(h).pots = [];
    for (let t = 0; t < 60 && R.left(h) === all; t += DT) R.step(h, { dir: { x: 0, y: -0.01 }, item: true }, DT);
    assert.lt(R.left(h), all, place);
  }
  const s = inRoom(5, "inside");
  s.mobs.inside = [{ ...s.mobs.pools[0], x: s.hero.x, y: s.hero.y - 100, state: "chase" }];
  assert.eq(R.step(s, { dir: STILL, item: true }, DT)[0].t, "toot");
  wait(s, 0.3);
  assert.lt(s.mobs.inside[0].y, s.hero.y - 180, "blown away");
});
