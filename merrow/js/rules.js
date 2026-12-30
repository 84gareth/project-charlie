// The Legend of Merrow: the rules, with no page in sight. Charlie's start:
// "First you find the sword, then you talk to the great tree, then you go
// inside it."
//
// step(game, input, dt) moves everything on and returns what happened:
//   sword    you found the sword
//   swing    you swung it
//   line     the tree starts saying LINES[n]
//   open     its door opens
//   place    you walked into g.place ("glade" or "inside")

// ─── Places ───────────────────────────────────────────────────────────────
export const PLACES = {
  // The glade round the Great Raru Tree.
  glade: { w: 2400, h: 1800, start: { x: 1200, y: 1600 }, back: { x: 1200, y: 1080 } },
  // The hollow inside it: a round room.
  inside: { w: 1400, h: 900, start: { x: 700, y: 730 } },
};
export const WALK = { x: 150, y: 800, w: 2100, h: 870 };        // the glade's grass
export const ROOM = { x: 700, y: 520, rx: 500, ry: 300 };       // the hollow's floor
export const TREE = { x: 1200, y: 960 };                        // the foot of the Raru Tree
export const SWORD_AT = { x: 340, y: 1250 };
// Things you walk round, as ovals.
export const SOLID = [
  { x: 1200, y: 870, rx: 340, ry: 100, kind: "raru" },
  { x: 640, y: 900, rx: 60, ry: 34, kind: "tree" },
  { x: 1830, y: 930, rx: 60, ry: 34, kind: "tree" },
  { x: 760, y: 1560, rx: 60, ry: 34, kind: "tree" },
  { x: 1700, y: 1480, rx: 60, ry: 34, kind: "tree" },
  { x: 2060, y: 1230, rx: 60, ry: 34, kind: "tree" },
  { x: 560, y: 1080, rx: 62, ry: 36, kind: "rock" },
  { x: 1560, y: 1180, rx: 62, ry: 36, kind: "rock" },
];

// ─── The hero ─────────────────────────────────────────────────────────────
export const SPEED = 330;
export const SWORD_REACH = 95;     // walk this close and you find it
export const HOLD_UP = 1.8;        // seconds holding it up high, hooray
export const SWING = 0.32;         // seconds for one swing

// ─── The tree ─────────────────────────────────────────────────────────────
export const TALK_REACH = 130;     // how close to its door it notices you
export const DOOR_OPENS = 1.2;     // seconds
export const DOOR_WIDE = 75;
// What it says, each with a picture, so nobody has to read.
export const LINES = [
  { text: "Ho ho ho! Hello, little hero.", pic: "tree" },
  { text: "I am the Great Raru Tree.", pic: "tree" },
  { text: "You found the sword! Well done.", pic: "sword" },
  { text: "Now my door is open. Come inside!", pic: "door" },
];
// About how long a line takes to say.
export const lineSeconds = (n) => 1.2 + LINES[n].text.length * 0.065;

export function newGame() {
  return {
    place: "glade",
    hero: { ...PLACES.glade.start, facing: "up", moving: false },
    sword: false,
    holdUp: 0,     // seconds left of holding the sword up
    swing: 0,      // seconds left of a swing
    // asleep, talking, opening, open
    tree: { state: "asleep", line: -1, timer: 0 },
  };
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const DOORSTEP = { x: TREE.x, y: TREE.y + 40 };
export const nearTree = (g) => g.place === "glade" && dist(g.hero, DOORSTEP) <= TALK_REACH;
// Asleep, and you've no sword yet: it dreams of one, to give you a clue.
export const dreaming = (g) => g.tree.state === "asleep" && !g.sword && nearTree(g);
// You stand still while you hold the sword up and while the tree talks.
export const still = (g) => g.holdUp > 0 || g.tree.state === "talking";

// Keep the hero on the floor and out of solid things.
export function keepIn(place, p) {
  if (place === "inside") {
    const k = Math.hypot((p.x - ROOM.x) / ROOM.rx, (p.y - ROOM.y) / ROOM.ry);
    if (k > 1) { p.x = ROOM.x + (p.x - ROOM.x) / k; p.y = ROOM.y + (p.y - ROOM.y) / k; }
    return;
  }
  for (const s of SOLID) {
    const dx = p.x - s.x, dy = p.y - s.y, k = Math.hypot(dx / s.rx, dy / s.ry);
    if (k >= 1) continue;
    if (k < 0.01) p.y = s.y + s.ry;
    else { p.x = s.x + dx / k; p.y = s.y + dy / k; }
  }
  p.x = Math.min(WALK.x + WALK.w, Math.max(WALK.x, p.x));
  p.y = Math.min(WALK.y + WALK.h, Math.max(WALK.y, p.y));
}

function goTo(g, place, at, facing) {
  g.place = place;
  Object.assign(g.hero, { x: at.x, y: at.y, facing });
  return { t: "place", place };
}

// `input`: dir (length 0 to 1), sword (pressed just now), speaking (the
// tree's voice is still going, so don't cut it off).
export function step(g, { dir, sword = false, speaking = false }, dt) {
  const events = [], h = g.hero, tree = g.tree;
  g.swing = Math.max(0, g.swing - dt);
  g.holdUp = Math.max(0, g.holdUp - dt);

  // Walk.
  h.moving = !still(g) && Math.hypot(dir.x, dir.y) > 0.1;
  if (h.moving) {
    h.x += dir.x * SPEED * dt;
    h.y += dir.y * SPEED * dt;
    if (Math.abs(dir.x) > Math.abs(dir.y)) h.facing = dir.x < 0 ? "left" : "right";
    else h.facing = dir.y < 0 ? "up" : "down";
    keepIn(g.place, h);
  }

  // Swing.
  if (sword && g.sword && !still(g) && g.swing === 0) {
    g.swing = SWING;
    events.push({ t: "swing" });
  }

  if (g.place === "inside") {
    // Back out through the doorway at the bottom.
    if (h.y > ROOM.y + ROOM.ry - 25 && Math.abs(h.x - ROOM.x) < DOOR_WIDE) events.push(goTo(g, "glade", PLACES.glade.back, "down"));
    return events;
  }

  // Find the sword.
  if (!g.sword && dist(h, SWORD_AT) <= SWORD_REACH) {
    g.sword = true;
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
    const done = (sword && tree.timer > 0.4) || (tree.timer >= long && !speaking) || tree.timer >= long * 2;
    if (done && tree.line + 1 < LINES.length) say(tree.line + 1);
    else if (done) {
      Object.assign(tree, { state: "opening", timer: 0 });
      events.push({ t: "open" });
    }
  } else if (tree.state === "opening" && tree.timer >= DOOR_OPENS) {
    Object.assign(tree, { state: "open", timer: 0 });
  }

  // Go inside.
  if (tree.state === "open" && Math.abs(h.x - TREE.x) < DOOR_WIDE && h.y < TREE.y + 45) {
    events.push(goTo(g, "inside", PLACES.inside.start, "up"));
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
  const p = PLACES[g.place];
  const at = nearTree(g) ? { x: TREE.x, y: 860 } : { x: g.hero.x, y: g.hero.y - 80 };
  const fit = (c, size, all) => (all <= size ? (all - size) / 2 : Math.min(all - size, Math.max(0, c - size / 2)));
  return { x: fit(at.x, v.w, p.w), y: fit(at.y, v.h, p.h) };
}
