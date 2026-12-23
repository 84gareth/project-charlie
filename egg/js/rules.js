// Charlie's egg game, the rules as pure data and maths (no page, no
// timers). Charlie: "You steal the eggs from the animals, and then you
// hatch them ... the animals give you money. The more money you get, the
// more bigger your [treadmill] gets. The more bigger your [treadmill] gets,
// the more speed you can get. The more speed you can get, the more rare
// animals eggs you can steal from." The animal "chases you to your green
// line. If you pass the green line, the animal must stop and it should go
// back to the place you stole it from." And: "each egg, the animals get
// faster, and the more faster you get, the more faster animals you can get."
//
// A field seen from above, in world units. Your base is on the left,
// behind the green line: a tile where eggs hatch, a treadmill, and a pen
// for your animals. Out in the field sit ten animals on ten eggs: Charlie's
// ten egg levels, the higher the level the further away and the faster
// its animal.

import { YARD, LAST, PORTAL, PORTAL_REACH, newBoss, tuckIn, portalOpen, stepBoss, stepBounce } from "./boss.js";
import { newMini, settleMini, stepMini } from "./mini.js";

// The field, then the boss's yard at the far end.
export const WORLD = { w: YARD.to, h: 900 };
export const WALK = { x: 60, y: 130, w: WORLD.w - 120, h: 700 };
// Cross this (going left) and you're home.
export const GREEN_LINE = 520;
// Charlie: eggs hatch on a tile (not a nest). Up to 8 eggs sit on it.
export const TILE = { x: 70, y: 180, w: 190, h: 160 };
export function tileSpot(i) {
  return { x: TILE.x + 38 + (i % 4) * 38, y: TILE.y + 70 + (Math.floor(i / 4) % 2) * 62 };
}
export const TREADMILL = { x: 280, y: 190, w: 200, h: 130 };
// Charlie: a round pen "that can hold 20 chickens". (x, y) is its middle.
export const PEN = { x: 265, y: 665, r: 200, holds: 20 };
export const START = { x: 400, y: 420 };

// The treadmill runs all the time, like a real one (Charlie): its belt
// carries you backwards (to the left) at your own speed. Run forwards and
// you stay on the spot; stop and it carries you off the back; step up or
// down to hop off the side.
// Running on the treadmill trains you (Charlie: "Running on the treadmill
// should level you up more"): keep running forwards on it and you gain run
// levels, each one faster. Coins make the treadmill bigger, and a bigger
// treadmill trains you quicker ("the more bigger your [treadmill] gets,
// the more speed you can get").
// Your speed: this, plus a bit for every run level. "You need 100 speed to
// finish the whole game" (Charlie), so run levels go up to 100. After 20
// each adds less (or nobody could steer) and comes twice as quickly.
export const PLAYER_SPEED = 330;
export const RUN_STEP = 25;
export const FAST_FROM = 20;
export const FAST_STEP = 5;
export const MAX_RUN_LEVEL = 100;
// Seconds of running for one run level on the smallest treadmill; each
// treadmill level makes it quicker.
export const RUN_SECONDS = 6;
export const MAX_TREADMILL = 10;
// What the next treadmill level costs, in coins (Claude's numbers, to tune).
export const TREAD_PRICES = [10, 25, 50, 90, 150, 240, 360, 520, 750, 1000];
// Seconds between treadmill upgrades while you stand on it.
export const TREAD_WAIT = 1.2;

