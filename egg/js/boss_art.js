// Drawing the boss, its little chickens and the hammer. Simple shapes until
// Charlie draws them.
import { drawChicken, LEVEL_COLOURS } from "./art.js";
import { flame } from "./zones_art.js";
import { hammerSpot, hammerReady, HAMMER_FLY, PORTAL_REACH, bossOf } from "./boss.js";

const INK = "#2a2238";
// By world: the white giant chicken, the fire chicken, the galaxy chicken.
const BODY = ["#ffffff", "#e8502a", "#6b3fd6"];
const BABY = ["#ffe27a", "#ffab4a", "#8fe3ff"];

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
export function drawBoss(ctx, b, now) {
  const { wake, speeds: { length: bonks } } = bossOf(b);
  const BIG = b.world === 3 ? 3 : 2.5;
  const sitting = b.state === "sleep" || b.state === "beaten" || b.state === "dizzy";
  let tall = sitting ? 0.82 + Math.sin(now * 2) * 0.02 : 1;
  if (b.state === "wake") tall = 0.82 + 0.18 * Math.min(1, b.timer / wake);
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
  if (b.world === 3) {
    // A mane and tail of stars.
    const up = -Math.abs(Math.sin(hop)) * 14;
    for (let i = 0; i < 7; i++) star(ctx, b.facing * (78 + Math.cos(2.2 + i * 0.5) * 100), -264 + up + Math.sin(-1.9 + i * 0.5) * -92 - 40 + i * 6, 34, now * 2 + i, i % 2 ? "#8fe3ff" : "#ffe14a");
    for (let i = 0; i < 4; i++) star(ctx, b.facing * (-140 - i * 16), -120 - i * 48 + up, 46 - i * 5, -now * 2 + i, i % 2 ? "#ff8ad8" : "#8fe3ff");
  }
  drawChicken(ctx, 0, 0, b.facing, BIG, hop, BODY[b.world - 1]);
  if (b.world === 3) {
    // Stars all over its tummy.
    const up = -Math.abs(Math.sin(hop)) * 14;
    for (const [dx, dy, r] of [[-60, -170, 13], [10, -120, 16], [-20, -205, 9], [55, -165, 10], [-75, -125, 8]]) star(ctx, b.facing * dx, dy + up, r * (1 + 0.2 * Math.sin(now * 4 + dx)), 0, "#fff3b0");
  }
  ctx.restore();
  const top = b.y - [125, 145, 142][b.world - 1] * BIG * tall;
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

// A mini boss: half a boss, cross eyebrows, spiky hair, and one heart.
export function drawMini(ctx, m, now) {
  const big = 1.55, beaten = m.state === "beaten", down = beaten || m.state === "sleep";
  const tall = down ? 0.84 + Math.sin(now * 2 + m.level) * 0.02 : 1;
  const hop = m.state === "chase" || m.state === "home" ? now * 16 : 0;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.scale(1, tall);
  ctx.save();
  ctx.translate(0, -Math.abs(Math.sin(hop)) * 14);
  ctx.scale(m.facing * big, big);
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#ffe14a";
  for (const [x, y, a] of [[8, -100, -0.7], [20, -108, -0.2], [34, -106, 0.3]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-9, 4); ctx.lineTo(0, -30); ctx.lineTo(9, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  drawChicken(ctx, 0, 0, m.facing, big, hop, LEVEL_COLOURS[m.level - 1]);
  if (!beaten) {
    ctx.translate(0, -Math.abs(Math.sin(hop)) * 14);
    ctx.scale(m.facing * big, big);
    ctx.lineCap = "round";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(22, -106); ctx.lineTo(42, -98); ctx.stroke();
  }
  ctx.restore();
  const top = m.y - 140 * big * tall;
  if (beaten) for (let i = 0; i < 3; i++) {
    const a = now * 4 + (i * Math.PI * 2) / 3;
    star(ctx, m.x + m.facing * 40 + Math.cos(a) * 56, top + 34 + Math.sin(a) * 15, 13, a);
  } else heart(ctx, m.x + m.facing * 30, Math.max(30, top - 22), 17, true);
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
  drawLyingHammer(ctx, to, now);
}
export function drawLyingHammer(ctx, to, now, size = 1) {
  const r = (62 + Math.sin(now * 5) * 8) * size;
  ctx.beginPath();
  ctx.ellipse(to.x, to.y - 10, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fill();
  hammer(ctx, to.x - 34 * size, to.y + 12 * size, 0.75, size);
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

// A door to world `at.to`: a swirl in that world's colours (green grass,
// fire, or space), opening over its first moments (`age`, in seconds).
const SWIRL = [
  ["#1f6b3a", "#35a14e", "#6fd05a", "#b6ec7a", "#f6ffd0", "#ffffff"],
  ["#5a2fa8", "#8a4be0", "#e8431f", "#ff9d1e", "#ffe45c", "#ffffff"],
  ["#120c33", "#3a2a9c", "#7a4be8", "#ff8ad8", "#8fe3ff", "#ffffff"],
];
export function drawPortal(ctx, at, age, now, size = 1) {
  const grow = Math.min(1, age * 2) * size;
  ctx.save();
  ctx.translate(at.x, at.y - 40);
  ctx.scale(grow, grow);
  const rings = SWIRL[at.to - 1];
  rings.forEach((colour, i) => {
    const r = (PORTAL_REACH + 50) * (1 - i / rings.length) + Math.sin(now * 4 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(Math.cos(now * 3 + i) * i * 1.5, Math.sin(now * 3 + i) * i * 1.5, r * 0.8, r, 0, 0, Math.PI * 2);
    ctx.fillStyle = colour;
    ctx.fill();
    if (i === 0) { ctx.lineWidth = 7; ctx.strokeStyle = at.to === 3 ? "#cfc8ee" : INK; ctx.stroke(); }
  });
  for (let i = 0; i < 6; i++) {
    const a = now * 2 + (i / 6) * Math.PI * 2;
    star(ctx, Math.cos(a) * 118, Math.sin(a) * 140, 16, a);
  }
  ctx.restore();
}

// You finished the whole game! Stars rain down and a gold cup pops up.
// Drawn on the screen (w by h), `age` seconds in; over after PARTY.
export const PARTY = 9;
export function drawParty(ctx, w, h, age) {
  const colours = ["#ffe14a", "#ff8ad8", "#8fe3ff", "#6fd05a", "#ff9d1e"];
  for (let i = 0; i < 60; i++) {
    const across = ((i * 0.618) % 1) * w, fall = 160 + ((i * 0.37) % 1) * 200;
    const y = -60 + ((age * fall + i * 47) % (h + 120));
    if (age * fall + i * 47 > (PARTY - 1.5) * fall) continue;
    star(ctx, across + Math.sin(age * 2 + i) * 24, y, 13 + (i % 4) * 4, age * 3 + i, colours[i % 5]);
  }
  const pop = Math.min(1, age * 1.6), out = Math.max(0, Math.min(1, (PARTY - age) * 2));
  const size = Math.min(w, h) / 620 * (pop < 1 ? pop * (1.6 - 0.6 * pop) : 1) * out;
  if (size <= 0) return;
  ctx.save();
  ctx.translate(w / 2, h * 0.42);
  ctx.scale(size, size);
  ctx.rotate(Math.sin(age * 3) * 0.05);
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  for (const side of [-1, 1]) {
    for (const [lw, c] of [[34, INK], [18, "#ffb52e"]]) {
      ctx.beginPath(); ctx.arc(side * 92, -58, 40, 0, Math.PI * 2); ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.stroke();
    }
  }
  ctx.lineWidth = 9;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#ffcc33";
  ctx.beginPath(); ctx.roundRect(-18, 40, 36, 60, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(-70, 92, 140, 36, 10); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-105, -120); ctx.lineTo(105, -120); ctx.quadraticCurveTo(104, 56, 0, 58); ctx.quadraticCurveTo(-104, 56, -105, -120); ctx.closePath(); ctx.fill(); ctx.stroke();
  star(ctx, 0, -42, 44, 0, "#ffffff");
  ctx.restore();
}
