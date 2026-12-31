// The baddies that got into the Great Raru Tree (Charlie, 2026-12-30): "you
// will have to face baddies that have come out of the raru tree, and there's
// still some mobs in the raru tree that you have to kill all of them with
// only your sword." Round, prickly and cross. Pure rules; rules.js runs them.

export const HITS = 2;            // bonks with the sword to beat one
export const MOB_SPEED = 150;
export const HOP = 0.6;           // seconds to jump out of the tree
export const LOOK = 0.7;          // then a moment to look about, before it chases
export const REACH = 128;         // how far the sword gets
export const BUMP = 50;           // this close and it bumps you
export const REST = 1;            // seconds it stops for after a bump
export const STAGGER = 0.4;       // seconds knocked back by the sword
export const POP = 0.6;           // seconds bursting into leaves

// The ones by the swimming pools: "different shapes and voices" (Charlie).
// What each says when it sees you, and when you beat it; how high and how
// fast it talks. `voice` picks a different one of the iPad's, if it can.
export const KINDS = {
  square: { hello: "Beep! Boop! Stop, you!", bye: "Oh, bonk!", pitch: 0.1, rate: 0.9, voice: 1 },
  triangle: { hello: "Pointy, pointy, pointy!", bye: "Ouchy!", pitch: 2, rate: 1.4, voice: 2 },
  star: { hello: "Yoo hoo! Catch you!", bye: "Wheee!", pitch: 1.5, rate: 0.9, voice: 3 },
  blob: { hello: "Blub, blub, blub!", bye: "Splat!", pitch: 0.6, rate: 0.6, voice: 4 },
};

// The ones in the dungeon, each with its own way of moving (`moves`).
export const DUNGEON_KINDS = {
  moth: { hello: "Flitter, flutter!", bye: "Poof!", pitch: 1.9, rate: 1.1, voice: 2 },
  beetle: { hello: "Charge!", bye: "Clonk!", pitch: 0.5, rate: 1.2, voice: 1 },
  wisp: { hello: "Woooo! Boo!", bye: "Boo hoo!", pitch: 1.3, rate: 0.6, voice: 3 },
  drake: { hello: "Raaar! Brrr!", bye: "Brrr!", pitch: 1.6, rate: 0.8, voice: 4 },
  // In the dark castle.
  knight: { hello: "Who goes there?", bye: "Clatter, clatter!", pitch: 0.3, rate: 0.9, voice: 1 },
  eye: { hello: "I see you!", bye: "I can't see!", pitch: 1.7, rate: 0.7, voice: 3 },
  gargoyle: { hello: "Stone smash!", bye: "Crumble!", pitch: 0.2, rate: 0.7, voice: 4 },
  cat: { hello: "Meow! Got you!", bye: "Hiss!", pitch: 1.4, rate: 1.2, voice: 2 },
  // In the upside down dungeon.
  bat: { hello: "Eek! You are upside down!", bye: "Flop!", pitch: 2, rate: 1.3, voice: 2 },
  jelly: { hello: "Wibble, wobble, zap!", bye: "Fizz!", pitch: 1.2, rate: 0.7, voice: 3 },
  ninja: { hello: "Hi ya! Look, no feet!", bye: "Oof! Wrong way up!", pitch: 0.7, rate: 1.3, voice: 1 },
  top: { hello: "Spin, spin, spin!", bye: "So dizzy!", pitch: 1.6, rate: 1.4, voice: 4 },
  braino: { hello: "I am Braino! I have the biggest brain!", bye: "Oh no! My brain hurts! You win!", ow: "Ow! My brain!", grab: "Got you! Back to the start!", pitch: 0.5, rate: 0.9, voice: 5 },
  squay: { hello: "I am Squay! My hands will get you!", bye: "Noooo! Squay is beaten!", ow: "Eek!", grab: "Got you! Back to the start!", pitch: 1.8, rate: 0.8, voice: 5 },
  samo: { hello: "I am Samo! This is my tree!", bye: "Oh no! You win, little hero!", ow: "Ow!", pitch: 0.1, rate: 0.75, voice: 0 },
};
// t seconds into its chase: how fast at you, and how fast sideways.
const moves = {
  moth: (t) => [150, Math.cos(t * 5) * 190],
  wisp: (t) => [120, Math.cos(t * 2) * 60],
  knight: (t) => [135, Math.cos(t * 1.6) * 130],
  eye: () => [115, 170],
  jelly: (t) => [130, Math.cos(t * 3) * 160],
  top: (t) => [140, Math.sin(t * 1.3) * 230],
  ninja: (t) => [Math.max(0, Math.sin(t * 4.2)) * 330, 0],
  gargoyle: (t) => [Math.max(0, Math.sin(t * 3.6)) * 340, 0],
  drake: (t) => [Math.max(0, Math.sin(t * 5)) * 310, 0],
};
// These stop and aim, then charge in a straight line.
export const DASH = { beetle: { aim: 1, dash: 0.8, all: 2.2, speed: 380 }, cat: { aim: 0.8, dash: 0.55, all: 1.7, speed: 470 }, bat: { aim: 0.7, dash: 0.6, all: 1.6, speed: 420 } };

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// `from`: jumping from there to (x, y), after `wait` seconds.
export const newMob = (x, y, from = null, wait = 0) => ({
  x: from ? from.x : x, y: from ? from.y : y, spot: { x, y }, from, wait,
  hits: HITS, facing: -1, state: from ? "hop" : "look", timer: 0, push: { x: 0, y: 0 }, swing: 0,
});

