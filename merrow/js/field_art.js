// Ziregard Field, outside Raru's forest, and what the songs do to the world.
import { PLACES, FIELD_SOLID, OCARINA_AT, STONES } from "./rules.js";
import { INK, rand, oval, shape, shadow, twinkle, smallTree } from "./art.js";
import { OCARINA, SONG_PICS, drawPic } from "./pics.js";

const COLOURS = ["#ff9ecb", "#ffffff", "#ffb14a", "#a9dcff", "#ffe45c"];
export const flowerColour = (i) => COLOURS[i % 5];
export function flower(ctx, x, y, c, size = 1) {
  for (let k = 0; k < 5; k++) oval(ctx, x + Math.cos(k * 1.257) * 8 * size, y - 8 + Math.sin(k * 1.257) * 8 * size, 6 * size, 6 * size, c);
  oval(ctx, x, y - 8, 5 * size, 5 * size, "#ffd84d");
}

export function drawField(ctx, cam, v, now) {
  const { w, h, east, west } = PLACES.field;
  ctx.fillStyle = "#a5d864";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  // Soft rolling patches, lighter and darker.
  for (let i = 0; i < 7; i++) oval(ctx, 300 + rand(i) * 2400, 420 + i * 230, 620, 120, i % 2 ? "#b3e274" : "#9bd05c");
  ctx.fillStyle = "#2f6b46";
  ctx.fillRect(cam.x, cam.y, v.w, Math.max(0, 170 - cam.y));
  // Trodden grass from the ocarina to the singing stones.
  for (const s of STONES) shape(ctx, `M${OCARINA_AT.x} ${OCARINA_AT.y + 20} Q${(OCARINA_AT.x + s.x) / 2} ${s.y} ${s.x} ${s.y + 14}`, null, 44, "#c4e58c");
  // The paths: down to the forest, right to the castle, left to the pools.
  for (const [wide, c] of [[116, "#c9a56b"], [94, "#e6c98d"]]) shape(ctx, `M${OCARINA_AT.x} 1300 V${h} M${OCARINA_AT.x + 60} 820 Q2150 830 2450 ${east.y} H${w} M${OCARINA_AT.x - 60} 820 Q900 880 600 ${west.y} H0`, null, wide, c);
  for (let i = 0; i < 260; i++) {
    const x = rand(i + 900) * w, y = 230 + rand(i + 1300) * (h - 230);
    if (x < cam.x - 30 || x > cam.x + v.w + 30 || y < cam.y - 30 || y > cam.y + v.h + 30) continue;
    if (Math.abs(x - OCARINA_AT.x) < 80 && y > 1290) continue;
    if ((x > 2400 && Math.abs(y - east.y) < 75) || (x < 620 && Math.abs(y - west.y) < 75)) continue;
    if (i % 3) shape(ctx, `M${x - 9} ${y} L${x - 13} ${y - 15} M${x} ${y} V${y - 21} M${x + 9} ${y} L${x + 13} ${y - 15}`, null, 4, "#76b544");
    else flower(ctx, x, y, COLOURS[(i / 3) % 5]);
  }
  pond(ctx, FIELD_SOLID.find((s) => s.kind === "pond"), now);
}
export function pond(ctx, p, now) {
  oval(ctx, p.x, p.y, p.rx + 12, p.ry + 12, "#e6c98d", 6);
  oval(ctx, p.x, p.y, p.rx, p.ry, "#6cc5ee", 5);
  for (let i = 0; i < 4; i++) shape(ctx, `M${p.x - 110 + i * 55 + Math.sin(now + i) * 10} ${p.y - 30 + (i % 3) * 28} q14 -9 28 0 t28 0`, null, 5, "#c5ecff");
}

