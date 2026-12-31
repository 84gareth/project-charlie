// The place full of fields, with puddles to splash in and swimming pools to
// walk round (Charlie).
import { PLACES, POOLS_SOLID, PUDDLES, puddleAt } from "./rules.js";
import { rand, oval, shape, smallTree } from "./art.js";

// A patchwork, 4 fields across and 3 down: wheat, clover, lavender, flowers.
const WIDE = 900, TALL = 800;
const FIELDS = [["#f3d777", "#dcb64c"], ["#a5d864", "#7fbd4a"], ["#cdb5ee", "#9d7fd0"], ["#bfe58a", "#ff9ecb"]];
const kindOf = (i, j) => (i + j * 3) % 4;

function patch(ctx, i, j, cam, v) {
  const x = i * WIDE, y = j * TALL;
  if (x > cam.x + v.w || x + WIDE < cam.x || y > cam.y + v.h || y + TALL < cam.y) return;
  const kind = kindOf(i, j), [ground, crop] = FIELDS[kind];
  ctx.fillStyle = ground;
  ctx.fillRect(x, y, WIDE + 1, TALL + 1);
  let lines = "";
  for (let n = 0; n < 80; n++) {
    const px = x + 65 + (n % 10) * 86, py = y + 80 + Math.floor(n / 10) * 92;
    if (kind === 3) for (let k = 0; k < 5; k++) oval(ctx, px + Math.cos(k * 1.257) * 7, py + Math.sin(k * 1.257) * 7, 5, 5, n % 3 ? crop : "#ffffff");
    else if (kind === 1) lines += `M${px - 9} ${py} l-4 -13 M${px} ${py} v-18 M${px + 9} ${py} l4 -13 `;
    else lines += `M${px - 24} ${py} v-26 M${px} ${py} v-32 M${px + 24} ${py} v-26 `;
  }
  if (lines) shape(ctx, lines, null, kind === 1 ? 4 : 9, crop);
}

export function drawPools(ctx, cam, v, now) {
  const { w, h, start, gate, west, south } = PLACES.pools;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) patch(ctx, i, j, cam, v);
  // Grassy tracks between the fields, the way in, the way to Merrow Town, and
  // on the left, the way to the dark castle, and down to where up is down.
  for (let i = 1; i < 4; i++) shape(ctx, `M${i * WIDE} 0 V${h}`, null, 54, "#86c65a");
  for (let j = 1; j < 3; j++) shape(ctx, `M0 ${j * TALL} H${w}`, null, 54, "#86c65a");
  for (const [wide, c] of [[116, "#c9a56b"], [94, "#e6c98d"]]) shape(ctx, `M${start.x} 0 V${start.y + 120} M${3 * WIDE} ${gate.y} H${w} M0 ${west.y} H${WIDE} M${south.x} ${south.y - 330} V${h}`, null, wide, c);
  for (const p of PUDDLES) {
    oval(ctx, p.x, p.y, p.rx + 9, p.ry + 7, "#a98459");
    oval(ctx, p.x, p.y, p.rx, p.ry, "#8fd3f0");
    oval(ctx, p.x - p.rx * 0.3, p.y - p.ry * 0.35, p.rx * 0.4, p.ry * 0.2, "#c9edfb");
  }
  for (const p of POOLS_SOLID) if (p.kind === "pool") pool(ctx, p, now);
}

// Pale tiles round the edge, deep blue water, a ladder, and a rubber ring.
function pool(ctx, p, now) {
  oval(ctx, p.x, p.y + 10, p.rx, p.ry, "#b9b4c9", 7);
  oval(ctx, p.x, p.y, p.rx, p.ry, "#fdf6ea", 7);
  ctx.setLineDash([4, 26]);
  oval(ctx, p.x, p.y, p.rx - 14, p.ry - 11, null, 24, "#e9a6a0");
  ctx.setLineDash([]);
  oval(ctx, p.x, p.y, p.rx - 28, p.ry - 22, "#2f9fe0", 6);
  for (let i = 0; i < 4; i++) shape(ctx, `M${p.x - 130 + i * 62 + Math.sin(now + i) * 9} ${p.y - 34 + (i % 3) * 32} q15 -10 30 0 t30 0`, null, 6, "#8fd6fb");
  const rx = p.x + 70 + Math.sin(now * 0.7 + p.x) * 26, ry = p.y + 12 + Math.sin(now * 1.6) * 4;
  oval(ctx, rx, ry, 30, 18, null, 24);
  oval(ctx, rx, ry, 30, 18, null, 15, "#ff7b6b");
  ctx.setLineDash([12, 18]);
  oval(ctx, rx, ry, 30, 18, null, 15, "#ffffff");
  ctx.setLineDash([]);
  const lx = p.x - p.rx * 0.55, ly = p.y - p.ry * 0.62;
  for (const [wide, c] of [[13, undefined], [6, "#eef2fa"]]) shape(ctx, `M${lx - 15} ${ly + 32} V${ly - 24} M${lx + 15} ${ly + 32} V${ly - 24} M${lx - 15} ${ly} H${lx + 15} M${lx - 15} ${ly + 18} H${lx + 15}`, null, wide, c);
}

export function poolsThings(ctx, now) {
  const { w, h, start, gate } = PLACES.pools, things = [];
  const tree = (x, y, n) => things.push({ y, draw: () => smallTree(ctx, x, y, n, now) });
  // Trees all round, with gaps for the ways in and out.
  for (let i = -9; i <= 9; i++) if (i) tree(start.x + i * 190, 235 + rand(i + 60) * 20, i + 9);
  for (let i = 0; i < 18; i++) { const y = 340 + i * 120; if (y > gate.y - 50 && y < gate.y + 260) continue; tree(20 + rand(i) * 30, y, i); tree(w - 20 - rand(i + 7) * 30, y, i + 1); }
  for (let i = 0; i < 20; i++) if (i !== 9 && i !== 10) tree(40 + i * 185, h + 30 + rand(i + 3) * 15, i);
  POOLS_SOLID.forEach((s, n) => { if (s.kind === "tree") tree(s.x, s.y + 10, n); });
  return things;
}

// Splash! Rings and drops round anyone's feet in a puddle.
export function drawSplash(ctx, who, moving, now) {
  if (!puddleAt(who)) return;
  for (let i = 0; i < 2; i++) {
    const k = (now * 1.2 + i / 2) % 1;
    ctx.globalAlpha = 1 - k;
    oval(ctx, who.x, who.y, 30 + k * 34, 11 + k * 13, null, 5, "#ffffff");
  }
  ctx.globalAlpha = 1;
  if (!moving) return;
  for (let i = 0; i < 8; i++) {
    const k = (now * 2.4 + i * 0.37) % 1, side = i % 2 ? 1 : -1, far = 20 + rand(i) * 26;
    oval(ctx, who.x + side * far * (0.5 + k), who.y - Math.sin(k * Math.PI) * (34 + rand(i + 5) * 34), 6, 8, "#d9f4ff", 3, "#3f9fd0");
  }
}
