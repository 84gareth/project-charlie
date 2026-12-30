// Merrow Town and its castle (Charlie).
import { PLACES, TOWN, TOWN_SOLID, HALL, CASTLE_DOOR } from "./rules.js";
import { INK, rand, oval, shape, shadow, smallTree } from "./art.js";

const ROOFS = ["#e8705a", "#4a90e2", "#f2a53c", "#8d6fd1", "#4fae7a", "#e77fae"];
// Blossom, summer, autumn, snow: the game's four seasons.
const SEASONS = ["#ffb8da", "#77cf66", "#ffab45", "#e3f5ff"];

export function drawTown(ctx, cam, v, now) {
  const { w, h, start } = PLACES.town;
  ctx.fillStyle = "#a5d864";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  // Sky behind the castle, with slow clouds.
  ctx.fillStyle = "#bfe6fb";
  ctx.fillRect(cam.x, cam.y, v.w, Math.max(0, 640 - cam.y));
  for (let i = 0; i < 9; i++) {
    const x = ((i * 380 + now * 9) % (w + 400)) - 200, y = 90 + rand(i + 5) * 210;
    for (const [dx, dy, r] of [[-52, 8, 34], [0, -8, 48], [54, 8, 36]]) oval(ctx, x + dx, y + dy, r * 1.3, r, "#ffffff");
  }
  for (let i = 0; i < 130; i++) {
    const x = rand(i + 40) * w, y = 780 + rand(i + 500) * (h - 780);
    shape(ctx, `M${x - 9} ${y} l-4 -13 M${x} ${y} v-18 M${x + 9} ${y} l4 -13`, null, 4, "#7fbd4a");
  }
  // Streets: in from the pools, up to the castle, and to every door.
  const door = CASTLE_DOOR.x, homes = TOWN_SOLID.filter((s) => s.kind === "house");
  const streets = `M0 ${start.y} H${w - 350} M${door} ${CASTLE_DOOR.y - 20} V${h - 250} ` + homes.map((s) => `M${s.x} ${s.y + 40} V${start.y}`).join(" ");
  for (const [wide, c] of [[136, "#b9a98c"], [116, "#e9dcc0"]]) {
    shape(ctx, streets, null, wide, c);
    oval(ctx, door, start.y, 330 - (136 - wide) / 2, 210 - (136 - wide) / 2, c);
  }
  // Cobbles in the square.
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 70);
    oval(ctx, door + Math.cos(a) * r * 300, start.y + Math.sin(a) * r * 185, 13, 8, "#d8c8a6");
  }
}

// The castle, standing across the top of the town.
function castle(ctx, now) {
  const x = CASTLE_DOOR.x, y = TOWN.y - 12;
  const bricks = (bx, by, wide, tall, n) => {
    for (let i = 0; i < n; i++) { const px = bx + rand(i + bx) * (wide - 44), py = by + 20 + rand(i + 30 + by) * (tall - 50); shape(ctx, `M${px} ${py} h34`, null, 6, "#c6cbdf"); }
  };
  const wall = (wx, wide, tall, n) => {
    let top = `M${wx} ${y} V${y - tall}`;
    const step = wide / (n * 2 - 1);
    for (let i = 0; i < n; i++) top += ` V${y - tall - 34} h${step} V${y - tall}${i < n - 1 ? ` h${step}` : ""}`;
    shape(ctx, `${top} V${y} Z`, "#e4e7f2", 8);
    bricks(wx, y - tall, wide, tall, n * 3);
  };
  const tower = (tx, wide, tall, roof, n) => {
    shape(ctx, `M${tx - wide / 2} ${y + 6} V${y - tall} H${tx + wide / 2} V${y + 6} Z`, "#f3f5fb", 8);
    bricks(tx - wide / 2, y - tall, wide, tall, 8);
    const wave = Math.sin(now * 3 + n) * 7;
    shape(ctx, `M${tx} ${y - tall - 150} V${y - tall - 215}`, null, 7);
    shape(ctx, `M${tx} ${y - tall - 213} Q${tx + 28} ${y - tall - 222 + wave} ${tx + 58} ${y - tall - 196 + wave} Q${tx + 28} ${y - tall - 186 - wave} ${tx} ${y - tall - 180} Z`, SEASONS[n], 5);
    shape(ctx, `M${tx - wide / 2 - 22} ${y - tall + 6} L${tx} ${y - tall - 158} L${tx + wide / 2 + 22} ${y - tall + 6} Z`, roof, 8);
    shape(ctx, `M${tx - 18} ${y - tall + 88} V${y - tall + 58} a18 20 0 0 1 36 0 V${y - tall + 88} Z`, "#ffe68a", 6);
  };
  wall(x - 620, 1240, 190, 13);
  tower(x - 620, 150, 270, "#3f8fd6", 0);
  tower(x + 620, 150, 270, "#3f8fd6", 3);
  wall(x - 270, 540, 300, 6);
  tower(x - 270, 140, 350, "#2f77c2", 1);
  tower(x + 270, 140, 350, "#2f77c2", 2);
  // A round window like a sun, and the great door, wide open.
  oval(ctx, x, y - 238, 42, 42, "#ffd84d", 8);
  shape(ctx, [0, 45, 90, 135].map((a) => { const c = Math.cos(a * Math.PI / 180) * 38, s = Math.sin(a * Math.PI / 180) * 38; return `M${x - c} ${y - 238 - s} L${x + c} ${y - 238 + s}`; }).join(" "), null, 5);
  shape(ctx, `M${x - 92} ${y + 8} V${y - 88} A92 84 0 0 1 ${x + 92} ${y - 88} V${y + 8} Z`, "#8a5e3e", 8);
  shape(ctx, `M${x - 68} ${y + 8} V${y - 82} A68 64 0 0 1 ${x + 68} ${y - 82} V${y + 8} Z`, "#ffe9a6", 6);
  shape(ctx, `M${x - 34} ${y + 8} L${x - 20} ${y - 70} H${x + 20} L${x + 34} ${y + 8} Z`, "#e2574c");
}

