// Drawing the egg game on a canvas, in world units. Charlie's drawings
// where he's done them (you, and his ten eggs); simple shapes for the rest.
import { WORLD, GREEN_LINE, TILE, PEN, STARTLE, TREADMILL, MAX_TREADMILL, eggSpot, zoneAt } from "./rules.js";
import { drawZones, flame } from "./zones_art.js";

// Charlie's pictures: egg1.png to egg10.png, and you.
const PICS = {};
export function loadPictures(version) {
  const load = (name, src) => { const i = new Image(); i.src = `${src}?v=${version}`; PICS[name] = i; };
  for (let n = 1; n <= 10; n++) load(`egg${n}`, `assets/eggs/egg${n}.png`);
  load("player", "assets/player.png");
  return PICS;
}
const ready = (i) => i && i.complete && i.naturalWidth > 0;

// Each level's colour, from Charlie's egg drawing, for its animal.
export const LEVEL_COLOURS = ["#3a3a3a", "#b6e03a", "#2550b8", "#c0303a", "#2f8a3a",
  "#e6a6d8", "#d8c040", "#b48ad8", "#a8786a", "#1c1c1c",
  "#cd7f3a", "#d3dbe6", "#ffcc33"];   // then bronze, silver, and gold

const INK = "#2a2238";

function circle(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = 5; ctx.strokeStyle = stroke; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = 5; ctx.strokeStyle = stroke; ctx.stroke(); }
}
const shadow = (ctx, x, y, r) => ellipse(ctx, x, y, r, r * 0.35, "rgba(0,0,0,0.2)");

// The field: Charlie's five zones, your base (a lighter patch), the green line, the
// hatching tile and the pen.
export function drawField(ctx, left, width, now, world = 1) {
  drawZones(ctx, left, width, now, world);
  ctx.fillStyle = world === 3 ? "#bdaef5" : "#c9e8a8";
  ctx.fillRect(0, 0, GREEN_LINE, WORLD.h);
  // The green line: thick and bright, easy to see.
  ctx.fillStyle = "#13b33f";
  ctx.fillRect(GREEN_LINE - 10, 0, 20, WORLD.h);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let y = 0; y < WORLD.h; y += 60) ctx.fillRect(GREEN_LINE - 3, y, 6, 30);
  // The pen: a round sandy yard, and the back of its fence. In world 2 it's
  // fiery: a glowing yard, hottest round the edge. In world 3, like a moon.
  circle(ctx, PEN.x, PEN.y, PEN.r, ["#f0dba0", "#f0692e", "#dcd8ee"][world - 1]);
  if (world === 3) for (const [dx, dy, r] of [[-90, -70, 26], [70, -110, 18], [105, 40, 30], [-50, 95, 22], [20, 10, 16], [-130, 40, 14]]) circle(ctx, PEN.x + dx, PEN.y + dy, r, "#c4bfe0");
  if (world === 2) {
    circle(ctx, PEN.x, PEN.y, PEN.r * 0.9 + Math.sin(now * 2) * 4, "#ff9a3c");
    circle(ctx, PEN.x, PEN.y, PEN.r * 0.72 + Math.sin(now * 2 + 1) * 5, "#ffc65c");
  }
  drawPenFence(ctx, false, world, now);
  // The hatching tile: a big chequered square, warm in the middle.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(TILE.x, TILE.y, TILE.w, TILE.h, 16);
  ctx.clip();
  const cell = TILE.w / 5;
  for (let r = 0; r < Math.ceil(TILE.h / cell); r++) {
    for (let c = 0; c < 5; c++) {
      ctx.fillStyle = (r + c) % 2 ? "#ffd98a" : "#ffb85c";
      ctx.fillRect(TILE.x + c * cell, TILE.y + r * cell, cell, cell);
    }
  }
  ctx.restore();
  ctx.lineWidth = 7;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.roundRect(TILE.x, TILE.y, TILE.w, TILE.h, 16);
  ctx.stroke();
}