// Charlie's ten egg levels. Each level's animal is faster, so "you need to
// level up to beat them" (Charlie): measured so that egg level n needs run
// level 2(n-1) to get home safe, running straight back (0, 2, 4 ... 18 of
// 20). Speeds found by a search over the real rules (2026-12-22): each is
// the middle of the range that needs exactly that many run levels, except
// level 1, kept slow so the first chicken is easy. Retune with
// RUN_LEVEL_NEEDED and the test "each egg needs two more run levels".
export const SPEEDS = [300, 555, 565, 600, 645, 690, 740, 790, 845, 895];
export const RUN_LEVEL_NEEDED = (n) => 2 * (n - 1);
export const LEVELS = Array.from({ length: 10 }, (_, i) => ({
  level: i + 1,
  speed: SPEEDS[i],
  coin: (i + 1) * (i + 1),
  x: 1000 + i * 340,
  y: i % 2 ? 640 : 300,
}));
// World 3, the cosmic area: "you find a silver, golden, and bronze chicken,
// and they are the fastest chickens in the game" (Charlie). Levels 11 to 13.
// They only jump for a moment before they chase. `needs` is the run level
// that gets you home safe, measured like SPEEDS; 5 less gets you caught.
export const METAL_STARTLE = 0.3;
export const METALS = [
  { level: 11, metal: "bronze", speed: 1160, coin: 200, x: 2100, y: 300, needs: 40 },
  { level: 12, metal: "silver", speed: 1200, coin: 350, x: 2900, y: 640, needs: 60 },
  { level: 13, metal: "gold", speed: 1270, coin: 600, x: 3800, y: 300, needs: 80 },
];
export const levelOf = (n) => (n <= LEVELS.length ? LEVELS[n - 1] : METALS[n - LEVELS.length - 1]);
export const levelsIn = (world) => (world === LAST ? METALS : LEVELS);

// Charlie's five zones, two animals in each, nearest first: grassy, fiery,
// watery, poisonous, black. Each starts halfway between two animals. Only
// how the ground looks: a zone doesn't do anything to you.
export const ZONES = ["grass", "fire", "water", "poison", "black"].map((kind, i, all) => {
  const edge = (n) => (LEVELS[n - 1].x + LEVELS[n].x) / 2;
  return {
    kind,
    from: i === 0 ? GREEN_LINE : edge(i * 2),
    to: i === all.length - 1 ? YARD.from : edge(i * 2 + 2),
  };
});
// The last world is all one zone: space.
export const zonesIn = (world) => (world === LAST ? [{ kind: "cosmic", from: GREEN_LINE, to: YARD.from }] : ZONES);
export const zoneAt = (x, world = 1) => zonesIn(world).find((z) => x >= z.from && x < z.to) || null;

// Seconds the animal jumps in surprise before it chases: time to get away.
export const STARTLE = 0.6;
// Walk this close to an egg and you pick it up. The egg sits in front of
// its animal (drawn there, big and easy to see).
export const GRAB = 70;
export const EGG_OFFSET = { x: -75, y: 22 };
export const eggSpot = (a) => ({ x: a.home.x + EGG_OFFSET.x, y: a.home.y + EGG_OFFSET.y });
// The animal catches you this close, and takes its egg back (Claude's pick).
export const CATCH = 45;
// Seconds an animal sits before its egg can be taken (again): without it,
// a caught player standing on the egg grabbed it straight back, forever.
export const SETTLE = 1.0;
// Seconds for a stolen egg to grow back once its animal is home.
export const REGROW = 4;
// Seconds for an egg in the nest to hatch.
export const HATCH = 3;
// Each animal you own drops coins this often.
export const COIN_EVERY = 2;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const toward = (from, to, most) => {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy);
  return d <= most ? { x: to.x, y: to.y } : { x: from.x + (dx / d) * most, y: from.y + (dy / d) * most };
};
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const atHome = (p) => p.x < GREEN_LINE;
export const onTreadmill = (p) =>
  p.x >= TREADMILL.x && p.x <= TREADMILL.x + TREADMILL.w && p.y >= TREADMILL.y && p.y <= TREADMILL.y + TREADMILL.h;
export const playerSpeed = (g) => PLAYER_SPEED + Math.min(g.runLevel, FAST_FROM) * RUN_STEP + Math.max(0, g.runLevel - FAST_FROM) * FAST_STEP;
// Run levels gained per second of running on the treadmill.
export const trainRate = (g) => ((1 + g.treadmill * 0.5) / RUN_SECONDS) * (g.runLevel >= FAST_FROM ? 2 : 1);
export const nextPrice = (g) => (g.treadmill < MAX_TREADMILL ? TREAD_PRICES[g.treadmill] : null);

// Where your nth animal sits in the round pen, so they never stack.
// One in the middle, then a ring of 7, then a ring of 12: 20 places. Feet
// sit a bit low so the whole chicken looks centred. (After 20 they share.)
export function penSpot(n) {
  const i = n % PEN.holds;
  const [k, count, r] = i === 0 ? [0, 1, 0] : i < 8 ? [i - 1, 7, 78] : [i - 8, 12, 152];
  const a = (k / count) * Math.PI * 2 - Math.PI / 2;
  return { x: PEN.x + Math.cos(a) * r, y: PEN.y + 30 + Math.sin(a) * r };
}

