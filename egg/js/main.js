// Charlie's egg game page: runs the loop, draws, and hands the joystick and
// keys to the rules (js/rules.js).
//
// For tests: window.game is the game, window.gameTick(dt) steps it, and
// window.lastEvents what the last step did; with ?manual=1 in the address
// the game doesn't run by itself.
import { GAME_NAME, VERSION } from "./version.js";
import * as R from "./rules.js";
import { drawField, drawPenFence, drawAnimal, drawPlayer, drawChicken, drawEgg, drawCoin, drawTreadmill, drawBolt, loadPictures, LEVEL_COLOURS } from "./art.js";
import { BOUNCE, PORTAL_OPENS, bossOf } from "./boss.js";
import { drawBoss, drawHammer, drawLittle, drawBonk, drawHeldHammer, drawPortal, drawParty, PARTY, drawMini, drawLyingHammer } from "./boss_art.js";
import { createSounds } from "./sound.js";
import { createInput } from "./input.js";
import { STICK_RADIUS } from "./controls.js";

const asked = new URLSearchParams(location.search);
const manual = asked.get("manual") === "1";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas);
const sounds = createSounds();
const pictures = loadPictures(VERSION);

const game = R.newGame();
// For trying things quickly (tools/playtest.sh): by the boss, already
// trained; in world 2 or 3; by that world's boss; or by the first mini boss.
const TRY = { boss: [1, 12, true], world2: [2, 12, false], boss2: [2, 16, true], world3: [3, 85, false], boss3: [3, 100, true], mini: [1, 6, true] };
const asking = TRY[asked.get("mode")];
if (asking) {
  const [world, runLevel, byBoss] = asking;
  R.goToWorld(game, world);
  game.runLevel = runLevel;
  if (asked.get("mode") === "mini") { game.player.x = 1250; game.player.y = 470; }
  else if (byBoss) { game.player.x = 4200; game.player.y = 470; }
}
let time = 0, camX = 0, moving = false;
// Coins floating up from your animals, for a moment.
let pops = [];
// A bolt flashing over you when you level up.
let flash = 0;
// A burst of stars where the hammer hit.
let bonk = null;
// White, fading, when you arrive in a new world.
let arrive = 0;
// Seconds since you finished the whole game.
let party = 0;

// Finished? A big round-again arrow: play it all again, if you want to. It
// asks first (a tick or a cross), so one stray thumb can't lose everything.
const again = document.getElementById("again"), sure = document.getElementById("sure");
again.addEventListener("click", () => { again.blur(); sure.hidden = false; });
document.getElementById("no").addEventListener("click", () => { sure.hidden = true; });
document.getElementById("yes").addEventListener("click", () => {
  Object.assign(game, R.newGame());
  sure.hidden = true;
  again.hidden = true;
  pops = [];
  bonk = null;
  flash = party = 0;
  arrive = 1;
});

function tick(dt) {
  time += dt;
  input.poll();
  input.takePresses();
  const dir = input.direction();
  moving = Math.hypot(dir.x, dir.y) > 0.1;
  const events = R.step(game, dir, dt);
  for (const e of events) {
    if (e.t === "coin") pops.push({ ...R.penSpot(e.n), age: 0 });
    if (e.t === "levelup") flash = 1;
    if (e.t === "world") { arrive = 1; bonk = null; }
    if (e.t === "bonk") bonk = e.mini ? { x: e.x, y: e.y - 160, age: 0 } : { x: game.boss.x, y: game.boss.y - 260, age: 0 };
  }
  sounds.update(events, game.boss, dt);
  pops = pops.filter((c) => (c.age += dt) < 0.8);
  flash = Math.max(0, flash - dt);
  if (bonk && (bonk.age += dt) > 0.6) bonk = null;
  const v = R.view(canvas.clientWidth, canvas.clientHeight);
  party = game.finished ? party + dt : 0;
  again.hidden = party < 3;
  const want = R.cameraX(game.player.x, v.width);
  camX = arrive === 1 ? want : camX + (want - camX) * Math.min(1, dt * 6);
  arrive = Math.max(0, arrive - dt * 1.2);
  window.lastEvents = events;
}

