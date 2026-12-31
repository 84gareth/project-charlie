// The things you find in the dungeons (Charlie): "in every single dungeon,
// there should be a weapon that you can use to defeat the boss". The tree
// trunk: "you blow through it, and it will make Samo's mind blow". The bow:
// "you have to shoot his eyes, and then he'll close his eyes. Then you can use
// your sword to hit him". The long shot: "hook onto his brain, and then you can
// hit it with your sword". Pure rules; rules.js runs them.
import { strike, canHit } from "./mobs.js";
import { DUNGEONS, bossOpen, bonkBoss } from "./dungeon.js";

export const BLOW = 340;          // how far a blow of the trunk gets
export const USE = 0.6;           // seconds between one go and the next
export const FAST = { arrow: 950, hook: 1100 };
export const FAR = { arrow: 1100, hook: 620 };
const HAND = 52;                  // how high you hold it
const FACING = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const bossOf = (g) => (DUNGEONS[g.place] ? g.dungeon.boss : null);

// Is now the moment to use it on the boss? (Its button glows.)
export const itemReady = (g) => bossOpen(g) && g.item === DUNGEONS[g.place].item
  && (g.item !== "trunk" || dist(g.hero, g.dungeon.boss) < BLOW);
export const hooking = (g) => g.shot?.kind === "hook";

// What it's aimed at: the boss, or the nearest baddie on the side you're
// facing. It never misses for want of careful aim.
function aim(g) {
  const h = g.hero, boss = bossOf(g), [fx, fy] = FACING[h.facing];
  if (boss && boss.state !== "beaten") return boss;
  return g.mobs[g.place].filter((m) => canHit(m) && m.state !== "wait" && dist(m, h) < FAR.hook && ((m.x - h.x) * fx + (m.y - h.y) * fy) / (dist(m, h) || 1) > 0.3)
    .sort((a, b) => dist(a, h) - dist(b, h))[0] || null;
}
// How high its eyes, or its brain, are.
const height = (t) => (!t.kind || t.hits === undefined || t.spot ? 45 : t.kind === "squay" ? 140 + t.z : t.state === "flipped" ? 60 : 270);

function start(g) {
  const h = g.hero, events = [];
  g.using = USE;
  g.swing = 0;
  if (g.item === "trunk") {
    events.push({ t: "toot" });
    if (itemReady(g)) return [...events, bonkBoss(g)];
    for (const m of g.mobs[g.place]) if (canHit(m) && dist(m, h) < BLOW * 0.8) {
      const d = dist(m, h) || 1;
      Object.assign(m, { state: "hurt", timer: 0, push: { x: ((m.x - h.x) / d) * 700, y: ((m.y - h.y) / d) * 700 } });
    }
    return events;
  }
  const to = aim(g), [fx, fy] = FACING[h.facing];
  if (to) {
    const dx = to.x - h.x, dy = to.y - h.y;
    h.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down";
  }
  g.shot = { kind: g.item === "bow" ? "arrow" : "hook", x: h.x, y: h.y, h: HAND, way: [fx, fy], to, gone: 0, back: false, pull: false };
  events.push({ t: "shoot", kind: g.shot.kind });
  return events;
}

// Move the arrow or the hook on.
function fly(g, dt) {
  const s = g.shot, h = g.hero, events = [], far = FAST[s.kind] * dt, boss = bossOf(g);
  if (s.pull) {
    // Hooked on: in comes Braino, near enough for your sword.
    if (!boss || boss.state !== "hooked") { g.shot = null; return events; }
    const d = dist(boss, h), step = Math.min(FAST.hook * 0.8 * dt, d - 165);
    if (step > 0) { boss.x += ((h.x - boss.x) / d) * step; boss.y += ((h.y - boss.y) / d) * step; }
    Object.assign(s, { x: boss.x, y: boss.y, h: height(boss) });
    if (d - step <= 166) { Object.assign(boss, { state: "dizzy", timer: 0 }); g.shot = null; }
    return events;
  }
  if (s.back) {
    const d = dist(s, h);
    s.h += (HAND - s.h) * Math.min(1, dt * 12);
    if (d <= far + 10) { g.shot = null; return events; }
    s.x += ((h.x - s.x) / d) * far; s.y += ((h.y - s.y) / d) * far;
    return events;
  }
  const end = () => { if (s.kind === "hook") s.back = true; else g.shot = null; };
  const to = s.to, there = to && (to === boss || g.mobs[g.place].includes(to));
  if (there) {
    const d = dist(s, to);
    if (d > 0) s.way = [(to.x - s.x) / d, (to.y - s.y) / d];
    s.h += (height(to) - s.h) * Math.min(1, far / Math.max(far, d));
    if (d <= far + 20) {
      if (to !== boss) events.push({ t: strike(to, h, g.swings) ? "beaten" : "hit", kind: to.kind });
      else if (bossOpen(g) && g.item === DUNGEONS[g.place].item) {
        Object.assign(boss, { state: s.kind === "hook" ? "hooked" : "dizzy", timer: 0, sent: 0, jumps: 0, hands: [] });
        events.push({ t: "got", kind: boss.kind });
        if (s.kind === "hook") { s.pull = true; return events; }
      } else events.push({ t: "clang" });
      end();
      return events;
    }
  }
  s.x += s.way[0] * far; s.y += s.way[1] * far;
  s.gone += far;
  if (s.gone > FAR[s.kind]) end();
  return events;
}

export function stepItems(g, pressed, dt) {
  const events = [];
  g.using = Math.max(0, g.using - dt);
  if (g.shot) events.push(...fly(g, dt));
  else if (pressed && g.item && g.using === 0) events.push(...start(g));
  return events;
}
