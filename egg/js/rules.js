// Charlie's egg game, the rules as pure data and maths (no page, no
// timers). Charlie: "You steal the eggs from the animals, and then you
// hatch them ... the animals give you money." The animal "chases you to
// your green line. If you pass the green line, the animal must stop and it
// should go back to the place you stole it from."
//
// A field seen from above, in world units. Your base is on the left,
// behind the green line: a nest where eggs hatch and a pen for your
// animals. The animals sit on their eggs out in the field.

export const WORLD = { w: 2400, h: 900 };
export const WALK = { x: 60, y: 130, w: 2280, h: 700 };
// Cross this (going left) and you're home.
export const GREEN_LINE = 520;
export const NEST = { x: 260, y: 300 };
export const PEN = { x: 90, y: 480, w: 380, h: 330 };
export const START = { x: 360, y: 470 };

// World units per second. Chickens are a bit slower than you (Claude's
// pick: Charlie is 5; rarer animals will be faster).
export const PLAYER_SPEED = 330;
export const KINDS = {
  chicken: { speed: 250, coin: 1 },
};
// Seconds the animal jumps in surprise before it chases: time to get away.
export const STARTLE = 0.6;
// Walk this close to an egg and you pick it up.
export const GRAB = 70;
// The animal catches you this close, and takes its egg back (Claude's pick).
export const CATCH = 45;
// Seconds an animal sits before its egg can be taken (again): without it,
// a caught player standing on the egg grabbed it straight back, forever.
export const SETTLE = 1.0;
// Seconds for a stolen egg to grow back once its animal is home.
export const REGROW = 4;
// Seconds for an egg in the nest to hatch.
export const HATCH = 3;
// Each animal you own drops a coin this often.
export const COIN_EVERY = 2;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toward = (from, to, most) => {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
  return d <= most ? { x: to.x, y: to.y } : { x: from.x + (dx / d) * most, y: from.y + (dy / d) * most };
};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const atHome = (p) => p.x < GREEN_LINE;

// Where your nth animal sits in the pen: a tidy grid, so they never stack.
export function penSpot(n) {
  const cols = 4, gap = 90;
  return { x: PEN.x + 50 + (n % cols) * gap, y: PEN.y + 50 + (Math.floor(n / cols) % 4) * 80 };
}

// The animals out in the field, each sitting on its egg.
export function startAnimals() {
  return [
    { x: 900, y: 300 }, { x: 1250, y: 620 }, { x: 1650, y: 360 }, { x: 2050, y: 640 },
  ].map((home, i) => ({
    id: i, kind: "chicken", home, x: home.x, y: home.y,
    state: "sit", egg: true, timer: 0,
  }));
}

export function newGame() {
  return {
    player: { x: START.x, y: START.y, facing: 1, carrying: null },
    animals: startAnimals(),
    nest: [],      // eggs hatching: { kind, t }
    pets: [],      // your animals: { kind, t }
    coins: 0,
  };
}

// One step of the game. `dir` is where the player is pushing (length 0 to
// 1). Changes `g` and returns what happened, for sounds and sparkles.
export function step(g, dir, dt) {
  const events = [];
  const p = g.player;
  const len = Math.hypot(dir.x, dir.y);
  const d = len > 1 ? { x: dir.x / len, y: dir.y / len } : dir;
  p.x = clamp(p.x + d.x * PLAYER_SPEED * dt, WALK.x, WALK.x + WALK.w);
  p.y = clamp(p.y + d.y * PLAYER_SPEED * dt, WALK.y, WALK.y + WALK.h);
  if (d.x > 0.1) p.facing = 1;
  if (d.x < -0.1) p.facing = -1;

  for (const a of g.animals) {
    a.timer += dt;
    const speed = KINDS[a.kind].speed;
    if (a.state === "sit") {
      if (!a.egg && a.timer >= REGROW) { a.egg = true; events.push({ t: "regrow", id: a.id }); }
      if (a.egg && a.timer >= SETTLE && !p.carrying && dist(p, a.home) <= GRAB && !atHome(p)) {
        a.egg = false;
        p.carrying = a.kind;
        a.state = "startled";
        a.timer = 0;
        events.push({ t: "grab", id: a.id });
      }
    } else if (a.state === "startled") {
      if (a.timer >= STARTLE) { a.state = "chase"; a.timer = 0; }
    } else if (a.state === "chase") {
      if (atHome(p) || !p.carrying) {
        a.state = "return";
      } else {
        const next = toward(a, p, speed * dt);
        a.x = Math.max(GREEN_LINE, next.x);   // it never crosses the green line
        a.y = next.y;
        if (dist(a, p) <= CATCH) {
          // Caught! It takes its egg back.
          p.carrying = null;
          a.egg = true;
          a.state = "return";
          events.push({ t: "caught", id: a.id });
        }
      }
    } else if (a.state === "return") {
      const next = toward(a, a.home, speed * dt);
      a.x = next.x;
      a.y = next.y;
      if (a.x === a.home.x && a.y === a.home.y) { a.state = "sit"; a.timer = 0; }
    }
  }

  // Home with an egg: into the nest it goes.
  if (p.carrying && atHome(p)) {
    g.nest.push({ kind: p.carrying, t: 0 });
    p.carrying = null;
    events.push({ t: "nest" });
  }
  for (const e of g.nest) e.t += dt;
  for (const e of g.nest.filter((e) => e.t >= HATCH)) {
    g.pets.push({ kind: e.kind, t: 0 });
    events.push({ t: "hatch", n: g.pets.length - 1 });
  }
  g.nest = g.nest.filter((e) => e.t < HATCH);

  // Every animal you own drops a coin now and then.
  g.pets.forEach((pet, n) => {
    pet.t += dt;
    while (pet.t >= COIN_EVERY) {
      pet.t -= COIN_EVERY;
      g.coins += KINDS[pet.kind].coin;
      events.push({ t: "coin", n });
    }
  });
  return events;
}

// What the camera shows: the whole field top to bottom, at least 1200
// across, the player in the middle, never past either end.
export const VIEW_MIN_WIDTH = 1200;
export function view(w, h) {
  const scale = Math.min(h / WORLD.h, w / VIEW_MIN_WIDTH);
  return { scale, width: w / scale, top: (h - WORLD.h * scale) / 2 };
}
export const cameraX = (x, width) => clamp(x - width / 2, 0, Math.max(0, WORLD.w - width));
