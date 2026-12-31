// The dungeon inside the Great Raru Tree (Charlie, 2026-12-31): "turn the
// tree into a dungeon when you go inside it, and the boss is called Samo ...
// if you defeat it, then you play a song and it gets you out of the dungeon
// ... about 10 rooms before the boss room, with enemies and puzzles." Pure
// rules; rules.js runs them. Then the dark castle, with Squay at the end:
// "Squay can spawn mobs, and sometimes Squay can make hands that can grab you,
// and if the hands grab you, the hands take you back to the start." Then the
// upside down dungeon, and Braino: "a big brain with only a body and legs and
// arms, and he also has blue eyes, and he can bonk you with his brain, and he
// can also try to grab you with hands."
//
// Every room is the same size, with a door at the bottom and one at the top.
// The top one opens once everything in the room is done:
//   mobs     beat them all
//   lamps    light them all with the sword
//   blocks   push each onto the pad of its colour (`c`)
//   pots     smash them till you find the key, and pick it up
//   button   step on it, past the rolling acorns (`rollers`)
//   tiles    step on them in the order they flash
//   statues  bonk each till its light shines the right way (0 up, 1 right,
//            2 down, 3 left: where it starts, then where it should); in the
//            upside down dungeon, penguins to turn the right way up
//   chest    one room has it: the dungeon's item (items.js), once the rest is done
//   stars    your upside down twin (`twin`) has to walk over them all
import { newMob, knockBack, inReach } from "./mobs.js";
import { openOcarina } from "./ocarina.js";

export const FLOOR = { x: 170, y: 290, w: 1060, h: 490 };
export const DOOR_X = 700;
// `season`: how it looks: spring, summer, autumn, winter, and Samo's own (4).
export const ROOMS = [
  { season: 0, mobs: [["moth", 450, 420], ["moth", 950, 420], ["moth", 700, 370]] },
  { season: 0, lamps: [[340, 410], [1060, 410], [340, 670], [1060, 670]] },
  { season: 1, blocks: [[520, 540, 0]], pads: [[980, 540, 0]] },
  { season: 1, mobs: [["beetle", 400, 400], ["beetle", 1000, 400], ["beetle", 560, 480], ["beetle", 840, 480]] },
  { season: 2, pots: [[280, 400], [470, 360], [930, 360], [1120, 400], [280, 640], [1120, 640], [480, 520], [920, 520]], mobs: [["wisp", 600, 380], ["wisp", 800, 380]] },
  { season: 2, rollers: [[420, 1], [525, -1], [630, 1]], button: [1080, 335] },
  { season: 3, tiles: [[400, 410], [1000, 410], [400, 660], [1000, 660]] },
  { season: 3, mobs: [["drake", 380, 400], ["drake", 1020, 400], ["drake", 560, 360], ["drake", 840, 360], ["drake", 700, 450]] },
  { season: 1, blocks: [[560, 560, 0], [840, 560, 1]], pads: [[1010, 430, 0], [390, 430, 1]] },
  { season: 2, lamps: [[300, 400], [1100, 400]], mobs: [["moth", 450, 380], ["beetle", 950, 380], ["wisp", 600, 440], ["drake", 800, 440]] },
  { season: 4 },
];
const LOOK_OUT = [[320, 420, 0, 1], [1080, 420, 1, 3], [320, 660, 2, 1], [1080, 660, 0, 3]];
export const CASTLE_ROOMS = [
  { season: 5, mobs: [["knight", 420, 420], ["knight", 980, 420], ["knight", 700, 370]] },
  { season: 5, statues: LOOK_OUT },
  { season: 6, mobs: [["eye", 380, 400], ["eye", 1020, 400], ["eye", 560, 380], ["eye", 840, 380]] },
  { season: 6, pots: [[280, 380], [500, 360], [900, 360], [1120, 380], [280, 640], [1120, 640], [400, 520], [1000, 520]], mobs: [["cat", 620, 400], ["cat", 800, 400]] },
  { season: 7, rollers: [[405, -1], [505, 1], [605, -1]], button: [320, 335] },
  { season: 7, mobs: [["cat", 420, 400], ["cat", 980, 400], ["eye", 600, 360], ["eye", 800, 360]] },
  { season: 8, tiles: [[400, 410], [1000, 410], [400, 660], [1000, 660]] },
  { season: 8, mobs: [["gargoyle", 380, 400], ["gargoyle", 1020, 400], ["gargoyle", 590, 370], ["gargoyle", 810, 370]] },
  { season: 5, blocks: [[400, 610, 0], [600, 520, 1], [1000, 440, 2]], pads: [[400, 420, 0], [800, 520, 1], [1000, 640, 2]] },
  { season: 6, statues: LOOK_OUT.slice(0, 2), mobs: [["knight", 460, 380], ["gargoyle", 940, 380], ["eye", 600, 450], ["cat", 800, 450]] },
  { season: 9 },
];
export const UPSIDE_ROOMS = [
  { season: 10, mobs: [["bat", 420, 420], ["bat", 980, 420], ["bat", 700, 370]] },
  { season: 10, statues: [[320, 420, 2, 0], [1080, 420, 1, 0], [320, 660, 3, 0], [1080, 660, 2, 0]] },
  { season: 11, mobs: [["jelly", 380, 400], ["jelly", 1020, 400], ["jelly", 560, 380], ["jelly", 840, 380]] },
  { season: 11, stars: [[330, 400], [1070, 400], [330, 670], [1070, 670]] },
  { season: 12, mobs: [["ninja", 380, 400], ["ninja", 1020, 400], ["ninja", 590, 370], ["ninja", 810, 370]] },
  { season: 12, rollers: [[420, 1], [525, -1], [630, 1]], button: [1080, 335] },
  { season: 13, pots: [[280, 400], [470, 360], [930, 360], [1120, 400], [280, 640], [1120, 640], [480, 520], [920, 520]], mobs: [["top", 600, 380], ["top", 800, 380]] },
  { season: 13, tiles: [[400, 410], [1000, 410], [400, 660], [1000, 660]] },
  { season: 10, stars: [[330, 540], [1070, 540]], mobs: [["top", 450, 390], ["top", 950, 390], ["bat", 700, 380]] },
  { season: 12, statues: [[320, 420, 2, 0], [1080, 420, 2, 0]], mobs: [["bat", 460, 380], ["ninja", 940, 380], ["jelly", 600, 450], ["top", 800, 450]] },
  { season: 14 },
];
export const BOSS_ROOM = ROOMS.length - 1;   // they all have ten rooms first
// Each dungeon by its place's name; `out` is where its way out
// goes, `item` what's in the chest in room `chest`.
export const DUNGEONS = { 
  inside: { rooms: ROOMS, boss: "samo", out: "glade", item: "trunk", chest: 3 },
  castle: { rooms: CASTLE_ROOMS, boss: "squay", out: "crag", item: "bow", chest: 5 },
  upside: { rooms: UPSIDE_ROOMS, boss: "braino", out: "swirl", item: "hook", chest: 4 },
};
export const roomNow = (d) => DUNGEONS[d.place].rooms[d.room];