// Half of the pen's round wooden fence: the back half goes behind the
// chickens, the front half in front of them. World 2's is burnt black with a
// flame on every post; world 3's is purple.
export function drawPenFence(ctx, front, world = 1, now = 0) {
  const fiery = world === 2;
  const from = front ? 0 : Math.PI;
  ctx.save();
  ctx.lineCap = "round";
  for (const up of [10, 26]) {
    for (const [width, colour] of [[13, INK], [7, fiery ? "#7a3b30" : world === 3 ? "#a88af0" : "#c98d4e"]]) {
      ctx.beginPath();
      ctx.arc(PEN.x, PEN.y - up, PEN.r, from, from + Math.PI);
      ctx.lineWidth = width;
      ctx.strokeStyle = colour;
      ctx.stroke();
    }
  }
  const posts = 10;
  for (let i = 0; i <= posts; i++) {
    const a = from + (i / posts) * Math.PI;
    const x = PEN.x + Math.cos(a) * PEN.r, y = PEN.y + Math.sin(a) * PEN.r;
    if (fiery) flame(ctx, x, y - 32, 46, now, i * 0.37 + (front ? 0.2 : 0));
    ctx.beginPath();
    ctx.roundRect(x - 7, y - 38, 14, 42, 5);
    ctx.fillStyle = fiery ? "#4a2a2c" : world === 3 ? "#6a48c8" : "#a0703c";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  ctx.restore();
}

// An egg of `level` (Charlie's drawing), feet at (x, y); `wobble` shakes
// it when it's about to hatch. Higher levels are drawn a bit bigger.
export function drawEgg(ctx, x, y, level = 1, scale = 1, wobble = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(wobble) * 0.25 * Math.min(1, wobble));
  const pic = PICS[`egg${level}`];
  const h = (level > 10 ? 70 + level * 3 : 88 + level * 5) * scale;
  if (level > 10) {
    // Bronze, silver, and gold: shiny, until Charlie draws them.
    ellipse(ctx, 0, -h / 2, h * 0.37, h / 2, LEVEL_COLOURS[level - 1], INK);
    ctx.save();
    ctx.translate(-h * 0.13, -h * 0.68);
    ctx.rotate(0.5);
    ellipse(ctx, 0, 0, h * 0.07, h * 0.16, "rgba(255,255,255,0.8)");
    ctx.restore();
  } else if (ready(pic)) {
    const w = (h * pic.naturalWidth) / pic.naturalHeight;
    ctx.drawImage(pic, -w / 2, -h, w, h);
  } else {
    ctx.scale(scale, scale);
    ellipse(ctx, 0, -26, 22, 28, "#fff6dc", INK);
  }
  ctx.restore();
}

// A chicken: x, y where its feet are; `big` 1 for a grown-up, 0.6 a chick;
// `colour` its feathers (its egg level's colour), `line` its outline.
export function drawChicken(ctx, x, y, facing, big = 1, hop = 0, colour = "#ffffff", line = INK) {
  shadow(ctx, x, y, 40 * big);
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(hop)) * 14);
  ctx.scale(facing * big, big);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#e08a1e";
  ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-12, 0); ctx.moveTo(10, -20); ctx.lineTo(12, 0); ctx.stroke();
  ellipse(ctx, 0, -50, 44, 36, colour, line);
  circle(ctx, 26, -88, 22, colour, line);
  if (big >= 1) {
    circle(ctx, 22, -112, 8, "#e23b3b");
    circle(ctx, 32, -110, 8, "#e23b3b");
  }
  ctx.fillStyle = "#f0a020";
  ctx.beginPath(); ctx.moveTo(44, -92); ctx.lineTo(62, -86); ctx.lineTo(44, -80); ctx.closePath(); ctx.fill();
  circle(ctx, 32, -92, 6, "#ffffff");
  circle(ctx, 33, -92, 3.5, INK);
  ctx.restore();
}

