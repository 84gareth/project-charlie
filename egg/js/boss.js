// The bosses, one for each world (Charlie, 2026-12-23): "next to one of its little chickens
// there's a weapon that you can bonk the boss's head" with.
//
// Past the black zone is the boss's yard. Walk in and the boss wakes up and
// chases you. A hammer lies next to one of its little chickens: run to it,
// then run at the boss, bonk! The boss goes dizzy and the hammer flies over
// to the next little chicken. Three bonks and it's beaten. If the boss
// reaches you and you've no hammer, you bounce back out of the yard; your
// bonks still count. Pure rules: no page, no timers.

export const YARD = { from: 4400, to: 5800 };
export const inYard = (p) => p.x > YARD.from + 40;

// Each boss: where it sleeps; its little chickens, in the order the hammer
// visits them; its speed before each bonk (crosser each time, one bonk
// for each); how many seconds it takes to stand up; and the run level that's sure to win, whichever way you go in. Measured on these
// rules, running straight at the hammer and then the boss.
// Never put a hammer behind the boss: v0.8.0 had one in the bottom corner,
// and after a bounce nobody was fast enough to get past the boss to it
// (Gareth, 2026-12-23). The test "every hammer can be reached after a
// bounce" guards this. A boss is always slower than a trained you.
export const BOSSES = [
  { // World 1: the giant chicken in its straw yard.
    home: { x: 5350, y: 720 },
    little: [{ x: 5600, y: 240 }, { x: 4750, y: 760 }, { x: 5450, y: 240 }],
    speeds: [450, 490, 530],
    runLevel: 10,
    wake: 0.8,
  },
  { // World 2: the fire chicken on its volcano (all as world 1, but faster).
    home: { x: 5350, y: 240 },
    little: [{ x: 5600, y: 750 }, { x: 4750, y: 240 }, { x: 5450, y: 750 }],
    speeds: [640, 655, 670],
    runLevel: 14,
    wake: 0.8,
  },
  { // World 3, the last: the mega hard galaxy chicken. Five bonks, and it
    // jumps up almost at once.
    home: { x: 5350, y: 720 },
    little: [{ x: 5600, y: 240 }, { x: 4750, y: 760 }, { x: 5450, y: 240 }, { x: 4950, y: 240 }, { x: 5400, y: 240 }],
    speeds: [900, 925, 950, 975, 1000],
    runLevel: 90,   // so 100 leaves room for a wobbly thumb
    wake: 0.3,
  },
];
export const LAST = BOSSES.length;
export const bossOf = (b) => BOSSES[b.world - 1];
export const HAMMER_OFFSET = { x: -125, y: 14 };
// Where the hammer lies (or is flying to).
export function hammerSpot(b) {
  const c = bossOf(b).little[b.hammer.spot];
  return { x: c.x + HAMMER_OFFSET.x, y: c.y + HAMMER_OFFSET.y };
}
export const DIZZY = 1.2;        // seconds of seeing stars after a bonk
export const HAMMER_FLY = 0.6;   // seconds the hammer is in the air
export const HAMMER_GRAB = 75;
export const BONK = 150;         // how close, with the hammer, for a bonk
export const BUMP = 95;          // how close, without it, to get bounced
export const BOUNCE = 0.7;       // seconds of flying back out of the yard
// Where you land.
export const GATE = { x: YARD.from - 130, y: 470 };

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function walk(from, to, by) {
  const d = dist(from, to);
  const k = d <= by ? 1 : by / d;
  from.x += (to.x - from.x) * k;
  from.y += (to.y - from.y) * k;
}

// Beat the boss and a way to the next world opens here (see doors in
// rules.js). Not after the last one: that's the end of the game.
export const PORTAL = { x: 5150, y: 480 };
export const PORTAL_OPENS = 1.5;   // seconds after the last bonk
export const PORTAL_REACH = 70;
export const portalOpen = (b) => b.state === "beaten" && b.world < LAST && b.timer >= PORTAL_OPENS;

