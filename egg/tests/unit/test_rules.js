// The egg game's rules: steal an egg, get chased to the green line, the
// animal goes home, the egg hatches, your animals make money.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";
import { YARD } from "../../js/boss.js";

const run = (g, dir, seconds) => {
  const all = [];
  for (let t = 0; t < seconds; t += 1 / 60) all.push(...R.step(g, dir, 1 / 60));
  return all;
};
const LEFT = { x: -1, y: 0 }, RIGHT = { x: 1, y: 0 }, DOWN = { x: 0, y: 1 }, STILL = { x: 0, y: 0 };

// A game with the player standing on the first chicken's egg.
function onEgg() {
  const g = R.newGame();
  const a = g.animals[0];
  for (const x of g.animals) x.timer = R.SETTLE;   // settled, ready to rob
  g.player.x = R.eggSpot(a).x;
  g.player.y = R.eggSpot(a).y;
  return { g, a };
}

test("walk onto an egg and you pick it up; the chicken jumps", () => {
  const { g, a } = onEgg();
  const ev = R.step(g, STILL, 1 / 60);
  assert.eq(g.player.carrying, 1, "a level 1 egg");
  assert.notOk(a.egg, "egg gone from under it");
  assert.eq(a.state, "startled");
  assert.ok(ev.some((e) => e.t === "grab"));
});

test("after its jump it chases you", () => {
  const { g, a } = onEgg();
  R.step(g, STILL, 1 / 60);
  run(g, LEFT, R.STARTLE + 0.05);
  assert.eq(a.state, "chase");
});

test("you can only carry one egg at a time", () => {
  const { g } = onEgg();
  R.step(g, STILL, 1 / 60);
  const b = g.animals[1];
  g.player.x = R.eggSpot(b).x; g.player.y = R.eggSpot(b).y;
  R.step(g, STILL, 1 / 60);
  assert.ok(b.egg, "the second chicken keeps its egg");
});

test("you're faster than a level 1 animal: run straight home and you get away", () => {
  const { g, a } = onEgg();
  assert.lt(R.levelOf(1).speed, R.PLAYER_SPEED);
  const ev = [];
  for (let t = 0; t < 5 && !R.atHome(g.player); t += 1 / 60) ev.push(...R.step(g, LEFT, 1 / 60));
  ev.push(...R.step(g, LEFT, 1 / 60));
  assert.notOk(ev.some((e) => e.t === "caught"));
  assert.ok(R.atHome(g.player), "home");
  assert.ok(ev.some((e) => e.t === "nest"), "the egg went in the nest");
  assert.eq(a.state, "return", "the chicken stopped at the line and goes back");
});

test("the chicken never crosses the green line", () => {
  const { g, a } = onEgg();
  let leftmost = Infinity;
  for (let t = 0; t < 5; t += 1 / 60) { R.step(g, LEFT, 1 / 60); leftmost = Math.min(leftmost, a.x); }
  assert.ok(leftmost >= R.GREEN_LINE, `got to ${leftmost}`);
});

test("it walks back to where you stole it from, and its egg grows back", () => {
  const { g, a } = onEgg();
  run(g, LEFT, 3);
  assert.notOk(a.egg);
  const ev = run(g, STILL, 4 + R.REGROW);
  assert.eq([a.x, a.y, a.state], [a.home.x, a.home.y, "sit"], "home again");
  assert.ok(a.egg, "egg back");
  assert.ok(ev.some((e) => e.t === "regrow"));
});

test("if it catches you, it takes its egg back", () => {
  const { g, a } = onEgg();
  R.step(g, STILL, 1 / 60);
  const ev = run(g, STILL, R.STARTLE + 0.5);   // standing still: caught
  assert.ok(ev.some((e) => e.t === "caught"));
  assert.eq(g.player.carrying, null);
  assert.ok(a.egg);
});

test("an egg in the nest hatches into your animal, which makes money", () => {
  const { g } = onEgg();
  run(g, LEFT, 5);
  assert.eq(g.nest.length + g.pets.length, 1);
  run(g, STILL, R.HATCH);
  assert.eq(g.pets.length, 1, "hatched");
  assert.eq(g.nest.length, 0);
  const before = g.coins;
  run(g, STILL, R.COIN_EVERY * 3 + 0.05);
  assert.eq(g.coins - before, 3 * R.levelOf(1).coin, "a coin every few seconds");
});

