// The dungeon's rooms and puzzles: two rooms for each season, then Samo's;
// the dark castle's, then Squay's; and the upside down dungeon's, then
// Braino's, where what should be on the floor hangs over your head.
import { FLOOR, DOOR_X, BOSS_ROOM, STONE, TILE_R, PORTAL, CHEST, HAND_WARN, HAND_GONE, roomNow, flashing, twin } from "./dungeon.js";
import { INK, rand, oval, shape, shadow, twinkle, drawHero } from "./art.js";
import { NOTE_COLOURS, SONG_PICS, drawPic } from "./pics.js";
import { drawSamo, drawSquay, drawBraino, drawHand, drawGrab } from "./cool_art.js";
import { drawChest } from "./items_art.js";

const LOOKS = [
  { wall: "#7d4f63", dark: "#5c3850", floor: "#dba9a0", line: "#c78e88", glow: "#ffb8da" },
  { wall: "#4f7048", dark: "#375437", floor: "#c0b27a", line: "#a89a62", glow: "#a5ec7c" },
  { wall: "#8a5231", dark: "#653820", floor: "#d9a266", line: "#bf8850", glow: "#ffb14a" },
  { wall: "#4c6c97", dark: "#364f78", floor: "#bcd3e6", line: "#a0bbd3", glow: "#d9f6ff" },
  { wall: "#46305e", dark: "#301f46", floor: "#8d6f8f", line: "#775a7c", glow: "#c084ff" },
  // The castle's, all stone.
  { wall: "#4c5a8a", dark: "#333f69", floor: "#a9b1cf", line: "#8c95b8", glow: "#5fd0ff" },
  { wall: "#2f6a68", dark: "#1d4a4b", floor: "#9cc4b8", line: "#7da89d", glow: "#7dffcf" },
  { wall: "#7a3b52", dark: "#54243a", floor: "#cba0a4", line: "#b08388", glow: "#ff8a6a" },
  { wall: "#5b4690", dark: "#3d2c69", floor: "#b8a9d6", line: "#9b8bbd", glow: "#d49bff" },
  { wall: "#123f58", dark: "#0a2a40", floor: "#5f93a0", line: "#4b7c8b", glow: "#8dffe0" },
  // Upside down, all swirls.
  { wall: "#ff9fc6", dark: "#c95a94", floor: "#fbe3f1", line: "#f3cbe2", glow: "#ffd84d" },
  { wall: "#7fd0ee", dark: "#3f8fbd", floor: "#def2fb", line: "#c1e4f4", glow: "#ff9ecb" },
  { wall: "#a7dd80", dark: "#5fa348", floor: "#ecf8dc", line: "#d5edbb", glow: "#ffb14a" },
  { wall: "#ffc766", dark: "#d08a2c", floor: "#fff1d3", line: "#fbdfab", glow: "#7fd4ff" },
  { wall: "#5a48a8", dark: "#3a2c7c", floor: "#b9b2ea", line: "#a398de", glow: "#7fd4ff" },
];
const GEMS = ["#4a90e2", "#e8504a", "#4fb95a"];
// Blocks and pads match by shape as well as colour.
const mark = (ctx, x, y, c, fill) => (c === 2 ? shape(ctx, `M${x - 14} ${y - 13} h28 v26 h-28 Z`, fill, 4) : c ? shape(ctx, `M${x} ${y - 15} L${x + 17} ${y + 12} H${x - 17} Z`, fill, 4) : oval(ctx, x, y, 15, 13, fill, 4));

