// Ziregard Castle in its bit of the field, and Ziregard Castle Town with
// Garanu's castle at the side (Charlie).
import { PLACES, EAST, EAST_SOLID, TOWN, TOWN_SOLID, HALL, CASTLE_DOOR, GARANU_GATE, PEOPLE } from "./rules.js";
import { INK, rand, oval, shape, shadow, smallTree } from "./art.js";
import { flower, flowerColour, pond } from "./field_art.js";
import { drawPerson } from "./people_art.js";

const ROOFS = ["#e8705a", "#4a90e2", "#f2a53c", "#8d6fd1", "#4fae7a", "#e77fae"];
// Blossom, summer, autumn, snow: the game's four seasons.
const SEASONS = ["#ffb8da", "#77cf66", "#ffab45", "#e3f5ff"];

// Grass, and sky behind the castle, with slow clouds.
function outside(ctx, cam, v, w, now) {
  ctx.fillStyle = "#a5d864";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  ctx.fillStyle = "#bfe6fb";
  ctx.fillRect(cam.x, cam.y, v.w, Math.max(0, 640 - cam.y));
  for (let i = 0; i < 9; i++) {
    const x = ((i * 380 + now * 9) % (w + 400)) - 200, y = 90 + rand(i + 5) * 210;
    for (const [dx, dy, r] of [[-52, 8, 34], [0, -8, 48], [54, 8, 36]]) oval(ctx, x + dx, y + dy, r * 1.3, r, "#ffffff");
  }
}

export function drawEast(ctx, cam, v, now) {
  const { w, h, start, south } = PLACES.east, door = CASTLE_DOOR.x;
  outside(ctx, cam, v, w, now);
  for (let i = 0; i < 5; i++) oval(ctx, 300 + rand(i) * 2400, 900 + i * 190, 620, 90, i % 2 ? "#b3e274" : "#9bd05c");
  for (const [wide, c] of [[116, "#c9a56b"], [94, "#e6c98d"]]) shape(ctx, `M0 ${start.y} H${door} V${EAST.y - 20} M${south.x} ${start.y} V${h}`, null, wide, c);
  for (let i = 0; i < 190; i++) {
    const x = rand(i + 700) * w, y = 770 + rand(i + 1700) * (h - 770);
    if ((Math.abs(y - start.y) < 75 && x < door + 70) || (Math.abs(x - door) < 75 && y < start.y) || (Math.abs(x - south.x) < 75 && y > start.y)) continue;
    if (i % 3) shape(ctx, `M${x - 9} ${y} l-4 -15 M${x} ${y} v-21 M${x + 9} ${y} l4 -15`, null, 4, "#76b544");
    else flower(ctx, x, y, flowerColour(i / 3));
  }
  pond(ctx, EAST_SOLID.find((s) => s.kind === "pond"), now);
}

export function eastThings(ctx, now) {
  const { w, h, start, south } = PLACES.east, things = [{ y: EAST.y - 12, draw: () => castle(ctx, now) }];
  const tree = (x, y, n) => things.push({ y, draw: () => smallTree(ctx, x, y, n, now) });
  for (let i = 0; i < 7; i++) tree(40 + i * 185, 720 + rand(i) * 20, i);
  tree(2860, 725, 1);
  for (let i = 0; i < 9; i++) {
    const y = 840 + i * 120;
    if (y < start.y - 50 || y > start.y + 260) tree(20 + rand(i) * 30, y, i);
    tree(w - 20 - rand(i + 7) * 30, y, i + 1);
  }
  for (let i = -9; i < 11; i++) if (i) tree(south.x + i * 185, h + 30 + rand(i + 13) * 15, i + 9);
  EAST_SOLID.forEach((s, n) => { if (s.kind === "tree") tree(s.x, s.y + 10, n); });
  return things;
}

