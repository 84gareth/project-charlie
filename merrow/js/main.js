// The Legend of Merrow's page: runs the loop, draws, and hands the joystick,
// the sword button and the keys to the rules (js/rules.js).
//
// For tests: window.game is the game, window.gameTick(dt) steps it; with
// ?manual=1 in the address the game doesn't run by itself.
import { GAME_NAME, VERSION } from "./version.js";
import * as R from "./rules.js";
import * as A from "./art.js";
import * as F from "./field_art.js";
import * as P from "./pools_art.js";
import * as T from "./town_art.js";
import * as D from "./dungeon_art.js";
import * as C from "./crag_art.js";
import * as I from "./items_art.js";
import { itemReady } from "./items.js";
import * as W from "./swirl_art.js";
import { KINDS, DUNGEON_KINDS } from "./mobs.js";
import { ROOMS, DUNGEONS } from "./dungeon.js";
import * as O from "./ocarina.js";
import { createPanel } from "./panel.js";
import { whistle, honk, heard } from "./ocarina_sound.js";
import { createInput } from "./input.js";
import { STICK_RADIUS, buttons } from "./controls.js";
import { say, said, speaking, hush, NARRATOR } from "./voice.js";

const asked = new URLSearchParams(location.search);
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const game = R.newGame();
const input = createInput(canvas, () => game.sword, () => !!game.item);

// For trying things quickly (tools/playtest.sh): by the tree with the
// sword, as the baddies jump out, or inside the tree.
const mode = asked.get("mode");
const VOICES = { ...KINDS, ...DUNGEON_KINDS };
if (mode === "tree") { game.sword = true; game.hero.y = 1330; }
if (mode === "baddies") { game.sword = true; game.hero.y = 1220; Object.assign(game.tree, { state: "talking", line: R.BURST_LINE, timer: 0 }); }
if (mode === "inside") Object.assign(game, { sword: true, place: "inside", hero: { ...R.PLACES.inside.start, facing: "up", moving: false }, tree: { state: "open", line: R.COME_IN_LINE, timer: 0 } });
// Straight into a room of a dungeon: room1 to room10, or samo; and in the
// castle, croom1 to croom10, or squay; upside down, uroom1 to uroom10, or braino.
const within = mode === "squay" || /^croom/.test(mode) ? "castle" : mode === "braino" || /^uroom/.test(mode) ? "upside" : "inside";
const room = ["samo", "squay", "braino"].includes(mode) ? ROOMS.length : Number(/^[cu]?room(\d+)$/.exec(mode)?.[1] || 0);
if (room >= 1 && room <= ROOMS.length) {
  Object.assign(game, { sword: true, tree: { state: "open", line: R.COME_IN_LINE, timer: 0 } });
  Object.assign(game, { cleared: within !== "inside", thanked: within !== "inside" });
  if (within === "upside") game.dungeons.castle.done.fill(true);
  game.dungeons[within].done.fill(true, 0, room - 1);
  R.goInRoom(game, room - 1, "start", within);
}
if (mode === "castle") Object.assign(game, { sword: true, cleared: true, thanked: true, place: "crag", hero: { ...R.PLACES.crag.start, facing: "left", moving: false }, tree: { state: "open", line: R.NEXT_LINE, timer: 0 } });
if (mode === "upside") {
  Object.assign(game, { sword: true, cleared: true, thanked: true, place: "swirl", hero: { ...R.PLACES.swirl.start, facing: "down", moving: false }, tree: { state: "open", line: R.NEXT_LINE, timer: 0 } });
  game.dungeons.castle.done.fill(true);
}
// In the field; or there with the ocarina and every song.
if (mode === "field" || mode === "songs") Object.assign(game, { sword: true, place: "field", hero: { ...R.PLACES.field.start, facing: "up", moving: false } });
if (mode === "pools") Object.assign(game, { sword: true, place: "pools", hero: { ...R.PLACES.pools.start, facing: "left", moving: false } });
const put = (place, hero) => Object.assign(game, { sword: true, place, hero: { ...hero, facing: "up", moving: false } });
if (mode === "ziregard") put("east", { x: 2050, y: 1180 });
if (mode === "princess") put("hall", R.PLACES.hall.start);
if (mode === "garanu") put("town", { x: R.GARANU_GATE.x, y: 1000 });
if (mode === "town") Object.assign(game, { sword: true, place: "town", hero: { ...R.PLACES.town.start, facing: "down", moving: false } });
if (mode === "songs") Object.assign(game, { ocarina: true, learned: O.SONGS.map((x) => x.id) });