export function drawRoom(ctx, cam, v, g, now) {
  const d = g.dungeon, look = LOOKS[roomNow(d).season];
  const { x, y, w, h } = FLOOR, L = x - 55, R = x + w + 55, T = y - 22, B = y + h + 26;
  ctx.fillStyle = "#1d1428";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  shape(ctx, `M${L - 50} ${B + 14} V70 Q${L - 40} 30 ${L + 20} 30 H${R - 20} Q${R + 40} 30 ${R + 50} 70 V${B + 14} Z`, look.dark, 10);
  shape(ctx, `M${L} ${T} V84 Q${L} 60 ${L + 24} 60 H${R - 24} Q${R} 60 ${R} 84 V${T} Z`, look.wall, 8);
  const stone = d.place === "castle", upside = d.place === "upside";
  if (upside) for (let i = 0; i < 12; i++) shape(ctx, `M${L + 6 + i * 98} 64 h49 V${T - 4} h-49 Z`, "rgba(255,255,255,0.22)");
  // Bricks, or wood grain up the wall.
  if (stone) for (let i = 0; i < 60; i++) {
    const row = i % 5, bx = L + 20 + Math.floor(i / 5) * 98 + (row % 2) * 48;
    if (Math.abs(bx + 40 - DOOR_X) > 150 && bx < R - 90) shape(ctx, `M${bx} ${88 + row * 36} h78 v26 h-78 Z`, rand(i + d.room) > 0.6 ? look.dark : null, 4, look.dark);
  }
  else if (!upside) for (let i = 0; i < 22; i++) {
    const gx = L + 30 + i * 54 + rand(i + d.room) * 20;
    if (Math.abs(gx - DOOR_X) > 120) shape(ctx, `M${gx} ${80 + rand(i) * 40} Q${gx + 10} 150 ${gx - 4} ${T - 16 - rand(i + 9) * 40}`, null, 7, look.dark);
  }
  shape(ctx, `M${L} ${T} H${R} V${B} H${L} Z`, look.floor, 8);
  ctx.save();
  ctx.beginPath(); ctx.rect(L + 4, T + 4, R - L - 8, B - T - 8); ctx.clip();
  if (stone) for (let i = 0; i < 9; i++) shape(ctx, `M${L} ${T + i * 66} H${R} ${Array.from({ length: 9 }, (_, k) => `M${L + k * 146 + (i % 2) * 73} ${T + i * 66} v66`).join(" ")}`, null, 5, look.line);
  else if (upside) for (let i = 0; i < 18; i += 2) {
    // Curling stripes, like the ones Charlie drew.
    const mx = DOOR_X, my = y + h * 0.5, at = (a, r) => `${mx + Math.cos(a) * r} ${my + Math.sin(a) * r * 0.62}`, a = i * 0.349, b = a + 0.349;
    shape(ctx, `M${mx} ${my} Q${at(a + 0.6, 330)} ${at(a, 940)} L${at(b, 940)} Q${at(b + 0.6, 330)} ${mx} ${my} Z`, look.line);
  }
  else for (let i = 1; i < 9; i++) oval(ctx, DOOR_X, y + h * 0.5, i * 95, i * 44, null, 5, look.line);
  if (d.room === BOSS_ROOM) for (let i = 0; i < 12; i++) shape(ctx, `M${DOOR_X + Math.cos(i * 0.52) * 170} ${535 + Math.sin(i * 0.52) * 90} L${DOOR_X + Math.cos(i * 0.52 + 0.1) * 560} ${535 + Math.sin(i * 0.52 + 0.1) * 300}`, null, 6, `rgba(125,240,255,${0.3 + Math.sin(now * 2 + i) * 0.15})`);
  ctx.restore();
  trimmings(ctx, roomNow(d).season, look, L, R, now);
  if (d.room < BOSS_ROOM) {
    // Upside down, the door's round bit is at the bottom.
    ctx.save();
    if (upside) { ctx.translate(0, T + 66); ctx.scale(1, -1); }
    topDoor(ctx, d, T, now);
    ctx.restore();
    if (upside && d.done[d.room] && d.opened > 0.7) comeIn(ctx, T, now);
  }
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
  if (d.portal) {
    // The magic ring back to the boss.
    const { x: px, y: py } = PORTAL;
    oval(ctx, px, py, 92, 54, "rgba(192,132,255,0.35)");
    for (let i = 0; i < 4; i++) oval(ctx, px, py, 74 - i * 17, 43 - i * 10, i % 2 ? "#4338a8" : "#c084ff", 4);
    for (let i = 0; i < 6; i++) twinkle(ctx, px + Math.cos(now * 2 + i * 1.05) * 78, py - 10 + Math.sin(now * 2 + i * 1.05) * 44, 13, "#ffffff");
  }
  for (const s of d.stars) {
    const p = Math.sin(now * 5 + s.x) * 5;
    oval(ctx, s.x, s.y, 62 + p, 38 + p * 0.6, s.got ? "rgba(125,236,138,0.6)" : "rgba(127,140,255,0.4)", 6, s.got ? "#35b34e" : "#5f5ad0");
    if (s.got) shape(ctx, `M${s.x - 20} ${s.y} l14 13 l27 -28`, null, 11, "#35b34e");
    else twinkle(ctx, s.x, s.y, 34, "#ffd23f");
  }
  if (!upside) for (const s of d.statues) {
    // Its beam of light: gold and long once it's right.
    const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][s.turn], right = s.turn === s.want, far = right ? 380 : 120, n = right ? 34 : 22;
    ctx.globalAlpha = right ? 0.6 + Math.sin(now * 5) * 0.1 : 0.5;
    shape(ctx, `M${s.x + dy * 10} ${s.y - 34 + dx * 10} L${s.x + dx * far + dy * n} ${s.y - 34 + dy * far + dx * n} L${s.x + dx * far - dy * n} ${s.y - 34 + dy * far - dx * n} L${s.x - dy * 10} ${s.y - 34 - dx * 10} Z`, right ? "#ffe25a" : "#d6f4ff");
    ctx.globalAlpha = 1;
  }
}