// Does a swing from the hero reach it? In front, and generous.
const FACING = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
export function inReach(hero, m) {
  const d = dist(hero, m), [fx, fy] = FACING[hero.facing];
  return d <= REACH && (d < 70 || ((m.x - hero.x) * fx + (m.y - hero.y) * fy) / d > -0.1);
}

// The sword lands (once per swing, `n`). True if that beat it.
export function strike(m, hero, n) {
  const d = dist(hero, m) || 1;
  m.swing = n;
  m.hits -= 1;
  m.push = { x: ((m.x - hero.x) / d) * 420, y: ((m.y - hero.y) / d) * 420 };
  m.state = m.hits > 0 ? "hurt" : "pop";
  m.timer = 0;
  return m.hits === 0;
}
export const canHit = (m) => !["hop", "pop"].includes(m.state);

// Something at `from` bumps you: you fly back, and nothing can bump you
// again for a moment. You lose nothing.
export const KNOCK = 0.25, SAFE = 1.3;
export function knockBack(g, from) {
  const h = g.hero, d = dist(h, from) || 1;
  g.knock = { x: ((h.x - from.x) / d) * 520, y: ((h.y - from.y) / d) * 520, t: KNOCK };
  g.safe = SAFE;
}

// Move one on. `steer(m)` says where to head; `keep(m)` keeps it in bounds.
export function stepMob(m, others, steer, keep, dt) {
  m.timer += dt;
  if (m.state === "hop") {
    const k = Math.min(1, Math.max(0, (m.timer - m.wait) / HOP));
    m.x = m.from.x + (m.spot.x - m.from.x) * k;
    m.y = m.from.y + (m.spot.y - m.from.y) * k;
    if (k === 1) Object.assign(m, { state: "look", timer: 0 });
    return;
  }
  // "wait": not seen you yet (rules.js wakes it).
  if (m.state === "look" && m.timer >= LOOK) m.state = "chase";
  else if (m.state === "rest" && m.timer >= REST) m.state = "chase";
  else if (m.state === "hurt" || m.state === "pop") {
    const k = Math.max(0, 1 - m.timer / STAGGER);
    m.x += m.push.x * k * dt;
    m.y += m.push.y * k * dt;
    if (m.state === "hurt" && m.timer >= STAGGER) m.state = "chase";
  } else if (m.state === "chase") {
    const to = steer(m), d = dist(m, to) || 1;
    let ux = (to.x - m.x) / d, uy = (to.y - m.y) / d, [fast, side] = moves[m.kind]?.(m.timer) || [MOB_SPEED, 0];
    const dash = DASH[m.kind];
    if (dash) {
      const k = m.timer % dash.all;
      if (k < dash.aim || !m.aim) m.aim = [ux, uy];
      [ux, uy] = m.aim;
      fast = k > dash.aim && k < dash.aim + dash.dash ? dash.speed : 0;
    }
    m.x += (ux * fast - uy * side) * dt;
    m.y += (uy * fast + ux * side) * dt;
    if (Math.abs(to.x - m.x) > 5) m.facing = to.x < m.x ? -1 : 1;
  }
  // Shuffle apart, so they never stack up.
  for (const o of others) {
    const d = dist(m, o);
    if (o === m || d >= 78 || !canHit(o)) continue;
    const a = d > 1 ? Math.atan2(m.y - o.y, m.x - o.x) : others.indexOf(m);
    m.x += Math.cos(a) * 90 * dt;
    m.y += Math.sin(a) * 90 * dt;
  }
  keep(m);
}
