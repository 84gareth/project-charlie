// Drawing the boss, its little chickens and the hammer. Simple shapes until
// Charlie draws them.
import { drawChicken } from "./art.js";
import { hammerSpot, hammerReady, HAMMER_FLY, WAKE } from "./boss.js";

const INK = "#2a2238";
const BIG = 2.5;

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
  drawChicken(ctx, 0, 0, b.facing, BIG, b.state === "chase" ? now * 16 : 0, "#ffffff");
  ctx.restore();
  const top = b.y - 125 * BIG * tall;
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
  drawChicken(ctx, c.x, c.y, -1, 0.7, jumpy ? now * 9 + i : 0, "#ffe27a");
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
  const to = hammerSpot(b.hammer.spot);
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
