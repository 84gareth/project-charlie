// How The Legend of Merrow looks: drawn shapes, our own designs (Charlie
// let Claude choose). (x, y) is always where a thing's feet are.
import { TREE, SOLID, SWORD_AT, ROOM, SWING, DOOR_OPENS } from "./rules.js";
import { HOP, POP } from "./mobs.js";
import { OCARINA, drawPic } from "./pics.js";

export const INK = "#261a40";
export const rand = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function oval(ctx, x, y, rx, ry, fill, line = 0, stroke = INK) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (line) { ctx.lineWidth = line; ctx.strokeStyle = stroke; ctx.stroke(); }
}
export function shape(ctx, path, fill, line = 0, stroke = INK) {
  const p = new Path2D(path);
  ctx.lineJoin = ctx.lineCap = "round";
  if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
  if (line) { ctx.lineWidth = line; ctx.strokeStyle = stroke; ctx.stroke(p); }
}
export const shadow = (ctx, x, y, rx, ry = rx * 0.32) => oval(ctx, x, y, rx, ry, "rgba(20,30,50,0.25)");
// A bunch of leaves: all the outlines first, so they join into one shape.
function leaves(ctx, blobs, line = 9) {
  for (const [x, y, r] of blobs) oval(ctx, x, y, r + line, r + line, INK);
  for (const [x, y, r, c] of blobs) oval(ctx, x, y, r, r, c);
  for (const [x, y, r] of blobs) oval(ctx, x - r * 0.25, y - r * 0.35, r * 0.5, r * 0.32, "rgba(255,255,255,0.22)");
}
export function twinkle(ctx, x, y, r, colour = "#ffffff") {
  if (r <= 0) return;
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let k = 0; k < 8; k++) ctx.lineTo(x + Math.cos((k * Math.PI) / 4) * (k % 2 ? r * 0.25 : r), y + Math.sin((k * Math.PI) / 4) * (k % 2 ? r * 0.25 : r));
  ctx.fill();
}

// ─── The sword ────────────────────────────────────────────────────────────
// Pointing up, its handle at (0, 0).
export function drawSword(ctx, x, y, turn = 0, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(size, size);
  shape(ctx, "M-8 -14 V-84 L0 -102 L8 -84 V-14 Z", "#e8f2ff", 5);
  shape(ctx, "M0 -88 V-22", null, 3, "#9fc4ee");
  shape(ctx, "M-6 -8 H6 V20 H-6 Z", "#3b7dd8", 5);
  shape(ctx, "M-25 -19 Q0 -9 25 -19 L22 -5 Q0 3 -22 -5 Z", "#ffd84d", 5);
  oval(ctx, 0, 23, 8, 8, "#ffd84d", 5);
  ctx.restore();
}
// Waiting in its stone, twinkling; or the empty stone.
export function drawSwordStone(ctx, taken, now) {
  const { x, y } = SWORD_AT;
  shadow(ctx, x, y + 8, 78);
  if (!taken) {
    oval(ctx, x, y - 80, 95 + Math.sin(now * 3) * 8, 115, "rgba(255,246,170,0.35)");
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 60, y - 200, 120, 165); ctx.clip();
    drawSword(ctx, x, y - 116, Math.PI, 1.05);
    ctx.restore();
  }
  shape(ctx, `M${x - 66} ${y + 8} Q${x - 62} ${y - 38} ${x - 20} ${y - 44} L${x + 24} ${y - 42} Q${x + 64} ${y - 34} ${x + 68} ${y + 8} Q${x} ${y + 26} ${x - 66} ${y + 8} Z`, "#a9adc0", 7);
  shape(ctx, `M${x - 12} ${y - 38} H${x + 12}`, null, 8);
  oval(ctx, x - 34, y - 14, 15, 8, "#7fbf62");
  if (!taken) for (let i = 0; i < 5; i++) twinkle(ctx, x + Math.cos(i * 1.26 + now * 0.5) * 74, y - 90 + Math.sin(i * 1.26 + now * 0.5) * 84, 14 * Math.max(0, Math.sin(now * 3 + i * 1.7)));
}