const newAnimals = (world) => levelsIn(world).map((L) => ({
  id: L.level, level: L.level, home: { x: L.x, y: L.y }, x: L.x, y: L.y,
  state: "sit", egg: true, timer: SETTLE,
}));

// Which chickens have a mini boss behind them. Each is a quarter slower
// than you are when you're trained enough to rob its chicken.
export const MINI_LEVELS = [3, 6, 9, 13];
const speedAt = (runLevel) => playerSpeed({ runLevel });
const newMinis = (world) => levelsIn(world).filter((L) => MINI_LEVELS.includes(L.level))
  .map((L) => newMini(L.level, L, speedAt(L.needs || RUN_LEVEL_NEEDED(L.level)) * 0.75));
// Is this chicken's egg still in its bubble? And have you a hammer?
export const guarded = (g, level) => g.minis.some((m) => m.level === level && m.state !== "beaten");
export const miniHammer = (g) => g.minis.some((m) => m.held);

export function newGame() {
  const boss = newBoss(1), minis = newMinis(1);
  return {
    world: 1,
    player: { x: START.x, y: START.y, facing: 1, carrying: null },
    animals: newAnimals(1),
    nest: [],      // eggs hatching: { level, t }
    pets: [],      // your animals: { level, t }
    coins: 0,
    treadmill: 0,  // how many times it's grown
    treadWait: 0,
    runLevel: 0,   // how fast you've trained (see playerSpeed)
    training: 0,   // 0 to 1: the way to your next run level
    boss,          // this world's
    bosses: { 1: boss },   // each world's, once you've been there
    minis,         // this world's mini bosses
    allMinis: { 1: minis },   // each world's, once you've been there
    finished: false,       // the last boss is beaten: you've done it all
  };
}

// The doors between the worlds (Gareth, 2026-12-23: "portals to go back and
// forth between each level"). Just over the green line: at the top, back to
// the world before; at the bottom, on to the next, once this world's boss is
// beaten. And one in the yard where you beat the boss. They ignore you while
// you've an egg, and keep clear of the straight runs home.
export const DOOR_BACK = { x: 660, y: 170 };
export const DOOR_ON = { x: 660, y: 790 };
export const DOOR_REACH = 45;
// FOR TESTING (Gareth, 2026-12-23): world 1's door on is always open. To
// take that out, make this false.
export const SHORTCUT = true;
export function doors(g) {
  const w = g.world, out = [];
  if (w > 1) out.push({ to: w - 1, ...DOOR_BACK, reach: DOOR_REACH });
  if (w < LAST && (g.boss.state === "beaten" || (SHORTCUT && w === 1))) out.push({ to: w + 1, ...DOOR_ON, reach: DOOR_REACH });
  if (portalOpen(g.boss)) out.push({ to: w + 1, ...PORTAL, reach: PORTAL_REACH, big: true });
  return out;
}

// Off to another world. Charlie, of world 2: "all the same, but with a
// different boss, a different area for the boss, and a fiery pen". You keep
// your coins, your speed, your treadmill and all your animals, and the
// field has all its eggs back.
export function goToWorld(g, world) {
  tuckIn(g.boss);
  g.minis.forEach(settleMini);
  g.world = world;
  g.animals = newAnimals(world);
  g.bosses[world] = g.bosses[world] || newBoss(world);
  g.boss = g.bosses[world];
  g.allMinis[world] = g.allMinis[world] || newMinis(world);
  g.minis = g.allMinis[world];
  g.player.x = START.x;
  g.player.y = START.y;
  g.player.facing = 1;
}