test("caught while standing on the egg, you don't grab it straight back", () => {
  const { g, a } = onEgg();
  const ev = run(g, STILL, R.STARTLE + 0.2);
  assert.ok(ev.some((e) => e.t === "caught"));
  const again = run(g, STILL, R.SETTLE * 0.8);
  assert.notOk(again.some((e) => e.t === "grab"), "the chicken settles first");
  assert.ok(a.egg);
});

test("more animals, more money", () => {
  const g = R.newGame();
  g.pets = [{ level: 1, t: 0 }, { level: 1, t: 0 }, { level: 1, t: 0 }];
  run(g, STILL, R.COIN_EVERY + 0.01);
  assert.eq(g.coins, 3);
});

test("you can't grab an egg from inside your base", () => {
  const g = R.newGame();
  assert.ok(R.atHome(g.player));
  assert.ok(g.animals.every((a) => R.eggSpot(a).x > R.GREEN_LINE + R.GRAB), "every egg is out in the field");
});

test("the round pen holds 20 animals, all inside the fence and none stacked (Charlie)", () => {
  assert.eq(R.PEN.holds, 20);
  const spots = Array.from({ length: 20 }, (_, n) => R.penSpot(n));
  spots.forEach((s, n) => {
    // A chick is about 60 tall and 55 wide, standing on its spot.
    for (const [dx, dy] of [[-27, -30], [27, -30], [0, -60], [0, 0]]) {
      assert.lt(Math.hypot(s.x + dx - R.PEN.x, s.y + dy - R.PEN.y), R.PEN.r, `${n} in the pen`);
    }
    for (let m = 0; m < n; m++) {
      assert.gt(Math.hypot(s.x - spots[m].x, s.y - spots[m].y), 60, `${n} and ${m} have room`);
    }
  });
});

test("a 21st animal still gets a place in the pen", () => {
  assert.eq(R.penSpot(20), R.penSpot(0));
});

// ─── Charlie's ten egg levels and the treadmill ───────────────────────────

