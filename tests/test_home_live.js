// Charlie's home page: big picture buttons, one per game, that fit an
// iPad either way up; and a house in each game to come back.
import { test, assert, openPage, until } from "./framework.js";

test("big picture buttons: the street game, Charlie's Traitors, the egg game and The Legend of Merrow", async () => {
  const page = await openPage("../index.html", 1024, 768);
  const games = [...page.document.querySelectorAll("a.game")];
  assert.eq(games.map((a) => a.getAttribute("href")), ["street/", "traitors/", "egg/", "merrow/"]);
  for (const a of games) {
    const r = a.getBoundingClientRect();
    assert.gt(r.width, 250, `${a.id} is big`);
    assert.gt(r.height, 250, `${a.id} is big`);
  }
});

test("fits an iPad held either way, with nothing to scroll", async () => {
  for (const [w, h] of [[1024, 768], [768, 1024]]) {
    const page = await openPage("../index.html", w, h);
    const doc = page.document;
    assert.ok(doc.documentElement.scrollHeight <= h && doc.documentElement.scrollWidth <= w, `no scrolling at ${w}x${h}`);
    const all = [...doc.querySelectorAll("a.game")].map((x) => x.getBoundingClientRect());
    for (const r of all) assert.ok(r.left >= 0 && r.top >= 0 && r.right <= w && r.bottom <= h && r.width > 250 && r.height > 250, `big and on screen at ${w}x${h}`);
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
      assert.ok(a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top, `none on top of another at ${w}x${h}`);
    }));
  }
});

test("a Home Screen icon: Charlie's blue helper", async () => {
  const page = await openPage("../index.html");
  const link = page.document.querySelector('link[rel="apple-touch-icon"]');
  const img = new Image();
  img.src = link.href;
  await img.decode();
  assert.eq([img.naturalWidth, img.naturalHeight], [180, 180]);
});

test("each game has a house button back to this page", async () => {
  const home = new URL("../", location.href).href;
  const street = await openPage("../street/index.html?manual=1", 1024, 768);
  await until(() => street.game !== undefined, "street game started", 15000);
  assert.eq(street.document.getElementById("home").href, home, "street game");
  for (const id of ["egg", "merrow"]) {
    const page = await openPage(`../${id}/index.html?manual=1`, 1024, 768);
    await until(() => page.game !== undefined, `${id} started`, 15000);
    assert.eq(page.document.getElementById("home").href, home, id);
  }
  const traitors = await openPage("../traitors/index.html", 1024, 768);
  await until(() => traitors.document.getElementById("version").textContent !== "v0.0.0", "traitors started", 15000);
  const house = traitors.document.getElementById("home");
  assert.eq(house.href, home, "Charlie's Traitors");
  const r = house.getBoundingClientRect();
  assert.ok(r.width >= 60 && r.top >= 0 && r.left >= 0, "big enough and on screen");
  assert.ok([...traitors.document.querySelectorAll("#overview a.home")].length === 1, "and in the pause menu");
});

// Last on purpose: in the hidden test browser, a page opened after this
// one's pictures loaded never finished loading (2026-10-30), and the run
// stopped early. The castle is checked with a plain fetch, not decoded.
test("the pictures on the buttons load", async () => {
  const page = await openPage("../index.html", 1024, 768);
  const imgs = [...page.document.querySelectorAll("#street img")];
  assert.eq(imgs.length, 3, "Charlie's three bugs");
  for (const img of imgs) {
    await until(() => img.complete, img.src);
    assert.gt(img.naturalWidth, 100, img.src);
  }
  const castle = await fetch(new URL("traitors/assets/castle.jpg", page.location.href));
  assert.ok(castle.ok, "the castle picture is there");
});
