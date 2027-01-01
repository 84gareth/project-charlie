// The Legend of Merrow: the rules, with no page in sight. Charlie's start:
// "First you find the sword, then you talk to the great tree, then you go
// inside it." Then: baddies come out of the tree (mobs.js), and inside it is
// a dungeon, with Samo at the end (dungeon.js).
//
// step(game, input, dt) moves everything on and returns what happened:
//   sword    you found the sword
//   swing    you swung it
//   line     the tree starts saying LINES[n]
//   open     its door opens
//   burst    baddies jump out of it
//   hit      your sword hit a baddie; beaten: and that finished it
//   shout    a baddie of that `kind` saw you
//   won      that was the last baddie in the pools
//   bump     a baddie bumped you back (you lose nothing)
//   ocarina  you found the fairy ocarina
//   note     a singing stone plays you note n (ocarina.js)
//   click    a lamp, block, or key in the dungeon did its job
//   smash    a pot broke
//   solved   that room's done, and its door opens
//   stomp    a boss landed; bonk: you bonked it, `left` to go
//   grab     a boss's hands got you; portal: you stepped in the magic ring
//   item     you found a dungeon's item in its chest (items.js); toot: you blew
//            the trunk; shoot: off went an arrow or the hook; got: right in the
//            boss's eyes, or brain; clang: not now; hint: use the `item`
//   place    you walked into g.place ("glade", "inside", "field",
//            "pools", "east", "town", "hall", "crag", "castle", "swirl" or "upside")
//   hello    somebody (`who`, in PEOPLE) says hello; shut: you tried Garanu's gate

import { KINDS, newMob, stepMob, canHit, inReach, strike, knockBack, HOP, BUMP, POP } from "./mobs.js";
import { ROOMS, FLOOR, DOOR_X, DUNGEONS, BOSS_ROOM, newDungeon, enterRoom, stepDungeon, roomSolid } from "./dungeon.js";
import { stepItems, hooking } from "./items.js";
import { SONGS, openOcarina, stepOcarina } from "./ocarina.js";

// ─── Places ───────────────────────────────────────────────────────────────
// Charlie's map of Ziregard (2027-01-01): the field at the top left, more of it
// at the top right with Ziregard Castle, Raru's forest at the bottom left, and
// Ziregard Castle Town at the bottom right, with Garanu's castle at its side.
// The pools, with the other two dungeons, aren't on it: they're off to the left.
export const PLACES = {
  // The glade round the Great Raru Tree.
  glade: { w: 2400, h: 1800, start: { x: 1200, y: 1480 }, back: { x: 1200, y: 1080 }, gate: { x: 1990, y: 890 } },
  // The dungeon inside it: every room is this big.
  inside: { w: 1400, h: 900, start: { x: DOOR_X, y: 710 }, top: { x: DOOR_X, y: 345 } },
  // Ziregard Field, above Raru's forest; and the rest of it, by the castle.
  field: { w: 3000, h: 1900, start: { x: 1500, y: 1670 }, east: { x: 2740, y: 1060 }, west: { x: 260, y: 980 } },
  east: { w: 3000, h: 1800, start: { x: 260, y: 1200 }, south: { x: 1100, y: 1560 }, back: { x: 2050, y: 860 } },
  // To the left of it: full of fields, with puddles and swimming pools.
  pools: { w: 3600, h: 2400, start: { x: 3370, y: 1080 }, west: { x: 230, y: 1080 }, south: { x: 1800, y: 2160 } },
  // Where up is down, with the third dungeon: Charlie drew it at the bottom of
  // his map.
  swirl: { w: 2200, h: 1700, start: { x: 420, y: 870 }, back: { x: 1300, y: 890 } },
  upside: { w: 1400, h: 900, start: { x: DOOR_X, y: 710 }, top: { x: DOOR_X, y: 345 } },
  // The dark rocks with the second dungeon, a castle, on top; and its rooms.
  crag: { w: 2200, h: 1700, start: { x: 1960, y: 1240 }, back: { x: 1000, y: 890 } },
  castle: { w: 1400, h: 900, start: { x: DOOR_X, y: 710 }, top: { x: DOOR_X, y: 345 } },
  // Ziregard Castle Town; and the hall inside Ziregard Castle.
  town: { w: 3000, h: 2200, start: { x: 760, y: 870 } },
  hall: { w: 1400, h: 960, start: { x: 700, y: 760 } },
};
export const WALK = { x: 150, y: 800, w: 2100, h: 870 };        // the glade's grass
export const TREE = { x: 1200, y: 960 };                        // the foot of the Raru Tree
export const SWORD_AT = { x: 340, y: 1250 };
// FOR TESTING, to take out later (Gareth): numbered magic rings by the start
// that skip straight into each dungeon. Remove: this, `skipTo`, its line in
// step(), drawSkips in art.js (and its call in main.js), and its tests.
export const SKIPS = [{ x: 1350, y: 1515, to: "inside" }, { x: 1480, y: 1430, to: "castle" }, { x: 1560, y: 1300, to: "upside" }];
export const SKIP_REACH = 50;
// Things you walk round, as ovals.
export const SOLID = [
  { x: 1200, y: 870, rx: 340, ry: 100, kind: "raru" },
  { x: 640, y: 900, rx: 60, ry: 34, kind: "tree" },
  { x: 1730, y: 930, rx: 60, ry: 34, kind: "tree" },
  { x: 760, y: 1560, rx: 60, ry: 34, kind: "tree" },
  { x: 1700, y: 1480, rx: 60, ry: 34, kind: "tree" },
  { x: 2200, y: 1200, rx: 60, ry: 34, kind: "tree" },
  { x: 560, y: 1080, rx: 62, ry: 36, kind: "rock" },
  { x: 1880, y: 1400, rx: 62, ry: 36, kind: "rock" },
];