const see = () => R.view(canvas.clientWidth, canvas.clientHeight);
// What you've found, and what to do with it.
const FOUND = { trunk: "You found the tree trunk! Blow it, and it goes toot!", bow: "You found the bow and arrow!", hook: "You found the long shot!" };
const HINTS = { trunk: "Blow the tree trunk!", bow: "Shoot Squay's eyes with your bow and arrow!", hook: "Hook Braino's brain with your long shot!" };
// Who lives in Ziregard Castle, and how they talk.
const FRIENDS = {
  merrow: { hello: "Hello, little hero! I am Princess Merrow.", voice: 4, pitch: 1.4, rate: 0.9 },
  singla: { hello: "Hi! I am Singla. I help the princess.", voice: 7, pitch: 1.1, rate: 1 },
  raru: { hello: "Ho ho ho! I am Raru. I live here too!", pitch: 0.6, rate: 0.85 },
};
// What a place is called, as you walk in from one of these.
const NAMES = { glade: ["Raru's forest!", "field"], field: ["Ziregard Field!", "glade", "pools"], east: ["Ziregard Castle!", "field"], town: ["Ziregard Castle Town!", "east"] };
let from = game.place;   // where you were, just before
let time = 0, cam = R.camera(game, see());
let cheer = 0;    // stars, when you've learned a song or beaten all the pool baddies
let shake = 0;    // when Samo lands
let chat = 0;     // seconds till another baddie may talk
let turn = 0;     // the world turning over as you go in where up is down
let arrive = 0;   // a fade from black when you walk into a new place

// Start again. Everything waits while it asks, so nothing bumps you.
const again = document.getElementById("again"), sure = document.getElementById("sure");
again.addEventListener("click", () => { again.blur(); input.letGo(); hush(); sure.hidden = false; });
document.getElementById("no").addEventListener("click", () => { sure.hidden = true; });
document.getElementById("yes").addEventListener("click", () => {
  Object.assign(game, R.newGame());
  sure.hidden = true;
  arrive = 1;
});

// The ocarina.
const begin = () => { if (game.ocarina && !R.still(game)) { input.letGo(); O.openOcarina(game); } };
const end = () => O.closeOcarina(game);
const note = (n) => happen(O.playNote(game, n));
// Tap a song's picture to hear it; once you know them all, it works.
function song(id) {
  if (!game.learned.includes(id)) return;
  O.songOf(id).tune.forEach((n, i) => whistle(n, i * 0.22, 0.3));
  happen(O.playSong(game, id));
}
const panel = createPanel(game, { note, song, begin, end });
// On the Mac: O gets it out and puts it away, 1 to 5 are the notes.
window.addEventListener("keydown", (e) => {
  if (e.repeat || !sure.hidden) return;
  if (e.code === "KeyO") game.panel ? end() : begin();
  const n = ["Digit1", "Digit2", "Digit3", "Digit4", "Digit5"].indexOf(e.code);
  if (n >= 0) note(n);
});