// An animal out in the field, with its egg under it when it has one and a
// big "!" when it's just been robbed.
export function drawAnimal(ctx, a, now, guarded = false) {
  const chasing = a.state === "chase" || a.state === "return";
  // A pale outline in the black zone, or you couldn't see the dark ones.
  const zone = a.level > 10 ? null : zoneAt(a.x);
  drawChicken(ctx, a.x, a.y, a.state === "return" ? Math.sign(a.home.x - a.x) || 1 : -1, 1,
    chasing ? now * 18 : a.state === "startled" ? now * 30 : 0, LEVEL_COLOURS[a.level - 1],
    zone && zone.kind === "black" ? "#cfc8ee" : INK);
  if (a.level > 10) {
    // Twinkles on the metal ones.
    for (let i = 0; i < 3; i++) {
      const r = 13 * Math.max(0, Math.sin(now * 3 + i * 2.1 + a.level)), x = a.x + [-26, 18, 34][i], y = a.y + [-66, -40, -100][i];
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      for (let k = 0; k < 8; k++) ctx.lineTo(x + Math.cos((k * Math.PI) / 4) * (k % 2 ? r * 0.25 : r), y + Math.sin((k * Math.PI) / 4) * (k % 2 ? r * 0.25 : r));
      ctx.fill();
    }
  }
  // Its egg, in front of it, easy to see.
  if (a.state === "sit" && a.egg) { const e = eggSpot(a); drawEgg(ctx, e.x, e.y, a.level);
    if (guarded) {
      // Guarded by a mini boss: in a bubble, till you beat it.
      const r = 74 + Math.sin(now * 3) * 3, y = e.y - 52;
      ctx.beginPath(); ctx.arc(e.x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(190,235,255,0.45)"; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
      ctx.lineCap = "round"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(e.x, y, r - 16, Math.PI * 1.1, Math.PI * 1.4); ctx.stroke();
    }
  }
  if (a.state === "startled" || a.state === "chase") {
    ctx.fillStyle = "#e23b3b";
    ctx.font = "bold 64px ui-rounded, system-ui, sans-serif";
    ctx.textAlign = "center";
    const jump = a.state === "startled" ? Math.sin((a.timer / STARTLE) * Math.PI) * 20 : 0;
    ctx.fillText("!", a.x, a.y - 150 - jump);
  }
}

// You: Charlie's drawing, bobbing as you run. Carrying an egg, it's held
// up high.
export const PLAYER_HEIGHT = 190;
export function drawPlayer(ctx, p, now, moving) {
  shadow(ctx, p.x, p.y, 38);
  ctx.save();
  ctx.translate(p.x, p.y - (moving ? Math.abs(Math.sin(now * 12)) * 10 : 0));
  ctx.scale(p.facing, 1);
  const pic = PICS.player;
  if (ready(pic)) {
    const w = (PLAYER_HEIGHT * pic.naturalWidth) / pic.naturalHeight;
    ctx.drawImage(pic, -w / 2, -PLAYER_HEIGHT, w, PLAYER_HEIGHT);
  } else {
    ellipse(ctx, 0, -86, 30, 42, "#c8e83a", INK);
    circle(ctx, 0, -150, 30, "#c8e83a", INK);
  }
  ctx.restore();
  if (p.carrying) drawEgg(ctx, p.x, p.y - PLAYER_HEIGHT - 10, p.carrying);
}

// The treadmill: a belt that always rolls, with a light for every level
// it has grown, and the coins the next level costs.
export function drawTreadmill(ctx, level, price, now, training = 0) {
  const t = TREADMILL;
  const grow = 1 + level * 0.03;
  ctx.save();
  ctx.translate(t.x + t.w / 2, t.y + t.h / 2);
  ctx.scale(grow, grow);
  ctx.translate(-t.w / 2, -t.h / 2);
  ctx.fillStyle = "#5c6270";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(0, 0, t.w, t.h, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2f333d";
  ctx.fillRect(16, 26, t.w - 32, t.h - 52);
  // The belt's stripes roll backwards all the time, like a real treadmill.
  ctx.fillStyle = "#4a505c";
  const shift = 30 - ((now * 140) % 30);
  for (let x = 16 - 30 + shift; x < t.w - 16; x += 30) ctx.fillRect(Math.max(16, x), 26, 12, t.h - 52);
  for (let i = 0; i < MAX_TREADMILL; i++) {
    circle(ctx, 22 + i * ((t.w - 44) / (MAX_TREADMILL - 1)), 12, 7, i < level ? "#ffd02e" : "#7a808c");
  }
  ctx.restore();
  // The training bar under it: fills as you run, then you level up.
  ctx.fillStyle = "#2f333d";
  ctx.beginPath(); ctx.roundRect(t.x, t.y + t.h + 14, t.w, 24, 12); ctx.fill();
  ctx.fillStyle = "#4fd14f";
  if (training > 0) { ctx.beginPath(); ctx.roundRect(t.x + 3, t.y + t.h + 17, (t.w - 6) * training, 18, 9); ctx.fill(); }
  if (price !== null) {
    drawCoin(ctx, t.x + t.w / 2 - 30, t.y + t.h + 66, 18);
    ctx.font = "bold 34px ui-rounded, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#261a40";
    ctx.strokeText(String(price), t.x + t.w / 2 - 5, t.y + t.h + 68);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(String(price), t.x + t.w / 2 - 5, t.y + t.h + 68);
  }
}

// A coin, and the coin counter's picture.
export function drawCoin(ctx, x, y, r = 22) {
  circle(ctx, x, y, r, "#ffcc2e", "#b8860b");
  circle(ctx, x, y, r * 0.55, "#ffe27a");
}

// A lightning bolt: your run level's picture.
export function drawBolt(ctx, x, y, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(6, -30); ctx.lineTo(-16, 4); ctx.lineTo(0, 4); ctx.lineTo(-6, 30);
  ctx.lineTo(16, -6); ctx.lineTo(0, -6); ctx.closePath();
  ctx.fillStyle = "#ffe14a";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}
