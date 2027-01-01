// Who lives in Ziregard Castle (Charlie): Princess Merrow, Singla, and Raru.
// Each is drawn with their feet at (0, 0).
import { INK, oval, shape, shadow, twinkle } from "./art.js";

const face = (ctx, skin, now, n, smile = "M-7 -98 Q0 -91 7 -98") => {
  oval(ctx, 0, -110, 27, 25, skin, 5);
  const blink = Math.sin(now * 1.1 + n * 2) > 0.985;
  for (const e of [-10, 10]) {
    blink ? shape(ctx, `M${e - 4} -110 H${e + 4}`, null, 4) : oval(ctx, e, -110, 4, 6, INK);
    oval(ctx, e * 1.75, -100, 5, 3.5, "rgba(255,110,110,0.55)");
  }
  shape(ctx, smile, null, 4);
};
const wave = (now) => Math.sin(now * 7) * 9;

const LOOKS = {
  // Dark curls, a crown of stars, and a sunset dress.
  merrow(ctx, now, hi) {
    for (const [x, y, r] of [[-27, -92, 19], [27, -92, 19], [-31, -116, 20], [31, -116, 20], [-17, -134, 21], [17, -134, 21]]) oval(ctx, x, y, r, r, "#4a2c58", 5);
    shape(ctx, "M-17 -84 Q-30 -40 -48 0 Q0 14 48 0 Q30 -40 17 -84 Z", "#ff8f5a", 6);
    shape(ctx, "M-41 -18 Q0 -4 41 -18 L48 0 Q0 14 -48 0 Z", "#ffd84d", 4);
    shape(ctx, "M-18 -56 Q0 -48 18 -56", null, 7, "#d94f70");
    shape(ctx, "M17 -76 Q34 -62 20 -46", null, 14, "#b9774f");
    shape(ctx, hi ? `M-17 -76 Q-44 -80 ${-46 + wave(now)} -116` : "M-17 -76 Q-34 -62 -20 -46", null, 14, "#b9774f");
    face(ctx, "#b9774f", now, 0);
    for (const [x, y, r] of [[-20, -130, 11], [0, -138, 15], [20, -130, 11]]) oval(ctx, x, y, r, r, "#4a2c58");
    shape(ctx, "M-26 -138 L-28 -164 L-12 -150 L0 -174 L12 -150 L28 -164 L26 -138 Q0 -146 -26 -138 Z", "#ffe25a", 5);
    twinkle(ctx, 0, -176, 13 + Math.sin(now * 4) * 4, "#ffffff");
  },
  // Big round glasses, an orange bun, and a long green coat.
  singla(ctx, now, hi) {
    oval(ctx, 0, -148, 19, 17, "#f07f3a", 5);
    oval(ctx, 0, -118, 32, 29, "#f07f3a", 5);
    shape(ctx, "M-18 -84 Q-31 -40 -32 -2 Q0 8 32 -2 Q31 -40 18 -84 Z", "#3f9d6e", 6);
    shape(ctx, "M0 -82 V3", null, 4);
    for (const y of [-60, -40, -20]) oval(ctx, 9, y, 4, 4, "#ffe25a", 2);
    shape(ctx, hi ? `M18 -76 Q44 -82 ${46 + wave(now)} -116` : "M18 -76 Q36 -56 25 -38", null, 14, "#2f7d57");
    shape(ctx, "M-18 -76 Q-36 -60 -22 -46", null, 14, "#2f7d57");
    shape(ctx, "M-38 -62 H-12 V-30 H-38 Z", "#8d6fd1", 5);
    shape(ctx, "M-31 -52 H-19", null, 4, "#ffe25a");
    face(ctx, "#f6cda6", now, 1);
    shape(ctx, "M-27 -120 Q-10 -140 27 -122 Q10 -126 -27 -120 Z", "#f07f3a", 4);
    for (const e of [-11, 11]) oval(ctx, e, -110, 11, 11, "rgba(210,240,255,0.35)", 4);
  },
  // Like the tree: a beard of leaves from every season, and a bark robe.
  raru(ctx, now, hi) {
    shape(ctx, "M-20 -84 Q-38 -40 -42 0 Q0 12 42 0 Q38 -40 20 -84 Z", "#9a6a45", 6);
    shape(ctx, "M-24 -6 Q-22 -34 -18 -50 M22 -6 Q22 -30 17 -50", null, 4, "#6f4a30");
    shape(ctx, "M-19 -76 Q-38 -56 -26 -38", null, 15, "#b98355");
    shape(ctx, hi ? `M19 -76 Q46 -82 ${48 + wave(now)} -116` : "M19 -76 Q38 -56 26 -38", null, 15, "#b98355");
    face(ctx, "#e3a878", now, 2);
    const sway = Math.sin(now * 2) * 2;
    for (const [x, y, r, c] of [[-25, -90, 13, "#ffb8da"], [25, -90, 13, "#e3f5ff"], [-14, -74, 15, "#77cf66"], [14, -74, 15, "#ffab45"], [sway, -58, 15, "#ffd84d"]]) oval(ctx, x, y, r, r, c, 4);
    for (const s of [-1, 1]) shape(ctx, `M${s * 3} -96 Q${s * 12} -102 ${s * 19} -93`, null, 7, "#77cf66");
    for (const [x, y, r, c] of [[-22, -132, 15, "#ffab45"], [22, -132, 15, "#ffb8da"], [0, -140, 18, "#77cf66"]]) oval(ctx, x, y, r, r, c, 5);
    shape(ctx, "M0 -156 Q-4 -176 8 -184 Q16 -168 0 -156 Z", "#77cf66", 4);
  },
};

export function drawPerson(ctx, p, hi, now) {
  shadow(ctx, p.x, p.y + 3, 46);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1, 1 + Math.sin(now * 2.2 + p.x) * 0.012);
  LOOKS[p.id](ctx, now, hi);
  ctx.restore();
}
