// The egg game page in an iPad-sized frame: it starts, walking works, and
// the whole loop (grab, run home, hatch, coins) plays out in the page.
import { test, assert, openPage, until } from "../framework.js";
import { VERSION } from "../../js/version.js";
import * as R from "../../js/rules.js";
import { hammerSpot, PORTAL, PORTAL_OPENS } from "../../js/boss.js";

async function start(w = 1024, h = 768) {
  const page = await openPage("../index.html?manual=1", w, h);
  await until(() => page.game !== undefined, "page script ran", 15000);
  return page;
}
const run = (page, s) => { for (let t = 0; t < s; t += 1 / 60) page.gameTick(1 / 60); };
const key = (page, type, code) => page.dispatchEvent(new page.KeyboardEvent(type, { code, bubbles: true }));

test("the page starts, shows the version, and fits an iPad either way up", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start(w, h);
    assert.eq(page.document.getElementById("version").textContent, "v" + VERSION);
    const doc = page.document.documentElement;
    assert.ok(doc.scrollWidth <= w && doc.scrollHeight <= h, "nothing to scroll");
  }
});

test("arrow keys walk", async () => {
  const page = await start();
  const x = page.game.player.x;
  key(page, "keydown", "ArrowRight");
  run(page, 0.5);
  key(page, "keyup", "ArrowRight");
  assert.gt(page.game.player.x, x + 100);
});

test("dragging a thumb anywhere walks", async () => {
  const page = await start();
  const c = page.document.getElementById("game");
  const ev = (type, x) => c.dispatchEvent(new page.PointerEvent(type, { pointerId: 4, pointerType: "touch", clientX: x, clientY: 400, bubbles: true }));
  const x = page.game.player.x;
  ev("pointerdown", 800); ev("pointermove", 880);
  run(page, 0.5);
  ev("pointerup", 880);
  assert.gt(page.game.player.x, x + 100, "the right side works too: there are no buttons there");
});

test("the whole loop: grab an egg, run home, it hatches, coins come", async () => {
  const page = await start();
  const g = page.game;
  g.animals.forEach((a) => (a.timer = R.SETTLE));
  g.player.x = R.eggSpot(g.animals[0]).x;
  g.player.y = R.eggSpot(g.animals[0]).y;
  page.gameTick(1 / 60);
  assert.eq(g.player.carrying, 1);
  key(page, "keydown", "ArrowLeft");
  run(page, 3);
  key(page, "keyup", "ArrowLeft");
  assert.eq(g.player.carrying, null, "egg in the nest");
  run(page, R.HATCH + R.COIN_EVERY + 0.1);
  assert.eq(g.pets.length, 1);
  assert.gt(g.coins, 0);
});

test("a house button goes back to Charlie's games", async () => {
  const page = await start();
  assert.eq(page.document.getElementById("home").href, new URL("../../", location.href).href);
});

test("Charlie's ten eggs and his character load", async () => {
  const page = await start();
  const pics = page.pictures;
  for (const name of [...Array.from({ length: 10 }, (_, i) => `egg${i + 1}`), "player"]) {
    await until(() => pics[name].complete, name);
    assert.gt(pics[name].naturalWidth, 50, name);
  }
});

test("run on the treadmill in the page and your run level goes up", async () => {
  const page = await start();
  const g = page.game;
  g.player.x = R.TREADMILL.x + R.TREADMILL.w / 2;
  g.player.y = R.TREADMILL.y + R.TREADMILL.h / 2;
  key(page, "keydown", "ArrowRight");
  run(page, R.RUN_SECONDS + 0.2);
  key(page, "keyup", "ArrowRight");
  assert.eq(g.runLevel, 1);
});

test("no egg is see-through in the middle (egg 9 was, on the black zone)", async () => {
  const page = await start();
  for (let n = 1; n <= 10; n++) {
    const pic = page.pictures[`egg${n}`];
    await until(() => pic.complete, `egg${n}`);   // not decode(): it never finishes in headless Chrome
    const c = document.createElement("canvas");
    c.width = pic.naturalWidth; c.height = pic.naturalHeight;
    const ctx = c.getContext("2d");
    ctx.drawImage(pic, 0, 0);
    for (const down of [0.3, 0.5, 0.75]) {
      const alpha = ctx.getImageData(Math.floor(c.width / 2), Math.floor(c.height * down), 1, 1).data[3];
      assert.eq(alpha, 255, `egg ${n}, ${down} of the way down`);
    }
  }
});