function draw() {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const v = R.view(w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#7cc96a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, -camX * dpr * v.scale, v.top * dpr);
  drawField(ctx, camX, v.width, time, game.world);
  for (const o of R.doors(game)) drawPortal(ctx, o, o.big ? game.boss.timer - PORTAL_OPENS : 1, time, o.big ? 1 : 0.6);
  drawTreadmill(ctx, game.treadmill, R.nextPrice(game), time, game.training);
  game.nest.forEach((e, i) => drawEgg(ctx, R.tileSpot(i).x, R.tileSpot(i).y, e.level, 0.55, e.t * 6 * (e.t / R.HATCH)));
  // Your chickens, the ones at the back of the pen first.
  game.pets.map((pet, n) => ({ pet, n, ...R.penSpot(n) })).sort((a, b) => a.y - b.y)
    .forEach(({ pet, n, x, y }) => drawChicken(ctx, x, y, n % 2 ? 1 : -1, 0.6, time * 3 + n, LEVEL_COLOURS[pet.level - 1]));
  drawPenFence(ctx, true, game.world, time);
  for (const c of pops) drawCoin(ctx, c.x, c.y - 70 - c.age * 80, 16);
  // Back of the field first, so nearer things stand in front.
  const { little } = bossOf(game.boss);
  const things = [
    ...game.animals.map((a) => ({ y: a.y, draw: () => drawAnimal(ctx, a, time, R.guarded(game, a.level)) })),
    ...game.minis.map((m) => ({ y: m.y, draw: () => drawMini(ctx, m, time) })),
    ...game.minis.filter((m) => m.state !== "beaten" && !m.held).map((m) => ({ y: m.hammerAt.y, draw: () => drawLyingHammer(ctx, m.hammerAt, time, 0.8) })),
    { y: game.boss.y, draw: () => drawBoss(ctx, game.boss, time) },
    ...little.map((c, i) => ({ y: c.y, draw: () => drawLittle(ctx, c, i, game.boss, time) })),
    ...(game.boss.state === "beaten" || game.boss.hammer.held ? [] : [{ y: little[game.boss.hammer.spot].y + 15, draw: () => drawHammer(ctx, game.boss, time) }]),
    { y: game.player.y, draw: drawYou },
  ].sort((a, b) => a.y - b.y);
  for (const t of things) t.draw();
  if (bonk) drawBonk(ctx, bonk.x, bonk.y, bonk.age / 0.6);
  if (flash > 0) drawBolt(ctx, game.player.x + 60, game.player.y - 170 - (1 - flash) * 60, 1.2 + (1 - flash));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawCoinCounter(game.coins);
  drawRunLevel(game.runLevel);
  drawStick(h);
  if (game.finished && party < PARTY) drawParty(ctx, w, h, party);
  if (arrive > 0) {
    ctx.fillStyle = `rgba(255,255,255,${arrive})`;
    ctx.fillRect(0, 0, w, h);
  }
}

// You: spinning through the air when the boss bounces you, and with the
// hammer in your hand when you've got it.
function drawYou() {
  const p = game.player, b = game.boss.bounce;
  if (b) {
    const k = b.t / BOUNCE;
    ctx.save();
    ctx.translate(p.x, p.y - 95 - Math.sin(k * Math.PI) * 220);
    ctx.rotate(-k * Math.PI * 2);
    ctx.translate(-p.x, -p.y + 95);
    drawPlayer(ctx, p, time, false);
    ctx.restore();
    return;
  }
  drawPlayer(ctx, p, time, moving);
  if (game.boss.hammer.held || R.miniHammer(game)) drawHeldHammer(ctx, p, time);
}

// Top left: a big coin and how many you have.
function drawCoinCounter(n) {
  drawCoin(ctx, 52, 56, 30);
  ctx.font = "bold 54px ui-rounded, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#261a40";
  ctx.strokeText(String(n), 96, 60);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(n), 96, 60);
}

// Under the coins: a lightning bolt and your run level.
function drawRunLevel(n) {
  drawBolt(ctx, 52, 130, 1.1);
  ctx.font = "bold 46px ui-rounded, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.lineJoin = "round";
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#261a40";
  ctx.strokeText(String(n), 96, 132);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(String(n), 96, 132);
}

// The joystick under your thumb (only once a touch has been seen).
function drawStick(h) {
  if (!input.showTouch()) return;
  const s = input.stick;
  const o = s ? s.origin : { x: 130, y: h - 130 };
  ctx.globalAlpha = s ? 1 : 0.5;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(255,255,255,0.6)";
  ctx.beginPath();
  ctx.arc(o.x, o.y, STICK_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  let k = o;
  if (s) {
    const dx = s.point.x - o.x, dy = s.point.y - o.y, len = Math.hypot(dx, dy);
    const f = len > STICK_RADIUS ? STICK_RADIUS / len : 1;
    k = { x: o.x + dx * f, y: o.y + dy * f };
  }
  ctx.beginPath();
  ctx.arc(k.x, k.y, 34, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.fill();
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
camX = R.cameraX(game.player.x, R.view(canvas.clientWidth, canvas.clientHeight).width);
window.game = game;
window.sounds = sounds;
window.pictures = pictures;
window.gameTick = (dt) => { tick(dt); draw(); };
if (manual) draw();
else requestAnimationFrame(frame);
