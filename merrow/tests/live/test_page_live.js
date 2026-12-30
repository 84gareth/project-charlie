// The Legend of Merrow in an iPad-sized frame, played with fingers and keys.
import { test, assert, openPage, until } from "../framework.js";
import { VERSION, GAME_NAME } from "../../js/version.js";
import * as R from "../../js/rules.js";
import { buttons } from "../../js/controls.js";

async function start(mode = "", w = 1024, h = 768) {
  const page = await openPage(`../index.html?manual=1&mode=${mode}`, w, h);
  await until(() => page.game !== undefined, "page script ran", 15000);
  return page;
}
const run = (page, s) => { for (let t = 0; t < s; t += 1 / 60) page.gameTick(1 / 60); };
const key = (page, type, code) => page.dispatchEvent(new page.KeyboardEvent(type, { code, bubbles: true }));
const touch = (page, type, x, y, id = 4) => page.document.getElementById("game")
  .dispatchEvent(new page.PointerEvent(type, { pointerId: id, pointerType: "touch", clientX: x, clientY: y, bubbles: true }));

test("the page starts, shows its name and version, and fits an iPad either way up", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start("", w, h);
    assert.eq(page.document.getElementById("version").textContent, "v" + VERSION);
    assert.eq(page.document.title, GAME_NAME);
    const doc = page.document.documentElement;
    assert.ok(doc.scrollWidth <= w && doc.scrollHeight <= h, "nothing to scroll");
  }
});

test("a thumb walks, and the sword button swings once you have it", async () => {
  const page = await start();
  const g = page.game, x = g.hero.x, [b] = buttons(1024, 768, true);
  touch(page, "pointerdown", 200, 500); touch(page, "pointermove", 120, 500);
  run(page, 0.5);
  touch(page, "pointerup", 120, 500);
  assert.lt(g.hero.x, x - 100);
  g.sword = true;
  touch(page, "pointerdown", b.x, b.y, 5);
  page.gameTick(1 / 60);
  assert.gt(g.swing, 0);
  touch(page, "pointerup", b.x, b.y, 5);
  assert.eq(page.lastEvents.map((e) => e.t), ["swing"]);
});

test("the whole start plays through in the page, with the arrow keys", async () => {
  const page = await start();
  const g = page.game;
  Object.assign(g.hero, { x: R.SWORD_AT.x + 200, y: R.SWORD_AT.y });
  key(page, "keydown", "ArrowLeft");
  run(page, 1);
  key(page, "keyup", "ArrowLeft");
  assert.ok(g.sword);
  run(page, R.HOLD_UP);
  Object.assign(g.hero, { x: R.TREE.x, y: 1300 });
  key(page, "keydown", "ArrowUp");
  run(page, 1);
  assert.eq(g.tree.state, "talking");
  for (let t = 0; t < 40 && g.tree.state !== "fighting"; t += 0.1) run(page, 0.1);
  assert.eq(g.mobs.glade.length, R.OUTSIDE.length);
  g.mobs.glade = [];
  run(page, 14);
  key(page, "keyup", "ArrowUp");
  assert.eq(g.place, "inside");
});

test("each place to start from works, either way up", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const tree = await start("tree", w, h);
    assert.ok(tree.game.sword);
    run(tree, 0.5);
    const out = await start("baddies", w, h);
    run(out, 12);
    assert.gt(out.game.mobs.glade.length, 0);
    const inside = await start("inside", w, h);
    run(inside, 2);
    assert.eq(inside.game.place, "inside");
  }
});

test("start again: it asks first, everything waits, and yes takes you to the start", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start("inside", w, h);
    const g = page.game, el = (id) => page.document.getElementById(id);
    const a = el("again").getBoundingClientRect(), house = el("home").getBoundingClientRect();
    assert.ok(a.width >= 60 && a.height >= 60 && a.right < house.left && a.left > 0, "big, and clear of the house");
    run(page, 2);
    el("again").click();
    assert.notOk(el("sure").hidden);
    const before = JSON.stringify(g);
    run(page, 1);
    assert.eq(JSON.stringify(g), before, "waiting");
    el("no").click();
    run(page, 0.5);
    assert.eq([g.place, g.sword, el("sure").hidden], ["inside", true, true]);
    el("again").click();
    el("yes").click();
    run(page, 0.5);
    assert.eq([g.place, g.sword, g.tree.state, g.mobs.inside.length], ["glade", false, "asleep", R.INSIDE.length]);
    assert.eq([g.hero.x, g.hero.y], [R.PLACES.glade.start.x, R.PLACES.glade.start.y]);
    assert.ok(el("sure").hidden);
  }
});
