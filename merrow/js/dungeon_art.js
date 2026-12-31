// The dungeon's rooms and puzzles: two rooms for each season, then Samo's.
import { FLOOR, DOOR_X, ROOMS, BOSS_ROOM, STONE, TILE_R, flashing } from "./dungeon.js";
import { INK, rand, oval, shape, shadow, twinkle } from "./art.js";
import { NOTE_COLOURS, SONG_PICS, drawPic } from "./pics.js";
import { drawSamo } from "./cool_art.js";

const LOOKS = [
  { wall: "#7d4f63", dark: "#5c3850", floor: "#dba9a0", line: "#c78e88", glow: "#ffb8da" },
  { wall: "#4f7048", dark: "#375437", floor: "#c0b27a", line: "#a89a62", glow: "#a5ec7c" },
  { wall: "#8a5231", dark: "#653820", floor: "#d9a266", line: "#bf8850", glow: "#ffb14a" },
  { wall: "#4c6c97", dark: "#364f78", floor: "#bcd3e6", line: "#a0bbd3", glow: "#d9f6ff" },
  { wall: "#46305e", dark: "#301f46", floor: "#8d6f8f", line: "#775a7c", glow: "#c084ff" },
];
const GEMS = ["#4a90e2", "#e8504a"];
// Blocks and pads match by shape as well as colour.
const mark = (ctx, x, y, c, fill) => (c ? shape(ctx, `M${x} ${y - 15} L${x + 17} ${y + 12} H${x - 17} Z`, fill, 4) : oval(ctx, x, y, 15, 13, fill, 4));

export function drawRoom(ctx, cam, v, g, now) {
  const d = g.dungeon, look = LOOKS[ROOMS[d.room].season];
  const { x, y, w, h } = FLOOR, L = x - 55, R = x + w + 55, T = y - 22, B = y + h + 26;
  ctx.fillStyle = "#1d1428";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  shape(ctx, `M${L - 50} ${B + 14} V70 Q${L - 40} 30 ${L + 20} 30 H${R - 20} Q${R + 40} 30 ${R + 50} 70 V${B + 14} Z`, look.dark, 10);
  shape(ctx, `M${L} ${T} V84 Q${L} 60 ${L + 24} 60 H${R - 24} Q${R} 60 ${R} 84 V${T} Z`, look.wall, 8);
  // Wood grain up the wall.
  for (let i = 0; i < 22; i++) {
    const gx = L + 30 + i * 54 + rand(i + d.room) * 20;
    if (Math.abs(gx - DOOR_X) > 120) shape(ctx, `M${gx} ${80 + rand(i) * 40} Q${gx + 10} 150 ${gx - 4} ${T - 16 - rand(i + 9) * 40}`, null, 7, look.dark);
  }
  shape(ctx, `M${L} ${T} H${R} V${B} H${L} Z`, look.floor, 8);
  ctx.save();
  ctx.beginPath(); ctx.rect(L + 4, T + 4, R - L - 8, B - T - 8); ctx.clip();
  for (let i = 1; i < 9; i++) oval(ctx, DOOR_X, y + h * 0.5, i * 95, i * 44, null, 5, look.line);
  if (d.room === BOSS_ROOM) for (let i = 0; i < 12; i++) shape(ctx, `M${DOOR_X + Math.cos(i * 0.52) * 170} ${535 + Math.sin(i * 0.52) * 90} L${DOOR_X + Math.cos(i * 0.52 + 0.1) * 560} ${535 + Math.sin(i * 0.52 + 0.1) * 300}`, null, 6, `rgba(125,240,255,${0.3 + Math.sin(now * 2 + i) * 0.15})`);
  ctx.restore();
  trimmings(ctx, ROOMS[d.room].season, look, L, R, now);
  if (d.room < BOSS_ROOM) topDoor(ctx, d, T, now);
  // The way back.
  shape(ctx, `M${DOOR_X - 78} ${B - 4} H${DOOR_X + 78} V920 H${DOOR_X - 78} Z`, d.room ? "#3a2742" : "#fff3b8", 8);
  if (d.button) {
    oval(ctx, d.button.x, d.button.y + 5, 52, 28, "#6d6480", 6);
    oval(ctx, d.button.x, d.button.y - (d.button.down ? 0 : 11), 40, 20, d.button.down ? "#4fb95a" : "#e8504a", 6);
  }
  for (const p of d.pads) {
    ctx.globalAlpha = 0.35 + Math.sin(now * 4) * 0.12;
    oval(ctx, p.x, p.y, 78, 46, GEMS[p.c]);
    ctx.globalAlpha = 1;
    shape(ctx, `M${p.x - 52} ${p.y - 30} h104 v60 h-104 Z`, "rgba(255,255,255,0.45)", 6, GEMS[p.c]);
    mark(ctx, p.x, p.y, p.c, GEMS[p.c]);
  }
  if (d.tiles) tiles(ctx, d.tiles, now);
}