// The ocarina on its stump, in a ring of toadstools, with fairies.
function drawStump(ctx, taken, now) {
  const { x, y } = OCARINA_AT;
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628 + 0.3, tx = x + Math.cos(a) * 125, ty = y + 8 + Math.sin(a) * 58;
    shape(ctx, `M${tx - 6} ${ty} V${ty - 13} H${tx + 6} V${ty} Z`, "#fff6e0", 4);
    shape(ctx, `M${tx - 17} ${ty - 11} A17 15 0 0 1 ${tx + 17} ${ty - 11} Z`, i % 2 ? "#e8504a" : "#b678e0", 4);
  }
  shadow(ctx, x, y + 6, 66);
  shape(ctx, `M${x - 46} ${y - 34} Q${x - 46} ${y - 6} ${x - 58} ${y + 6} Q${x} ${y + 24} ${x + 58} ${y + 6} Q${x + 46} ${y - 6} ${x + 46} ${y - 34} Z`, "#8a5e3e", 6);
  oval(ctx, x, y - 34, 46, 17, "#e2b67c", 6);
  oval(ctx, x, y - 34, 26, 9, null, 3, "#b98a52");
  if (taken) return;
  oval(ctx, x, y - 84, 92, 74, `rgba(255,255,220,${0.45 + Math.sin(now * 3) * 0.12})`);
  drawPic(ctx, OCARINA, x, y - 82 + Math.sin(now * 2) * 7, 118, Math.sin(now) * 0.06);
  for (let i = 0; i < 3; i++) {
    const a = now * 1.3 + i * 2.09, fx = x + Math.cos(a) * 104, fy = y - 90 + Math.sin(a * 1.7) * 44;
    oval(ctx, fx, fy, 20, 20, "rgba(255,255,255,0.5)");
    for (const s of [-1, 1]) oval(ctx, fx + s * 9, fy - 6, 8, 5 + Math.abs(Math.sin(now * 26 + i) * 5), "#ffffff", 2);
    oval(ctx, fx, fy, 6, 7, COLOURS[[0, 3, 4][i]], 3);
  }
}

// A singing stone with its song's picture: grey and dozing, glowing when it
// wants to teach you, gold once you know its song.
function drawStone(ctx, s, g, now) {
  const known = g.learned.includes(s.song), awake = g.ocarina && !known;
  shadow(ctx, s.x, s.y + 8, 74);
  if (awake) oval(ctx, s.x, s.y - 62, 92 + Math.sin(now * 3 + s.x) * 7, 100, "rgba(255,240,150,0.45)");
  shape(ctx, `M${s.x - 60} ${s.y + 8} Q${s.x - 66} ${s.y - 84} ${s.x - 40} ${s.y - 116} Q${s.x} ${s.y - 144} ${s.x + 42} ${s.y - 114} Q${s.x + 66} ${s.y - 80} ${s.x + 60} ${s.y + 8} Q${s.x} ${s.y + 24} ${s.x - 60} ${s.y + 8} Z`, known ? "#ffe08a" : "#b4b8cc", 7);
  oval(ctx, s.x, s.y - 74, 40, 40, known ? "#fff8dc" : "#dfe2ee", 4);
  ctx.globalAlpha = g.ocarina ? 1 : 0.5;
  drawPic(ctx, SONG_PICS[s.song], s.x, s.y - 74, 60);
  ctx.globalAlpha = 1;
  for (const e of [-14, 14]) {
    if (g.ocarina) oval(ctx, s.x + e, s.y - 20, 4, 5, INK);
    else shape(ctx, `M${s.x + e - 5} ${s.y - 20} H${s.x + e + 5}`, null, 4);
  }
  shape(ctx, `M${s.x - 7} ${s.y - 9} Q${s.x} ${s.y - 3} ${s.x + 7} ${s.y - 9}`, null, 4);
  if (!awake) return;
  for (let i = 0; i < 2; i++) {
    const k = (now * 0.5 + i / 2) % 1, x = s.x + 60 + Math.sin(k * 6) * 12, y = s.y - 90 - k * 90;
    ctx.globalAlpha = Math.sin(k * Math.PI);
    oval(ctx, x, y, 9, 7, INK);
    shape(ctx, `M${x + 7} ${y} V${y - 28} Q${x + 18} ${y - 24} ${x + 19} ${y - 14}`, null, 5);
  }
  ctx.globalAlpha = 1;
}