// What hangs from the top of the wall, and what floats in the air.
function trimmings(ctx, season, look, L, R, now) {
  if (season > 9) {
    // A room's furniture, over your head: tables, chairs, plants, pictures.
    ctx.save();
    ctx.translate(0, 134); ctx.scale(1, -1);
    const f = 72;   // the floor it all stands on
    for (const [i, x] of [L + 100, L + 245, L + 375, R - 375, R - 245, R - 100].entries()) {
      const n = (i + season) % 4;
      if (n === 0) {
        shape(ctx, `M${x - 40} ${f} V${f - 46} M${x + 40} ${f} V${f - 46}`, null, 13); shape(ctx, `M${x - 56} ${f - 46} h112 v-14 h-112 Z`, "#c98247", 6);
        shape(ctx, `M${x - 16} ${f - 62} h32 l-6 -26 h-20 Z`, "#ffffff", 5); shape(ctx, `M${x + 15} ${f - 70} q17 -4 9 -16`, null, 5);
      } else if (n === 1) {
        shape(ctx, `M${x - 26} ${f - 4} h52 l8 -42 h-68 Z`, "#e8604a", 6);
        const s = Math.sin(now * 2 + i) * 5;
        for (const [k, c] of [[-1, "#4fae55"], [0, "#6cc463"], [1, "#4fae55"]]) shape(ctx, `M${x} ${f - 46} Q${x + k * 44 - 13} ${f - 84} ${x + k * 38 + s} ${f - 112} Q${x + k * 26 + 17} ${f - 78} ${x} ${f - 46} Z`, c, 5);
      } else if (n === 2) {
        shape(ctx, `M${x + 28} ${f} V${f - 104} h14 V${f} Z`, "#8d5cf0", 6);
        shape(ctx, `M${x - 40} ${f - 36} h80 v-18 h-80 Z`, "#8d5cf0", 6); shape(ctx, `M${x - 32} ${f} V${f - 34}`, null, 12);
      } else {
        shape(ctx, `M${x - 24} ${f - 2} h48 M${x} ${f - 4} V${f - 74}`, null, 10); oval(ctx, x, f - 82, 58, 40, look.glow + "55");
        shape(ctx, `M${x - 38} ${f - 66} L${x - 22} ${f - 110} H${x + 22} L${x + 38} ${f - 66} Z`, look.glow, 6);
      }
    }
    ctx.restore();
    return;
  }
  if (season > 4) {
    // Banners and cold torches.
    for (const [i, x] of [L + 150, L + 365, R - 365, R - 150].entries()) {
      if (i % 3 === 0) {
        const s = Math.sin(now * 1.6 + i) * 4;
        shape(ctx, `M${x - 40} 74 H${x + 40} L${x + 38 + s} 214 L${x + s} 188 L${x - 38 + s} 214 Z`, "#241c48", 6);
        oval(ctx, x + s * 0.5, 126, 23, 17, look.glow, 5);
        oval(ctx, x + s * 0.5, 126, 5, 13, INK);
        for (const k of [-16, 0, 16]) shape(ctx, `M${x + k + s * 0.5} 150 q${7 + s} 14 0 26`, null, 5, look.glow);
      } else {
        const f = Math.sin(now * 12 + i) * 5;
        oval(ctx, x, 138, 58, 58, look.glow + "44");
        shape(ctx, `M${x - 11} 206 L${x - 17} 166 H${x + 17} L${x + 11} 206 Z`, "#241c48", 5);
        shape(ctx, `M${x - 16} 164 Q${x - 22} 136 ${x + f} 106 Q${x + 23} 136 ${x + 16} 164 Z`, look.glow, 5);
      }
    }
    return;
  }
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
  const squay = boss && d.place === "castle", braino = boss && d.place === "upside";
  shape(ctx, `M${x - 98} ${T + 4} V150 A98 88 0 0 1 ${x + 98} 150 V${T + 4} Z`, boss ? "#2b1938" : "#6d6480", 8);
  shape(ctx, `M${x - 74} ${T + 4} V154 A74 66 0 0 1 ${x + 74} 154 V${T + 4} Z`, "#fff0ad", 6);
  if (boss) for (const s of [-1, 1]) shape(ctx, `M${x + s * 84} 96 Q${x + s * 128} 92 ${x + s * 138} 44 Q${x + s * 96} 60 ${x + s * 62} 74 Z`, squay ? "#ff7a59" : braino ? "#ff9cc2" : "#7df0ff", 6);
  if (k < 1) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 78, 80, 156, T - 78); ctx.clip();
    ctx.translate(0, -k * 200);
    shape(ctx, `M${x - 74} ${T + 4} V154 A74 66 0 0 1 ${x + 74} 154 V${T + 4} Z`, squay ? "#127a8a" : braino ? "#d9578f" : d.place === "upside" ? "#8d5cf0" : boss ? "#5b3a52" : d.place === "castle" ? "#6a6f96" : "#9a6a45", 7);
    shape(ctx, `M${x - 37} 100 V${T} M${x} 90 V${T} M${x + 37} 100 V${T}`, null, 5);
    if (boss) for (const s of [-1, 1]) { oval(ctx, x + s * 27, 172, 19, 16, squay ? "#c6ff5a" : braino ? "#ffffff" : "#ffb52e", 6); oval(ctx, x + s * 27, 172, ...(squay ? [13, 4, INK] : braino ? [10, 10, "#2f8bff"] : [5, 12, "#c22a1c"])); shape(ctx, `M${x + s * 52} 142 L${x + s * 8} 158`, null, 9); }
    else {
      oval(ctx, x, 186, 27, 27, "#ffd84d", 6);
      oval(ctx, x, 181, 7, 7, INK);
      shape(ctx, `M${x} 184 V199`, null, 7);
    }
    ctx.restore();
  }
  if (k === 1 && d.place !== "upside") comeIn(ctx, T, now);
}
// Come on through!
function comeIn(ctx, T, now) {
  const x = DOOR_X, n = Math.sin(now * 6) * 7;
  shape(ctx, `M${x} ${T - 26 + n} V${T - 82 + n} M${x - 26} ${T - 58 + n} L${x} ${T - 86 + n} L${x + 26} ${T - 58 + n}`, null, 13, "#e2574c");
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
  if (d.stars.length && !d.done[d.room]) {
    // Your twin, on its head, going the other way.
    const t = twin(g.hero);
    add(t.y, () => {
      oval(ctx, t.x, t.y, 44, 16, "rgba(95,90,208,0.45)");
      ctx.save();
      ctx.translate(t.x, t.y - 112); ctx.rotate(Math.PI); ctx.globalAlpha = 0.72;
      drawHero(ctx, { ...g, swing: 0, safe: 0, hero: { ...g.hero, x: 0, y: 0 } }, now);
      ctx.restore();
    });
  }
  if (d.place === "upside") for (const s of d.statues) add(s.y, () => {
    // A penguin the wrong way up. Bonk it round till its feet are down.
    const ok = s.turn === s.want;
    shadow(ctx, s.x, s.y + 8, 60);
    if (ok) oval(ctx, s.x, s.y - 58, 92, 86, "rgba(255,236,120,0.45)");
    ctx.save();
    ctx.translate(s.x, s.y - 56 + (ok ? -Math.abs(Math.sin(now * 5 + s.x)) * 10 : 0)); ctx.rotate(s.turn * Math.PI / 2 + (ok ? 0 : Math.sin(now * 6 + s.x) * 0.06));
    for (const k of [-1, 1]) {
      shape(ctx, `M${k * 36} -14 Q${k * 66} ${(ok ? -34 : 6) + Math.sin(now * 9) * 6} ${k * 56} ${(ok ? -48 : 24) + Math.sin(now * 9) * 6} Q${k * 44} ${ok ? -8 : 20} ${k * 34} 12 Z`, "#33406e", 5);
      oval(ctx, k * 19, 54, 20, 9, "#ff9a3c", 5);
    }
    oval(ctx, 0, 0, 44, 55, "#33406e", 7);
    oval(ctx, 0, 14, 31, 37, "#ffffff"); for (const k of [-1, 1]) { oval(ctx, k * 14, -19, 17, 17, "#ffffff"); oval(ctx, k * 13, -20, 6, 8, INK); }
    shape(ctx, "M-11 -7 H11 L0 9 Z", "#ff9a3c", 5);
    ctx.restore();
  });
  else for (const s of d.statues) add(s.y, () => {
    // An owl on a stand, turned the way its light shines.
    const right = s.turn === s.want, side = s.turn === 1 ? 1 : s.turn === 3 ? -1 : 0, c = right ? "#ffd84d" : "#8d92b0";
    shadow(ctx, s.x, s.y + 8, 60);
    shape(ctx, `M${s.x - 44} ${s.y + 10} L${s.x - 34} ${s.y - 16} H${s.x + 34} L${s.x + 44} ${s.y + 10} Z`, "#5a5f80", 6);
    shape(ctx, `M${s.x - 36} ${s.y - 14} Q${s.x - 48} ${s.y - 84} ${s.x - 34} ${s.y - 120} L${s.x - 14} ${s.y - 104} H${s.x + 14} L${s.x + 34} ${s.y - 120} Q${s.x + 48} ${s.y - 84} ${s.x + 36} ${s.y - 14} Z`, c, 6);
    shape(ctx, `M${s.x - 12} ${s.y - 46} q12 9 24 0 M${s.x - 14} ${s.y - 32} q14 9 28 0`, null, 4);
    if (s.turn === 0) return;   // looking away
    for (const e of side ? [side * 14] : [-15, 15]) { oval(ctx, s.x + e, s.y - 80, 14, 14, right ? "#ffffff" : "#d6f4ff", 5); oval(ctx, s.x + e + side * 5, s.y - 79, 5, 6, INK); }
    shape(ctx, `M${s.x + side * 24 - 6} ${s.y - 68} h12 l-6 13 Z`, "#ff9a3c", 4);
  });
  if (d.chest) add(CHEST.y, () => drawChest(ctx, d.chest, now));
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
    if (d.place === "upside") {
      // A stripy beach ball.
      oval(ctx, 0, 0, 47, 47, "#ffffff", 7);
      for (let i = 0; i < 3; i++) { const p = i * 2.094; shape(ctx, `M0 0 Q${Math.cos(p + 0.5) * 30} ${Math.sin(p + 0.5) * 30} ${Math.cos(p) * 46} ${Math.sin(p) * 46} A46 46 0 0 1 ${Math.cos(p + 1.047) * 46} ${Math.sin(p + 1.047) * 46} Q${Math.cos(p + 1.4) * 30} ${Math.sin(p + 1.4) * 30} 0 0 Z`, ["#ff5a7a", "#ffd23f", "#4aa8ff"][i], 4); }
      ctx.restore();
      return;
    }
    if (d.place === "castle") {
      for (let i = 0; i < 8; i++) { const c = Math.cos(i * 0.785), n = Math.sin(i * 0.785); shape(ctx, `M${c * 38 - n * 10} ${n * 38 + c * 10} L${c * 62} ${n * 62} L${c * 38 + n * 10} ${n * 38 - c * 10} Z`, "#cfd3e2", 4); }
      oval(ctx, 0, 0, 43, 43, "#3b3f5c", 7);
      oval(ctx, -13, -13, 11, 9, "#8d92b0");
      ctx.restore();
      return;
    }
    oval(ctx, 0, 0, 47, 47, "#b9743a", 7);
    shape(ctx, "M-46 -8 A47 47 0 0 1 46 -8 Q0 14 -46 -8 Z", "#6f4527", 6);
    shape(ctx, "M0 -46 V-62", null, 10);
    oval(ctx, -14, 22, 11, 7, "#e0a565");
    ctx.restore();
  });
  if (d.boss) add(d.boss.y, () => ({ squay: drawSquay, braino: drawBraino }[d.boss.kind] || drawSamo)(ctx, d.boss, now));
  for (const a of d.boss?.hands || []) add(a.t < HAND_WARN ? 0 : a.y + 2, () => drawHand(ctx, a, now, HAND_WARN, HAND_GONE, HANDS[d.place]));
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