// Show and sound what the rules say happened.
function happen(events) {
  for (const e of events) {
    if (e.t === "line") say(R.LINES[e.n].text);
    if (e.t === "place") arrive = 1;
    if (e.t === "place" && NAMES[e.place]?.slice(1).includes(from)) say(NAMES[e.place][0], NARRATOR);
    if (e.t === "hello") say(FRIENDS[e.who].hello, FRIENDS[e.who]);
    if (e.t === "shut") say("Garanu's castle! It is shut.", NARRATOR);
    if (e.t === "place" && e.place === "crag" && from !== "castle") say(game.cleared ? "Squay's castle!" : "Squay's castle! It is shut. Beat Samo first!", NARRATOR);
    if (e.t === "place" && e.place === "crag" && from === "castle" && R.squayBeaten(game)) say("Squay is gone! Now go to the swimming pools. Go down, down, down!", NARRATOR);
    if (e.t === "place" && e.place === "swirl" && from !== "upside") say(R.squayBeaten(game) ? "The upside down dungeon!" : "The upside down dungeon! It is shut. Beat Squay first!", NARRATOR);
    if (e.t === "place" && e.place === "upside" && from === "swirl") turn = 1;
    if (e.t === "note") { whistle(e.n); panel.flash(e.n); }
    if (e.t === "learned") { O.songOf(e.song).tune.forEach((n, i) => whistle(n, 0.6 + i * 0.16, 0.25)); cheer = 1.6; }
    // One baddie talks at a time; seeing you comes before "ouch".
    if (e.kind && (e.t === "shout" || e.t === "beaten") && chat <= 0) {
      say(e.t === "shout" ? VOICES[e.kind].hello : VOICES[e.kind].bye, VOICES[e.kind]);
      chat = e.t === "shout" ? 2 : 1;
    }
    if (e.t === "bonk") { say(e.left ? VOICES[e.kind].ow : VOICES[e.kind].bye, VOICES[e.kind]); chat = e.left ? 1 : 3; }
    if (e.t === "grab") { say(VOICES[e.kind].grab, VOICES[e.kind]); chat = 3; }
    if (e.t === "item") say(FOUND[e.item], NARRATOR);
    if (e.t === "hint" && chat <= 0) { say(HINTS[e.item], NARRATOR); chat = 4; }
    if (e.t === "toot") { honk(); shake = 0.15; }
    if (e.t === "stomp") shake = 0.35;
    if (e.t === "won" || e.t === "solved") cheer = 1.6;
    if (e.t === "song") happen(R.sing(game, e.song));
  }
}

function tick(dt) {
  if (!sure.hidden) { input.takePresses(); return; }
  time += dt;
  input.poll();
  const presses = input.takePresses(), sword = presses.includes("sword"), item = presses.includes("item");
  from = game.place;
  const events = R.step(game, { dir: input.direction(), sword, item, speaking: speaking() }, dt);
  chat = Math.max(0, chat - dt);
  shake = Math.max(0, shake - dt);
  turn = Math.max(0, turn - dt / 1.5);
  happen(events);
  cheer = Math.max(0, cheer - dt);
  panel.show(dt, !R.still(game));
  const want = R.camera(game, see()), k = arrive === 1 ? 1 : Math.min(1, dt * 5);
  cam = { x: cam.x + (want.x - cam.x) * k, y: cam.y + (want.y - cam.y) * k };
  arrive = Math.max(0, arrive - dt * 1.6);
  window.lastEvents = events;
}

