// The Legend of Merrow in an iPad-sized frame, played with fingers and keys.
import { test, assert, openPage, until } from "../framework.js";
import { VERSION, GAME_NAME } from "../../js/version.js";
import * as R from "../../js/rules.js";
import { KINDS, newMob } from "../../js/mobs.js";
import { ROOMS } from "../../js/dungeon.js";
import { SONGS, OUT } from "../../js/ocarina.js";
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

test("the pools: draws either way up, and a baddie talks in its own words", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start("pools", w, h), g = page.game;
    run(page, 0.5);
    assert.eq(page.said.length, 0);
    for (const [kind, k] of Object.entries(KINDS)) {
      Object.assign(g.hero, { ...R.PUDDLES[0] });
      g.mobs.pools = [{ ...newMob(g.hero.x + 200, g.hero.y), kind, state: "wait" }];
      run(page, 1);
      assert.eq(page.said.pop(), k.hello);
      run(page, 1.5);
    }
  }
});

test("every room of the dungeon draws; beat Samo and tap the song to get out", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    for (let n = 1; n <= ROOMS.length; n++) {
      const page = await start(`room${n}`, w, h), g = page.game;
      run(page, 0.4);
      assert.eq([g.place, g.dungeon.room], ["inside", n - 1]);
      if (n < ROOMS.length) continue;
      assert.eq(page.said.pop(), "I am Samo! This is my tree!");
      g.dungeon.boss.hits = 1;
      for (let t = 0; t < 12 && g.dungeon.boss.state !== "dizzy"; t += 0.05) run(page, 0.05);
      Object.assign(g.hero, { x: g.dungeon.boss.x, y: g.dungeon.boss.y + 130 });
      const b = buttons(w, h, true, true)[1];
      touch(page, "pointerdown", b.x, b.y);
      run(page, 0.1);
      touch(page, "pointerup", b.x, b.y);
      assert.eq(page.said.pop(), "Oh no! You win, little hero!");
      run(page, 2.5);
      Object.assign(g.hero, { x: 700, y: 520 });
      run(page, 4);
      const notes = [...page.document.querySelectorAll(".note")];
      for (const k of OUT.tune) { run(page, 0.05); notes[k].click(); }
      run(page, 0.1);
      assert.eq(g.place, "glade");
    }
  }
});

for (const [name, out, place, prefix, hello] of [
  ["castle", "castle", "castle", "croom", "I am Squay! My hands will get you!"],
  ["upside down", "upside", "upside", "uroom", "I am Braino! I have the biggest brain!"],
]) test(`every ${name} room draws, its boss speaks, and its hands carry you off`, async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    run(await start(out, w, h), 0.4);
    for (let n = 1; n <= ROOMS.length; n++) {
      const page = await start(`${prefix}${n}`, w, h), g = page.game;
      run(page, 0.4);
      assert.eq([g.place, g.dungeon.room], [place, n - 1]);
      if (n < ROOMS.length) continue;
      assert.eq(page.said.pop(), hello);
      Object.assign(g.dungeon.boss, { state: "hands", timer: 0, sent: 0 });
      for (let t = 0; t < 8 && g.dungeon.room; t += 0.05) run(page, 0.05);
      assert.ok(page.said.includes("Got you! Back to the start!"));
      assert.eq([g.dungeon.room, g.dungeon.portal], [0, true]);
      run(page, 0.3);
    }
  }
});

test("Ziregard: each place says its name, and the castle's people and Garanu's gate speak, either way up", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start("field", w, h), g = page.game;
    const go = (x, y, arrow, place, says) => {
      Object.assign(g.hero, { x, y });
      key(page, "keydown", arrow);
      run(page, 0.4);
      key(page, "keyup", arrow);
      assert.eq([g.place, page.said.pop()], [place, says]);
      run(page, 0.3);
    };
    go(2820, 1060, "ArrowRight", "east", "Ziregard Castle!");
    go(1100, 1620, "ArrowDown", "town", "Ziregard Castle Town!");
    go(R.GARANU_GATE.x, 800, "ArrowUp", "town", "Garanu's castle! It is shut.");
    Object.assign(g, { place: "hall" });
    go(700, 640, "ArrowUp", "hall", "Hello, little hero! I am Princess Merrow.");
    go(450, 700, "ArrowUp", "hall", "Hi! I am Singla. I help the princess.");
    go(950, 700, "ArrowUp", "hall", "Ho ho ho! I am Raru. I live here too!");
    for (const mode of ["ziregard", "princess", "town", "garanu"]) run(await start(mode, w, h), 0.2);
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
    assert.eq([g.place, g.sword, g.tree.state, g.mobs.inside.length], ["glade", false, "asleep", ROOMS[0].mobs.length]);
    assert.eq([g.hero.x, g.hero.y], [R.PLACES.glade.start.x, R.PLACES.glade.start.y]);
    assert.ok(el("sure").hidden);
  }
});

test("the ocarina on the page: a lesson, then songs from both rows, with taps", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await start("field", w, h);
    const g = page.game, doc = page.document, el = (id) => doc.getElementById(id);
    const notes = [...doc.querySelectorAll(".note")], songs = [...doc.querySelectorAll(".song")];
    run(page, 0.1);
    assert.ok(el("play").hidden, "no button before you find it");
    Object.assign(g.hero, R.OCARINA_AT);
    run(page, R.HOLD_UP + 0.2);
    assert.ok(g.ocarina && !el("play").hidden);
    g.learned = SONGS.slice(1).map((x) => x.id);
    Object.assign(g.hero, { x: R.STONES[0].x, y: R.STONES[0].y + 40 });
    run(page, 0.1);
    assert.notOk(el("ocarina").hidden);
    run(page, 4);
    for (const n of SONGS[0].tune) {
      run(page, 0.05);
      assert.ok(notes[n].classList.contains("next"), "the one to press glows");
      notes[n].click();
    }
    assert.eq(page.heard.slice(0, 8), [...SONGS[0].tune, ...SONGS[0].tune], "its turn, then yours");
    run(page, 0.2);
    assert.ok(el("ocarina").hidden);
    el("play").click();
    run(page, 1);
    for (const b of [...notes, ...songs, el("stop")]) {
      const r = b.getBoundingClientRect();
      assert.ok(r.width >= 60 && r.height >= 60 && r.left >= 0 && r.right <= w && r.top >= 0 && r.bottom <= h, `big and on screen: ${b.getAttribute("aria-label")}`);
    }
    const top = songs.map((b) => b.getBoundingClientRect().top);
    assert.ok(top[0] === top[3] && top[4] === top[6] && top[4] > top[0], "four songs, then three");
    songs[1].click();
    run(page, 0.1);
    assert.ok(g.sunny);
    el("play").click();
    songs[2].click();
    run(page, 0.1);
    assert.ok(g.rain && el("ocarina").hidden);
    el("play").click();
    for (const n of SONGS[4].tune) notes[n].click();
    run(page, 0.5);
    assert.eq(g.place, "glade");
  }
});
