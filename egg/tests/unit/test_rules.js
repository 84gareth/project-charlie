// The egg game's rules: steal an egg, get chased to the green line, the
// animal goes home, the egg hatches, your animals make money.
import { test, assert } from "../framework.js";
import * as R from "../../js/rules.js";

const run = (g, dir, seconds) => {
  const all = [];
  for (let t = 0; t < seconds; t += 1 / 60) all.push(...R.step(g, dir, 1 / 60));
  return all;
};
const LEFT = { x: -1, y: 0 }, STILL = { x: 0, y: 0 };

// A game with the player standing on the first chicken's egg.
function onEgg() {
  const g = R.newGame();
  const a = g.animals[0];
  for (const x of g.animals) x.timer = R.SETTLE;   // settled, ready to rob
  g.player.x = a.home.x;
  g.player.y = a.home.y;
  return { g, a };
}

test("walk onto an egg and you pick it up; the chicken jumps", () => {
  const { g, a } = onEgg();
  const ev = R.step(g, STILL, 1 / 60);
  assert.eq(g.player.carrying, "chicken");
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
  g.player.x = b.home.x; g.player.y = b.home.y;
  R.step(g, STILL, 1 / 60);
  assert.ok(b.egg, "the second chicken keeps its egg");
});

test("you're faster than a chicken: run straight home and you get away", () => {
  const { g, a } = onEgg();
  assert.lt(R.KINDS.chicken.speed, R.PLAYER_SPEED);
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
  assert.eq(g.coins - before, 3 * R.KINDS.chicken.coin, "a coin every few seconds");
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
  g.pets = [{ kind: "chicken", t: 0 }, { kind: "chicken", t: 0 }, { kind: "chicken", t: 0 }];
  run(g, STILL, R.COIN_EVERY + 0.01);
  assert.eq(g.coins, 3);
});

test("you can't grab an egg from inside your base", () => {
  const g = R.newGame();
  assert.ok(R.atHome(g.player));
  assert.ok(g.animals.every((a) => a.home.x > R.GREEN_LINE + R.GRAB), "every egg is out in the field");
});

test("animals in the pen never stack", () => {
  const spots = new Set(Array.from({ length: 16 }, (_, n) => JSON.stringify(R.penSpot(n))));
  assert.eq(spots.size, 16);
  for (let n = 0; n < 16; n++) {
    const s = R.penSpot(n);
    assert.ok(s.x > R.PEN.x && s.x < R.PEN.x + R.PEN.w && s.y > R.PEN.y && s.y < R.PEN.y + R.PEN.h, `${n} in the pen`);
  }
});
