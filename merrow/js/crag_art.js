// The dark castle on its rocks: the second dungeon, Squay's.
import { PLACES, CRAG, CRAG_DOOR, CRAG_SOLID } from "./rules.js";
import { INK, rand, oval, shape, shadow, twinkle } from "./art.js";

const GLOW = "#8dffe0";

export function drawCrag(ctx, cam, v, now) {
  const { w, h, start } = PLACES.crag, x = CRAG_DOOR.x;
  ctx.fillStyle = "#57507e";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  // An evening sky with a big moon behind the castle.
  const sky = ctx.createLinearGradient(0, 0, 0, 660);
  sky.addColorStop(0, "#241c52"); sky.addColorStop(0.6, "#6a3f8f"); sky.addColorStop(1, "#e0709a");
  ctx.fillStyle = sky;
  ctx.fillRect(cam.x, cam.y, v.w, Math.max(0, 660 - cam.y));
  for (let i = 0; i < 50; i++) twinkle(ctx, rand(i) * w, rand(i + 80) * 380, 8 * Math.abs(Math.sin(now + i)), "#fff6c8");
  oval(ctx, x + 330, 210, 150, 150, "rgba(255,246,200,0.25)");
  oval(ctx, x + 330, 210, 112, 112, "#fff3c4", 5);
  for (const [dx, dy, r] of [[-36, -26, 22], [34, 12, 16], [-14, 44, 13]]) oval(ctx, x + 330 + dx, 210 + dy, r, r, "#ecd99c");
  // Jagged rocks along the skyline.
  for (let i = 0; i < 15; i++) { const rx = i * 160, tall = 110 + rand(i + 4) * 130; shape(ctx, `M${rx - 110} 740 L${rx - 30} ${680 - tall} L${rx + 20} ${710 - tall} L${rx + 120} 740 Z`, i % 2 ? "#3c3468" : "#463c74", 6); }
  ctx.fillStyle = "#57507e";
  ctx.fillRect(cam.x, 700, v.w, Math.max(0, cam.y + v.h - 700));
  for (let i = 0; i < 60; i++) { const px = rand(i + 9) * w, py = 800 + rand(i + 200) * (h - 800); shape(ctx, `M${px} ${py} l26 -9 l20 10 M${px + 20} ${py - 8} l5 16`, null, 5, "#474069"); }
  // The path: in from the pools, and up to the door.
  for (const [wide, c] of [[122, "#3f3862"], [98, "#8a80ae"]]) shape(ctx, `M${w} ${start.y} H${x} V${CRAG.y - 20}`, null, wide, c);
  for (let i = 0; i < 22; i++) { const k = i * 58; oval(ctx, k < 1200 ? w - k : x + (i % 2 ? 22 : -22), k < 1200 ? start.y + (i % 2 ? 20 : -20) : start.y - (k - 1200), 17, 9, "#776d9b"); }
}