// What hangs from the top of the wall, and what floats in the air.
function trimmings(ctx, season, look, L, R, now) {
  for (let i = 0; i < 13; i++) {
    const x = L + 40 + i * 92, len = 34 + rand(i + season * 20) * 52, s = Math.sin(now * 1.2 + i) * 4;
    if (Math.abs(x - DOOR_X) < 135) continue;
    if (season === 3) shape(ctx, `M${x - 15} 62 L${x} ${72 + len} L${x + 15} 62 Z`, "#eafcff", 5);
    else if (season === 4) shape(ctx, `M${x - 9} 62 Q${x + 16} ${80 + len / 2} ${x + s} ${84 + len}`, null, 11, "#22122e");
    else {
      shape(ctx, `M${x} 62 Q${x + 9} ${62 + len / 2} ${x + s} ${66 + len}`, null, 5);
      for (let k = 1; k < 4; k++) oval(ctx, x + s * (k / 3) + (k % 2 ? 9 : -9), 62 + (len * k) / 3, 12, 9, look.glow, 4);
    }
  }
  for (const x of [L + 90, L + 300, R - 300, R - 90]) {
    oval(ctx, x, 196, 46, 46, look.glow.length === 7 ? look.glow + "44" : look.glow);
    shape(ctx, `M${x - 14} 226 L${x - 9} 196 H${x + 9} L${x + 14} 226 Z`, "#fff6e0", 5);
    shape(ctx, `M${x - 30} 200 A30 26 0 0 1 ${x + 30} 200 Z`, look.glow, 5);
  }
}

function topDoor(ctx, d, T, now) {
  const k = d.done[d.room] ? Math.min(1, d.opened / 0.7) : 0, x = DOOR_X, boss = d.room === BOSS_ROOM - 1;
  shape(ctx, `M${x - 98} ${T + 4} V150 A98 88 0 0 1 ${x + 98} 150 V${T + 4} Z`, boss ? "#2b1938" : "#6d6480", 8);
  shape(ctx, `M${x - 74} ${T + 4} V154 A74 66 0 0 1 ${x + 74} 154 V${T + 4} Z`, "#fff0ad", 6);
  if (boss) for (const s of [-1, 1]) shape(ctx, `M${x + s * 84} 96 Q${x + s * 128} 92 ${x + s * 138} 44 Q${x + s * 96} 60 ${x + s * 62} 74 Z`, "#7df0ff", 6);
  if (k < 1) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 78, 80, 156, T - 78); ctx.clip();
    ctx.translate(0, -k * 200);
    shape(ctx, `M${x - 74} ${T + 4} V154 A74 66 0 0 1 ${x + 74} 154 V${T + 4} Z`, boss ? "#5b3a52" : "#9a6a45", 7);
    shape(ctx, `M${x - 37} 100 V${T} M${x} 90 V${T} M${x + 37} 100 V${T}`, null, 5);
    if (boss) for (const s of [-1, 1]) { oval(ctx, x + s * 27, 172, 19, 16, "#ffb52e", 6); oval(ctx, x + s * 27, 172, 5, 12, "#c22a1c"); shape(ctx, `M${x + s * 52} 142 L${x + s * 8} 158`, null, 9); }
    else {
      oval(ctx, x, 186, 27, 27, "#ffd84d", 6);
      oval(ctx, x, 181, 7, 7, INK);
      shape(ctx, `M${x} 184 V199`, null, 7);
    }
    ctx.restore();
  }
  // Come on through!
  if (k === 1) { const n = Math.sin(now * 6) * 7; shape(ctx, `M${x} ${T - 26 + n} V${T - 82 + n} M${x - 26} ${T - 58 + n} L${x} ${T - 86 + n} L${x + 26} ${T - 58 + n}`, null, 13, "#e2574c"); }
}

