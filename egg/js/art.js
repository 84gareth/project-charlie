// Drawing the egg game on a canvas, in world units. Simple shapes for now;
// Charlie's own drawings replace them as he does them.
import { WORLD, GREEN_LINE, NEST, PEN, STARTLE } from "./rules.js";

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

// The field: grass, your base (a lighter patch with a fence), the green
// line, the nest and the pen.
export function drawField(ctx, left, width) {
  ctx.fillStyle = "#7cc96a";
  ctx.fillRect(left, 0, width, WORLD.h);
  ctx.fillStyle = "#6cbd5a";
  for (let x = Math.floor(left / 120) * 120; x < left + width; x += 120) {
    for (let y = 40; y < WORLD.h; y += 120) ctx.fillRect(x + ((y / 120) % 2) * 60, y, 18, 8);
  }
  ctx.fillStyle = "#c9e8a8";
  ctx.fillRect(0, 0, GREEN_LINE, WORLD.h);
  // The green line: thick and bright, easy to see.
  ctx.fillStyle = "#13b33f";
  ctx.fillRect(GREEN_LINE - 10, 0, 20, WORLD.h);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let y = 0; y < WORLD.h; y += 60) ctx.fillRect(GREEN_LINE - 3, y, 6, 30);
  // The pen: a little wooden fence.
  ctx.strokeStyle = "#a0703c";
  ctx.lineWidth = 10;
  ctx.strokeRect(PEN.x, PEN.y, PEN.w, PEN.h);
  // The nest.
  ellipse(ctx, NEST.x, NEST.y, 90, 55, "#b98545", INK);
  ellipse(ctx, NEST.x, NEST.y - 6, 62, 32, "#8a5a2b");
}

// An egg; `wobble` shakes it when it's about to hatch.
export function drawEgg(ctx, x, y, scale = 1, wobble = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(wobble) * 0.25 * Math.min(1, wobble));
  ctx.scale(scale, scale);
  ellipse(ctx, 0, -26, 22, 28, "#fff6dc", INK);
  circle(ctx, -7, -36, 5, "#ffffff");
  ctx.restore();
}

// A chicken: x, y where its feet are; `big` 1 for a grown-up, 0.6 a chick.
export function drawChicken(ctx, x, y, facing, big = 1, hop = 0) {
  shadow(ctx, x, y, 40 * big);
  ctx.save();
  ctx.translate(x, y - Math.abs(Math.sin(hop)) * 14);
  ctx.scale(facing * big, big);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#e08a1e";
  ctx.beginPath(); ctx.moveTo(-10, -20); ctx.lineTo(-12, 0); ctx.moveTo(10, -20); ctx.lineTo(12, 0); ctx.stroke();
  ellipse(ctx, 0, -50, 44, 36, big < 1 ? "#ffe066" : "#ffffff", INK);
  circle(ctx, 26, -88, 22, big < 1 ? "#ffe066" : "#ffffff", INK);
  if (big >= 1) {
    circle(ctx, 22, -112, 8, "#e23b3b");
    circle(ctx, 32, -110, 8, "#e23b3b");
  }
  ctx.fillStyle = "#f0a020";
  ctx.beginPath(); ctx.moveTo(44, -92); ctx.lineTo(62, -86); ctx.lineTo(44, -80); ctx.closePath(); ctx.fill();
  circle(ctx, 32, -92, 4.5, INK);
  ctx.restore();
}

// An animal out in the field, with its egg under it when it has one and a
// big "!" when it's just been robbed.
export function drawAnimal(ctx, a, now) {
  if (a.state === "sit" && a.egg) drawEgg(ctx, a.home.x + 46, a.home.y + 6, 0.9);
  const chasing = a.state === "chase" || a.state === "return";
  drawChicken(ctx, a.x, a.y, a.state === "return" ? Math.sign(a.home.x - a.x) || 1 : -1, 1,
    chasing ? now * 18 : a.state === "startled" ? now * 30 : 0);
  if (a.state === "startled" || a.state === "chase") {
    ctx.fillStyle = "#e23b3b";
    ctx.font = "bold 64px ui-rounded, system-ui, sans-serif";
    ctx.textAlign = "center";
    const jump = a.state === "startled" ? Math.sin((a.timer / STARTLE) * Math.PI) * 20 : 0;
    ctx.fillText("!", a.x, a.y - 150 - jump);
  }
}

// You: a round kid in a red top. Carrying an egg, it's held up high.
export function drawPlayer(ctx, p, now, moving) {
  shadow(ctx, p.x, p.y, 38);
  ctx.save();
  ctx.translate(p.x, p.y);
  const swing = moving ? Math.sin(now * 14) * 10 : 0;
  ctx.fillStyle = "#3a3f63";
  ctx.fillRect(-18 - swing, -50, 14, 50);
  ctx.fillRect(4 + swing, -50, 14, 50);
  ellipse(ctx, 0, -86, 30, 42, "#e8453c", INK);
  circle(ctx, 0, -150, 30, "#f5c9a0", INK);
  circle(ctx, 10 * p.facing, -154, 4.5, INK);
  circle(ctx, -6 * p.facing + 0, -154, 4.5, INK);
  ctx.restore();
  if (p.carrying) drawEgg(ctx, p.x, p.y - 180, 1);
}

// A coin, and the coin counter's picture.
export function drawCoin(ctx, x, y, r = 22) {
  circle(ctx, x, y, r, "#ffcc2e", "#b8860b");
  circle(ctx, x, y, r * 0.55, "#ffe27a");
}
