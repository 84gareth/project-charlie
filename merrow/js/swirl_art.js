// Where up is down (Charlie's upside down dungeon): you walk on the sky, and
// the grass, the trees and the houses hang from the top. The dungeon is the
// big pointy swirl he drew at the bottom of his map, with its oval door.
import { PLACES, SWIRL, SWIRL_DOOR, SWIRL_SOLID, squayBeaten } from "./rules.js";
import { INK, rand, oval, shape, shadow, twinkle, smallTree } from "./art.js";

export const SWIRLS = ["#ff7eb6", "#ffd84d", "#6fd3ff", "#8ee07a", "#b48cff"];

// Draw something the wrong way up, hanging from y.
export function hang(ctx, y, draw) {
  ctx.save();
  ctx.translate(0, y * 2);
  ctx.scale(1, -1);
  draw();
  ctx.restore();
}

function cloud(ctx, x, y, r, colour) {
  for (const [dx, dy, k] of [[-0.9, 0.1, 0.55], [-0.3, -0.25, 0.7], [0.4, -0.15, 0.62], [0.95, 0.12, 0.48], [0, 0.2, 0.7]]) oval(ctx, x + dx * r, y + dy * r, r * k, r * k * 0.62, colour);
}

export function drawSwirl(ctx, cam, v, now) {
  const { w, h, start } = PLACES.swirl;
  // Sky underfoot, getting darker and starry lower down.
  const sky = ctx.createLinearGradient(0, 300, 0, h);
  sky.addColorStop(0, "#bfeaff"); sky.addColorStop(0.55, "#7cc4f5"); sky.addColorStop(1, "#5a7fd6");
  ctx.fillStyle = sky;
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  for (let i = 0; i < 26; i++) cloud(ctx, (rand(i) * w + now * (4 + (i % 3) * 3)) % (w + 300) - 150, 520 + rand(i + 50) * (h - 560), 60 + rand(i + 9) * 50, i % 2 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.35)");
  for (let i = 0; i < 40; i++) twinkle(ctx, rand(i + 5) * w, 1150 + rand(i + 90) * 520, 11 * Math.abs(Math.sin(now * 0.8 + i)), "#fff6c8");
  // A rainbow path: in from the top left, and round to the door.
  const path = `M${start.x} 300 V${start.y + 260} Q${start.x} ${start.y + 370} ${start.x + 110} ${start.y + 370} H${SWIRL_DOOR.x - 110} Q${SWIRL_DOOR.x} ${start.y + 370} ${SWIRL_DOOR.x} ${start.y + 260} V${SWIRL_DOOR.y - 20}`;
  for (const [wide, c] of [[134, "#ffffff"], [112, "#ff8a8a"], [88, "#ffc766"], [64, "#fff08a"], [40, "#9be88a"], [18, "#8ac6ff"]]) shape(ctx, path, null, wide, c);
  // The ground, up above, with everything hanging down from it.
  shape(ctx, `M-20 -20 H${w + 20} V250 ${Array.from({ length: 23 }, (_, i) => `Q${w - i * 100 - 50} ${i % 2 ? 330 : 290} ${w - i * 100 - 100} 250`).join(" ")} Z`, "#7cc95c", 8);
  shape(ctx, `M-20 -20 H${w + 20} V120 H-20 Z`, "#a5754a", 7);
  for (let i = 0; i < 30; i++) oval(ctx, rand(i + 3) * w, 20 + rand(i + 70) * 80, 16, 9, "#8a5e3e");
  for (let i = 0; i < 40; i++) { const x = rand(i + 11) * w; shape(ctx, `M${x - 9} 262 l-3 16 M${x} 264 v22 M${x + 9} 262 l3 16`, null, 5, "#4f9f45"); }
}

function house(ctx, x, y, c) {
  shape(ctx, `M${x - 76} ${y} V${y - 104} H${x + 76} V${y} Z`, "#fff2d6", 7);
  shape(ctx, `M${x - 98} ${y - 98} L${x} ${y - 186} L${x + 98} ${y - 98} Z`, c, 7);
  shape(ctx, `M${x - 20} ${y} V${y - 50} A20 20 0 0 1 ${x + 20} ${y - 50} V${y} Z`, "#8a5e3e", 6);
  for (const s of [-1, 1]) shape(ctx, `M${x + s * 48 - 15} ${y - 80} h30 v30 h-30 Z M${x + s * 48} ${y - 80} v30`, "#8fd6fb", 5);
}