export function newBoss(world = 1) {
  const { home } = BOSSES[world - 1];
  return {
    world,
    x: home.x, y: home.y, facing: -1,
    state: "sleep",   // sleep, wake, chase, dizzy, home, beaten
    timer: 0,
    bonks: 0,
    // Lying by little chicken `spot`, in your hands, or in the air.
    hammer: { spot: 0, held: false, air: HAMMER_FLY },
    bounce: null,     // you, flying out of the yard: { t, x, y, to } (mini bosses use it too)
  };
}

// Is the hammer lying there, ready to pick up?
export const hammerReady = (b) => b.state !== "beaten" && !b.hammer.held && b.hammer.air >= HAMMER_FLY;

// While you're bouncing through the air, this moves you (not the joystick).
export function stepBounce(b, p, dt) {
  const o = b.bounce;
  o.t = Math.min(BOUNCE, o.t + dt);
  const k = o.t / BOUNCE;
  p.x = o.x + (o.to.x - o.x) * k;
  p.y = o.y + (o.to.y - o.y) * k;
  if (k >= 1) b.bounce = null;
}

// You've gone to another world: it goes back to bed. Your bonks still count,
// and a beaten boss stays beaten.
export function tuckIn(b) {
  if (b.state === "beaten") return;
  Object.assign(b, { ...bossOf(b).home, facing: -1, state: "sleep", timer: 0, bounce: null });
  b.hammer.held = false;
}

// One step of the boss, after the player `p` has moved. Returns events.
export function stepBoss(b, p, dt) {
  const events = [];
  const h = b.hammer;
  b.timer += dt;
  h.air = Math.min(HAMMER_FLY, h.air + dt);
  if (b.state === "beaten") return events;
  const { home, little, speeds, wake } = bossOf(b);
  const here = inYard(p) && !b.bounce;

  // Take the hammer out of the yard and it goes back where it was.
  if (h.held && !here) h.held = false;
  // Hands full with an egg? Then you can't pick it up.
  if (here && hammerReady(b) && !p.carrying && dist(p, hammerSpot(b)) <= HAMMER_GRAB) {
    h.held = true;
    events.push({ t: "hammer" });
  }

  const go = (state) => { b.state = state; b.timer = 0; };
  if (b.state === "sleep") {
    if (here) { go("wake"); events.push({ t: "wake" }); }
  } else if (b.state === "wake") {
    if (b.timer >= wake) go(here ? "chase" : "home");
  } else if (b.state === "dizzy") {
    if (b.timer >= DIZZY) go(here ? "chase" : "home");
  } else if (b.state === "home") {
    // All the way home before it notices you again, or it would stand by the
    // way in and bounce you over and over.
    b.facing = home.x < b.x ? -1 : 1;
    walk(b, home, speeds[b.bonks] * dt);
    if (dist(b, home) < 1) { b.facing = -1; go("sleep"); }
  } else if (b.state === "chase") {
    if (!here) go("home");
    else {
      b.facing = p.x < b.x ? -1 : 1;
      walk(b, p, speeds[b.bonks] * dt);
      b.x = Math.max(YARD.from + 100, b.x);   // it never leaves its yard
    }
  }

  // Close enough? With the hammer: bonk! Without it: boing, out you go.
  if (here && h.held && b.state !== "dizzy" && dist(b, p) <= BONK) {
    b.bonks += 1;
    h.held = false;
    if (b.bonks >= speeds.length) {
      go("beaten");
      events.push({ t: "bonk", bonks: b.bonks }, { t: "beaten" });
    } else {
      go("dizzy");
      h.from = { x: b.x, y: b.y - 200 };
      h.air = 0;
      h.spot = b.bonks % little.length;
      events.push({ t: "bonk", bonks: b.bonks });
    }
  } else if (here && !h.held && b.state === "chase" && dist(b, p) <= BUMP) {
    b.bounce = { t: 0, x: p.x, y: p.y, to: GATE };
    events.push({ t: "bounced" });
  }
  return events;
}
