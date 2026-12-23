// The bosses, every rule checked in both worlds: a hammer by one of its little chickens, three bonks.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as B from "../../js/boss.js";

const STILL = { x: 0, y: 0 };
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function atYard(runLevel, y = 470, world = 1) {
  const g = R.newGame();
  R.goToWorld(g, world);
  g.runLevel = runLevel;
  g.player.x = B.YARD.from - 100;
  g.player.y = y;
  return g;
}
// Run straight at the hammer, then straight at the boss, until `stop`.
function fight(g, stop, seconds = 40) {
  const all = [];
  for (let t = 0; t < seconds; t += 1 / 60) {
    const b = g.boss, p = g.player;
    const to = b.hammer.held ? b : B.hammerSpot(b);
    const d = near(p, to) || 1;
    const ev = R.step(g, { x: (to.x - p.x) / d, y: (to.y - p.y) / d }, 1 / 60);
    all.push(...ev.map((e) => e.t));
    if (stop(ev, g)) break;
  }
  return all;
}
const beaten = (ev, g) => g.boss.state === "beaten";

for (const world of [1, 2]) {
const { runLevel: LEVEL, home: HOME, speeds: SPEEDS } = B.BOSSES[world - 1];

test(`world ${world}: the hammer lies next to one of the boss's little chickens (Charlie)`, () => {
  const { little } = B.BOSSES[world - 1];
  assert.eq(little.length, B.BONKS);
  for (let n = 0; n < little.length; n++) {
    const b = B.newBoss(world);
    b.hammer.spot = n;
    const s = B.hammerSpot(b);
    assert.lt(near(s, little[n]), 140, `by little chicken ${n}`);
    assert.ok(s.x > B.YARD.from + 100 && little[n].x + 40 < B.YARD.to && s.y > R.WALK.y && s.y < R.WALK.y + R.WALK.h, "you can reach it");
  }
});

test(`world ${world}: the boss sleeps until you walk into its yard, then chases you`, () => {
  const g = atYard(0, 470, world);
  for (let i = 0; i < 120; i++) R.step(g, STILL, 1 / 60);
  assert.eq(g.boss.state, "sleep");
  g.player.x = B.YARD.from + 60;
  R.step(g, STILL, 1 / 60);
  assert.eq(g.boss.state, "wake");
  const d = near(g.boss, g.player);
  for (let t = 0; t < B.WAKE + 0.3; t += 1 / 60) R.step(g, STILL, 1 / 60);
  assert.eq(g.boss.state, "chase");
  assert.lt(near(g.boss, g.player), d);
});

test(`world ${world}: trained enough: hammer, bonk, three times, and the boss is beaten`, () => {
  const g = atYard(LEVEL, 470, world);
  const ev = fight(g, beaten);
  assert.eq(g.boss.state, "beaten");
  assert.eq(ev.filter((t) => t === "hammer").length, 3);
  assert.eq(ev.filter((t) => t === "bonk").length, B.BONKS);
  assert.notOk(ev.includes("bounced"), "without being bounced once");
});

test(`world ${world}: not trained: the boss gets you before the hammer`, () => {
  for (const level of [0, 2, 4]) for (const y of [200, 470, 780]) {
    const g = atYard(level, y, world);
    const ev = fight(g, (e) => e.some((x) => x.t === "bounced" || x.t === "hammer"));
    assert.eq(ev[ev.length - 1], "bounced", `run level ${level}, going in at ${y}`);
  }
});

test(`world ${world}: each bonk sends the hammer to the next little chicken, and the boss is dizzy`, () => {
  const g = atYard(LEVEL, 470, world);
  fight(g, (e) => e.some((x) => x.t === "bonk"));
  assert.eq([g.boss.bonks, g.boss.state, g.boss.hammer.spot, g.boss.hammer.held], [1, "dizzy", 1, false]);
  assert.notOk(B.hammerReady(g.boss), "still in the air");
  // Dizzy, it can't bounce you, even touching.
  g.player.x = g.boss.x; g.player.y = g.boss.y;
  for (let i = 0; i < 30; i++) assert.notOk(R.step(g, STILL, 1 / 60).some((e) => e.t === "bounced"));
});

test(`world ${world}: bounced: you land outside the yard, and your bonks still count`, () => {
  const g = atYard(0, 470, world);
  g.boss.bonks = 1;
  g.boss.hammer.spot = 1;
  g.boss.state = "chase";
  g.player.x = g.boss.x + 20; g.player.y = g.boss.y;
  assert.ok(R.step(g, STILL, 1 / 60).some((e) => e.t === "bounced"));
  for (let t = 0; t < B.BOUNCE + 0.05; t += 1 / 60) R.step(g, { x: 1, y: 0 }, 1 / 60);
  assert.eq(g.boss.bounce, null);
  assert.lt(g.player.x, B.YARD.from);
  assert.eq(g.boss.bonks, 1);
  for (let i = 0; i < 300; i++) R.step(g, STILL, 1 / 60);
  assert.eq(g.boss.state, "sleep", "it goes back to bed");
  assert.lt(near(g.boss, HOME), 2);
});

test(`world ${world}: the hammer can't leave the yard, and needs empty hands`, () => {
  const g = atYard(0, 470, world);
  g.boss.hammer.held = true;
  R.step(g, STILL, 1 / 60);
  assert.notOk(g.boss.hammer.held, "back by its little chicken");
  const s = B.hammerSpot(g.boss);
  g.player.x = s.x; g.player.y = s.y; g.player.carrying = 3;
  R.step(g, STILL, 1 / 60);
  assert.notOk(g.boss.hammer.held, "hands full with an egg");
  g.player.carrying = null;
  R.step(g, STILL, 1 / 60);
  assert.ok(g.boss.hammer.held);
});

test(`world ${world}: a beaten boss stays beaten and never bounces you`, () => {
  const g = atYard(LEVEL, 470, world);
  fight(g, beaten);
  g.player.x = g.boss.x; g.player.y = g.boss.y;
  for (let i = 0; i < 300; i++) assert.eq(R.step(g, STILL, 1 / 60).length, 0);
  assert.eq(g.boss.state, "beaten");
});

// Gareth, 2026-12-23: the hammer sat in a corner behind the boss, and even
// fully trained nobody could reach it after being bounced.
test(`world ${world}: every hammer can be reached after a bounce, whichever way you go back in`, () => {
  for (let bonks = 0; bonks < B.BONKS; bonks++) {
    for (const level of [LEVEL, 15, R.MAX_RUN_LEVEL]) for (const y of [150, 300, 470, 640, 800]) {
      const g = atYard(level, y, world);
      g.boss.bonks = bonks;
      g.boss.hammer.spot = bonks;
      const ev = fight(g, (e) => e.some((x) => x.t === "bonk" || x.t === "bounced"));
      assert.ok(ev.includes("bonk") && !ev.includes("bounced"), `${bonks} bonks done, run level ${level}, going in at ${y}`);
    }
  }
});

test(`world ${world}: wherever the boss is when you run back in, you never get stuck`, () => {
  for (let bonks = 0; bonks < B.BONKS; bonks++) for (const bx of [4500, 4800, 5100, 5400, 5700]) for (const by of [200, 500, 800]) {
    const g = atYard(LEVEL, 470, world);
    Object.assign(g.boss, { bonks, state: "home", x: bx, y: by });
    g.boss.hammer.spot = bonks;
    const ev = fight(g, (e) => e.some((x) => x.t === "bonk"), 20);
    assert.ok(ev.includes("bonk"), `${bonks} bonks done, boss at ${bx},${by}`);
    assert.ok(ev.filter((t) => t === "bounced").length <= 1, `no more than one more bounce (boss at ${bx},${by})`);
  }
});

test(`world ${world}: a trained you is always faster than the boss`, () => {
  const g = atYard(LEVEL, 470, world);
  for (const s of SPEEDS) assert.lt(s, R.playerSpeed(g));
});

test(`world ${world}: not trained at all, going back in after a bounce doesn't help`, () => {
  const g = atYard(0, 470, world);
  const ev = fight(g, (e) => e.some((x) => x.t === "hammer"), 40);
  assert.notOk(ev.includes("hammer"));
  assert.gt(ev.filter((t) => t === "bounced").length, 3);
});

}