// A boss's hand carrying you off: how far up you are.
const HANDS = { castle: "#8d5cf0", upside: "#ff8fb8" };
export const carried = (g) => (g.grab > 0 ? Math.max(0, 1.05 - g.grab) * 620 : 0);
export const drawCarry = (ctx, g, now) => { if (g.grab > 0) drawGrab(ctx, g.hero.x, g.hero.y - carried(g), now, HANDS[g.place]); };

// On the screen: a dot for each room, with the boss's eyes at the end, along the
// bottom; and in the boss's room, a star for each bonk still to go.
export function drawProgress(ctx, g, w, h) {
  const d = g.dungeon, x = w / 2 - BOSS_ROOM * 9;
  ctx.beginPath(); ctx.roundRect(x - 20, h - 38, BOSS_ROOM * 18 + 46, 28, 14);
  ctx.fillStyle = "rgba(29,20,40,0.75)"; ctx.fill();
  for (let i = 0; i < BOSS_ROOM; i++) oval(ctx, x + i * 18, h - 24, i === d.room ? 8 : 5, i === d.room ? 8 : 5, i === d.room ? "#ffffff" : d.done[i] ? "#7dec8a" : "#7b7690");
  for (const e of [-6, 6]) oval(ctx, x + BOSS_ROOM * 18 + 4 + e, h - 24, 5, d.room === BOSS_ROOM ? 8 : 5, d.done[BOSS_ROOM] ? "#7dec8a" : ({ castle: "#c6ff5a", upside: "#4aa8ff" }[d.place] || "#ffb52e"));
  if (d.boss) for (let i = 0; i < d.boss.hits; i++) twinkle(ctx, w / 2 - 80 + i * 40, 34, 19, "#ffb52e");
}