// The field: its grass, what you find there, and what you walk round.
export const FIELD = { x: 150, y: 300, w: 2700, h: 1470 };
export const OCARINA_AT = { x: 1500, y: 800 };
export const STONES = [[760, 640], [2240, 640], [500, 1180], [2560, 1240], [1040, 1540], [1960, 1540], [1500, 1260]]
  .map(([x, y], i) => ({ x, y, song: SONGS[i].id }));
export const STONE_REACH = 105;    // this close and a stone teaches you
export const FIELD_SOLID = [
  { x: 2000, y: 1040, rx: 190, ry: 85, kind: "pond" },
  { x: 1100, y: 1100, rx: 60, ry: 34, kind: "tree" },
  { x: 350, y: 850, rx: 60, ry: 34, kind: "tree" },
  { x: 2650, y: 900, rx: 60, ry: 34, kind: "tree" },
  { x: 1240, y: 1400, rx: 60, ry: 34, kind: "tree" },
  { ...OCARINA_AT, rx: 60, ry: 26, kind: "stump" },
  ...STONES.map((s) => ({ x: s.x, y: s.y, rx: 66, ry: 30, kind: "stone" })),
];

// The pools (Charlie): "a whole new area that is full of fields, and it has got
// puddles in it and swimming pools in it. But you can't go in the swimming
// pools. You can only go in the puddles."
export const POOLS = { x: 150, y: 300, w: 3300, h: 1950 };
export const POOLS_SOLID = [
  ...[[800, 800, 250, 120], [2800, 800, 250, 120], [1800, 1250, 300, 140], [800, 1800, 250, 120], [2850, 1800, 250, 120]]
    .map(([x, y, rx, ry]) => ({ x, y, rx, ry, kind: "pool" })),
  ...[[380, 560], [3200, 560], [1180, 1560], [2440, 1560]].map(([x, y]) => ({ x, y, rx: 60, ry: 34, kind: "tree" })),
];
export const PUDDLES = [[1420, 680, 120, 48], [2240, 640, 135, 52], [1230, 1240, 140, 55], [2430, 1230, 125, 50], [1520, 1800, 135, 52],
  [2130, 1830, 145, 56], [400, 1300, 125, 50], [3200, 1360, 130, 52], [1800, 2100, 155, 58]].map(([x, y, rx, ry]) => ({ x, y, rx, ry }));
export const puddleAt = (p) => PUDDLES.find((q) => Math.hypot((p.x - q.x) / q.rx, (p.y - q.y) / q.ry) <= 1);

