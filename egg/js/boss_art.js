// Drawing the boss, its little chickens and the hammer. Simple shapes until
// Charlie draws them.
import { drawChicken } from "./art.js";
import { flame } from "./zones_art.js";
import { hammerSpot, hammerReady, HAMMER_FLY, WAKE, PORTAL_REACH } from "./boss.js";

const INK = "#2a2238";
const BIG = 2.5;
// By world: the white giant chicken, then the fire chicken.
const BODY = ["#ffffff", "#e8502a"];
const BABY = ["#ffe27a", "#ffab4a"];

function star(ctx, x, y, r, turn = 0, fill = "#ffe14a") {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = turn + (i / 10) * Math.PI * 2 - Math.PI / 2, d = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.lineJoin = "round";
  ctx.stroke();
}

function heart(ctx, x, y, r, full) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.8, y - r * 1.3, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.3, x + r * 1.6, y - r * 0.1, x, y + r);
  ctx.closePath();
  ctx.fillStyle = full ? "#e23b3b" : "rgba(42,34,56,0.35)";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

// The giant chicken: squashed down asleep, up and running when it chases,
// sat down seeing stars when it's bonked. A heart goes for each bonk.
export function drawBoss(ctx, b, bonks, now) {
  const sitting = b.state === "sleep" || b.state === "beaten" || b.state === "dizzy";
  let tall = sitting ? 0.82 + Math.sin(now * 2) * 0.02 : 1;
  if (b.state === "wake") tall = 0.82 + 0.18 * Math.min(1, b.timer / WAKE);
  if (b.state === "dizzy" && b.timer < 0.2) tall = 0.6;
  ctx.save();
  ctx.translate(b.x, b.y);
  if (b.state === "dizzy") ctx.rotate(Math.sin(now * 9) * 0.05);
  ctx.scale(1, tall);
  const hop = b.state === "chase" ? now * 16 : 0;
  if (b.world === 2) {
    // A tail of flames behind, and flames for hair.
    const up = -Math.abs(Math.sin(hop)) * 14;
    for (const [dx, dy, size] of [[-118, -120, 120], [-96, -160, 105], [-70, -185, 80]]) flame(ctx, b.facing * dx, dy + up, size, now, size / 50);
    for (const [dx, size] of [[38, 70], [92, 70], [64, 105]]) flame(ctx, b.facing * dx, -258 + up, size, now, size / 30);
  }
  drawChicken(ctx, 0, 0, b.facing, BIG, hop, BODY[b.world - 1]);
  ctx.restore();
  const top = b.y - (b.world === 2 ? 145 : 125) * BIG * tall;
  if (b.state === "dizzy" || b.state === "beaten") {
    for (let i = 0; i < 4; i++) {
      const a = now * 4 + (i * Math.PI) / 2;
      star(ctx, b.x + b.facing * 60 + Math.cos(a) * 90, top + 22 + Math.sin(a) * 24, 20, a);
    }
  }
  if (b.state !== "beaten") {
    for (let i = 0; i < bonks; i++) heart(ctx, b.x + (i - (bonks - 1) / 2) * 62, Math.max(36, top - 40), 22, i < bonks - b.bonks);
  }
}

export function drawLittle(ctx, c, i, b, now) {
  const jumpy = b.state === "chase" || b.state === "wake";
  drawChicken(ctx, c.x, c.y, -1, 0.7, jumpy ? now * 9 + i : 0, BABY[b.world - 1]);
}

// The hammer, its head at the top, its handle's end at (0, 0).
function hammer(ctx, x, y, turn, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  ctx.lineWidth = 5;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#b9793f";
  ctx.beginPath(); ctx.roundRect(-7, -88, 14, 92, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath(); ctx.roundRect(-44, -122, 88, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd94a";
  for (const sx of [-52, 36]) { ctx.beginPath(); ctx.roundRect(sx, -126, 16, 58, 6); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}

// Lying by its little chicken with a glow under it, or spinning over there.
export function drawHammer(ctx, b, now) {
  const to = hammerSpot(b);
  if (!hammerReady(b) && b.hammer.from) {
    const k = b.hammer.air / HAMMER_FLY, f = b.hammer.from;
    hammer(ctx, f.x + (to.x - f.x) * k, f.y + (to.y - f.y) * k - Math.sin(k * Math.PI) * 160, k * 14);
    return;
  }
  const r = 62 + Math.sin(now * 5) * 8;
  ctx.beginPath();
  ctx.ellipse(to.x, to.y - 10, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fill();
  hammer(ctx, to.x - 34, to.y + 12, 0.75);
}

export function drawHeldHammer(ctx, p, now) {
  hammer(ctx, p.x + p.facing * 44, p.y - 78, p.facing * (0.35 + Math.sin(now * 10) * 0.12), 1.1);
}

export function drawBonk(ctx, x, y, k) {
  ctx.globalAlpha = 1 - k * k;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    star(ctx, x + Math.cos(a) * (40 + k * 170), y + Math.sin(a) * (40 + k * 130), 30 - k * 10, k * 5);
  }
  star(ctx, x, y, 80 * (1 - k * 0.4), 0, "#ffffff");
  ctx.globalAlpha = 1;
}

// The way to the next world: a swirl that opens when the boss is beaten,
// the next world's fire already showing in it. `age` is seconds since;
// `at` where (its foot), `size` 1 for the big one.
export function drawPortal(ctx, at, age, now, size = 1) {
  const grow = Math.min(1, age * 2) * size;
  ctx.save();
  ctx.translate(at.x, at.y - 40);
  ctx.scale(grow, grow);
  const rings = ["#5a2fa8", "#8a4be0", "#e8431f", "#ff9d1e", "#ffe45c", "#ffffff"];
  rings.forEach((colour, i) => {
    const r = (PORTAL_REACH + 50) * (1 - i / rings.length) + Math.sin(now * 4 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(Math.cos(now * 3 + i) * i * 1.5, Math.sin(now * 3 + i) * i * 1.5, r * 0.8, r, 0, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    if (i === 0) { ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); }
  });
  for (let i = 0; i < 6; i++) {
    const a = now * 2 + (i / 6) * Math.PI * 2;
    star(ctx, Math.cos(a) * 118, Math.sin(a) * 140, 16, a);
  }
  ctx.restore();
}