// Your twin in the upside down dungeon: it always goes the opposite way.
export const twin = (h) => ({ x: 1400 - h.x, y: 1070 - h.y });

// `bonks` the boss still needs, and whether you've `met`: the ones whose hands
// take you back to the start remember.
export const newDungeon = (place) => ({ place, room: 0, done: ROOMS.map(() => false), bonks: BONKS, met: false });
export const CHEST = { x: 900, y: 400 };
export const PORTAL = { x: 1060, y: 440 };

// Go into room n. A room you've finished stays finished; any other is set
// out afresh, so nothing can ever be stuck.
export function enterRoom(g, n, place = "inside") {
  const d = g.dungeon = g.dungeons[place], r = DUNGEONS[place].rooms[n], done = d.done[n], xy = ([x, y]) => ({ x, y });
  Object.assign(d, {
    room: n, time: 0, opened: done ? 9 : 0,
    lamps: (r.lamps || []).map((l) => ({ ...xy(l), lit: done })),
    pads: (r.pads || []).map(([x, y, c]) => ({ x, y, c })),
    blocks: (r.blocks || []).map(([x, y, c]) => ({ x, y, c, home: false })),
    pots: done ? [] : (r.pots || []).map(xy),
    smashed: [],
    key: null, gotKey: done,
    button: r.button ? { ...xy(r.button), down: done } : null,
    rollers: done ? [] : (r.rollers || []).flatMap(([y, way]) => [0, 1].map((i) => ({ x: 100 + i * 620, y, way }))),
    tiles: r.tiles ? { at: done ? 4 : 0, show: done ? null : 0, order: shuffled(), hint: false, on: -1, spots: r.tiles.map(xy) } : null,
    statues: (r.statues || []).map(([x, y, turn, want]) => ({ x, y, turn: done ? want : turn, want, swing: 0 })),
    boss: n !== BOSS_ROOM || done ? null : place === "castle" ? newSquay(d.bonks) : place === "upside" ? newBraino(d.bonks) : newBoss(),
    stars: (r.stars || []).map((s) => ({ ...xy(s), got: done })),
  });
  const { item, chest } = DUNGEONS[place];
  d.chest = n === chest ? { open: done, ready: done } : null;
  // You always have what's in a room you've done; and the right one to hand.
  for (const [k, { item: i, chest: c }] of Object.entries(DUNGEONS)) if (g.dungeons[k].done[c] && !g.items.includes(i)) g.items.push(i);
  if (g.items.includes(item)) g.item = item;
  if (n === BOSS_ROOM) d.met = true;
  // Grabbed by the boss's hands? A magic ring takes you straight back.
  d.portal = place !== "inside" && n === 0 && d.met && !d.done[BOSS_ROOM];
  d.keyPot = d.pots[Math.floor(Math.random() * d.pots.length)];
  if (done) for (const b of d.blocks) Object.assign(b, d.pads.find((p) => p.c === b.c), { home: true });
  g.mobs[g.dungeon.place] = done ? [] : (r.mobs || []).map(([kind, x, y]) => ({ ...newMob(x, y), kind }));
  g.blooms = g.blooms.filter((b) => b.place !== place);
}
function shuffled() {
  const a = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// What you walk round in here.
export const STONE = { x: 700, y: 440 };   // sings the way out, once Samo's beaten
export const roomSolid = (d) => [
  ...d.lamps.map((l) => ({ x: l.x, y: l.y, rx: 48, ry: 28 })),
  ...d.statues.map((s) => ({ x: s.x, y: s.y, rx: 50, ry: 28 })),
  ...d.pots.map((p) => ({ x: p.x, y: p.y, rx: 50, ry: 30 })),
  ...(d.chest ? [{ ...CHEST, rx: 66, ry: 32 }] : []),
  ...(d.room === BOSS_ROOM && d.done[BOSS_ROOM] ? [{ ...STONE, rx: 66, ry: 30 }] : []),
];

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ─── Pushing blocks ───────────────────────────────────────────────────────
export const BLOCK = { w: 70, h: 48 };     // how near your feet get to its middle
// Never right up to a wall, so you can always get behind it.
export const BLOCK_AREA = { x: 290, y: 400, w: 820, h: 280 };
const SNAP = 62;
function pushBlocks(g, dir) {
  const d = g.dungeon, h = g.hero, events = [];
  for (const b of d.blocks) {
    const over = () => [BLOCK.w - Math.abs(h.x - b.x), BLOCK.h - Math.abs(h.y - b.y)];
    let [ox, oy] = over();
    if (ox <= 0 || oy <= 0) continue;
    const k = ox < oy ? "x" : "y", s = Math.sign(b[k] - h[k]) || 1;
    if (!b.home && h.moving && dir[k] * s > 0.3) {
      const was = { x: b.x, y: b.y };
      b[k] += s * Math.min(ox, oy);
      b.x = clamp(b.x, BLOCK_AREA.x, BLOCK_AREA.x + BLOCK_AREA.w);
      b.y = clamp(b.y, BLOCK_AREA.y, BLOCK_AREA.y + BLOCK_AREA.h);
      if (d.blocks.some((o) => o !== b && Math.abs(o.x - b.x) < 100 && Math.abs(o.y - b.y) < 76)) Object.assign(b, was);
      const pad = d.pads.find((p) => p.c === b.c);
      if (dist(b, pad) < SNAP) { Object.assign(b, { x: pad.x, y: pad.y, home: true }); events.push({ t: "click" }); }
    }
    [ox, oy] = over();
    if (ox > 0 && oy > 0) {
      if (ox < oy) h.x += (Math.sign(h.x - b.x) || 1) * ox;
      else h.y += (Math.sign(h.y - b.y) || 1) * oy;
    }
  }
  return events;
}

// ─── Tiles to step on in order ────────────────────────────────────────────
export const TILE_R = 78;
export const FLASH = 0.7, FLASH_LEAD = 0.9;
// Which tile is flashing now (0 to 3), or -1.
export function flashing(t) {
  if (!t || t.show === null || t.show < FLASH_LEAD) return -1;
  const s = (t.show - FLASH_LEAD) / FLASH;
  return s < 4 && s % 1 < 0.75 ? t.order[Math.floor(s)] : -1;
}
function stepTiles(g, dt) {
  const t = g.dungeon.tiles, events = [];
  if (!t || t.at === 4) return events;
  const on = t.spots.findIndex((s) => Math.hypot(g.hero.x - s.x, (g.hero.y - s.y) / 0.62) < TILE_R), fresh = on !== t.on && on >= 0;
  t.on = on;
  if (t.show !== null) {
    const before = flashing(t);
    t.show += dt;
    const now = flashing(t);
    if (now >= 0 && now !== before) events.push({ t: "note", n: now });
    if (t.show > FLASH_LEAD + FLASH * 4) t.show = null;
    return events;
  }
  if (!fresh) return events;
  events.push({ t: "note", n: on });
  if (on === t.order[t.at]) t.at += 1;
  // The wrong one: see it again, and this time the next one glows.
  else if (t.at === 0 || on !== t.order[t.at - 1]) Object.assign(t, { at: 0, show: 0, hint: true });
  return events;
}

// ─── Bonking the bosses ───────────────────────────────────────────────────
// Can the dungeon's item get it now? Samo: while it's dizzy. Squay: while its
// eyes are open. Braino: while it's on its brain, or busy with its hands.
const OPEN = { samo: ["dizzy"], squay: ["hands", "look"], braino: ["flipped", "hands", "look"] };
export const bossOpen = (g) => !!DUNGEONS[g.place] && !!g.dungeon.boss && OPEN[DUNGEONS[g.place].boss].includes(g.dungeon.boss.state);
// Who it calls to help, with this many bonks left.
const CALLS = { samo: { 3: "moth", 1: "moth" }, braino: { 3: "bat", 1: "top" } };
export function bonkBoss(g) {
  const d = g.dungeon, b = d.boss, mobs = g.mobs[d.place], kind = DUNGEONS[d.place].boss;
  d.bonks = b.hits -= 1;
  Object.assign(b, { state: b.hits ? "hurt" : "beaten", timer: 0, sent: 0 });
  const help = CALLS[kind]?.[b.hits];
  if (help) for (const s of [-1, 1]) mobs.push({ ...newMob(700 + s * 360, 420, { x: b.x, y: b.y }), kind: help });
  if (!b.hits) for (const m of mobs) Object.assign(m, { state: "pop", timer: 0, push: { x: 0, y: 0 } });
  return { t: "bonk", kind, left: b.hits };
}
const swordHits = (g) => g.swing > 0 && dist(g.dungeon.boss, g.hero) < BOSS_REACH;
export const LOOK_ABOUT = 2.6;            // seconds Squay and Braino look about after the hands

// ─── Samo ─────────────────────────────────────────────────────────────────
// Leaps at you, or charges; either way it ends up dizzy, and then a blow of
// the tree trunk blows its mind. Five times. Bumps only knock you back.
export const BONKS = 5;
export const ROAR = 2.4, LEAP = 0.95, DIZZY = 3, HURT = 0.7, FALL = 1.8;
export const STOMP = 150;                 // this near where it lands and you're bumped
export const BOSS_REACH = 205;            // how near to bonk it
const BODY = 105, CHARGE = 620;
const AREA = { x: 300, y: 410, w: 800, h: 310 };
export const newBoss = () => ({ x: 700, y: 430, z: 0, state: "roar", timer: 0, hits: BONKS, move: "charge", from: null, to: null });

function stepBoss(g, dt) {
  const b = g.dungeon.boss, h = g.hero, events = [];
  const be = (state) => Object.assign(b, { state, timer: 0 });
  const inside = (p) => ({ x: clamp(p.x, AREA.x, AREA.x + AREA.w), y: clamp(p.y, AREA.y, AREA.y + AREA.h) });
  const bump = () => { if (g.safe === 0) { knockBack(g, b); events.push({ t: "bump" }); } };
  if (b.state === "roar" && b.timer === 0) events.push({ t: "shout", kind: "samo" });
  b.timer += dt;
  if (b.state === "roar") { if (b.timer >= ROAR) be("aim"); }
  else if (b.state === "aim") {
    // Winding up, a little quicker each time it's bonked.
    if (b.timer >= 0.65 + b.hits * 0.09) {
      b.move = b.move === "leap" ? "charge" : "leap";
      b.from = { x: b.x, y: b.y };
      const d = dist(b, h) || 1;
      b.to = b.move === "leap" ? inside(h) : { x: (h.x - b.x) / d, y: (h.y - b.y) / d };
      be(b.move);
    }
  } else if (b.state === "leap") {
    const k = Math.min(1, b.timer / LEAP);
    b.x = b.from.x + (b.to.x - b.from.x) * k;
    b.y = b.from.y + (b.to.y - b.from.y) * k;
    b.z = Math.sin(k * Math.PI) * 260;
    if (k === 1) { b.z = 0; be("dizzy"); events.push({ t: "stomp" }); if (dist(b, h) < STOMP) bump(); }
  } else if (b.state === "charge") {
    const to = { x: b.x + b.to.x * CHARGE * dt, y: b.y + b.to.y * CHARGE * dt }, at = inside(to);
    Object.assign(b, at);
    if (dist(to, at) > 0.01) { be("dizzy"); events.push({ t: "stomp" }); }
  } else if (b.state === "dizzy") {
    if (b.timer >= DIZZY) be("aim");
  } else if (b.state === "hurt") { if (b.timer >= HURT) be("aim"); }
  else if (b.state === "beaten" && b.timer >= FALL) { g.dungeon.boss = null; return events; }
  // You can't walk through it; and when it isn't dizzy it bumps you.
  const d = dist(b, h);
  if (b.z < 40 && d < BODY) {
    if (!["dizzy", "hurt", "beaten"].includes(b.state)) bump();
    else { h.x += ((h.x - b.x) / (d || 1)) * (BODY - d); h.y += d ? ((h.y - b.y) / d) * (BODY - d) : BODY; }
  }
  return events;
}

// ─── Squay ────────────────────────────────────────────────────────────────
// Floats out of reach, calling up helpers, then sending hands up out of the
// floor under you: a ring shows where, so walk off it. Its eyes are shut while
// it calls; when they're open, an arrow shuts them and down it comes, and you
// can bonk it. Five bonks, and it remembers them.
export const HAND_WARN = 1.15, HAND_GRAB = 0.35, HAND_GONE = 0.9, HAND_R = 62, HAND_EVERY = 1;
export const GRABBED = 1.4;               // seconds being carried off
export const HELPERS = ["eye", "cat", "knight", "gargoyle"];
export const newSquay = (hits) => ({ kind: "squay", x: 700, y: 440, z: 80, state: "roar", timer: 0, hits, swing: 0, drift: 0, sent: 0, called: 0, hands: [] });

function stepSquay(g, dt) {
  const d = g.dungeon, b = d.boss, h = g.hero, mobs = g.mobs[d.place], events = [];
  const be = (state) => Object.assign(b, { state, timer: 0, sent: 0 });
  if (b.state === "roar" && b.timer === 0) events.push({ t: "shout", kind: "squay" });
  b.timer += dt;
  const down = ["dizzy", "hurt", "beaten"].includes(b.state);
  b.z += ((down ? 0 : 80) - b.z) * Math.min(1, dt * 6);
  if (!down && b.state !== "roar") { b.drift += dt; b.x = 700 + Math.sin(b.drift * 0.9) * 300; }
  if (b.state === "roar") { if (b.timer >= ROAR) be("call"); }
  else if (b.state === "call") {
    if (!b.sent && b.timer >= 0.7) {
      b.sent = 1;
      // Never more than four at once.
      if (mobs.length <= 2) for (const s of [-1, 1]) mobs.push({ ...newMob(700 + s * 380, 470, { x: b.x, y: b.y }), kind: HELPERS[b.called++ % 4] });
    }
    if (b.timer >= 2) be("hands");
  } else if (b.state === "hands") {
    const all = b.hits > 2 ? 3 : 4;
    if (b.sent < all && b.timer >= b.sent * HAND_EVERY) { b.sent += 1; b.hands.push({ x: h.x, y: h.y, t: 0 }); }
    if (b.sent === all && b.hands.length === 0) be("look");
  } else if (b.state === "look") { if (b.timer >= LOOK_ABOUT) be("call"); }
  else if (b.state === "dizzy") {
    if (swordHits(g)) events.push(bonkBoss(g));
    else if (b.timer >= DIZZY + 0.6) be("call");
  } else if (b.state === "hurt") { if (b.timer >= HURT) be("call"); }
  else if (b.state === "beaten" && b.timer >= FALL) { d.boss = null; return events; }
  if (stepHands(g, dt)) return [...events, { t: "grab", kind: "squay" }];
  const far = dist(b, h);
  if (down && far < BODY) { h.x += far ? ((h.x - b.x) / far) * (BODY - far) : 0; h.y += far ? ((h.y - b.y) / far) * (BODY - far) : BODY; }
  return events;
}

// The hands coming up out of the floor. True if one got you.
function stepHands(g, dt) {
  const b = g.dungeon.boss, h = g.hero;
  for (const a of b.hands) {
    a.t += dt;
    if (a.t < HAND_WARN || a.t > HAND_WARN + HAND_GRAB || Math.hypot(a.x - h.x, (a.y - h.y) * 1.4) > HAND_R) continue;
    g.grab = GRABBED;
    g.shot = null;
    Object.assign(h, { x: a.x, y: a.y, moving: false, facing: "down" });
    b.hands = [];
    return true;
  }
  b.hands = b.hands.filter((a) => a.t < HAND_WARN + HAND_GONE);
  return false;
}

// ─── Braino ───────────────────────────────────────────────────────────────
// Jumps at you and lands brain first, twice; jumps back to the top and sends
// its hands up after you, and looks about. Hook its brain with the long shot
// and it's pulled in, dizzy, and you can bonk it. Five bonks, and it remembers.
export const FLIPPED = 0.6;               // seconds upside down on its brain
export const BONK_TALL = 105;             // the ring where it lands: STOMP across, this down
const HOME = { x: 700, y: 400 };
export const newBraino = (hits) => ({ kind: "braino", ...HOME, z: 0, state: "roar", timer: 0, hits, swing: 0, jumps: 0, sent: 0, from: null, to: null, hands: [] });

function stepBraino(g, dt) {
  const b = g.dungeon.boss, h = g.hero, events = [], d = g.dungeon;
  const be = (state) => Object.assign(b, { state, timer: 0, sent: 0 });
  const bump = () => { if (g.safe === 0) { knockBack(g, b); events.push({ t: "bump" }); } };
  if (b.state === "roar" && b.timer === 0) events.push({ t: "shout", kind: "braino" });
  b.timer += dt;
  if (b.state === "roar") { if (b.timer >= ROAR) be("aim"); }
  else if (b.state === "aim") {
    if (b.timer >= 0.6 + b.hits * 0.08) {
      const home = b.jumps === 2;
      b.jumps = home ? 0 : b.jumps + 1;
      b.from = { x: b.x, y: b.y };
      b.to = home ? HOME : { x: clamp(h.x, AREA.x, AREA.x + AREA.w), y: clamp(h.y, AREA.y, AREA.y + AREA.h) };
      be(home ? "home" : "leap");
    }
  } else if (b.state === "leap" || b.state === "home") {
    const k = Math.min(1, b.timer / LEAP);
    b.x = b.from.x + (b.to.x - b.from.x) * k;
    b.y = b.from.y + (b.to.y - b.from.y) * k;
    b.z = k === 1 ? 0 : Math.sin(k * Math.PI) * 250;
    if (k === 1 && b.state === "home") be("hands");
    else if (k === 1) { be("flipped"); events.push({ t: "stomp" }); if (Math.hypot((b.x - h.x) / STOMP, (b.y - h.y) / BONK_TALL) < 1) bump(); }
  } else if (b.state === "flipped") { if (b.timer >= FLIPPED) be("aim"); }
  else if (b.state === "hands") {
    const all = b.hits > 2 ? 3 : 4;
    if (b.sent < all && b.timer >= 0.6 + b.sent * HAND_EVERY) { b.sent += 1; b.hands.push({ x: h.x, y: h.y, t: 0 }); }
    if (b.sent === all && b.hands.length === 0) be("look");
  } else if (b.state === "look") { if (b.timer >= LOOK_ABOUT) be("aim"); }
  else if (b.state === "hooked") { if (b.timer > 2) be("dizzy"); }   // items.js pulls it in
  else if (b.state === "dizzy") {
    if (swordHits(g)) events.push(bonkBoss(g));
    else if (b.timer >= DIZZY + 0.6) be("aim");
  } else if (b.state === "hurt") { if (b.timer >= HURT) be("aim"); }
  else if (b.state === "beaten" && b.timer >= FALL) { d.boss = null; return events; }
  if (stepHands(g, dt)) return [...events, { t: "grab", kind: "braino" }];
  const far = dist(b, h);
  if (b.z < 40 && far < BODY) {
    if (["roar", "aim", "flipped"].includes(b.state)) bump();
    else { h.x += far ? ((h.x - b.x) / far) * (BODY - far) : 0; h.y += far ? ((h.y - b.y) / far) * (BODY - far) : BODY; }
  }
  return events;
}

// ─── A room, moved on ─────────────────────────────────────────────────────
export const ROLL_SPEED = 230, ROLL_R = 62;
export function stepDungeon(g, dir, dt) {
  const d = g.dungeon, h = g.hero, r = roomNow(d), events = [];
  d.time += dt;
  if (d.portal && dist(h, PORTAL) < 62) return [{ t: "portal" }];
  if (d.done[d.room]) {
    d.opened += dt;
    events.push(...pushBlocks(g, dir));
    // The stone that sings you out.
    if (d.room === BOSS_ROOM) {
      if (dist(h, STONE) > 105) g.skip = null;
      else if (g.skip !== "out") openOcarina(g, "out");
    }
    return events;
  }
  if (d.time <= dt && g.mobs[g.dungeon.place].length) events.push({ t: "shout", kind: g.mobs[g.dungeon.place][0].kind });
  if (g.swing > 0) {
    for (const l of d.lamps) if (!l.lit && inReach(h, l)) { l.lit = true; events.push({ t: "click" }); }
    for (const s of d.statues) if (s.turn !== s.want && s.swing !== g.swings && inReach(h, s)) {
      Object.assign(s, { swing: g.swings, turn: (s.turn + 1) % 4 });
      events.push({ t: "click" });
    }
    d.pots = d.pots.filter((p) => {
      if (!inReach(h, p)) return true;
      d.smashed.push({ x: p.x, y: p.y, age: 0 });
      if (p === d.keyPot) d.key = { x: p.x, y: p.y };
      events.push({ t: "smash" });
      return false;
    });
  }
  for (const s of d.smashed) s.age += dt;
  if (d.key && dist(h, d.key) < 70) { d.key = null; d.gotKey = true; events.push({ t: "click" }); }
  events.push(...pushBlocks(g, dir), ...stepTiles(g, dt));
  for (const a of d.rollers) {
    a.x += a.way * ROLL_SPEED * dt;
    if (a.x > 1320) a.x -= 1240;
    if (a.x < 80) a.x += 1240;
    if (g.safe === 0 && Math.hypot(a.x - h.x, (a.y - h.y) * 1.3) < ROLL_R) { knockBack(g, { x: h.x + (a.x - h.x) * 0.3, y: h.y - 60 }); events.push({ t: "bump" }); }
  }
  for (const s of d.stars) if (!s.got && dist(twin(h), s) < 70) { s.got = true; events.push({ t: "click" }); }
  if (d.button && dist(h, d.button) < 55) d.button.down = true;
  // Only the sword, when it's the item's turn? Say so.
  if (bossOpen(g) && swordHits(g) && g.hinted !== g.swings) { g.hinted = g.swings; events.push({ t: "hint", item: DUNGEONS[d.place].item }); }
  if (d.boss) events.push(...({ squay: stepSquay, braino: stepBraino }[d.boss.kind] || stepBoss)(g, dt));

  const all = g.mobs[g.dungeon.place].length === 0 && d.lamps.every((l) => l.lit) && d.statues.every((s) => s.turn === s.want) && d.blocks.every((b) => b.home) && d.stars.every((s) => s.got)
    && (!r.pots || d.gotKey) && (!d.button || d.button.down) && (!d.tiles || d.tiles.at === 4) && !d.boss;
  if (d.chest && all && !d.chest.open) {
    d.chest.ready = true;
    d.rollers = [];
    if (dist(h, CHEST) > 108) return events;
    d.chest.open = true;
    const { item } = DUNGEONS[d.place];
    if (!g.items.includes(item)) g.items.push(item);
    g.item = item;
    events.push({ t: "item", item });
  }
  if (all) {
    d.done[d.room] = true;
    d.rollers = [];
    if (d.room === BOSS_ROOM && d.place === "inside") g.cleared = true;
    events.push({ t: "solved" });
  }
  return events;
}
