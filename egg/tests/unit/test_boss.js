// World 1's boss: a hammer by one of its little chickens, three bonks.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as B from "../../js/boss.js";

const STILL = { x: 0, y: 0 };
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function atYard(runLevel, y = 470) {
  const g = R.newGame();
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
    const to = b.hammer.held ? b : B.hammerSpot(b.hammer.spot);
    const d = near(p, to) || 1;
    const ev = R.step(g, { x: (to.x - p.x) / d, y: (to.y - p.y) / d }, 1 / 60);
    all.push(...ev.map((e) => e.t));
    if (stop(ev, g)) break;
  }
  return all;
}
const beaten = (ev, g) => g.boss.state === "beaten";

test("the hammer lies next to one of the boss's little chickens (Charlie)", () => {
  for (let n = 0; n < B.LITTLE.length; n++) {
    const s = B.hammerSpot(n);
    assert.lt(near(s, B.LITTLE[n]), 140, `by little chicken ${n}`);
    assert.ok(s.x > B.YARD.from + 100 && B.LITTLE[n].x + 40 < B.YARD.to && s.y > R.WALK.y && s.y < R.WALK.y + R.WALK.h, "you can reach it");
  }
});

test("the boss sleeps until you walk into its yard, then chases you", () => {
  const g = atYard(0);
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

test("trained enough: hammer, bonk, three times, and the boss is beaten", () => {
  const g = atYard(B.BOSS_RUN_LEVEL);
  const ev = fight(g, beaten);
  assert.eq(g.boss.state, "beaten");
  assert.eq(ev.filter((t) => t === "hammer").length, 3);
  assert.eq(ev.filter((t) => t === "bonk").length, B.BONKS);
  assert.notOk(ev.includes("bounced"), "without being bounced once");
});

test("not trained: the boss gets you before the hammer", () => {
  for (const level of [0, 2, 4]) for (const y of [200, 470, 780]) {
    const g = atYard(level, y);
    const ev = fight(g, (e) => e.some((x) => x.t === "bounced" || x.t === "hammer"));
    assert.eq(ev[ev.length - 1], "bounced", `run level ${level}, going in at ${y}`);
  }
});

test("each bonk sends the hammer to the next little chicken, and the boss is dizzy", () => {
  const g = atYard(B.BOSS_RUN_LEVEL);
  fight(g, (e) => e.some((x) => x.t === "bonk"));
  assert.eq([g.boss.bonks, g.boss.state, g.boss.hammer.spot, g.boss.hammer.held], [1, "dizzy", 1, false]);
  assert.notOk(B.hammerReady(g.boss), "still in the air");
  // Dizzy, it can't bounce you, even touching.
  g.player.x = g.boss.x; g.player.y = g.boss.y;
  for (let i = 0; i < 30; i++) assert.notOk(R.step(g, STILL, 1 / 60).some((e) => e.t === "bounced"));
});

test("bounced: you land outside the yard, and your bonks still count", () => {
  const g = atYard(0);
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
  assert.lt(near(g.boss, B.BOSS_HOME), 2);
});

test("the hammer can't leave the yard, and needs empty hands", () => {
  const g = atYard(0);
  g.boss.hammer.held = true;
  R.step(g, STILL, 1 / 60);
  assert.notOk(g.boss.hammer.held, "back by its little chicken");
  const s = B.hammerSpot(0);
  g.player.x = s.x; g.player.y = s.y; g.player.carrying = 3;
  R.step(g, STILL, 1 / 60);
  assert.notOk(g.boss.hammer.held, "hands full with an egg");
  g.player.carrying = null;
  R.step(g, STILL, 1 / 60);
  assert.ok(g.boss.hammer.held);
});

test("a beaten boss stays beaten and never bounces you", () => {
  const g = atYard(B.BOSS_RUN_LEVEL);
  fight(g, beaten);
  g.player.x = g.boss.x; g.player.y = g.boss.y;
  for (let i = 0; i < 300; i++) assert.eq(R.step(g, STILL, 1 / 60).length, 0);
  assert.eq(g.boss.state, "beaten");
});

// Gareth, 2026-12-23: the hammer sat in a corner behind the boss, and even
// fully trained nobody could reach it after being bounced.
test("every hammer can be reached after a bounce, whichever way you go back in", () => {
  for (let bonks = 0; bonks < B.BONKS; bonks++) {
    for (const level of [B.BOSS_RUN_LEVEL, 15, R.MAX_RUN_LEVEL]) for (const y of [150, 300, 470, 640, 800]) {
      const g = atYard(level, y);
      g.boss.bonks = bonks;
      g.boss.hammer.spot = bonks;
      const ev = fight(g, (e) => e.some((x) => x.t === "bonk" || x.t === "bounced"));
      assert.ok(ev.includes("bonk") && !ev.includes("bounced"), `${bonks} bonks done, run level ${level}, going in at ${y}`);
    }
  }
});

test("wherever the boss is when you run back in, you never get stuck", () => {
  for (let bonks = 0; bonks < B.BONKS; bonks++) for (const bx of [4500, 4800, 5100, 5400, 5700]) for (const by of [200, 500, 800]) {
    const g = atYard(B.BOSS_RUN_LEVEL);
    Object.assign(g.boss, { bonks, state: "home", x: bx, y: by });
    g.boss.hammer.spot = bonks;
    const ev = fight(g, (e) => e.some((x) => x.t === "bonk"), 20);
    assert.ok(ev.includes("bonk"), `${bonks} bonks done, boss at ${bx},${by}`);
    assert.ok(ev.filter((t) => t === "bounced").length <= 1, `no more than one more bounce (boss at ${bx},${by})`);
  }
});

test("a trained you is always faster than the boss", () => {
  const g = atYard(B.BOSS_RUN_LEVEL);
  for (const s of B.BOSS_SPEEDS) assert.lt(s, R.playerSpeed(g));
});

test("not trained at all, going back in after a bounce doesn't help", () => {
  const g = atYard(0);
  const ev = fight(g, (e) => e.some((x) => x.t === "hammer"), 40);
  assert.notOk(ev.includes("hammer"));
  assert.gt(ev.filter((t) => t === "bounced").length, 3);
});
