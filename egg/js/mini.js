// Mini bosses (Charlie, 2026-12-23): "mini bosses behind some of the
// chickens". Each stands behind a chicken and guards its egg, which sits in
// a bubble until the mini boss is beaten. Come close and it wakes and
// chases you; a hammer lies near by, and one bonk beats it. Without the
// hammer it bounces you back. While you're carrying an egg it leaves you
// alone, so the runs home stay fair. Pure rules, like boss.js.

export const NOTICE = 330;       // it wakes when you're this close to its place
export const GIVE_UP = 420;      // and goes home when you're this far from it
export const MINI_WAKE = 0.6;    // seconds to stand up
export const MINI_BONK = 125;    // how close, with the hammer, for a bonk
export const MINI_BUMP = 70;     // how close, without it, to get bounced
export const MINI_GRAB = 75;
export const LOSE_HAMMER = 650;  // take the hammer further than this and it's back where it was

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// One behind the chicken that lives at `chicken`. Its hammer lies towards
// the middle of the field.
export function newMini(level, chicken, speed) {
  const home = { x: chicken.x + 135, y: chicken.y - 12 };
  return {
    level, home, speed, x: home.x, y: home.y, facing: -1,
    state: "sleep",    // sleep, wake, chase, home, beaten
    timer: 0,
    held: false,       // is its hammer in your hands?
    hammerAt: { x: chicken.x + 70, y: chicken.y + (chicken.y < 470 ? 215 : -215) },
  };
}

// Back to its place (you've gone to another world). Beaten stays beaten.
export function settleMini(m) {
  m.held = false;
  if (m.state !== "beaten") Object.assign(m, { x: m.home.x, y: m.home.y, facing: -1, state: "sleep", timer: 0 });
}

// One step, after the player `p` has moved. `busy`: you've an egg, another
// hammer, or you're flying through the air. Returns events.
export function stepMini(m, p, busy, dt) {
  if (m.state === "beaten") return [];
  const events = [];
  const go = (state) => { m.state = state; m.timer = 0; };
  const away = dist(p, m.home);
  m.timer += dt;

  if (m.held && (busy || away > LOSE_HAMMER)) m.held = false;
  if (!m.held && !busy && dist(p, m.hammerAt) <= MINI_GRAB) {
    m.held = true;
    events.push({ t: "hammer", mini: m.level });
  }

  if (m.state === "sleep") {
    if (!busy && away <= NOTICE) { go("wake"); events.push({ t: "wake", mini: m.level }); }
  } else if (m.state === "wake") {
    if (m.timer >= MINI_WAKE) go("chase");
  } else {
    if (m.state === "chase" && (busy || away > GIVE_UP)) go("home");
    const to = m.state === "chase" ? p : m.home;
    const d = dist(m, to), k = d <= m.speed * dt ? 1 : (m.speed * dt) / d;
    if (Math.abs(to.x - m.x) > 1) m.facing = to.x < m.x ? -1 : 1;
    m.x += (to.x - m.x) * k;
    m.y += (to.y - m.y) * k;
    if (m.state === "home" && k === 1) { m.facing = -1; go("sleep"); }
  }

  if (m.held && dist(m, p) <= MINI_BONK) {
    m.held = false;
    go("beaten");
    events.push({ t: "bonk", mini: m.level, x: m.x, y: m.y }, { t: "minibeaten", mini: m.level });
  } else if (!m.held && !busy && m.state === "chase" && dist(m, p) <= MINI_BUMP) {
    events.push({ t: "bounced", mini: m.level, to: { x: Math.max(600, m.home.x - GIVE_UP - 40), y: p.y } });
  }
  return events;
}
