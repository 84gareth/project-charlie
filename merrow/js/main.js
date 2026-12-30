// The Legend of Merrow's page: runs the loop, draws, and hands the joystick,
// the sword button and the keys to the rules (js/rules.js).
//
// For tests: window.game is the game, window.gameTick(dt) steps it; with
// ?manual=1 in the address the game doesn't run by itself.
import { GAME_NAME, VERSION } from "./version.js";
import * as R from "./rules.js";
import * as A from "./art.js";
import { createInput } from "./input.js";
import { STICK_RADIUS, buttons } from "./controls.js";
import { say, speaking, hush } from "./voice.js";

const asked = new URLSearchParams(location.search);
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const game = R.newGame();
const input = createInput(canvas, () => game.sword);

// For trying things quickly (tools/playtest.sh): by the tree with the
// sword, as the baddies jump out, or inside the tree.
const mode = asked.get("mode");
if (mode === "tree") { game.sword = true; game.hero.y = 1330; }
if (mode === "baddies") { game.sword = true; game.hero.y = 1220; Object.assign(game.tree, { state: "talking", line: R.BURST_LINE, timer: 0 }); }
if (mode === "inside") Object.assign(game, { sword: true, place: "inside", hero: { ...R.PLACES.inside.start, facing: "up", moving: false }, tree: { state: "open", line: R.COME_IN_LINE, timer: 0 } });

const see = () => R.view(canvas.clientWidth, canvas.clientHeight);
let time = 0, cam = R.camera(game, see());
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

function tick(dt) {
  if (!sure.hidden) { input.takePresses(); return; }
  time += dt;
  input.poll();
  const sword = input.takePresses().includes("sword");
  const events = R.step(game, { dir: input.direction(), sword, speaking: speaking() }, dt);
  for (const e of events) {
    if (e.t === "line") say(R.LINES[e.n].text);
    if (e.t === "place") arrive = 1;
  }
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
  const s = dpr * v.scale;
  ctx.setTransform(s, 0, 0, s, -cam.x * s, -cam.y * s);
  const colour = game.place === "inside" ? "#d8543f" : "#8d4fc0";
  const mobs = game.mobs[game.place].map((m) => ({ y: m.y, draw: () => A.drawMob(ctx, m, time, colour) }));
  if (game.place === "inside") {
    A.drawInside(ctx, cam, v, time);
    const things = [...mobs, { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  } else {
    A.drawGround(ctx, cam, v, time);
    const things = [...A.gladeThings(ctx, game, time), ...mobs, { y: game.hero.y, draw: () => A.drawHero(ctx, game, time) }];
    for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
    if (R.dreaming(game)) A.drawDream(ctx, time);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (game.tree.state === "talking") A.drawSpeech(ctx, R.LINES[game.tree.line], w, h, time);
  A.drawLeft(ctx, R.left(game), colour);
  drawStick(h);
  for (const b of buttons(w, h, game.sword)) A.drawSwordButton(ctx, b, input.buttonsDown().has("sword"));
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
window.gameTick = (dt) => { tick(dt); draw(); };
if (asked.get("manual") === "1") draw();
else requestAnimationFrame(frame);