// ─── On to world 2 ────────────────────────────────────────────────────────

const beatIt = (world) => {
  const g = R.newGame();
  R.goToWorld(g, world);
  g.runLevel = R.MAX_RUN_LEVEL;
  g.player.x = B.YARD.from - 100;
  g.player.y = 470;
  fight(g, beaten);
  assert.eq(g.boss.state, "beaten");
  return g;
};
const waitAt = (g, spot, seconds) => {
  const all = [];
  for (let t = 0; t < seconds; t += 1 / 60) { Object.assign(g.player, spot); all.push(...R.step(g, STILL, 1 / 60).map((e) => e.t)); }
  return all;
};

test("beat world 1's boss and a way to world 2 opens; not before", () => {
  const g = R.newGame();
  assert.notOk(B.portalOpen(g.boss));
  g.boss.state = "dizzy";
  assert.notOk(waitAt(g, B.PORTAL, 1).includes("world"));
  const h = beatIt(1);
  assert.notOk(waitAt(h, { x: 4600, y: 200 }, B.PORTAL_OPENS + 0.1).includes("world"), "you have to walk into it");
  assert.ok(B.portalOpen(h.boss));
  assert.eq(h.world, 1);
  Object.assign(h.player, B.PORTAL);
  assert.ok(R.step(h, STILL, 1 / 60).some((e) => e.t === "world" && e.world === 2));
  assert.eq([h.world, h.boss.world, h.boss.state, h.boss.bonks], [2, 2, "sleep", 0]);
  assert.eq([h.player.x, h.player.y], [R.START.x, R.START.y]);
});

test("world 2 is all the same, and you keep everything you've got", () => {
  const g = beatIt(1);
  Object.assign(g, { coins: 77, treadmill: 3, runLevel: 13 });
  g.pets.push({ level: 4, t: 0 });
  g.nest.push({ level: 2, t: 0 });
  g.animals[2].egg = false;
  R.goToWorld(g, 2);
  assert.eq([g.coins, g.treadmill, g.runLevel, g.pets.length, g.nest.length], [77, 3, 13, 1, 1]);
  const fresh = R.newGame();
  assert.eq(g.animals, fresh.animals, "the same ten animals, all their eggs back");
});

test("world 2's boss is different: faster, somewhere else, and needs more training", () => {
  const [one, two] = B.BOSSES;
  for (let i = 0; i < 3; i++) assert.gt(two.speeds[i], one.speeds[i]);
  assert.gt(two.runLevel, one.runLevel);
  assert.gt(near(one.home, two.home), 300);
});

test("after world 2's boss there's nowhere to go yet, and nothing breaks", () => {
  const g = beatIt(2);
  assert.eq(waitAt(g, B.PORTAL, 5).length, 0);
  assert.eq(g.world, 2);
});