// The field's other half: Ziregard Castle stands on the right.
export const EAST = { x: 150, y: 760, w: 2700, h: 890 };
export const CASTLE_DOOR = { x: 2050, y: EAST.y };
export const EAST_SOLID = [
  { x: 560, y: 1470, rx: 180, ry: 80, kind: "pond" },
  ...[[820, 970], [1400, 1000], [1560, 1480], [2620, 1380]].map(([x, y]) => ({ x, y, rx: 60, ry: 34, kind: "tree" })),
];

// Ziregard Castle Town (Charlie): houses, a fountain, and at the side,
// Garanu's castle. Its gate stays shut till Charlie says who Garanu is.
export const TOWN = { x: 150, y: 760, w: 2700, h: 1290 };
export const GARANU_GATE = { x: 2240, y: TOWN.y };
export const TOWN_SOLID = [
  { x: 1500, y: 1400, rx: 150, ry: 72, kind: "fountain" },
  ...[[520, 1100], [1000, 1060], [2000, 1060], [2480, 1100], [520, 1760], [1010, 1820], [1990, 1820], [2480, 1760]]
    .map(([x, y]) => ({ x, y, rx: 145, ry: 62, kind: "house" })),
];
export const HALL = { x: 150, y: 420, w: 1100, h: 420 };
// Who lives in Ziregard Castle (Charlie): the princess, Singla, and Raru.
export const PEOPLE = [{ id: "merrow", x: 700, y: 500 }, { id: "singla", x: 450, y: 560 }, { id: "raru", x: 950, y: 560 }];
export const HELLO_REACH = 130;

// "There has to be 2 castles, because one castle has to be a dungeon and
// another one has to be in the town" (Charlie). Shut till Samo is beaten:
// "you have to do the dungeons in order".
export const CRAG = { x: 150, y: 780, w: 1900, h: 770 };
export const CRAG_DOOR = { x: 1000, y: CRAG.y };
export const CRAG_SOLID = [[420, 1010], [1560, 1000], [480, 1400], [1380, 1440], [760, 1180]].map(([x, y]) => ({ x, y, rx: 66, ry: 34, kind: "crystal" }));

// The upside down dungeon's outside: you walk on the sky, and the grass and
// the trees hang down from the top. Shut till Squay is beaten.
export const SWIRL = { x: 150, y: 780, w: 1900, h: 770 };
export const SWIRL_DOOR = { x: 1300, y: SWIRL.y };
export const SWIRL_SOLID = [[760, 1010], [1800, 1020], [480, 1360], [1700, 1400], [1060, 1330]].map(([x, y]) => ({ x, y, rx: 78, ry: 36, kind: "roots" }));
export const squayBeaten = (g) => g.dungeons.castle.done[BOSS_ROOM];

const LAND = { crag: [CRAG_SOLID, CRAG], castle: [[], FLOOR], swirl: [SWIRL_SOLID, SWIRL], upside: [[], FLOOR], east: [EAST_SOLID, EAST], town: [TOWN_SOLID, TOWN], hall: [PEOPLE.map((p) => ({ ...p, rx: 50, ry: 26 })), HALL], inside: [[], FLOOR], glade: [SOLID, WALK], field: [FIELD_SOLID, FIELD], pools: [POOLS_SOLID, POOLS] };
const GAP = 95;                    // half the width of the way in and out

// ─── The hero ─────────────────────────────────────────────────────────────
export const SPEED = 330;
export const SWORD_REACH = 95;     // walk this close and you find it
export const HOLD_UP = 1.8;        // seconds holding it up high, hooray
export const SWING = 0.32;         // seconds for one swing

// ─── The tree ─────────────────────────────────────────────────────────────
export const TALK_REACH = 130;     // how close to its door it notices you
export const HURRY = 1.2;          // a line can't be hurried on before this
export const DOOR_OPENS = 1.2;     // seconds
export const DOOR_WIDE = 75;
// What it says, each with a picture, so nobody has to read.
export const LINES = [
  { text: "Ho ho ho! Hello, little hero.", pic: "tree" },
  { text: "I am the Great Raru Tree.", pic: "tree" },
  { text: "You found the sword! Well done.", pic: "sword" },
  { text: "Oh no! Baddies are in my tummy! Here they come!", pic: "baddie" },
  // Once you've beaten the ones outside.
  { text: "Hooray! But big Samo is inside me. Come in and help me!", pic: "door" },
  // Once you've beaten Samo and come out.
  { text: "You did it! Samo is gone. Thank you, little hero!", pic: "tree" },
  { text: "Now go out of my forest. Find the fairy ocarina!", pic: "ocarina" },
  { text: "Then find the dark castle, past the swimming pools. Beat Squay!", pic: "castle" },
];
export const BURST_LINE = 3, COME_IN_LINE = 4, THANKS_LINE = 5, GO_LINE = 6, NEXT_LINE = 7;
// About how long a line takes to say.
export const lineSeconds = (n) => 1.2 + LINES[n].text.length * 0.065;