// One step of the game. `dir` is where the player is pushing (length 0 to
// 1). Changes `g` and returns what happened, for sounds and sparkles.
export function step(g, dir, dt) {
  const events = [];
  const p = g.player;
  const len = Math.hypot(dir.x, dir.y);
  const d = len > 1 ? { x: dir.x / len, y: dir.y / len } : dir;
  const speed = playerSpeed(g);
  const belt = onTreadmill(p) ? speed : 0;
  if (g.boss.bounce) {
    stepBounce(g.boss, p, dt);
  } else {
    p.x = clamp(p.x + (d.x * speed - belt) * dt, WALK.x, WALK.x + WALK.w);
    p.y = clamp(p.y + d.y * speed * dt, WALK.y, WALK.y + WALK.h);
  }
  if (d.x > 0.1) p.facing = 1;
  if (d.x < -0.1) p.facing = -1;

  for (const m of g.minis) {
    const busy = !!p.carrying || !!g.boss.bounce || g.boss.hammer.held || g.minis.some((o) => o !== m && o.held);
    const ev = stepMini(m, p, busy, dt);
    events.push(...ev);
    const hit = ev.find((e) => e.t === "bounced");
    if (hit) g.boss.bounce = { t: 0, x: p.x, y: p.y, to: hit.to };
  }

  for (const a of g.animals) {
    a.timer += dt;
    const aspeed = levelOf(a.level).speed;
    if (a.state === "sit") {
      if (!a.egg && a.timer >= REGROW) { a.egg = true; events.push({ t: "regrow", id: a.id }); }
      if (a.egg && a.timer >= SETTLE && !p.carrying && !guarded(g, a.level) && !miniHammer(g) && !g.boss.bounce && dist(p, eggSpot(a)) <= GRAB && !atHome(p)) {
        a.egg = false;
        p.carrying = a.level;
        a.state = "startled";
        a.timer = 0;
        events.push({ t: "grab", id: a.id });
      }
    } else if (a.state === "startled") {
      if (a.timer >= (a.level > LEVELS.length ? METAL_STARTLE : STARTLE)) { a.state = "chase"; a.timer = 0; }
    } else if (a.state === "chase") {
      if (atHome(p) || !p.carrying) {
        a.state = "return";
      } else {
        const next = toward(a, p, aspeed * dt);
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
      const next = toward(a, a.home, aspeed * dt);
      a.x = next.x;
      a.y = next.y;
      if (a.x === a.home.x && a.y === a.home.y) { a.state = "sit"; a.timer = 0; }
    }
  }

  events.push(...stepBoss(g.boss, p, dt));
  if (g.world === LAST && events.some((e) => e.t === "beaten")) {
    g.finished = true;
    events.push({ t: "finished" });
  }
  const door = !p.carrying && !g.boss.bounce && doors(g).find((o) => dist(p, o) <= o.reach);
  if (door) {
    goToWorld(g, door.to);
    events.push({ t: "world", world: g.world });
  }

  // Home with an egg: onto the hatching tile it goes.
  if (p.carrying && atHome(p)) {
    g.nest.push({ level: p.carrying, t: 0 });
    p.carrying = null;
    events.push({ t: "nest" });
  }
  for (const e of g.nest) e.t += dt;
  for (const e of g.nest.filter((e) => e.t >= HATCH)) {
    g.pets.push({ level: e.level, t: 0 });
    events.push({ t: "hatch", n: g.pets.length - 1 });
  }
  g.nest = g.nest.filter((e) => e.t < HATCH);

  // Every animal you own drops coins now and then.
  g.pets.forEach((pet, n) => {
    pet.t += dt;
    while (pet.t >= COIN_EVERY) {
      pet.t -= COIN_EVERY;
      g.coins += levelOf(pet.level).coin;
      events.push({ t: "coin", n });
    }
  });

  // Running forwards on the treadmill trains you up.
  if (onTreadmill(p) && d.x > 0.5 && g.runLevel < MAX_RUN_LEVEL) {
    g.training += trainRate(g) * dt;
    if (g.training >= 1) {
      g.training -= 1;
      g.runLevel += 1;
      if (g.runLevel === MAX_RUN_LEVEL) g.training = 0;
      events.push({ t: "levelup", level: g.runLevel });
    }
  }

  // Step on the treadmill with enough coins: it grows, and trains you quicker.
  g.treadWait = Math.max(0, g.treadWait - dt);
  const price = nextPrice(g);
  if (price !== null && onTreadmill(p) && g.coins >= price && g.treadWait === 0) {
    g.coins -= price;
    g.treadmill += 1;
    g.treadWait = TREAD_WAIT;
    events.push({ t: "treadmill", level: g.treadmill });
  }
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