function castle(ctx, open, now) {
  const { x } = CRAG_DOOR, y = CRAG.y - 12, stone = "#4a3f7c", dark = "#372e62";
  const slit = (sx, sy) => { oval(ctx, sx, sy, 24, 34, `rgba(141,255,224,${0.22 + Math.sin(now * 3 + sx) * 0.08})`); shape(ctx, `M${sx - 10} ${sy + 22} V${sy - 8} L${sx} ${sy - 26} L${sx + 10} ${sy - 8} V${sy + 22} Z`, GLOW, 5); };
  const tower = (tx, wide, tall, lean) => {
    shape(ctx, `M${tx - wide / 2 - 10} ${y + 6} L${tx - wide / 2 + lean} ${y - tall} H${tx + wide / 2 + lean} L${tx + wide / 2 + 10} ${y + 6} Z`, stone, 8);
    shape(ctx, `M${tx + wide / 2 - 16} ${y} L${tx + wide / 2 + lean - 14} ${y - tall + 8}`, null, 14, dark);
    // A tall twisted roof with a crystal on top.
    shape(ctx, `M${tx - wide / 2 + lean - 26} ${y - tall + 8} Q${tx + lean - 12} ${y - tall - 60} ${tx + lean + 14} ${y - tall - 180} Q${tx + lean + 22} ${y - tall - 60} ${tx + wide / 2 + lean + 26} ${y - tall + 8} Z`, "#241c48", 8);
    const cy = y - tall - 200;
    oval(ctx, tx + lean + 14, cy, 34, 34, `rgba(141,255,224,${0.3 + Math.sin(now * 4 + tx) * 0.12})`);
    shape(ctx, `M${tx + lean + 14} ${cy - 27} l14 25 l-14 23 l-14 -23 Z`, GLOW, 5);
    slit(tx + lean * 0.6, y - tall * 0.66);
  };
  const wall = (wx, wide, tall, n) => {
    const step = wide / (n * 2 - 1);
    let top = `M${wx} ${y} V${y - tall}`;
    for (let i = 0; i < n; i++) top += ` l${step / 2} -44 l${step / 2} 44${i < n - 1 ? ` h${step}` : ""}`;
    shape(ctx, `${top} V${y} Z`, stone, 8);
    for (let i = 0; i < n * 3; i++) shape(ctx, `M${wx + 14 + rand(i + wx) * (wide - 60)} ${y - 20 - rand(i + 40) * (tall - 50)} h32`, null, 6, dark);
  };
  tower(x - 380, 120, 330, -12);
  tower(x + 380, 120, 300, 14);
  wall(x - 520, 1040, 180, 11);
  tower(x - 560, 130, 230, -8);
  tower(x + 560, 130, 250, 8);
  tower(x, 210, 420, 0);
  wall(x - 210, 420, 290, 5);
  slit(x - 150, y - 190); slit(x + 150, y - 190);
  // The door is a great mouth. Shut, it has Samo's eyes: beat Samo first.
  shape(ctx, `M${x - 112} ${y + 8} V${y - 100} Q${x - 104} ${y - 206} ${x} ${y - 218} Q${x + 104} ${y - 206} ${x + 112} ${y - 100} V${y + 8} Z`, "#241c48", 8);
  shape(ctx, `M${x - 78} ${y + 8} V${y - 92} Q${x - 72} ${y - 168} ${x} ${y - 176} Q${x + 72} ${y - 168} ${x + 78} ${y - 92} V${y + 8} Z`, open ? "#0f2f3c" : "#5b3a52", 7);
  if (open) {
    oval(ctx, x, y - 60, 60, 74, `rgba(141,255,224,${0.35 + Math.sin(now * 3) * 0.12})`);
    for (let i = 0; i < 5; i++) shape(ctx, `M${x - 66 + i * 27} ${y - 152 + Math.abs(i - 2) * 11} l12 ${32} l12 -32 Z`, "#eafcff", 5);
    const n = Math.sin(now * 6) * 7;
    shape(ctx, `M${x} ${y - 14 + n} V${y - 78 + n} M${x - 26} ${y - 52 + n} L${x} ${y - 82 + n} L${x + 26} ${y - 52 + n}`, null, 13, "#e2574c");
  } else {
    shape(ctx, `M${x - 40} ${y - 160} V${y + 4} M${x} ${y - 172} V${y + 4} M${x + 40} ${y - 160} V${y + 4}`, null, 5);
    for (const s of [-1, 1]) { oval(ctx, x + s * 30, y - 92, 22, 18, "#ffb52e", 6); oval(ctx, x + s * 30, y - 92, 6, 14, "#c22a1c"); shape(ctx, `M${x + s * 58} ${y - 126} L${x + s * 9} ${y - 108}`, null, 11); }
    shape(ctx, `M${x - 34} ${y - 50} l11 -14 l11 14 l11 -14 l12 14 l11 -14 l12 14`, null, 6, "#fff6dc");
  }
  for (const s of [-1, 1]) {
    // Cold fires either side.
    const fx = x + s * 160, f = Math.sin(now * 11 + s) * 6;
    shape(ctx, `M${fx - 24} ${y - 40} H${fx + 24} L${fx + 12} ${y + 8} H${fx - 12} Z`, "#241c48", 6);
    shape(ctx, `M${fx - 21} ${y - 42} Q${fx - 26} ${y - 74} ${fx + f} ${y - 102} Q${fx + 27} ${y - 72} ${fx + 21} ${y - 42} Z`, GLOW, 5);
  }
}

export function cragThings(ctx, g, now) {
  const { w, h, start } = PLACES.crag, things = [{ y: CRAG.y - 12, draw: () => castle(ctx, g.cleared, now) }];
  const crystal = (x, y, n) => things.push({ y, draw: () => {
    const c = ["#7a5cf0", "#38b8d8", "#d65ad0"][n % 3], tall = 120 + rand(n) * 70;
    shadow(ctx, x, y + 6, 80);
    oval(ctx, x, y - 60, 92, 92, c + "33");
    shape(ctx, `M${x - 58} ${y + 8} L${x - 66} ${y - 52} L${x - 48} ${y - 84} L${x - 22} ${y + 8} Z M${x + 20} ${y + 8} L${x + 42} ${y - 70} L${x + 60} ${y - 40} L${x + 60} ${y + 8} Z`, c, 6);
    shape(ctx, `M${x - 32} ${y + 12} L${x - 30} ${y - tall + 34} L${x} ${y - tall - 10} L${x + 28} ${y - tall + 38} L${x + 34} ${y + 12} Z`, c, 6);
    shape(ctx, `M${x - 17} ${y} L${x - 16} ${y - tall + 40}`, null, 9, "rgba(255,255,255,0.5)");
    twinkle(ctx, x + 12, y - tall + 26, 15 * Math.abs(Math.sin(now * 1.7 + n)), "#ffffff");
  } });
  const rock = (x, y, n) => things.push({ y, draw: () => shape(ctx, `M${x - 110} ${y + 10} L${x - 80} ${y - 90 - rand(n) * 60} L${x - 20} ${y - 130 - rand(n + 3) * 70} L${x + 40} ${y - 80} L${x + 84} ${y - 110 - rand(n + 7) * 40} L${x + 112} ${y + 10} Z`, n % 2 ? "#3c3468" : "#463c74", 7, INK) });
  for (const [i, x] of [40, 200, 330, 1690, 1850, 2010, 2160].entries()) rock(x, 750, i);
  // Rocks all round, with a gap on the right for the way in.
  for (let i = 0; i < 9; i++) {
    const y = 840 + i * 120;
    rock(20, y, i);
    if (y < start.y - 60 || y > start.y + 200) rock(w - 20, y, i + 1);
  }
  for (let i = 0; i < 13; i++) rock(i * 185, h + 20, i);
  CRAG_SOLID.forEach((s, n) => crystal(s.x, s.y + 10, n));
  return things;
}