async function startAt(mode) {
  const page = await openPage(`../index.html?manual=1&mode=${mode}`, 1024, 768);
  await until(() => page.game !== undefined, "page script ran", 15000);
  return page;
}
// Walk with the arrow keys to wherever `where()` says, until `done()`.
function walkTo(page, where, done, seconds = 40) {
  const g = page.game;
  const keys = {};
  const press = (code, on) => { if (!!keys[code] !== on) { keys[code] = on; key(page, on ? "keydown" : "keyup", code); } };
  for (let t = 0; t < seconds && !done(); t += 1 / 30) {
    const to = where(), dx = to.x - g.player.x, dy = to.y - g.player.y;
    press("ArrowRight", dx > 25); press("ArrowLeft", dx < -25);
    press("ArrowDown", dy > 25); press("ArrowUp", dy < -25);
    page.gameTick(1 / 30);
    if (g.boss.state === "chase") assert.eq(page.sounds.music, true, "scary music in the chase");
  }
  for (const code of Object.keys(keys)) press(code, false);
}
function beatBoss(page) {
  const g = page.game;
  walkTo(page, () => (g.boss.hammer.held ? g.boss : hammerSpot(g.boss)), () => g.boss.state === "beaten");
  assert.eq(g.boss.state, "beaten");
}

test("in the page: beat the boss, hear it, and walk through to world 2", async () => {
  const page = await startAt("boss");
  const g = page.game;
  assert.eq([g.world, g.runLevel], [1, 12]);
  beatBoss(page);
  // Its sounds came with it, and the scary music has stopped.
  const heard = new Set(page.sounds.played);
  for (const name of ["wake", "stomp", "hammer", "bonk", "whoosh", "beaten"]) assert.ok(heard.has(name), name);
  assert.eq(page.sounds.music, false);
  run(page, PORTAL_OPENS + 0.1);
  walkTo(page, () => PORTAL, () => g.world === 2);
  assert.eq(g.world, 2);
  run(page, 1);
});

test("in the page: world 2's boss can be beaten too", async () => {
  const page = await startAt("boss2");
  assert.eq([page.game.world, page.game.runLevel], [2, 16]);
  beatBoss(page);
  run(page, 3);
});

test("in the page: beat the last boss, finish, and start again only if you say yes", async () => {
  const page = await startAt("boss3");
  const g = page.game, el = (id) => page.document.getElementById(id);
  assert.eq([g.world, g.runLevel], [3, 100]);
  assert.ok(el("again").hidden, "no start-again button before you've finished");
  beatBoss(page);
  assert.ok(g.finished);
  run(page, 4);
  assert.notOk(el("again").hidden);
  const r = el("again").getBoundingClientRect();
  assert.ok(r.width >= 60 && r.height >= 60 && r.right <= 1024 && r.bottom <= 768, "big, and on the screen");
  el("again").click();
  assert.notOk(el("sure").hidden, "it asks first");
  el("no").click();
  assert.ok(el("sure").hidden && g.finished && g.world === 3, "no: keep playing");
  run(page, 8);
  el("again").click();
  el("yes").click();
  run(page, 0.5);
  assert.eq([page.game.world, page.game.runLevel, page.game.finished, page.game.boss.state], [1, 0, false, "sleep"]);
  assert.ok(el("again").hidden && el("sure").hidden);
});

test("in the page: every world draws, with its doors", async () => {
  for (const mode of ["world2", "world3"]) {
    const page = await startAt(mode);
    page.game.boss.state = "beaten";
    page.game.nest.push({ level: 13, t: 0 });
    for (const x of [500, 2000, 3500, 5000]) { page.game.player.x = x; page.game.player.y = 480; run(page, 0.2); }
    assert.eq(page.game.world, Number(mode.slice(-1)));
  }
});

test("in the page: bonk a mini boss, then steal its chicken's egg", async () => {
  const page = await startAt("mini");
  const g = page.game, m = g.minis[0];
  walkTo(page, () => (m.held ? m : m.hammerAt), () => m.state === "beaten");
  assert.eq(m.state, "beaten");
  for (const name of ["wake", "hammer", "bonk", "minibeaten"]) assert.ok(page.sounds.played.includes(name), name);
  const e = R.eggSpot(g.animals[2]);
  walkTo(page, () => e, () => g.player.carrying);
  assert.eq(g.player.carrying, 3);
});
