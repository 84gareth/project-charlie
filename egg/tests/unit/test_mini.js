// Mini bosses behind some of the chickens (Charlie).
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import * as M from "../../js/mini.js";

const STILL = { x: 0, y: 0 };
const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inWorld = (world, runLevel = 0) => { const g = R.newGame(); R.goToWorld(g, world); g.runLevel = runLevel; return g; };
const needs = (level) => R.levelOf(level).needs || R.RUN_LEVEL_NEEDED(level);
function stay(g, seconds) {
  const all = [];
  for (let t = 0; t < seconds; t += 1 / 60) all.push(...R.step(g, STILL, 1 / 60).map((e) => e.t));
  return all;
}
// Every mini boss in every world.
const each = (f) => { for (const world of [1, 2, 3]) inWorld(world).minis.forEach((m, i) => f(world, i, m.level)); };

test("some of the chickens have a mini boss behind them, but not the first", () => {
  assert.eq([1, 2, 3].map((w) => inWorld(w).minis.map((m) => m.level)), [[3, 6, 9], [3, 6, 9], [13]]);
  each((world, i, level) => {
    const g = inWorld(world), m = g.minis[i], a = g.animals.find((x) => x.level === level);
    assert.ok(m.x > a.x + 60 && near(m, a) < 200, `right behind chicken ${level}`);
    assert.ok(m.hammerAt.y > R.WALK.y && m.hammerAt.y < R.WALK.y + R.WALK.h, "its hammer can be reached");
  });
});

test("its egg is in a bubble until the mini boss is beaten; other eggs aren't", () => {
  each((world, i, level) => {
    const g = inWorld(world), a = g.animals.find((x) => x.level === level);
    const take = () => { Object.assign(g.player, R.eggSpot(a)); R.step(g, STILL, 1 / 60); return g.player.carrying; };
    assert.eq(take(), null, `egg ${level}, guarded`);
    g.minis[i].state = "beaten";
    assert.eq(take(), level, `egg ${level}, free`);
  });
  const g = R.newGame();
  assert.eq(g.animals.filter((a) => !R.guarded(g, a.level)).length, 7);
});

test("trained enough for its chicken: get the hammer, bonk, beaten, from any side", () => {
  each((world, i, level) => {
    for (const [dx, dy] of [[-600, 0], [-500, 300], [-500, -300], [500, 100]]) {
      const g = inWorld(world, needs(level)), m = g.minis[i], ev = [];
      g.player.x = m.home.x + dx;
      g.player.y = Math.min(820, Math.max(140, m.home.y + dy));
      for (let t = 0; t < 15 && m.state !== "beaten"; t += 1 / 60) {
        const to = m.held ? m : m.hammerAt, d = near(g.player, to) || 1;
        ev.push(...R.step(g, { x: (to.x - g.player.x) / d, y: (to.y - g.player.y) / d }, 1 / 60).map((e) => e.t));
      }
      assert.eq(m.state, "beaten", `world ${world}, mini ${level}, from ${dx},${dy}`);
      assert.ok(ev.filter((t) => t === "bounced").length <= 1, `mini ${level} from ${dx},${dy}`);
      assert.notOk(g.finished, "a mini boss isn't the end of the game");
    }
  });
});

test("hang about without the hammer and it bounces you back, but you lose nothing", () => {
  each((world, i, level) => {
    const g = inWorld(world, 5), m = g.minis[i];
    g.coins = 9;
    g.player.x = m.home.x - 200; g.player.y = m.home.y;
    assert.ok(stay(g, 3).includes("bounced"), `mini ${level}`);
    stay(g, 3);
    assert.gt(near(g.player, m.home), M.NOTICE, "clear of it, so it can't keep on at you");
    assert.gt(g.player.x, R.GREEN_LINE);
    assert.eq([m.state, g.coins, g.runLevel], ["sleep", 9, 5]);
  });
});

test("carry an egg past and it leaves you alone", () => {
  each((world, i, level) => {
    const g = inWorld(world, 5), m = g.minis[i];
    g.player.carrying = 1;
    g.player.x = m.home.x - 100; g.player.y = m.home.y;
    const ev = stay(g, 3);
    assert.eq([m.state, ev.includes("bounced"), g.player.carrying], ["sleep", false, 1], `mini ${level}`);
  });
});

test("with a mini boss's hammer you can't pick up eggs, and it doesn't come with you", () => {
  const g = R.newGame(), m = g.minis[0], a = g.animals[3];   // chicken 4 is close by
  Object.assign(g.player, m.hammerAt);
  R.step(g, STILL, 1 / 60);
  assert.ok(m.held);
  Object.assign(g.player, R.eggSpot(a));
  R.step(g, STILL, 1 / 60);
  assert.eq(g.player.carrying, null);
  g.player.x = m.home.x - M.LOSE_HAMMER - 50;
  R.step(g, STILL, 1 / 60);
  assert.notOk(m.held);
});

test("a beaten mini boss stays beaten when you go away and come back", () => {
  const g = R.newGame();
  g.minis[0].state = "beaten";
  g.minis[1].state = "chase"; g.minis[1].x -= 200;
  R.goToWorld(g, 2);
  assert.eq(g.minis.map((m) => m.state), ["sleep", "sleep", "sleep"], "world 2 has its own");
  R.goToWorld(g, 1);
  assert.eq(g.minis.map((m) => m.state), ["beaten", "sleep", "sleep"]);
  assert.eq(g.minis[1].x, g.minis[1].home.x);
});