function tiles(ctx, t, now) {
  const lit = flashing(t);
  t.spots.forEach((s, i) => {
    const right = t.order.indexOf(i) < t.at, next = t.hint && t.show === null && t.order[t.at] === i, on = lit === i;
    if (on || next) oval(ctx, s.x, s.y, TILE_R + 26 + Math.sin(now * 8) * 6, (TILE_R + 26) * 0.62, "rgba(255,255,255,0.75)");
    oval(ctx, s.x, s.y + 9, TILE_R, TILE_R * 0.62, "#5a5570", 7);
    oval(ctx, s.x, s.y, TILE_R, TILE_R * 0.62, NOTE_COLOURS[i], 7);
    oval(ctx, s.x, s.y, TILE_R * 0.62, TILE_R * 0.38, on || right ? "#ffffff" : "rgba(255,255,255,0.3)", 4);
    if (right) shape(ctx, `M${s.x - 19} ${s.y} l14 13 l25 -26`, null, 10, "#35b34e");
  });
}

export function roomThings(ctx, g, now) {
  const d = g.dungeon, things = [], add = (y, draw) => things.push({ y, draw });
  for (const l of d.lamps) add(l.y, () => {
    shadow(ctx, l.x, l.y + 6, 58);
    if (l.lit) oval(ctx, l.x, l.y - 74, 104 + Math.sin(now * 5 + l.x) * 6, 92, "rgba(255,236,120,0.42)");
    shape(ctx, `M${l.x - 24} ${l.y + 8} Q${l.x - 14} ${l.y - 30} ${l.x - 16} ${l.y - 58} H${l.x + 16} Q${l.x + 14} ${l.y - 30} ${l.x + 24} ${l.y + 8} Z`, "#fff6e0", 6);
    shape(ctx, `M${l.x - 62} ${l.y - 52} A62 58 0 0 1 ${l.x + 62} ${l.y - 52} Q${l.x} ${l.y - 36} ${l.x - 62} ${l.y - 52} Z`, l.lit ? "#ffd84d" : "#7b7690", 7);
    for (const [dx, dy, r] of [[-28, -72, 9], [4, -90, 11], [32, -70, 8]]) oval(ctx, l.x + dx, l.y + dy, r, r * 0.85, l.lit ? "#ffffff" : "#97929f", 3);
  });
  for (const p of d.pots) add(p.y, () => {
    shadow(ctx, p.x, p.y + 6, 50);
    shape(ctx, `M${p.x - 24} ${p.y - 66} Q${p.x - 58} ${p.y - 30} ${p.x - 27} ${p.y + 7} H${p.x + 27} Q${p.x + 58} ${p.y - 30} ${p.x + 24} ${p.y - 66} Z`, "#d9743f", 6);
    shape(ctx, `M${p.x - 40} ${p.y - 36} l13 -11 l13 11 l13 -11 l13 11 l13 -11 l13 11`, null, 6, "#ffe0a8");
    oval(ctx, p.x, p.y - 68, 31, 11, "#8f4524", 6);
  });
  for (const s of d.smashed) if (s.age < 0.6) add(s.y + 1, () => {
    ctx.globalAlpha = 1 - s.age / 0.6;
    for (let i = 0; i < 9; i++) { const a = i * 0.7, r = s.age * 210; shape(ctx, `M${s.x + Math.cos(a) * r} ${s.y - 30 + Math.sin(a) * r * 0.7} l16 7 l-9 13 Z`, "#d9743f", 4); }
    ctx.globalAlpha = 1;
  });
  if (d.key) add(d.key.y + 2, () => {
    const { x } = d.key, y = d.key.y - 46 + Math.sin(now * 4) * 7;
    oval(ctx, x, y, 62, 56, "rgba(255,240,140,0.5)");
    for (const [wide, c] of [[24, INK], [12, "#ffd23f"]]) { oval(ctx, x - 20, y, 16, 16, null, wide, c); shape(ctx, `M${x - 4} ${y} H${x + 40} M${x + 24} ${y} V${y + 16} M${x + 38} ${y} V${y + 16}`, null, wide, c); }
  });
  for (const b of d.blocks) add(b.y, () => {
    const c = GEMS[b.c];
    shadow(ctx, b.x, b.y + 26, 66, 16);
    if (b.home) oval(ctx, b.x, b.y - 20, 88, 72, "rgba(255,240,150,0.5)");
    shape(ctx, `M${b.x - 48} ${b.y + 28} V${b.y - 52} H${b.x + 48} V${b.y + 28} Z`, "#8e8aa6", 7);
    shape(ctx, `M${b.x - 48} ${b.y - 22} V${b.y - 70} H${b.x + 48} V${b.y - 22} Z`, "#b9b5cc", 7);
    mark(ctx, b.x, b.y - 46, b.c, c);
    if (b.home) shape(ctx, `M${b.x - 20} ${b.y + 3} l14 13 l27 -28`, null, 9, "#7dec8a");
  });
  for (const a of d.rollers) add(a.y, () => {
    // Fade in and out at the walls.
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (a.x - 110) / 70, (1290 - a.x) / 70));
    shadow(ctx, a.x, a.y + 8, 50);
    ctx.translate(a.x, a.y - 40);
    ctx.rotate((a.x / 48) % (Math.PI * 2));
    oval(ctx, 0, 0, 47, 47, "#b9743a", 7);
    shape(ctx, "M-46 -8 A47 47 0 0 1 46 -8 Q0 14 -46 -8 Z", "#6f4527", 6);
    shape(ctx, "M0 -46 V-62", null, 10);
    oval(ctx, -14, 22, 11, 7, "#e0a565");
    ctx.restore();
  });
  if (d.boss) add(d.boss.y, () => drawSamo(ctx, d.boss, now));
  if (d.room === BOSS_ROOM && d.done[BOSS_ROOM]) add(STONE.y, () => {
    const { x, y } = STONE;
    shadow(ctx, x, y + 8, 78);
    oval(ctx, x, y - 66, 120 + Math.sin(now * 3) * 10, 124, "rgba(255,240,150,0.45)");
    shape(ctx, `M${x - 62} ${y + 8} Q${x - 68} ${y - 88} ${x - 42} ${y - 120} Q${x} ${y - 150} ${x + 44} ${y - 118} Q${x + 68} ${y - 84} ${x + 62} ${y + 8} Q${x} ${y + 24} ${x - 62} ${y + 8} Z`, "#ffe08a", 7);
    drawPic(ctx, SONG_PICS.out, x, y - 76, 74);
    for (const e of [-14, 14]) oval(ctx, x + e, y - 20, 4, 5, INK);
    shape(ctx, `M${x - 7} ${y - 9} Q${x} ${y - 3} ${x + 7} ${y - 9}`, null, 4);
    for (let i = 0; i < 4; i++) twinkle(ctx, x + Math.cos(now + i * 1.57) * 112, y - 66 + Math.sin(now + i * 1.57) * 92, 15, "#ffffff");
  });
  return things;
}

// On the screen: a dot for each room, with Samo's eyes at the end, along the
// bottom; and in Samo's room, a star for each bonk still to go.
export function drawProgress(ctx, g, w, h) {
  const d = g.dungeon, x = w / 2 - BOSS_ROOM * 9;
  ctx.beginPath(); ctx.roundRect(x - 20, h - 38, BOSS_ROOM * 18 + 46, 28, 14);
  ctx.fillStyle = "rgba(29,20,40,0.75)"; ctx.fill();
  for (let i = 0; i < BOSS_ROOM; i++) oval(ctx, x + i * 18, h - 24, i === d.room ? 8 : 5, i === d.room ? 8 : 5, i === d.room ? "#ffffff" : d.done[i] ? "#7dec8a" : "#7b7690");
  for (const e of [-6, 6]) oval(ctx, x + BOSS_ROOM * 18 + 4 + e, h - 24, 5, d.room === BOSS_ROOM ? 8 : 5, d.done[BOSS_ROOM] ? "#7dec8a" : "#ffb52e");
  if (d.boss) for (let i = 0; i < d.boss.hits; i++) twinkle(ctx, w / 2 - 80 + i * 40, 34, 19, "#ffb52e");
}