function house(ctx, s, n) {
  const { x } = s, y = s.y + 34, roof = ROOFS[n % ROOFS.length];
  shadow(ctx, x, y, 150, 28);
  shape(ctx, `M${x + 58} ${y - 190} V${y - 262} H${x + 92} V${y - 160} Z`, "#c98d6a", 6);
  shape(ctx, `M${x - 112} ${y} V${y - 130} H${x + 112} V${y} Z`, "#fff3dc", 7);
  shape(ctx, `M${x - 142} ${y - 118} L${x - 88} ${y - 226} H${x + 88} L${x + 142} ${y - 118} Z`, roof, 7);
  shape(ctx, `M${x - 98} ${y - 172} H${x + 98}`, null, 6, "rgba(38,26,64,0.25)");
  shape(ctx, `M${x - 27} ${y} V${y - 62} a27 26 0 0 1 54 0 V${y} Z`, "#8a5e3e", 6);
  oval(ctx, x + 14, y - 40, 4, 4, "#ffd84d", 2);
  for (const e of [-72, 72]) {
    shape(ctx, `M${x + e - 23} ${y - 94} h46 v42 h-46 Z`, "#bfe9ff", 6);
    shape(ctx, `M${x + e} ${y - 94} v42 M${x + e - 23} ${y - 73} h46`, null, 4);
    for (const f of [-14, 0, 14]) oval(ctx, x + e + f, y - 44, 7, 7, SEASONS[(n + f / 14 + 5) % 4], 3);
  }
}

function fountain(ctx, s, now) {
  const { x, y, rx, ry } = s;
  shadow(ctx, x, y + 14, rx + 14, ry + 8);
  oval(ctx, x, y + 6, rx, ry, "#aeb4cc", 7);
  oval(ctx, x, y - 10, rx, ry, "#e4e7f2", 7);
  oval(ctx, x, y - 10, rx - 20, ry - 14, "#6cc5ee", 5);
  shape(ctx, `M${x - 17} ${y - 6} L${x - 11} ${y - 100} H${x + 11} L${x + 17} ${y - 6} Z`, "#e4e7f2", 6);
  oval(ctx, x, y - 104, 48, 15, "#e4e7f2", 6);
  for (let i = 0; i < 18; i++) {
    const k = (now * 0.8 + i / 18) % 1, a = i * 2.4;
    oval(ctx, x + Math.cos(a) * 92 * k, y - 112 - Math.sin(k * Math.PI) * 62 + k * 100 + Math.sin(a) * 26 * k, 7, 9, "#c9f0ff", 3, "#3f9fd0");
  }
}