// ─── The hero ─────────────────────────────────────────────────────────────
// Cloud-white hair, a sky-blue cloak and a sunny scarf that streams behind.
export function drawHero(ctx, g, now) {
  const { x, y, facing, moving } = g.hero;
  const side = facing === "left" ? -1 : 1, across = facing === "left" || facing === "right", back = facing === "up";
  const walk = moving ? Math.sin(now * 13) : 0, bob = moving ? Math.abs(Math.sin(now * 13)) * 5 : Math.sin(now * 2.5) * 1.5;
  const up = g.holdUp > 0;
  shadow(ctx, x, y + 2, 34, 11);
  const sword = () => {
    if (up && g.prize === "ocarina") { drawPic(ctx, OCARINA, 0, -166, 82); return; }
    if (!g.sword) return;
    if (up) { drawSword(ctx, 0, -146, 0, 0.85); return; }
    if (g.swing > 0) {
      // Sweep right across whichever way you're facing.
      const k = 1 - g.swing / SWING, mid = across ? Math.PI / 2 : back ? 0 : Math.PI;
      const a = mid + (k - 0.5) * 2.6;
      ctx.beginPath();
      ctx.arc(0, -48, 104, mid - 1.3 - Math.PI / 2, a - Math.PI / 2);
      ctx.lineWidth = 26; ctx.lineCap = "round"; ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.stroke();
      drawSword(ctx, Math.sin(a) * 34, -48 - Math.cos(a) * 34, a, 0.85);
    } else drawSword(ctx, across ? 20 : back ? 34 : -34, -44 + bob, across ? 0.9 : back ? 0.35 : -0.35, 0.72);
  };
  ctx.save();
  // Blinking for a moment after a bump, while nothing can touch you.
  if (g.safe > 0 && Math.sin(now * 30) > 0.3) ctx.globalAlpha = 0.45;
  ctx.translate(x, y);
  if (across) ctx.scale(side, 1);
  if (back) sword();
  // Boots.
  for (const s of [-1, 1]) {
    const step = across ? walk * s * 13 : 0, lift = across ? 0 : Math.max(0, walk * s) * 9;
    ctx.beginPath(); ctx.roundRect(s * 11 - 10 + step, -20 - lift, 21, 20, 8);
    ctx.fillStyle = "#8a5236"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.translate(0, -bob);
  const flap = Math.sin(now * (moving ? 11 : 3)) * (moving ? 7 : 3);
  if (across) shape(ctx, `M-8 -70 Q-46 ${-78 + flap} -${moving ? 78 : 50} ${-60 + flap * 1.5} L-${moving ? 70 : 46} ${-44 + flap * 1.5} Q-36 ${-56 + flap} -6 -58 Z`, "#ffcf33", 5);
  // Cloak.
  shape(ctx, "M-20 -68 Q-34 -34 -33 -15 Q0 -4 33 -15 Q34 -34 20 -68 Z", "#39a9d6", 5);
  if (!back) shape(ctx, across ? "M4 -58 Q22 -40 24 -17 Q12 -12 6 -12 Z" : "M-10 -60 L-13 -12 Q0 -8 13 -12 L10 -60 Z", "#eaf8ff");
  shape(ctx, "M-31 -27 Q0 -15 31 -27", null, 6, "#1f6f9c");
  // Arms.
  if (up) for (const s of [-1, 1]) shape(ctx, `M${s * 20} -62 Q${s * 34} -100 ${s * 6} -132`, null, 15, "#2a8fbd");
  // Head.
  const face = "#d99a6c", hair = "#f7fbff";
  leaves(ctx, across ? [[-14, -104, 21, hair], [4, -120, 21, hair], [-20, -88, 15, hair]] : [[-20, -104, 19, hair], [20, -104, 19, hair], [0, -118, 23, hair]], 5);
  if (!back) {
    oval(ctx, across ? 6 : 0, -90, 25, 23, face, 5);
    leaves(ctx, across ? [[2, -112, 11, hair], [18, -109, 9, hair]] : [[-13, -110, 11, hair], [2, -113, 11, hair], [15, -109, 9, hair]], 0);
    const eyes = across ? [14] : [-10, 10], blink = Math.sin(now * 1.3) > 0.985;
    for (const e of eyes) blink ? shape(ctx, `M${e - 4} -89 H${e + 4}`, null, 4) : oval(ctx, e, -89, 4, 6, INK);
    for (const e of across ? [4] : [-17, 17]) oval(ctx, e, -79, 5, 3.5, "rgba(255,110,110,0.55)");
    shape(ctx, across ? "M12 -77 Q17 -73 22 -77" : "M-6 -77 Q0 -72 6 -77", null, 3.5);
  } else leaves(ctx, [[-14, -92, 17, hair], [14, -92, 17, hair], [0, -100, 22, hair]], 5);
  // Scarf.
  shape(ctx, "M-22 -72 Q0 -58 22 -72 L20 -60 Q0 -46 -20 -60 Z", "#ffcf33", 5);
  if (!across) shape(ctx, back ? `M-8 -58 Q${-6 + flap} -36 ${-12 + flap} -22 L${6 + flap} -22 Q${8 + flap * 0.5} -40 6 -57 Z` : "M9 -56 L14 -36 L24 -40 L18 -60 Z", "#ffcf33", 4);
  if (!back) sword();
  if (up) for (let i = 0; i < 7; i++) twinkle(ctx, Math.cos(i * 0.9 + now) * 66, -196 + Math.sin(i * 0.9 + now) * 60, 16 * Math.abs(Math.sin(now * 4 + i)), "#fff3a0");
  ctx.restore();
}

// ─── The baddies ──────────────────────────────────────────────────────────
// Prickly round burrs with a cross face. Beaten, they burst into leaves.
const STAR = "M" + Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 36 : 60, a = (i * Math.PI) / 5 - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(1)} ${(-42 + Math.sin(a) * r).toFixed(1)}`; }).join(" L") + " Z";
// The pool baddies' shapes, and how far down their faces go.
const SHAPES = {
  square: { colour: "#4a90e2", path: "M-42 -76 Q-42 -84 -34 -84 H34 Q42 -84 42 -76 V-8 Q42 0 34 0 H-34 Q-42 0 -42 -8 Z", face: 0 },
  triangle: { colour: "#ff9a3c", path: "M-7 -104 Q0 -114 7 -104 L55 -10 Q58 0 48 0 H-48 Q-58 0 -55 -10 Z", face: 14 },
  star: { colour: "#ffd23f", path: STAR, face: 2 },
  blob: { colour: "#ff7fb8", path: "M-50 -8 Q-56 -30 -38 -44 Q-36 -82 -4 -80 Q14 -92 30 -72 Q46 -58 42 -40 Q58 -24 50 -8 Q44 2 28 -2 Q12 6 -2 0 Q-20 6 -32 -1 Q-46 4 -50 -8 Z", face: 0 },
};
export function drawMob(ctx, m, now, colour = "#8d4fc0") {
  if (m.state === "hop" && m.timer < m.wait) return;
  if (m.state === "pop") {
    const k = m.timer / POP;
    ctx.globalAlpha = 1 - k * k;
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628;
      ctx.save();
      ctx.translate(m.x + Math.cos(a) * 95 * k, m.y - 38 + Math.sin(a) * 80 * k);
      ctx.rotate(a + k * 5);
      oval(ctx, 0, 0, 15, 8, ["#77cf66", "#ffb8da", "#ffab45", "#e3f5ff"][i % 4], 4);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    return;
  }
  const jump = m.state === "hop" ? Math.sin(Math.min(1, (m.timer - m.wait) / HOP) * Math.PI) * 130
    : m.state === "chase" ? Math.abs(Math.sin(now * 9 + m.spot.x)) * 13 : 0;
  shadow(ctx, m.x, m.y + 2, 36, 12);
  ctx.save();
  ctx.translate(m.x, m.y - jump);
  ctx.scale(m.facing < 0 ? 1 : -1, m.state === "rest" ? 0.86 : 1);
  if (m.state === "hurt") ctx.rotate(Math.sin(m.timer * 40) * 0.2);
  for (const s of [-1, 1]) oval(ctx, s * 15, -4, 12, 8, "#5a371f", 5);
  const own = SHAPES[m.kind];
  if (own) {
    const k = m.kind === "blob" ? Math.sin(now * 6 + m.spot.x) * 0.07 : 0;
    ctx.scale(1 + k, 1 - k);
    if (m.kind === "square") { shape(ctx, "M0 -84 V-104", null, 6); oval(ctx, 0, -108, 8, 8, "#e8504a", 5); }
    shape(ctx, own.path, m.state === "hurt" ? "#ffffff" : own.colour, 6);
    ctx.translate(6, own.face);
    face(ctx, m);
    ctx.restore();
    return;
  }
  // Leaf sprout, prickles, body.
  shape(ctx, "M0 -72 Q4 -98 26 -100 Q24 -80 0 -72 Z", "#77cf66", 5);
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const r = i % 2 ? 34 : 47, a = (i * Math.PI) / 13 + 0.12;
    ctx.lineTo(Math.cos(a) * r, -40 + Math.sin(a) * r * 0.92);
  }
  ctx.closePath();
  ctx.fillStyle = m.state === "hurt" ? "#ffffff" : colour;
  ctx.fill(); ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.strokeStyle = INK; ctx.stroke();
  face(ctx, m);
  ctx.restore();
}
function face(ctx, m) {
  for (const e of [-20, 6]) {
    oval(ctx, e, -44, 10, 11, "#fffbe8", 4);
    oval(ctx, e - 3, -42, 4, 5, INK);
  }
  shape(ctx, "M-34 -61 L-14 -54 M16 -61 L0 -54", null, 6);
  shape(ctx, m.state === "hurt" || m.state === "rest" ? "M-14 -22 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0" : "M-18 -21 Q-7 -30 4 -21", null, 5);
}
// Top left: a face for each one still to beat, smaller when there are lots.
export function drawLeft(ctx, mobs, colour) {
  const here = mobs.filter((m) => m.state !== "pop"), n = here.length, lots = n > 6, size = lots ? 0.42 : 0.62;
  if (lots) {
    // On a card, so they don't look like real ones.
    ctx.beginPath();
    ctx.roundRect(8, 10, 45 * 7 + 16, Math.ceil(n / 7) * 48 + 12, 20);
    ctx.fillStyle = "rgba(255,246,220,0.88)";
    ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    ctx.save();
    if (lots) ctx.translate(38 + (i % 7) * 45, 56 + Math.floor(i / 7) * 48);
    else ctx.translate(48 + i * 62, 74);
    ctx.scale(size, size);
    drawMob(ctx, { kind: here[i].kind, x: 0, y: 0, facing: -1, state: "look", spot: { x: 0 } }, 0, colour);
    ctx.restore();
  }
}

// ─── The Great Raru Tree ──────────────────────────────────────────────────
// Its leaves show all four seasons at once: blossom, summer, autumn, snow.
const [SPRING, SUMMER, AUTUMN, WINTER] = [["#ff9ecb", "#ffb8da"], ["#58b851", "#77cf66"], ["#f58a2e", "#ffab45"], ["#bfe4fb", "#e3f5ff"]];
export function drawRaru(ctx, tree, now) {
  const { x, y } = TREE;
  const asleep = tree.state === "asleep", talking = tree.state === "talking";
  const open = tree.state === "open" ? 1 : tree.state === "opening" ? Math.min(1, tree.timer / DOOR_OPENS)
    : tree.state === "burst" ? Math.min(1, tree.timer / 0.25) : tree.state === "fighting" ? Math.max(0, 1 - tree.timer / 0.4) : 0;
  const sway = Math.sin(now * 0.8) * 6;
  ctx.save();
  ctx.translate(x, y);
  shadow(ctx, 0, 0, 470, 90);
  // Trunk and roots.
  shape(ctx, "M-390 14 Q-300 -14 -262 -70 Q-205 -170 -200 -300 L-190 -560 H190 L200 -300 Q205 -170 262 -70 Q300 -14 390 14 Q330 40 262 16 Q214 46 150 22 Q90 40 66 16 H-66 Q-90 40 -150 22 Q-214 46 -262 16 Q-330 40 -390 14 Z", "#9a6a45", 11);
  for (const p of ["M-160 -520 Q-172 -300 -205 -140", "M166 -520 Q176 -320 210 -150", "M-120 -140 Q-134 -70 -170 -10", "M120 -140 Q138 -70 176 -10", "M-40 -520 Q-34 -480 -44 -450", "M52 -524 Q46 -484 58 -458"]) shape(ctx, p, null, 9, "#7b5033");
  for (const [mx, my, r] of [[-226, -76, 26], [232, -58, 22], [-300, -8, 18]]) oval(ctx, mx, my, r, r * 0.55, "#7fbf62");
  // Face.
  for (const s of [-1, 1]) {
    if (asleep) shape(ctx, `M${s * 80 - 34} -372 Q${s * 80} -346 ${s * 80 + 34} -372`, null, 10);
    else {
      const blink = Math.sin(now * 1.1) > 0.985 ? 0.12 : 1;
      oval(ctx, s * 80, -372, 38, 42 * blink, "#fffbe8", 8);
      if (blink === 1) { oval(ctx, s * 76, -362, 18, 22, "#3f9b57"); oval(ctx, s * 76, -360, 10, 13, INK); oval(ctx, s * 76 - 7, -370, 6, 7, "#ffffff"); }
    }
    leaves(ctx, [[s * 112, -430, 17, "#4aa648"], [s * 86, -438, 20, "#58b851"], [s * 58, -430, 16, "#4aa648"]], 6);
    oval(ctx, s * 128, -308, 26, 16, "rgba(255,120,110,0.4)");
  }
  shape(ctx, "M-22 -318 Q0 -366 22 -318 Q0 -296 -22 -318 Z", "#b07d54", 7);
  if (talking) oval(ctx, 0, -248, 48, 9 + 20 * Math.abs(Math.sin(now * 8)), "#5a2626", 8);
  else shape(ctx, asleep ? "M-26 -250 Q0 -240 26 -250" : "M-52 -262 Q0 -216 52 -262", null, 10);
  // The door among its roots.
  if (open > 0) oval(ctx, 0, 44, 120 * open, 34 * open, "rgba(255,226,130,0.6)");
  const arch = "M-58 18 V-86 A58 58 0 0 1 58 -86 V18 Z";
  shape(ctx, arch, open ? "#ffe08a" : "#5a371f", 11);
  if (open) shape(ctx, "M-34 18 V-74 A34 40 0 0 1 34 -74 V18 Z", "#fff6cf");
  ctx.save();
  ctx.translate(-58, 0); ctx.scale(1 - open * 0.86, 1); ctx.translate(58, 0);
  shape(ctx, arch, "#c98d4e", 8);
  for (const p of ["M-20 14 V-138", "M20 14 V-138", "M-54 -30 H54", "M-54 -92 H54"]) shape(ctx, p, null, 6, "#8a5a30");
  oval(ctx, 34, -58, 9, 9, "#ffd84d", 5);
  ctx.restore();
  // Leaves, high above.
  const l = (bx, by, r, c, k) => [bx + sway * k, by + Math.cos(now * 0.8 + bx) * 3, r, c];
  leaves(ctx, [
    l(-520, -600, 105, SPRING[0], 1), l(520, -600, 105, WINTER[0], 1), l(-420, -720, 125, SPRING[1], 1), l(420, -720, 125, WINTER[1], 1),
    l(-300, -590, 105, SPRING[1], 0.8), l(300, -590, 105, WINTER[0], 0.8), l(-150, -740, 135, SUMMER[1], 0.9), l(150, -740, 135, AUTUMN[1], 0.9),
    l(-270, -810, 105, SUMMER[0], 1), l(270, -810, 105, AUTUMN[0], 1), l(0, -820, 115, "#ffd84d", 1),
    l(-130, -575, 85, SUMMER[0], 0.6), l(130, -575, 85, AUTUMN[0], 0.6), l(0, -600, 80, "#e8c93e", 0.6),
  ], 11);
  if (asleep) {
    // Snoring.
    ctx.font = "900 60px ui-rounded, system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = 0; i < 3; i++) {
      const k = (now * 0.35 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(k * Math.PI);
      ctx.save(); ctx.translate(90 + k * 130, -270 - k * 170); ctx.scale(0.5 + k, 0.5 + k);
      ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.strokeText("Z", 0, 0); ctx.fillStyle = "#ffffff"; ctx.fillText("Z", 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // Its leaves drift down, one season after another.
  for (let i = 0; i < 12; i++) {
    const k = (now * 0.09 + rand(i + 5)) % 1, c = [SPRING, SUMMER, AUTUMN, WINTER][i % 4][1];
    ctx.globalAlpha = Math.min(1, (1 - k) * 4);
    ctx.save();
    ctx.translate(x + [-480, -180, 180, 480][i % 4] + rand(i) * 120 - 60 + Math.sin(now + i) * 40, y - 520 + k * 640);
    ctx.rotate(now + i);
    oval(ctx, 0, 0, 11, 6, c, 3);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// The sleeping tree's dream: the sword, and an arrow to it.
export function drawDream(ctx, now) {
  const x = TREE.x - 300, y = TREE.y - 340 + Math.sin(now * 2) * 6;
  for (const [dx, dy, r] of [[190, 0, 13], [150, 6, 20]]) oval(ctx, x + dx, y + dy, r, r, "#ffffff", 6);
  leaves(ctx, [[x - 74, y + 8, 56, "#ffffff"], [x + 74, y + 8, 56, "#ffffff"], [x, y - 28, 72, "#ffffff"], [x, y + 34, 68, "#ffffff"]], 7);
  drawSword(ctx, x + 44, y + 40, 0.35, 0.95);
  const n = Math.sin(now * 5) * 7;
  shape(ctx, `M${x - 10 + n} ${y + 2} H${x - 66 + n} M${x - 44 + n} ${y - 22} L${x - 70 + n} ${y + 2} L${x - 44 + n} ${y + 26}`, null, 13, "#e2574c");
}

// ─── The glade ────────────────────────────────────────────────────────────
export function smallTree(ctx, x, y, n, now) {
  shadow(ctx, x, y, 90);
  shape(ctx, `M${x - 26} ${y + 6} Q${x - 16} ${y - 50} ${x - 18} ${y - 110} H${x + 18} Q${x + 16} ${y - 50} ${x + 26} ${y + 6} Q${x} ${y + 16} ${x - 26} ${y + 6} Z`, "#8a5e3e", 7);
  const s = Math.sin(now * 0.9 + n) * 3, a = n % 2 ? "#4fae55" : "#3f9d5a", b = n % 2 ? "#6cc463" : "#57b566";
  leaves(ctx, [[x - 58 + s, y - 140, 54, a], [x + 58 + s, y - 140, 54, a], [x + s, y - 130, 58, a], [x - 30 + s, y - 200, 56, b], [x + 32 + s, y - 196, 54, b]], 7);
}
export function drawGround(ctx, cam, v, now) {
  ctx.fillStyle = "#83ca6c";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  // Dark woods at the back.
  ctx.fillStyle = "#2f6b46";
  ctx.fillRect(cam.x, cam.y, v.w, Math.max(0, 640 - cam.y));
  for (let i = 0; i < 24; i++) oval(ctx, i * 105, 640 + rand(i) * 30, 95, 62, i % 2 ? "#3a7d50" : "#347449");
  for (let i = 0; i < 24; i++) oval(ctx, i * 105 + 50, 480 + rand(i + 40) * 50, 100, 90, i % 2 ? "#28603e" : "#2c6843");
  // Paths: one to the tree, one that wanders off to the sword.
  for (const [w, c] of [[116, "#c9a56b"], [94, "#e6c98d"]]) {
    shape(ctx, "M1200 1800 V1000 M1200 1370 Q960 1440 780 1330 T350 1275", null, w, c);
  }
  // Tufts and flowers.
  for (let i = 0; i < 170; i++) {
    const x = rand(i) * 2400, y = 760 + rand(i + 300) * 1040;
    if (x < cam.x - 30 || x > cam.x + v.w + 30 || y < cam.y - 30 || y > cam.y + v.h + 30) continue;
    if (Math.abs(x - 1200) < 85) continue;
    if (i % 4) shape(ctx, `M${x - 9} ${y} L${x - 13} ${y - 13} M${x} ${y} V${y - 18} M${x + 9} ${y} L${x + 13} ${y - 13}`, null, 4, "#5dab50");
    else {
      const c = ["#ff9ecb", "#ffffff", "#ffb14a", "#a9dcff"][(i / 4) % 4];
      for (let k = 0; k < 5; k++) oval(ctx, x + Math.cos(k * 1.257) * 8, y - 8 + Math.sin(k * 1.257) * 8, 6, 6, c);
      oval(ctx, x, y - 8, 5, 5, "#ffd84d");
    }
  }
}
// Everything standing in the glade, for drawing back to front.
export function gladeThings(ctx, g, now) {
  const things = SOLID.map((s, n) => ({
    y: s.y + (s.kind === "raru" ? 0 : s.ry * 0.5),
    draw: () => {
      if (s.kind === "raru") drawRaru(ctx, g.tree, now);
      else if (s.kind === "tree") smallTree(ctx, s.x, s.y + 10, n, now);
      else {
        shadow(ctx, s.x, s.y + 22, 78);
        shape(ctx, `M${s.x - 66} ${s.y + 22} Q${s.x - 70} ${s.y - 30} ${s.x - 24} ${s.y - 50} Q${s.x + 30} ${s.y - 62} ${s.x + 60} ${s.y - 14} L${s.x + 68} ${s.y + 22} Q${s.x} ${s.y + 40} ${s.x - 66} ${s.y + 22} Z`, "#a9adc0", 7);
        oval(ctx, s.x - 16, s.y - 28, 22, 10, "#c9cddb");
      }
    },
  }));
  // A ring of trees round the edge, so you can see where the glade stops.
  for (let i = 0; i < 9; i++) for (const x of [40, 2360]) things.push({ y: 800 + i * 118, draw: () => smallTree(ctx, x + (rand(i + x) - 0.5) * 40, 800 + i * 118, i, now) });
  for (let i = 0; i < 13; i++) if (i !== 6) things.push({ y: 1830, draw: () => smallTree(ctx, 60 + i * 190, 1830 + rand(i + 9) * 20, i, now) });
  things.push({ y: SWORD_AT.y, draw: () => drawSwordStone(ctx, g.sword, now) });
  return things;
}

// ─── Inside the tree ──────────────────────────────────────────────────────
export function drawInside(ctx, cam, v, now) {
  const { x, y, rx, ry } = ROOM;
  ctx.fillStyle = "#2b1a14";
  ctx.fillRect(cam.x, cam.y, v.w, v.h);
  // Round wooden walls, then the floor with its rings.
  oval(ctx, x, y - 70, rx + 130, ry + 150, "#6b4329", 12);
  for (let i = 0; i < 15; i++) {
    const a = Math.PI + (i + 0.5) * (Math.PI / 15);
    shape(ctx, `M${x + Math.cos(a) * (rx + 110)} ${y - 80 + Math.sin(a) * (ry + 125)} L${x + Math.cos(a) * (rx + 52)} ${y + Math.sin(a) * (ry + 44)}`, null, 8, "#54331f");
  }
  oval(ctx, x, y, rx + 48, ry + 38, "#c08a55", 10);
  for (const k of [0.86, 0.66, 0.46, 0.27, 0.1]) oval(ctx, x, y, rx * k, ry * k, null, 6, "#a87443");
  // The way out, bright with daylight.
  shape(ctx, `M${x - 75} ${y + ry + 100} V${y + ry + 16} A75 55 0 0 1 ${x + 75} ${y + ry + 16} V${y + ry + 100} Z`, "#fff3b8", 9);
  // Sunshine from high above.
  const sun = ctx.createRadialGradient(x, y - 30, 20, x, y - 30, 330);
  sun.addColorStop(0, `rgba(255,240,170,${0.5 + Math.sin(now) * 0.06})`);
  sun.addColorStop(1, "rgba(255,240,170,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(x - 400, y - 400, 800, 800);
  // Glowing mushrooms round the wall.
  [[-430, -150, "#7fe0ff"], [-330, -222, "#ff9ecb"], [430, -150, "#ffcf5a"], [335, -222, "#8ff0a0"], [-120, -290, "#ffcf5a"], [130, -288, "#7fe0ff"]].forEach(([dx, dy, c], i) => {
    const mx = x + dx, my = y + dy, r = 24 + (i % 3) * 7;
    ctx.globalAlpha = 0.22 + Math.sin(now * 2 + i) * 0.08;
    oval(ctx, mx, my - r, r * 2.4, r * 2.2, c);
    ctx.globalAlpha = 1;
    shape(ctx, `M${mx - 9} ${my} V${my - r} H${mx + 9} V${my} Z`, "#fff6e0", 5);
    shape(ctx, `M${mx - r * 1.2} ${my - r} A${r * 1.2} ${r * 1.1} 0 0 1 ${mx + r * 1.2} ${my - r} Z`, c, 6);
  });
  for (let i = 0; i < 10; i++) {
    const k = (now * 0.08 + rand(i)) % 1;
    twinkle(ctx, x + (rand(i + 20) - 0.5) * 620, y + 240 - k * 560, 9 * Math.sin(k * Math.PI), "#fff3a0");
  }
}

// ─── On the screen ────────────────────────────────────────────────────────
// What the tree is saying: a picture and the words, along the bottom, and
// beside the sword button on a narrow screen.
export function drawSpeech(ctx, line, w, h, now) {
  const narrow = w < 1010, wide = Math.min(620, w - 192), tall = 132;
  const x = narrow ? 20 : (w - wide) / 2, y = h - tall - (narrow ? 64 : 26);
  ctx.beginPath(); ctx.roundRect(x, y, wide, tall, 34);
  ctx.fillStyle = "#fffbe8"; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save();
  ctx.translate(x + 74, y + tall / 2);
  if (line.pic === "sword") drawSword(ctx, -14, 34 + Math.sin(now * 5) * 3, 0.4, 0.85);
  else if (line.pic === "ocarina") drawPic(ctx, OCARINA, 0, 0, 108, Math.sin(now * 4) * 0.1);
  else if (line.pic === "baddie") drawMob(ctx, { x: 0, y: 42, facing: -1, state: "chase", spot: { x: 0 } }, now);
  else if (line.pic === "door") {
    ctx.scale(0.62, 0.62);
    shape(ctx, "M-52 72 V-20 A52 52 0 0 1 52 -20 V72 Z", "#ffe08a", 11);
    shape(ctx, "M-52 72 V-20 A52 52 0 0 1 -34 -56 L-22 84 Z", "#c98d4e", 9);
    const n = Math.sin(now * 5) * 7;
    shape(ctx, `M6 ${52 + n} V${-6 + n} M-14 ${14 + n} L6 ${-10 + n} L26 ${14 + n}`, null, 13, "#e2574c");
  } else {
    ctx.scale(0.8, 0.8);
    shape(ctx, "M-20 54 Q-13 26 -14 0 H14 Q13 26 20 54 Z", "#9a6a45", 7);
    leaves(ctx, [[-32, -10, 21, SPRING[1]], [32, -10, 21, WINTER[1]], [-14, -30, 23, SUMMER[1]], [15, -30, 23, AUTUMN[1]], [0, -8, 20, "#ffd84d"]], 6);
  }
  ctx.restore();
  // Words, on as many lines as they need.
  ctx.font = "bold 32px ui-rounded, system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = INK;
  const rows = [""];
  for (const word of line.text.split(" ")) {
    const longer = `${rows[rows.length - 1]} ${word}`.trim();
    if (ctx.measureText(longer).width > wide - 176) rows.push(word);
    else rows[rows.length - 1] = longer;
  }
  rows.forEach((r, i) => ctx.fillText(r, x + 146, y + tall / 2 + (i - (rows.length - 1) / 2) * 38));
}
export function drawSwordButton(ctx, b, down) {
  oval(ctx, b.x, b.y, b.r, b.r, down ? "#ffb52e" : "rgba(255,216,77,0.9)", 6);
  drawSword(ctx, b.x - 22, b.y + 26, 0.75, 0.78);
}
