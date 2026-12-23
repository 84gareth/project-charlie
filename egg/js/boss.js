// World 1's boss (Charlie, 2026-12-23): "next to one of its little chickens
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
export const BOSS_HOME = { x: 5350, y: 720 };
export const BONKS = 3;
// Its little chickens, in the order the hammer visits them. Never behind the
// boss: v0.8.0 had one in the bottom corner, and after a bounce nobody was
// fast enough to get past the boss to it (Gareth, 2026-12-23). The test
// "every hammer can be reached after a bounce" guards this.
export const LITTLE = [{ x: 5600, y: 240 }, { x: 4750, y: 760 }, { x: 5450, y: 240 }];
export const HAMMER_OFFSET = { x: -125, y: 14 };
export const hammerSpot = (n) => ({ x: LITTLE[n].x + HAMMER_OFFSET.x, y: LITTLE[n].y + HAMMER_OFFSET.y });
// Its speed before each bonk: crosser each time, but always slower than a
// trained you (580 at run level 10, 830 at 20). Measured on these rules,
// running straight at the hammer and then the boss: every hammer needs run
// level 9 at most, whichever way you go in; at 4 you always get bounced
// going for the first.
export const BOSS_SPEEDS = [450, 490, 530];
export const BOSS_RUN_LEVEL = 10;
export const WAKE = 0.8;         // seconds it takes to stand up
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

export function newBoss() {
  return {
    x: BOSS_HOME.x, y: BOSS_HOME.y, facing: -1,
    state: "sleep",   // sleep, wake, chase, dizzy, home, beaten
    timer: 0,
    bonks: 0,
    // Lying by little chicken `spot`, in your hands, or in the air.
    hammer: { spot: 0, held: false, air: HAMMER_FLY },
    bounce: null,     // you, flying out of the yard: { t, x, y }
  };
}

// Is the hammer lying there, ready to pick up?
export const hammerReady = (b) => b.state !== "beaten" && !b.hammer.held && b.hammer.air >= HAMMER_FLY;

// While you're bouncing out of the yard, this moves you (not the joystick).
export function stepBounce(b, p, dt) {
  const o = b.bounce;
  o.t = Math.min(BOUNCE, o.t + dt);
  const k = o.t / BOUNCE;
  p.x = o.x + (GATE.x - o.x) * k;
  p.y = o.y + (GATE.y - o.y) * k;
  if (k >= 1) b.bounce = null;
}

// One step of the boss, after the player `p` has moved. Returns events.
export function stepBoss(b, p, dt) {
  const events = [];
  const h = b.hammer;
  b.timer += dt;
  h.air = Math.min(HAMMER_FLY, h.air + dt);
  if (b.state === "beaten") return events;
  const here = inYard(p) && !b.bounce;

  // Take the hammer out of the yard and it goes back where it was.
  if (h.held && !here) h.held = false;
  // Hands full with an egg? Then you can't pick it up.
  if (here && hammerReady(b) && !p.carrying && dist(p, hammerSpot(h.spot)) <= HAMMER_GRAB) {
    h.held = true;
    events.push({ t: "hammer" });
  }

  const go = (state) => { b.state = state; b.timer = 0; };
  if (b.state === "sleep") {
    if (here) { go("wake"); events.push({ t: "wake" }); }
  } else if (b.state === "wake") {
    if (b.timer >= WAKE) go(here ? "chase" : "home");
  } else if (b.state === "dizzy") {
    if (b.timer >= DIZZY) go(here ? "chase" : "home");
  } else if (b.state === "home") {
    // All the way home before it notices you again, or it would stand by the
    // way in and bounce you over and over.
    b.facing = BOSS_HOME.x < b.x ? -1 : 1;
    walk(b, BOSS_HOME, BOSS_SPEEDS[b.bonks] * dt);
    if (dist(b, BOSS_HOME) < 1) { b.facing = -1; go("sleep"); }
  } else if (b.state === "chase") {
    if (!here) go("home");
    else {
      b.facing = p.x < b.x ? -1 : 1;
      walk(b, p, BOSS_SPEEDS[b.bonks] * dt);
      b.x = Math.max(YARD.from + 100, b.x);   // it never leaves its yard
    }
  }

  // Close enough? With the hammer: bonk! Without it: boing, out you go.
  if (here && h.held && b.state !== "dizzy" && dist(b, p) <= BONK) {
    b.bonks += 1;
    h.held = false;
    if (b.bonks >= BONKS) {
      go("beaten");
      events.push({ t: "bonk", bonks: b.bonks }, { t: "beaten" });
    } else {
      go("dizzy");
      h.from = { x: b.x, y: b.y - 200 };
      h.air = 0;
      h.spot = b.bonks % LITTLE.length;
      events.push({ t: "bonk", bonks: b.bonks });
    }
  } else if (here && !h.held && b.state === "chase" && dist(b, p) <= BUMP) {
    b.bounce = { t: 0, x: p.x, y: p.y };
    events.push({ t: "bounced" });
  }
  return events;
}