test("ten egg levels: each animal faster than the last, and further out", () => {
  assert.eq(R.LEVELS.length, 10);
  for (let n = 2; n <= 10; n++) {
    assert.gt(R.levelOf(n).speed, R.levelOf(n - 1).speed, `level ${n} faster`);
    assert.gt(R.levelOf(n).x, R.levelOf(n - 1).x, `level ${n} further`);
    assert.gt(R.levelOf(n).coin, R.levelOf(n - 1).coin, `level ${n} makes more coins`);
  }
  assert.eq(R.newGame().animals.map((a) => a.level), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

// Run straight home from level n's egg; true if you get away.
function escape(n, runLevel) {
  const g = R.newGame();
  g.runLevel = runLevel;
  for (const m of g.minis) m.state = "beaten";   // mini bosses: test_mini.js
  const a = g.animals[n - 1];
  g.player.x = R.eggSpot(a).x; g.player.y = R.eggSpot(a).y;
  for (let t = 0; t < 30 && !R.atHome(g.player); t += 1 / 60) {
    if (R.step(g, LEFT, 1 / 60).some((e) => e.t === "caught")) return false;
  }
  return R.atHome(g.player);
}

test("each egg needs two more run levels than the one before (Charlie)", () => {
  for (let n = 1; n <= 10; n++) {
    const need = R.RUN_LEVEL_NEEDED(n);
    assert.ok(escape(n, need), `level ${n}: run level ${need} gets you home`);
    if (need > 0) assert.notOk(escape(n, need - 1), `level ${n}: run level ${need - 1} gets you caught`);
  }
  assert.ok(R.RUN_LEVEL_NEEDED(10) <= R.MAX_RUN_LEVEL, "you can train enough for the top egg");
});

test("the more you train, the faster you are, and the faster animals you can rob", () => {
  for (let n = 1; n <= 10; n++) {
    assert.ok(escape(n, R.MAX_RUN_LEVEL), `level ${n} when fully trained`);
  }
  for (let t = 1; t <= R.MAX_RUN_LEVEL; t++) {
    const g = R.newGame(); g.runLevel = t;
    const h = R.newGame(); h.runLevel = t - 1;
    assert.gt(R.playerSpeed(g), R.playerSpeed(h));
  }
});

test("run on the treadmill with enough coins and it grows", () => {
  const g = R.newGame();
  g.player.x = R.TREADMILL.x + 50; g.player.y = R.TREADMILL.y + 50;
  g.coins = R.TREAD_PRICES[0] - 1;
  run(g, RIGHT, 0.1);
  assert.eq(g.treadmill, 0, "not enough coins");
  g.coins = R.TREAD_PRICES[0] + R.TREAD_PRICES[1];
  const ev = R.step(g, RIGHT, 1 / 60);
  assert.eq(g.treadmill, 1);
  assert.eq(g.coins, R.TREAD_PRICES[1], "it cost its price");
  assert.ok(ev.some((e) => e.t === "treadmill"));
  R.step(g, RIGHT, 1 / 60);
  assert.eq(g.treadmill, 1, "a short wait before the next one");
  run(g, RIGHT, R.TREAD_WAIT + 0.05);
  assert.eq(g.treadmill, 2);
});

test("off the treadmill, coins aren't spent", () => {
  const g = R.newGame();
  g.coins = 1000;
  run(g, STILL, 2);
  assert.eq([g.treadmill, g.coins], [0, 1000]);
});

test("the treadmill stops growing at its biggest", () => {
  const g = R.newGame();
  g.treadmill = R.MAX_TREADMILL;
  g.coins = 99999;
  g.player.x = R.TREADMILL.x + 50; g.player.y = R.TREADMILL.y + 50;
  run(g, RIGHT, 3);
  assert.eq([g.treadmill, g.coins], [R.MAX_TREADMILL, 99999]);
  assert.eq(R.nextPrice(g), null);
});

test("a hatched animal makes its level's coins", () => {
  const g = R.newGame();
  g.pets = [{ level: 7, t: 0 }];
  run(g, STILL, R.COIN_EVERY + 0.01);
  assert.eq(g.coins, R.levelOf(7).coin);
});

test("the hatching tile, treadmill and pen are all in your base and don't overlap", () => {
  for (const r of [R.TILE, R.TREADMILL]) assert.ok(r.x + r.w < R.GREEN_LINE);
  const penTop = R.PEN.y - R.PEN.r;
  assert.ok(R.PEN.x - R.PEN.r > 0 && R.PEN.x + R.PEN.r < R.GREEN_LINE && R.PEN.y + R.PEN.r < R.WORLD.h);
  assert.ok(R.TREADMILL.y + R.TREADMILL.h < penTop);
  assert.ok(R.TILE.y + R.TILE.h < penTop);
  assert.gt(Math.hypot(R.START.x - R.PEN.x, R.START.y - R.PEN.y), R.PEN.r, "you don't start in the pen");
  assert.ok(R.TILE.x + R.TILE.w < R.TREADMILL.x, "the tile is beside the treadmill");
  assert.ok(!R.onTreadmill(R.START), "you don't start on it");
});

// ─── Running on the spot (Charlie: "like a real treadmill") ───────────────

function onBelt(treadmill = 0) {
  const g = R.newGame();
  g.treadmill = treadmill;
  g.player.x = R.TREADMILL.x + R.TREADMILL.w / 2;
  g.player.y = R.TREADMILL.y + R.TREADMILL.h / 2;
  return g;
}

test("run forwards on the treadmill and you stay on the spot", () => {
  for (const t of [0, 5]) {
    const g = onBelt(t);
    const x = g.player.x;
    run(g, RIGHT, 3);
    assert.near(g.player.x, x, 1e-6, `treadmill level ${t}`);
    assert.ok(R.onTreadmill(g.player));
  }
});

test("stop running and the belt carries you off the back", () => {
  const g = onBelt();
  run(g, STILL, 1);
  assert.notOk(R.onTreadmill(g.player));
  assert.lt(g.player.x, R.TREADMILL.x, "off the back end");
});

test("step down to hop off the side", () => {
  const g = onBelt();
  run(g, DOWN, 0.5);
  assert.notOk(R.onTreadmill(g.player));
  assert.gt(g.player.y, R.TREADMILL.y + R.TREADMILL.h);
});

test("off the treadmill, you walk normally", () => {
  const g = R.newGame();
  const x = g.player.x;
  run(g, RIGHT, 0.5);
  assert.near(g.player.x - x, R.PLAYER_SPEED * 0.5, 10);
});

test("eggs waiting to hatch each get their own place on the tile", () => {
  const spots = new Set();
  for (let i = 0; i < 8; i++) {
    const s = R.tileSpot(i);
    assert.ok(s.x > R.TILE.x && s.x < R.TILE.x + R.TILE.w && s.y > R.TILE.y && s.y <= R.TILE.y + R.TILE.h, `${i} on the tile`);
    spots.add(JSON.stringify(s));
  }
  assert.eq(spots.size, 8);
});

// ─── Training (Charlie: "Running on the treadmill should level you up") ───

test("running on the treadmill levels you up, and you get faster", () => {
  const g = onBelt();
  const before = R.playerSpeed(g);
  const ev = run(g, RIGHT, R.RUN_SECONDS + 0.1);
  assert.eq(g.runLevel, 1);
  assert.ok(ev.some((e) => e.t === "levelup"));
  assert.gt(R.playerSpeed(g), before);
});

test("standing on it, or walking about, doesn't train you", () => {
  const g = onBelt();
  R.step(g, STILL, 0.1);
  assert.eq(g.training, 0, "standing on it: the bar doesn't fill");
  run(g, STILL, R.RUN_SECONDS + 1);
  assert.eq(g.runLevel, 0, "stood still (and got carried off)");
  const h = R.newGame();
  run(h, RIGHT, 1); run(h, LEFT, 1);
  assert.eq([h.runLevel, h.training], [0, 0], "walking about");
});

test("a bigger treadmill levels you up quicker", () => {
  const small = onBelt(0), big = onBelt(6);
  run(small, RIGHT, 10);
  run(big, RIGHT, 10);
  assert.gt(big.runLevel, small.runLevel);
});

test("training stops at the top run level", () => {
  const g = onBelt(R.MAX_TREADMILL);
  run(g, RIGHT, 120);
  assert.eq(g.runLevel, R.MAX_RUN_LEVEL);
});

// ─── Charlie's five zones ─────────────────────────────────────────────────

test("two animals in each zone: grassy, fiery, watery, poisonous, black (Charlie)", () => {
  assert.eq(R.ZONES.map((z) => z.kind), ["grass", "fire", "water", "poison", "black"]);
  const g = R.newGame();
  assert.eq(g.animals.map((a) => R.zoneAt(a.home.x).kind),
    ["grass", "grass", "fire", "fire", "water", "water", "poison", "poison", "black", "black"]);
  for (const a of g.animals) {
    const z = R.zoneAt(a.home.x);
    assert.ok(R.eggSpot(a).x - 50 > z.from && a.home.x + 60 < z.to, `level ${a.level}: animal and egg well inside`);
  }
});

test("the zones fill the field from the green line to the boss's yard, with no gaps", () => {
  assert.eq(R.ZONES[0].from, R.GREEN_LINE);
  for (let i = 1; i < 5; i++) assert.eq(R.ZONES[i].from, R.ZONES[i - 1].to);
  assert.eq(R.ZONES[4].to, YARD.from);
  assert.eq(R.WORLD.w, YARD.to);
  assert.eq(R.zoneAt(R.START.x), null, "your base isn't in a zone");
});

// ─── World 3: bronze, silver, and gold ────────────────────────────────────

function escapeMetal(level, runLevel) {
  const g = R.newGame();
  R.goToWorld(g, 3);
  g.runLevel = runLevel;
  for (const m of g.minis) m.state = "beaten";   // mini bosses: test_mini.js
  const e = R.eggSpot(g.animals.find((a) => a.level === level));
  g.player.x = e.x; g.player.y = e.y;
  const ev = [];
  for (let t = 0; t < 30 && !R.atHome(g.player); t += 1 / 60) ev.push(...R.step(g, LEFT, 1 / 60).map((x) => x.t));
  return ev.includes("grab") && !ev.includes("caught") && R.atHome(g.player);
}

test("space has a bronze, a silver, and a golden chicken, the fastest in the game (Charlie)", () => {
  const g = R.newGame();
  R.goToWorld(g, 3);
  assert.eq(g.animals.map((a) => R.levelOf(a.level).metal), ["bronze", "silver", "gold"]);
  let last = Math.max(...R.SPEEDS);
  for (const a of g.animals) {
    const m = R.levelOf(a.level);
    assert.gt(m.speed, last, m.metal);
    last = m.speed;
    assert.eq(R.zoneAt(a.home.x, 3).kind, "cosmic");
    assert.ok(escapeMetal(a.level, m.needs), `${m.metal}: ${m.needs} gets you home`);
    assert.notOk(escapeMetal(a.level, m.needs - 5), `${m.metal}: ${m.needs - 5} gets you caught`);
  }
});

test("a metal egg hatches and makes lots of coins", () => {
  const g = R.newGame();
  g.player.carrying = 13;
  run(g, STILL, R.HATCH + R.COIN_EVERY + 0.2);
  assert.eq(g.pets.map((p) => p.level), [13]);
  assert.eq(g.coins, R.levelOf(13).coin);
});

test("speed goes up to 100, and past 20 it comes quicker", () => {
  assert.eq(R.MAX_RUN_LEVEL, 100);
  assert.gt(R.trainRate({ treadmill: 0, runLevel: 20 }), R.trainRate({ treadmill: 0, runLevel: 19 }));
});