// ─── The baddies ──────────────────────────────────────────────────────────
// Where the ones from the tree land.
export const OUTSIDE = [{ x: 960, y: 1130 }, { x: 1440, y: 1130 }, { x: 1010, y: 1330 }, { x: 1390, y: 1330 }];
// The ones in the pools, in gangs of three, a different shape each gang
// (mobs.js). Each waits till you come near with your sword, so they don't all
// come at once.
const GANGS = [[800, 1180], [2800, 1180], [1250, 920], [2350, 920], [1800, 1560], [1300, 2020], [2400, 2040]];
export const IN_POOLS = GANGS.flatMap(([x, y], i) => [[x, y - 60], [x - 70, y + 50], [x + 70, y + 50]]
  .map(([a, b]) => ({ x: a, y: b, kind: Object.keys(KINDS)[i % 4] })));
export const SIGHT = 430;
const EVERY = 0.45;               // seconds between one jumping out and the next
export const BURST = OUTSIDE.length * EVERY + HOP;
export { SAFE } from "./mobs.js";
export const left = (g) => g.mobs[g.place].filter((m) => m.state !== "pop").length;

export function newGame() {
  const g = {
    place: "glade",
    hero: { ...PLACES.glade.start, facing: "up", moving: false },
    sword: false,
    holdUp: 0,     // seconds left of holding the sword up
    swing: 0,      // seconds left of a swing
    swings: 0,     // how many you've done
    knock: { x: 0, y: 0, t: 0 },
    safe: 0,
    mobs: { glade: [], inside: [], field: [], east: [], town: [], hall: [], crag: [], castle: [], swirl: [], upside: [],
      pools: IN_POOLS.map((m) => ({ ...newMob(m.x, m.y), kind: m.kind, state: "wait" })) },
    dungeons: { inside: newDungeon("inside"), castle: newDungeon("castle"), upside: newDungeon("upside") },
    dungeon: null,    // the one you're in, or were in last
    items: [],        // what you've found in the dungeons
    item: null,       // the one in your hands
    using: 0,
    shot: null,       // an arrow or the hook, flying
    grab: 0,          // seconds left of being carried off by a hand
    cleared: false,   // is Samo beaten?
    thanked: false,   // has the tree said thank you?
    ocarina: false,
    prize: "sword",   // what you're holding up
    learned: [],      // songs you know
    panel: null,      // the ocarina, while you play it (ocarina.js)
    near: null,       // who you've just said hello to, or the gate you tried
    skip: null,       // a stone whose lesson you left
    blooms: [],       // flowers the flower song grew
    sunny: false,
    rain: false,
    night: false,
    // asleep, talking, burst (baddies jumping out), fighting (door shut),
    // opening, open
    tree: { state: "asleep", line: -1, timer: 0 },
  };
  enterRoom(g, 0);
  return g;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const DOORSTEP = { x: TREE.x, y: TREE.y + 40 };
export const nearTree = (g) => g.place === "glade" && dist(g.hero, DOORSTEP) <= TALK_REACH;
// Asleep, and you've no sword yet: it dreams of one, to give you a clue.
export const dreaming = (g) => g.tree.state === "asleep" && !g.sword && nearTree(g);
// You stand still while you hold something up, while the tree talks, and
// while you play the ocarina.
export const still = (g) => g.holdUp > 0 || g.grab > 0 || !!g.panel || g.tree.state === "talking";

// Keep the hero on the floor and out of solid things.
export function keepIn(place, p, more = []) {
  const [solid, walk] = LAND[place];
  for (const s of [...solid, ...more]) {
    const dx = p.x - s.x, dy = p.y - s.y, k = Math.hypot(dx / s.rx, dy / s.ry);
    if (k >= 1) continue;
    if (k < 0.01) p.y = s.y + s.ry;
    else { p.x = s.x + dx / k; p.y = s.y + dy / k; }
  }
  p.x = Math.min(walk.x + walk.w, Math.max(walk.x, p.x));
  p.y = Math.min(walk.y + walk.h, Math.max(walk.y, p.y));
}

// A baddie heads for you; past the tree it goes round the front, not into it.
function steer(g, m) {
  const h = g.hero;
  if (g.place === "glade" && m.y < TREE.y + 40 && (m.x - TREE.x) * (h.x - TREE.x) < 0) return { x: m.x, y: TREE.y + 80 };
  // Round the edge of a pool in the way, not stuck against it.
  if (g.place === "pools") for (const s of POOLS_SOLID) {
    const x = (m.x - s.x) / s.rx, y = (m.y - s.y) / s.ry, dx = (h.x - m.x) / s.rx, dy = (h.y - m.y) / s.ry;
    if (Math.hypot(x, y) > 1.1 || dx * x + dy * y >= 0) continue;
    const way = dy * x - dx * y < 0 ? -1 : 1;
    return { x: m.x - y * way * s.rx, y: m.y + x * way * s.ry };
  }
  return h;
}

const extra = (g) => (DUNGEONS[g.place] ? roomSolid(g.dungeon) : []);
function fight(g, dt) {
  const events = [], h = g.hero, mobs = g.mobs[g.place];
  for (const m of mobs) if (m.state === "wait" && g.sword && dist(m, h) <= SIGHT) {
    Object.assign(m, { state: "look", timer: 0 });
    events.push({ t: "shout", kind: m.kind });
  }
  for (const m of mobs) stepMob(m, mobs, () => steer(g, m), (x) => keepIn(g.place, x, extra(g)), dt);
  for (const m of mobs) {
    if (g.swing > 0 && canHit(m) && m.swing !== g.swings && inReach(h, m)) {
      events.push({ t: strike(m, h, g.swings) ? "beaten" : "hit", kind: m.kind });
    } else if (m.state === "chase" && g.safe === 0 && Math.hypot(m.x - h.x, m.y - h.y) <= BUMP) {
      knockBack(g, m);
      Object.assign(m, { state: "rest", timer: 0 });
      events.push({ t: "bump" });
    }
  }
  g.mobs[g.place] = mobs.filter((m) => m.state !== "pop" || m.timer < POP);
  if (g.place === "pools" && mobs.length && !g.mobs.pools.length) events.push({ t: "won" });
  return events;
}

function goTo(g, place, at, facing) {
  // Baddies still there go back to their places.
  g.mobs[place] = g.mobs[place].filter((m) => m.state !== "pop");
  g.mobs[place].forEach((m) => Object.assign(m, m.spot, { state: place === "pools" ? "wait" : "look", timer: 0 }));
  g.place = place;
  g.shot = null;
  Object.assign(g.hero, { x: at.x, y: at.y, facing });
  return { t: "place", place };
}

// Into room n of the dungeon, from the door at the bottom or the top.
export function goInRoom(g, n, from = "start", place = "inside") {
  const e = goTo(g, place, PLACES[place][from], from === "start" ? "up" : "down");
  enterRoom(g, n, place);
  return e;
}

// Out of the dungeon you're in, to where you went in.
function goOut(g) {
  const { out } = DUNGEONS[g.place] || DUNGEONS.inside;
  return goTo(g, out, PLACES[out].back, "down");
}

// As if you'd got there yourself: sword in hand, and the dungeons before it
// done, so their doors are open.
function skipTo(g, n) {
  Object.assign(g, { sword: true, cleared: g.cleared || n > 0, thanked: g.thanked || n > 0 });
  Object.assign(g.tree, { state: "open", timer: 0 });
  g.mobs.glade = [];
  for (const { to } of SKIPS.slice(0, n)) g.dungeons[to].done.fill(true);
  return goInRoom(g, 0, "start", SKIPS[n].to);
}

// What a song does. The top row changes the world; the bottom row takes you
// somewhere (inside the tree only once its door is open).
export function sing(g, song) {
  if (song === "flowers") g.blooms = [...g.blooms, { place: g.place, x: g.hero.x, y: g.hero.y, age: 0 }].slice(-12);
  // Sun sends the rain and the night away; it can rain at night.
  if (song === "sun") Object.assign(g, { sunny: true, rain: false, night: false });
  if (song === "rain") Object.assign(g, { sunny: false, rain: true });
  if (song === "night") Object.assign(g, { sunny: false, night: true });
  if (song === "field") return [goTo(g, "field", PLACES.field.start, "up")];
  if (song === "inside" && g.tree.state === "open") return [goInRoom(g, 0)];
  if (song === "out") return [goOut(g)];
  if (song === "tree" || song === "inside") return [goTo(g, "glade", PLACES.glade.back, "up")];
  return [];
}

// `input`: dir (length 0 to 1), sword (pressed just now), speaking (the
// tree's voice is still going, so don't cut it off), item (its button, just now).
export function step(g, { dir, sword = false, item = false, speaking = false }, dt) {
  const events = [], h = g.hero, tree = g.tree;
  g.swing = Math.max(0, g.swing - dt);
  g.holdUp = Math.max(0, g.holdUp - dt);

  g.safe = Math.max(0, g.safe - dt);
  for (const b of g.blooms) b.age += dt;
  if (g.panel) return stepOcarina(g, dt);
  if (g.grab > 0) {
    // "The hands take you back to the start" (Charlie).
    g.grab -= dt;
    if (g.grab <= 0) events.push(goInRoom(g, 0, "start", g.place));
    return events;
  }
  if (g.knock.t > 0) {
    g.knock.t -= dt;
    h.x += g.knock.x * dt;
    h.y += g.knock.y * dt;
    keepIn(g.place, h, extra(g));
  }

  // Walk.
  h.moving = !still(g) && !hooking(g) && g.knock.t <= 0 && Math.hypot(dir.x, dir.y) > 0.1;
  if (h.moving) {
    h.x += dir.x * SPEED * dt;
    h.y += dir.y * SPEED * dt;
    if (Math.abs(dir.x) > Math.abs(dir.y)) h.facing = dir.x < 0 ? "left" : "right";
    else h.facing = dir.y < 0 ? "up" : "down";
    keepIn(g.place, h, extra(g));
  }

  // Swing.
  if (sword && g.sword && !still(g) && g.swing === 0 && !hooking(g)) {
    g.swing = SWING;
    g.swings += 1;
    events.push({ t: "swing" });
  }

  if (!still(g)) events.push(...stepItems(g, item, dt), ...fight(g, dt));
  if (!still(g) && DUNGEONS[g.place]) {
    events.push(...stepDungeon(g, dir, dt));
    const got = events.find((e) => e.t === "item");
    if (got) { Object.assign(g, { prize: got.item, holdUp: HOLD_UP }); Object.assign(h, { facing: "down", moving: false }); }
    if (events.some((e) => e.t === "portal")) return [...events, goInRoom(g, BOSS_ROOM, "start", g.place)];
    keepIn(g.place, h, extra(g));
  }

  const skip = g.place === "glade" && !still(g) ? SKIPS.findIndex((s) => dist(h, s) <= SKIP_REACH) : -1;
  if (skip >= 0) return [...events, skipTo(g, skip)];

  // Find the sword.
  if (g.place === "glade" && !g.sword && dist(h, SWORD_AT) <= SWORD_REACH) {
    g.sword = true;
    g.prize = "sword";
    g.holdUp = HOLD_UP;
    h.facing = "down";
    h.moving = false;
    events.push({ t: "sword" });
  }

  // The tree wakes and talks once you bring it the sword.
  tree.timer += dt;
  const say = (n) => { Object.assign(tree, { state: "talking", line: n, timer: 0 }); events.push({ t: "line", n }); };
  if (tree.state === "asleep" && g.sword && nearTree(g)) {
    h.facing = "up";
    h.moving = false;
    say(0);
  } else if (tree.state === "talking") {
    const long = lineSeconds(tree.line);
    // The sword button hurries it on, for when you've heard it before.
    const done = (sword && tree.timer > HURRY) || (tree.timer >= long && !speaking) || tree.timer >= long * 2;
    if (done && tree.line < BURST_LINE) say(tree.line + 1);
    else if (done && tree.line === BURST_LINE) {
      Object.assign(tree, { state: "burst", timer: 0 });
      g.mobs.glade = OUTSIDE.map((m, i) => newMob(m.x, m.y, { x: TREE.x, y: TREE.y + 20 }, i * EVERY));
      events.push({ t: "burst" });
    } else if (done && tree.line === COME_IN_LINE) {
      Object.assign(tree, { state: "opening", timer: 0 });
      events.push({ t: "open" });
    } else if (done && tree.line === THANKS_LINE) say(g.ocarina ? NEXT_LINE : GO_LINE);
    else if (done && tree.line === GO_LINE) say(NEXT_LINE);
    else if (done) Object.assign(tree, { state: "open", timer: 0 });
  } else if (tree.state === "burst" && tree.timer >= BURST) {
    Object.assign(tree, { state: "fighting", timer: 0 });
  } else if (tree.state === "fighting" && g.mobs.glade.length === 0) {
    say(COME_IN_LINE);
  } else if (tree.state === "opening" && tree.timer >= DOOR_OPENS) {
    Object.assign(tree, { state: "open", timer: 0 });
  } else if (tree.state === "open" && g.place === "glade" && g.cleared && !g.thanked) {
    g.thanked = true;
    say(THANKS_LINE);
  }
  if (still(g)) return events;

  if (DUNGEONS[g.place]) {
    const { room, done } = g.dungeon, atDoor = Math.abs(h.x - DOOR_X) < DOOR_WIDE;
    if (atDoor && dir.y > 0 && h.y >= FLOOR.y + FLOOR.h - 5) events.push(room ? goInRoom(g, room - 1, "top", g.place) : goOut(g));
    else if (atDoor && dir.y < 0 && h.y <= FLOOR.y + 5 && done[room] && room < ROOMS.length - 1) events.push(goInRoom(g, room + 1, "start", g.place));
    return events;
  }

  if (g.place === "pools") {
    // Back to the field with the singing stones, out of the right-hand side.
    if (dir.x > 0 && h.x >= POOLS.x + POOLS.w - 5 && Math.abs(h.y - PLACES.pools.start.y) < GAP) events.push(goTo(g, "field", PLACES.field.west, "right"));
    // Or to the dark castle, out of the left-hand side.
    else if (dir.x < 0 && h.x <= POOLS.x + 5 && Math.abs(h.y - PLACES.pools.west.y) < GAP) events.push(goTo(g, "crag", PLACES.crag.start, "left"));
    // Or out of the bottom, to where up is down.
    else if (dir.y > 0 && h.y >= POOLS.y + POOLS.h - 5 && Math.abs(h.x - PLACES.pools.south.x) < GAP) events.push(goTo(g, "swirl", PLACES.swirl.start, "down"));
    return events;
  }

  if (g.place === "crag") {
    if (dir.x > 0 && h.x >= CRAG.x + CRAG.w - 5 && Math.abs(h.y - PLACES.crag.start.y) < GAP) events.push(goTo(g, "pools", PLACES.pools.west, "right"));
    else if (g.cleared && dir.y < 0 && h.y <= CRAG.y + 5 && Math.abs(h.x - CRAG_DOOR.x) < DOOR_WIDE) events.push(goInRoom(g, 0, "start", "castle"));
    return events;
  }

  if (g.place === "swirl") {
    if (dir.y < 0 && h.y <= SWIRL.y + 5 && Math.abs(h.x - PLACES.swirl.start.x) < GAP) events.push(goTo(g, "pools", PLACES.pools.south, "up"));
    else if (squayBeaten(g) && dir.y < 0 && h.y <= SWIRL.y + 5 && Math.abs(h.x - SWIRL_DOOR.x) < DOOR_WIDE) events.push(goInRoom(g, 0, "start", "upside"));
    return events;
  }

  if (g.place === "town") {
    if (dir.y < 0 && h.y <= TOWN.y + 5 && Math.abs(h.x - PLACES.town.start.x) < GAP) events.push(goTo(g, "east", PLACES.east.south, "up"));
    else if (dist(h, GARANU_GATE) > 200) g.near = null;
    else if (!g.near && dir.y < 0 && h.y <= TOWN.y + 5 && Math.abs(h.x - GARANU_GATE.x) < DOOR_WIDE) { g.near = "gate"; events.push({ t: "shut" }); }
    return events;
  }

  if (g.place === "east") {
    if (dir.x < 0 && h.x <= EAST.x + 5 && Math.abs(h.y - PLACES.east.start.y) < GAP) events.push(goTo(g, "field", PLACES.field.east, "left"));
    else if (dir.y > 0 && h.y >= EAST.y + EAST.h - 5 && Math.abs(h.x - PLACES.east.south.x) < GAP) events.push(goTo(g, "town", PLACES.town.start, "down"));
    else if (dir.y < 0 && h.y <= EAST.y + 5 && Math.abs(h.x - CASTLE_DOOR.x) < DOOR_WIDE) events.push(goTo(g, "hall", PLACES.hall.start, "up"));
    return events;
  }

  if (g.place === "hall") {
    const who = PEOPLE.find((p) => dist(h, p) <= HELLO_REACH)?.id || null;
    if (who && who !== g.near) events.push({ t: "hello", who });
    g.near = who;
    if (dir.y > 0 && h.y >= HALL.y + HALL.h - 5 && Math.abs(h.x - PLACES.hall.start.x) < DOOR_WIDE) events.push(goTo(g, "east", PLACES.east.back, "down"));
    return events;
  }

  if (g.place === "field") {
    // Back into the forest.
    if (dir.y > 0 && h.y >= FIELD.y + FIELD.h - 5 && Math.abs(h.x - PLACES.field.start.x) < GAP) events.push(goTo(g, "glade", PLACES.glade.gate, "down"));
    // Or right, to the castle; or left, to the pools.
    else if (dir.x > 0 && h.x >= FIELD.x + FIELD.w - 5 && Math.abs(h.y - PLACES.field.east.y) < GAP) events.push(goTo(g, "east", PLACES.east.start, "right"));
    else if (dir.x < 0 && h.x <= FIELD.x + 5 && Math.abs(h.y - PLACES.field.west.y) < GAP) events.push(goTo(g, "pools", PLACES.pools.start, "left"));
    else if (!g.ocarina && dist(h, OCARINA_AT) <= SWORD_REACH) {
      g.ocarina = true;
      g.prize = "ocarina";
      g.holdUp = HOLD_UP;
      h.facing = "down";
      h.moving = false;
      events.push({ t: "ocarina" });
    } else {
      // A stone with a song you don't know teaches it to you.
      const stone = STONES.find((s) => dist(h, s) <= STONE_REACH);
      if (!stone) g.skip = null;
      else if (g.ocarina && !g.learned.includes(stone.song) && g.skip !== stone.song) openOcarina(g, stone.song);
    }
    return events;
  }
  // Out of the top of the forest, into the field.
  if (dir.y < 0 && h.y <= WALK.y + 5 && Math.abs(h.x - PLACES.glade.gate.x) < GAP) {
    events.push(goTo(g, "field", PLACES.field.start, "up"));
    return events;
  }

  // Go inside.
  if (tree.state === "open" && Math.abs(h.x - TREE.x) < DOOR_WIDE && h.y < TREE.y + 45) {
    events.push(goInRoom(g, 0));
  }
  return events;
}

// ─── What you can see ─────────────────────────────────────────────────────
// The short side of the screen shows 900 of the world, whichever way up.
export function view(w, h) {
  const scale = Math.min(w, h) / 900 || 1;
  return { scale, w: w / scale, h: h / scale };
}
// The top left of what's on screen: follow the hero, stop at the edges (and
// sit a place in the middle if it's smaller than the screen). By the
// tree, look up at its face.
export function camera(g, v) {
  const p = PLACES[g.place], tree = g.tree;
  const at = (nearTree(g) && tree.state !== "fighting") || (g.place === "glade" && tree.state === "talking") ? { x: TREE.x, y: 860 } : { x: g.hero.x, y: g.hero.y - 80 };
  // Look up at a castle as you walk to it.
  if (["east", "town", "crag", "swirl"].includes(g.place)) at.y -= Math.max(0, 1150 - g.hero.y) * 0.5;
  const fit = (c, size, all) => (all <= size ? (all - size) / 2 : Math.min(all - size, Math.max(0, c - size / 2)));
  return { x: fit(at.x, v.w, p.w), y: fit(at.y, v.h, p.h) };
}