export function fieldThings(ctx, g, now) {
  const { w, h, east, west } = PLACES.field, things = [];
  const tree = (x, y, n) => things.push({ y, draw: () => smallTree(ctx, x, y, n, now) });
  // Trees all round, with gaps to the forest, the castle and the pools.
  for (let i = 0; i < 17; i++) tree(1500 + (i - 8) * 190, 235 + rand(i + 60) * 20, i);
  const gap = (y, at) => y > at - 50 && y < at + 260;
  for (let i = 0; i < 14; i++) {
    const y = 340 + i * 120;
    if (!gap(y, west.y)) tree(20 + rand(i) * 30, y, i);
    if (!gap(y, east.y)) tree(w - 20 - rand(i + 7) * 30, y, i + 1);
  }
  for (let i = 0; i < 17; i++) if (i !== 8) tree(20 + i * 185, h + 30 + rand(i + 3) * 15, i);
  FIELD_SOLID.forEach((s, n) => { if (s.kind === "tree") tree(s.x, s.y + 10, n); });
  things.push({ y: OCARINA_AT.y, draw: () => drawStump(ctx, g.ocarina, now) });
  for (const s of STONES) things.push({ y: s.y, draw: () => drawStone(ctx, s, g, now) });
  return things;
}

// Flowers the flower song grew here, popping up one by one.
export function drawBlooms(ctx, g, now) {
  for (const b of g.blooms) if (b.place === g.place) for (let i = 0; i < 26; i++) {
    const size = Math.min(1, Math.max(0, b.age * 3 - i * 0.1)) * 1.7;
    if (!size) continue;
    const a = i * 2.4, r = 40 + i * 7;
    flower(ctx, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r * 0.6 + Math.sin(now * 2 + i) * 1.5, COLOURS[i % 5], size);
  }
}

// Sun, rain, and night, over the whole screen; `you` is where the hero is on it.
export function drawWeather(ctx, g, w, h, now, you) {
  if (["inside", "hall", "castle", "upside"].includes(g.place)) return;
  if (g.sunny) {
    // A big smiling sun peeping over the top, and warm light.
    const x = w * 0.62, r = 62, glow = ctx.createRadialGradient(x, 0, 20, x, 0, Math.max(w, h) * 0.65);
    glow.addColorStop(0, "rgba(255,240,120,0.42)");
    glow.addColorStop(1, "rgba(255,226,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236 + now * 0.25, far = r + 34 + Math.sin(now * 3 + i) * 5, at = (d) => `${x + Math.cos(a) * d} ${30 + Math.sin(a) * d}`;
      shape(ctx, `M${at(r + 14)} L${at(far)}`, null, 10, "#ffab2e");
    }
    oval(ctx, x, 30, r, r, "#ffd84d", 6);
    for (const e of [-20, 20]) { oval(ctx, x + e, 32, 5, 7, INK); oval(ctx, x + e * 1.75, 50, 9, 6, "#ffab6b"); }
    shape(ctx, `M${x - 15} 52 Q${x} 70 ${x + 15} 52`, null, 5);
  }
  if (g.night) {
    const glow = ctx.createRadialGradient(you.x, you.y, 40, you.x, you.y, Math.max(w, h) * 0.6);
    glow.addColorStop(0, "rgba(20,22,80,0.12)");
    glow.addColorStop(1, "rgba(16,16,64,0.68)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) twinkle(ctx, rand(i + 2) * w, rand(i + 70) * h, 9 * Math.abs(Math.sin(now * 1.5 + i)), "#fff6b8");
  }
  if (g.rain) {
    ctx.fillStyle = "rgba(70,100,150,0.2)";
    ctx.fillRect(0, 0, w, h);
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const y = ((rand(i) + now * (1.1 + rand(i + 9) * 0.5)) % 1) * (h + 60) - 40, x = rand(i + 200) * (w + 80) - y * 0.1;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 26);
    }
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(210,235,255,0.8)";
    ctx.stroke();
  }
}