export function townThings(ctx, now) {
  const { h, w, start } = PLACES.town, things = [{ y: TOWN.y - 12, draw: () => castle(ctx, now) }];
  const tree = (x, y, n) => things.push({ y, draw: () => smallTree(ctx, x, y, n, now) });
  for (const [i, x] of [60, 240, 420, 600, 780, 2220, 2400, 2580, 2760, 2940].entries()) tree(x, 720 + rand(i) * 20, i);
  // Trees round the rest, with a gap on the left for the way in.
  for (let i = 0; i < 13; i++) {
    const y = 840 + i * 120;
    if (y < start.y - 50 || y > start.y + 260) tree(20 + rand(i) * 30, y, i);
    tree(w - 20 - rand(i + 7) * 30, y, i + 1);
  }
  for (let i = 0; i < 17; i++) tree(20 + i * 185, h + 30 + rand(i + 3) * 15, i);
  TOWN_SOLID.forEach((s, n) => things.push({ y: s.y + s.ry * 0.5, draw: () => (s.kind === "house" ? house(ctx, s, n) : fountain(ctx, s, now)) }));
  return things;
}

// Inside the castle: a long red carpet and a tall window for each season.
export function drawHall(ctx, cam, v, now) {
  const { x, y, w, h } = HALL, mid = PLACES.hall.start.x, foot = y - 30, end = y + h + 30;
  ctx.fillStyle = "#2c2747";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  shape(ctx, `M${x - 40} ${foot} V60 H${x + w + 40} V${foot} Z`, "#cfd5ea", 10);
  shape(ctx, `M${x - 40} ${foot} H${x + w + 40} V${end} H${x - 40} Z`, "#f1ead9", 10);
  let tiles = "";
  for (let i = 1; i < 10; i++) tiles += `M${x - 40 + i * (w + 80) / 10} ${foot + 6} V${end - 6} `;
  for (let i = 1; i < 6; i++) tiles += `M${x - 34} ${foot + i * (end - foot) / 6} H${x + w + 34} `;
  shape(ctx, tiles, null, 4, "#dccfb2");
  shape(ctx, `M${mid - 92} ${foot + 40} H${mid + 92} V${end - 5} H${mid - 92} Z`, "#ffd84d", 5);
  shape(ctx, `M${mid - 74} ${foot + 40} H${mid + 74} V${end - 5} H${mid - 74} Z`, "#e2574c");
  SEASONS.forEach((c, i) => {
    const wx = mid + [-450, -220, 220, 450][i];
    // Its light on the floor, then the window.
    ctx.globalAlpha = 0.45 + Math.sin(now + i) * 0.05;
    shape(ctx, `M${wx - 50} ${foot + 8} H${wx + 50} L${wx + 82} ${foot + 220} H${wx - 82} Z`, c);
    ctx.globalAlpha = 1;
    shape(ctx, `M${wx - 58} ${foot - 50} V170 a58 62 0 0 1 116 0 V${foot - 50} Z`, "#dff3ff", 9);
    shape(ctx, `M${wx} ${foot - 58} V${foot - 130}`, null, 15, "#8a5e3e");
    for (const [dx, dy, r] of [[-20, -148, 23], [20, -148, 23], [0, -172, 25]]) oval(ctx, wx + dx, foot + dy, r, r, c, 5);
    for (let k = 0; k < 6; k++) { const f = (now * 0.13 + rand(k + i * 9)) % 1; oval(ctx, wx - 42 + rand(k + 50) * 84, 150 + f * (foot - 215), 5, 5, i === 3 ? "#ffffff" : c, 2); }
    shape(ctx, `M${wx} 112 V${foot - 50} M${wx - 58} 215 H${wx + 58}`, null, 5);
  });
  // The banner in the middle: the Great Raru Tree.
  shape(ctx, `M${mid - 85} 90 H${mid + 85} V${foot - 60} L${mid} ${foot - 20} L${mid - 85} ${foot - 60} Z`, "#3f8fd6", 8);
  shape(ctx, `M${mid - 16} ${foot - 78} Q${mid - 8} 220 ${mid - 8} 190 H${mid + 8} Q${mid + 8} 220 ${mid + 16} ${foot - 78} Z`, "#9a6a45", 5);
  for (const [dx, dy, n] of [[-34, 178, 0], [34, 178, 3], [-17, 152, 1], [19, 152, 2]]) oval(ctx, mid + dx, dy, 25, 25, SEASONS[n], 5);
  // The way out, bright with daylight.
  shape(ctx, `M${mid - 75} ${end + 90} V${end - 4} H${mid + 75} V${end + 90} Z`, "#fff3b8", 9);
}