function draw() {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight, v = see();
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cam = R.camera(game, v);   // the iPad was turned round
  }
  const s = dpr * v.scale, jolt = Math.sin(time * 70) * shake * 40;
  ctx.setTransform(s, 0, 0, s, -cam.x * s, (jolt - cam.y) * s);
  if (turn > 0 && game.place === "upside") {
    ctx.fillStyle = "#1d1428";
    ctx.fillRect(cam.x - 9, cam.y - 99, v.w + 18, v.h + 198);
    const mx = cam.x + v.w / 2, my = cam.y + v.h / 2;
    ctx.translate(mx, my); ctx.rotate(Math.PI * turn * turn * (3 - 2 * turn)); ctx.translate(-mx, -my);
  }
  const mobs = game.mobs[game.place].map((m) => ({ y: m.y, draw: () => A.drawMob(ctx, m, time) }));
  if (DUNGEONS[game.place]) {
    D.drawRoom(ctx, cam, v, game, time);
    F.drawBlooms(ctx, game, time);
    const things = [...D.roomThings(ctx, game, time), ...mobs, { y: game.hero.y, draw: () => { D.drawCarry(ctx, game, time); A.drawHero(ctx, { ...game, hero: { ...game.hero, y: game.hero.y - D.carried(game) } }, time); } }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else if (game.place === "field") {
    F.drawField(ctx, cam, v, time);
    F.drawBlooms(ctx, game, time);
    const things = [...F.fieldThings(ctx, game, time), { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else if (game.place === "pools") {
    P.drawPools(ctx, cam, v, time);
    F.drawBlooms(ctx, game, time);
    const things = [...P.poolsThings(ctx, time), ...mobs, { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const m of game.mobs.pools) things.push({ y: m.y + 1, draw: () => P.drawSplash(ctx, m, m.state === "chase", time) });
    things.push({ y: game.hero.y + 1, draw: () => P.drawSplash(ctx, game.hero, game.hero.moving, time) });
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else if (game.place === "crag") {
    C.drawCrag(ctx, cam, v, time);
    F.drawBlooms(ctx, game, time);
    const things = [...C.cragThings(ctx, game, time), { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else if (game.place === "swirl") {
    W.drawSwirl(ctx, cam, v, time);
    F.drawBlooms(ctx, game, time);
    const things = [...W.swirlThings(ctx, game, time), { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else if (["east", "town", "hall"].includes(game.place)) {
    const [ground, standing] = { east: [T.drawEast, () => T.eastThings(ctx, time)], town: [T.drawTown, () => T.townThings(ctx, time)], hall: [T.drawHall, () => T.hallThings(ctx, game, time)] }[game.place];
    ground(ctx, cam, v, time);
    F.drawBlooms(ctx, game, time);
    const things = [...standing(), { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else {
    A.drawGround(ctx, cam, v, time);
    A.drawSkips(ctx, time);
    F.drawBlooms(ctx, game, time);
    const things = [...A.gladeThings(ctx, game, time), ...mobs, { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
    if (R.dreaming(game)) A.drawDream(ctx, time);
  }
  I.drawShot(ctx, game);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const you = { x: (game.hero.x - cam.x) * v.scale, y: (game.hero.y - 60 - cam.y) * v.scale };
  F.drawWeather(ctx, game, w, h, time, you);
  for (let i = 0; cheer > 0 && i < 12; i++) A.twinkle(ctx, you.x + Math.cos(i * 0.52) * (170 - cheer * 90), you.y + Math.sin(i * 0.52) * (170 - cheer * 90), 22 * Math.min(1, cheer), i % 2 ? "#ffe14a" : "#ff9ecb");
  if (game.tree.state === "talking") A.drawSpeech(ctx, R.LINES[game.tree.line], w, h, time);
  A.drawLeft(ctx, game.mobs[game.place]);
  if (DUNGEONS[game.place]) D.drawProgress(ctx, game, w, h);
  drawStick(h);
  for (const b of buttons(w, h, game.sword, !!game.item)) {
    const down = input.buttonsDown().has(b.action);
    b.action === "sword" ? A.drawSwordButton(ctx, b, down) : I.drawItemButton(ctx, b, game.item, down, itemReady(game), time);
  }
  if (arrive > 0) {
    ctx.fillStyle = `rgba(20,12,30,${arrive})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// The joystick under your thumb (only once a touch has been seen).
function drawStick(h) {
  if (!input.showTouch()) return;
  const s = input.stick, o = s ? s.origin : { x: 130, y: h - 130 };
  let k = o;
  if (s) {
    const dx = s.point.x - o.x, dy = s.point.y - o.y, f = Math.min(1, STICK_RADIUS / (Math.hypot(dx, dy) || 1));
    k = { x: o.x + dx * f, y: o.y + dy * f };
  }
  ctx.globalAlpha = s ? 1 : 0.5;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.beginPath(); ctx.arc(o.x, o.y, STICK_RADIUS, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.beginPath(); ctx.arc(k.x, k.y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}

let last = performance.now();
function frame(now) {
  tick(Math.min(0.05, (now - last) / 1000));
  last = now;
  draw();
  requestAnimationFrame(frame);
}

document.title = GAME_NAME;
document.getElementById("version").textContent = "v" + VERSION;
window.game = game;
window.heard = heard;
window.said = said;
window.gameTick = (dt) => { tick(dt); draw(); };
if (asked.get("manual") === "1") draw();
else requestAnimationFrame(frame);