// The pointy swirl: stripes curling out from its middle, slowly turning.
function tower(ctx, open, now) {
  const { x } = SWIRL_DOOR, y = SWIRL.y - 8, cy = y - 290;
  const outline = `M${x} ${y - 760} Q${x + 60} ${y - 590} ${x + 210} ${y - 420} Q${x + 330} ${y - 250} ${x + 230} ${y - 90} Q${x + 150} ${y + 6} ${x} ${y + 8} Q${x - 150} ${y + 6} ${x - 230} ${y - 90} Q${x - 330} ${y - 250} ${x - 210} ${y - 420} Q${x - 60} ${y - 590} ${x} ${y - 760} Z`;
  shadow(ctx, x, y + 8, 290, 46);
  shape(ctx, outline, SWIRLS[0], 10);
  ctx.save();
  ctx.clip(new Path2D(outline));
  const at = (a, r, bend) => `${x + Math.cos(a + bend) * r} ${cy + Math.sin(a + bend) * r}`;
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + now * 0.18, b = a + (Math.PI * 2) / 15;
    shape(ctx, `M${x} ${cy} Q${at(a, 190, 0.5)} ${at(a, 560, 0)} L${at(b, 560, 0)} Q${at(b, 190, 0.5)} ${x} ${cy} Z`, SWIRLS[i % 5], 6);
  }
  shape(ctx, `M${x + 250} ${y - 500} Q${x + 330} ${y - 200} ${x + 120} ${y}`, null, 60, "rgba(60,20,90,0.16)");
  ctx.restore();
  shape(ctx, outline, null, 10);
  oval(ctx, x, cy, 36, 36, "#ffffff", 7);
  oval(ctx, x + Math.cos(now) * 9, cy + Math.sin(now) * 9, 15, 15, "#3d7bff", 5);
  // A star, on the point.
  oval(ctx, x, y - 780, 58, 58, "rgba(255,240,150,0.45)");
  twinkle(ctx, x, y - 780, 46 + Math.sin(now * 4) * 5, "#ffe25a");
  // The oval door. Shut, it has Squay's eyes: beat Squay first.
  oval(ctx, x, y - 78, 98, 116, "#5a2a86", 9);
  oval(ctx, x, y - 74, 72, 90, open ? "#fff3b8" : "#127a8a", 7);
  if (open) {
    const n = Math.sin(now * 6) * 7;
    shape(ctx, `M${x} ${y - 32 + n} V${y - 98 + n} M${x - 27} ${y - 72 + n} L${x} ${y - 102 + n} L${x + 27} ${y - 72 + n}`, null, 14, "#e2574c");
  } else {
    for (const s of [-1, 1]) { oval(ctx, x + s * 27, y - 96, 20, 17, "#c6ff5a", 6); oval(ctx, x + s * 27, y - 96, 13, 4, INK); shape(ctx, `M${x + s * 52} ${y - 128} L${x + s * 8} ${y - 112}`, null, 10); }
    shape(ctx, `M${x - 32} ${y - 52} l11 -13 l11 13 l10 -13 l11 13 l11 -13 l10 13`, null, 6, "#eafcff");
  }
}

export function swirlThings(ctx, g, now) {
  const { w, start } = PLACES.swirl, things = [{ y: SWIRL.y - 8, draw: () => tower(ctx, squayBeaten(g), now) }];
  // Hanging from the grass, clear of the way in and the tower's point.
  things.push({ y: 0, draw: () => {
    for (const [i, x] of [120, 700, 1010, 1640, 2090].entries()) hang(ctx, 262, () => smallTree(ctx, x, 262, i, now, false));
    for (const [x, c] of [[860, "#e8604a"], [1850, "#5a86e0"]]) hang(ctx, 262, () => house(ctx, x, 262, c));
    for (let i = 0; i < 12; i++) { const x = 60 + i * 190; if (Math.abs(x - start.x) > 90 && Math.abs(x - SWIRL_DOOR.x) > 120) hang(ctx, 268, () => { shape(ctx, `M${x} 268 v-36`, null, 5, "#3f8f45"); for (let k = 0; k < 5; k++) oval(ctx, x + Math.cos(k * 1.257) * 11, 226 + Math.sin(k * 1.257) * 11, 8, 8, SWIRLS[i % 5], 3); oval(ctx, x, 226, 6, 6, "#fff6c8", 3); }); }
  } });
  // Trees standing on their heads, roots in the air.
  SWIRL_SOLID.forEach((s, n) => things.push({ y: s.y + 6, draw: () => {
    shadow(ctx, s.x, s.y + 12, 100);
    hang(ctx, s.y - 118, () => {
      for (const k of [-1, 0, 1]) shape(ctx, `M${s.x + k * 9} ${s.y - 6} Q${s.x + k * 26} ${s.y + 18} ${s.x + k * 40 + Math.sin(now * 2 + n + k) * 4} ${s.y + 38 - Math.abs(k) * 8}`, null, 15), shape(ctx, `M${s.x + k * 9} ${s.y - 6} Q${s.x + k * 26} ${s.y + 18} ${s.x + k * 40 + Math.sin(now * 2 + n + k) * 4} ${s.y + 38 - Math.abs(k) * 8}`, null, 7, "#8a5e3e");
      smallTree(ctx, s.x, s.y, n, now, false);
    });
  } }));
  // Clouds round the edge, with a gap at the top for the way in.
  for (let i = 0; i < 12; i++) for (const x of [10, w - 10]) things.push({ y: 830 + i * 75, draw: () => cloud(ctx, x, 830 + i * 75, 96, "#ffffff") });
  for (let i = 0; i < 14; i++) things.push({ y: 1690, draw: () => cloud(ctx, i * 170, 1690, 120, "#ffffff") });
  return things;
}