export function drawTown(ctx, cam, v, now) {
  const { w, h, start } = PLACES.town;
  outside(ctx, cam, v, w, now);
  // A hill, with the way up to the castle going over it.
  shape(ctx, `M${start.x - 900} 700 Q${start.x - 420} 470 ${start.x} 462 Q${start.x + 420} 470 ${start.x + 860} 700 Z`, "#94cc58", 7);
  shape(ctx, `M${start.x - 24} 466 Q${start.x - 34} 600 ${start.x - 66} 780 H${start.x + 66} Q${start.x + 34} 600 ${start.x + 24} 466 Z`, "#e9dcc0", 7, "#b9a98c");
  // The ground by Garanu's castle is dark and cracked.
  const gate = GARANU_GATE.x;
  for (const [r, c] of [[560, "#8a9a5c"], [470, "#6f6a66"]]) oval(ctx, gate, 760, r, r * 0.34, c);
  for (let i = 0; i < 130; i++) {
    const x = rand(i + 40) * w, y = 780 + rand(i + 500) * (h - 780);
    if (Math.hypot((x - gate) / 540, (y - 760) / 190) < 1) continue;
    shape(ctx, `M${x - 9} ${y} l-4 -13 M${x} ${y} v-18 M${x + 9} ${y} l4 -13`, null, 4, "#7fbd4a");
  }
  // Streets: in from the hill, along to Garanu's gate, and to every door.
  const door = w / 2, homes = TOWN_SOLID.filter((s) => s.kind === "house");
  const streets = `M${start.x} 790 V1400 M520 1400 H${w - 520} M${door} 1400 V${h - 250} M${gate} ${TOWN.y} V1400 ` + homes.map((s) => `M${s.x} ${s.y + 40} V1400`).join(" ");
  for (const [wide, c] of [[136, "#b9a98c"], [116, "#e9dcc0"]]) {
    shape(ctx, streets, null, wide, c);
    oval(ctx, door, 1400, 330 - (136 - wide) / 2, 210 - (136 - wide) / 2, c);
  }
  // Cobbles in the square.
  for (let i = 0; i < 70; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 70);
    oval(ctx, door + Math.cos(a) * r * 300, 1400 + Math.sin(a) * r * 185, 13, 8, "#d8c8a6");
  }
}

// Ziregard Castle.
function castle(ctx, now) {
  const x = CASTLE_DOOR.x, y = EAST.y - 12;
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

// Garanu's castle: black stone, horns, and red windows, under its own storm.
// The gate is how Charlie drew it, a pointy arch with bars.
function garanu(ctx, now) {
  const x = GARANU_GATE.x, y = TOWN.y - 12, stone = "#4b3d4f", dark = "#33293a", red = "#ff6a3d";
  for (let i = 0; i < 9; i++) oval(ctx, x - 480 + i * 120 + Math.sin(now * 0.5 + i) * 16, 105 + rand(i) * 60, 120, 58, i % 2 ? "#6d6188" : "#584d73");
  const flash = (now * 0.35) % 1;
  if (flash < 0.06) shape(ctx, `M${x - 330} 160 L${x - 372} 240 H${x - 338} L${x - 380} 330`, null, 9, "#ffe25a");
  const slit = (sx, sy, r = 1) => { oval(ctx, sx, sy, 30 * r, 36 * r, `rgba(255,106,61,${0.25 + Math.sin(now * 4 + sx) * 0.1})`); shape(ctx, `M${sx} ${sy - 30 * r} L${sx + 13 * r} ${sy} L${sx} ${sy + 24 * r} L${sx - 13 * r} ${sy} Z`, red, 5); };
  const spikes = (wx, wide, tall, n) => {
    const step = wide / n;
    let top = `M${wx} ${y + 6} V${y - tall}`;
    for (let i = 0; i < n; i++) top += ` l${step / 2} -46 l${step / 2} 46`;
    shape(ctx, `${top} V${y + 6} Z`, stone, 8);
    for (let i = 0; i < n * 2; i++) shape(ctx, `M${wx + 16 + rand(i + wx) * (wide - 66)} ${y - 18 - rand(i + 40) * (tall - 50)} h34`, null, 6, dark);
  };
  const horn = (tx, wide, tall, s) => {
    shape(ctx, `M${tx - wide / 2 - 8} ${y + 6} L${tx - wide / 2} ${y - tall} H${tx + wide / 2} L${tx + wide / 2 + 8} ${y + 6} Z`, stone, 8);
    shape(ctx, `M${tx + wide / 2 - 14} ${y} V${y - tall + 8}`, null, 14, dark);
    // A roof curling over like a horn.
    shape(ctx, `M${tx - s * (wide / 2 + 18)} ${y - tall + 8} Q${tx - s * 6} ${y - tall - 90} ${tx + s * 74} ${y - tall - 160} Q${tx + s * 60} ${y - tall - 60} ${tx + s * (wide / 2 + 18)} ${y - tall + 8} Z`, "#8f2f3f", 8);
    slit(tx, y - tall * 0.64);
  };
  spikes(x - 450, 900, 150, 12);
  horn(x - 450, 120, 250, 1); horn(x + 450, 120, 250, -1);
  spikes(x - 240, 480, 260, 6);
  horn(x - 230, 124, 360, -1); horn(x + 230, 124, 360, 1);
  for (const s of [-1, 1]) slit(x + s * 74, y - 226, 1.15);
  shape(ctx, `M${x - 104} ${y + 8} V${y - 96} L${x} ${y - 200} L${x + 104} ${y - 96} V${y + 8} Z`, "#8f2f3f", 8);
  shape(ctx, `M${x - 74} ${y + 8} V${y - 82} L${x} ${y - 158} L${x + 74} ${y - 82} V${y + 8} Z`, "#1d1524", 7);
  for (const [w, c] of [[17, INK], [8, "#a7a3b8"]]) shape(ctx, `M${x - 42} ${y + 4} V${y - 108} M${x} ${y + 4} V${y - 146} M${x + 42} ${y + 4} V${y - 108} M${x - 70} ${y - 28} H${x + 70} M${x - 70} ${y - 72} H${x + 70}`, null, w, c);
  shape(ctx, `M${x - 17} ${y - 52} v-14 a17 18 0 0 1 34 0 v14`, null, 9); shape(ctx, `M${x - 27} ${y - 54} H${x + 27} V${y - 14} H${x - 27} Z`, "#ffd84d", 6);
  oval(ctx, x, y - 38, 6, 6, INK); shape(ctx, `M${x} ${y - 36} v12`, null, 6);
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
  const { h, w, start } = PLACES.town, things = [{ y: TOWN.y - 12, draw: () => garanu(ctx, now) }];
  const tree = (x, y, n) => things.push({ y, draw: () => smallTree(ctx, x, y, n, now) });
  for (const [i, x] of [20, 200, 380, 560, 960, 1140, 1320, 1500, 1660, 2850].entries()) if (Math.abs(x - start.x) > 150) tree(x, 720 + rand(i) * 20, i);
  // Trees round the rest.
  for (let i = 0; i < 13; i++) {
    const y = 840 + i * 120;
    tree(20 + rand(i) * 30, y, i);
    tree(w - 20 - rand(i + 7) * 30, y, i + 1);
  }
  for (let i = 0; i < 17; i++) tree(20 + i * 185, h + 30 + rand(i + 3) * 15, i);
  TOWN_SOLID.forEach((s, n) => things.push({ y: s.y + s.ry * 0.5, draw: () => (s.kind === "house" ? house(ctx, s, n) : fountain(ctx, s, now)) }));
  return things;
}

export const hallThings = (ctx, g, now) => PEOPLE.map((p) => ({ y: p.y, draw: () => drawPerson(ctx, p, g.near === p.id, now) }));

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
