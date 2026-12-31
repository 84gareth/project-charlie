// Pictures of what you find in the dungeons: the tree trunk you blow, the bow
// and arrow, and the long shot; and the treasure chests they're in.
import { INK, oval, shape, shadow, twinkle } from "./art.js";
import { CHEST } from "./dungeon.js";

// Each points right, held at (0, 0).
const ITEMS = {
  trunk(ctx) {
    shape(ctx, "M-34 -9 Q0 -16 34 -26 L40 26 Q0 14 -34 9 Z", "#a56a3e", 6);
    shape(ctx, "M-18 -4 Q8 -7 24 -12 M-14 5 Q8 6 26 12", null, 4, "#7b4a2b");
    oval(ctx, 38, 0, 11, 27, "#f0c98a", 6); oval(ctx, 38, 0, 5, 16, "#5b3a2a");
    oval(ctx, -34, 0, 5, 10, "#f0c98a", 5);
    shape(ctx, "M-2 -13 Q-8 -34 8 -40 Q12 -22 -2 -13 Z", "#6cc463", 5);
  },
  bow(ctx) {
    shape(ctx, "M-14 -46 L-14 46", null, 4, "#f7fbff");
    shape(ctx, "M-14 -46 Q34 -34 26 0 Q34 34 -14 46", null, 15); shape(ctx, "M-14 -46 Q34 -34 26 0 Q34 34 -14 46", null, 7, "#e8604a");
    arrow(ctx);
  },
  hook(ctx) {
    shape(ctx, "M-36 -12 H16 V12 H-36 Z", "#5f7bff", 6);
    shape(ctx, "M-24 10 L-32 32 H-16 L-8 10 Z", "#ffd84d", 5);
    oval(ctx, -10, 0, 9, 9, "#ffe25a", 4);
    claw(ctx, 22);
  },
};
function arrow(ctx) {
  shape(ctx, "M-34 0 H34", null, 11); shape(ctx, "M-34 0 H34", null, 5, "#c98247");
  shape(ctx, "M28 -12 L50 0 L28 12 Z", "#dff3ff", 5);
  shape(ctx, "M-40 -11 H-26 L-20 0 L-26 11 H-40 L-34 0 Z", "#7dec8a", 4);
}
function claw(ctx, x = 0) {
  for (const s of [-1, 1]) { const d = `M${x} 0 Q${x + 8} ${s * 22} ${x + 30} ${s * 12}`; shape(ctx, d, null, 14); shape(ctx, d, null, 7, "#cfd8ea"); }
  oval(ctx, x, 0, 9, 9, "#ffd84d", 5);
}
export function drawItem(ctx, id, x, y, turn = 0, size = 1, flip = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(turn); ctx.scale(size, size * flip);
  ITEMS[id](ctx);
  ctx.restore();
}

// In your hands, while you use it: (0, 0) is your feet, looking right.
export function drawUsing(ctx, g, across, back, now) {
  const turn = across ? 0 : back ? -Math.PI / 2 : Math.PI / 2;
  if (g.item !== "trunk") { drawItem(ctx, g.item, across ? 26 : 0, across ? -46 : back ? -92 : -40, turn, 0.85); return; }
  const [x, y] = across ? [50, -72] : back ? [0, -124] : [0, -42];
  // Rings of sound.
  for (let i = 0; i < 3; i++) {
    const k = (now * 2.2 + i / 3) % 1, r = 50 + k * 190;
    ctx.globalAlpha = 1 - k;
    ctx.beginPath(); ctx.arc(x, y, r, turn - 0.6, turn + 0.6);
    ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.strokeStyle = ["#ffe25a", "#ff9ecb", "#8dffe0"][i]; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  drawItem(ctx, "trunk", x, y, turn, 0.95);
}

export function drawShot(ctx, g) {
  const s = g.shot;
  if (!s) return;
  const h = g.hero, y = s.y - s.h, hx = h.x, hy = h.y - 52, turn = Math.atan2(y - hy, s.x - hx);
  if (s.kind === "hook") {
    const n = Math.max(2, Math.floor(Math.hypot(s.x - hx, y - hy) / 17));
    for (let i = 1; i < n; i++) oval(ctx, hx + ((s.x - hx) * i) / n, hy + ((y - hy) * i) / n, i % 2 ? 9 : 6, 6, i % 2 ? "#cfd8ea" : "#8fa0c4", 4);
  } else shadow(ctx, s.x, s.y, 26);
  ctx.save();
  ctx.translate(s.x, y); ctx.rotate(turn);
  s.kind === "hook" ? claw(ctx) : arrow(ctx);
  ctx.restore();
}

// Its button, above the sword's: it glows when now's the time.
export function drawItemButton(ctx, b, id, down, ready, now) {
  if (ready) oval(ctx, b.x, b.y, b.r + 14 + Math.sin(now * 9) * 7, b.r + 14 + Math.sin(now * 9) * 7, "rgba(255,255,255,0.75)", 5, "#ffe25a");
  oval(ctx, b.x, b.y, b.r, b.r, down ? "#4fc7a0" : ready ? "#8dffcf" : "rgba(141,226,200,0.9)", 6);
  drawItem(ctx, id, b.x - 2, b.y, -0.5, 1.02);
}

// Shut and chained till the room's done; then it hops about, shining.
export function drawChest(ctx, c, now) {
  const { x, y } = CHEST, hop = c.ready && !c.open ? Math.abs(Math.sin(now * 5)) * 9 : 0;
  shadow(ctx, x, y + 8, 74);
  if (c.ready && !c.open) {
    oval(ctx, x, y - 40, 112 + Math.sin(now * 4) * 8, 96, "rgba(255,240,140,0.5)");
    const n = Math.sin(now * 6) * 8;
    shape(ctx, `M${x} ${y - 168 + n} V${y - 116 + n} M${x - 22} ${y - 136 + n} L${x} ${y - 112 + n} L${x + 22} ${y - 136 + n}`, null, 12, "#e2574c");
  }
  ctx.save();
  ctx.translate(x, y - hop);
  if (c.open) { shape(ctx, "M-60 -52 L-52 -104 H52 L60 -52 Z", "#8a5230", 7); shape(ctx, "M-56 -56 H56 V-40 H-56 Z", "#3a2130", 5); }
  else { shape(ctx, "M-62 -46 Q-62 -90 -30 -90 H30 Q62 -90 62 -46 Z", "#c57a3d", 7); for (const s of [-1, 1]) shape(ctx, `M${s * 36} -88 V-46`, null, 9, "#ffd84d"); }
  shape(ctx, "M-62 -48 H62 V8 H-62 Z", "#a9622f", 7);
  for (const s of [-1, 1]) shape(ctx, `M${s * 36} -44 V5`, null, 9, "#ffd84d");
  shape(ctx, "M-15 -58 H15 V-30 Q0 -18 -15 -30 Z", "#ffd84d", 5); oval(ctx, 0, -42, 5, 6, INK);
  if (!c.ready && !c.open) for (const d of ["M-62 -78 L62 0", "M62 -78 L-62 0"]) { ctx.setLineDash([9, 9]); shape(ctx, d, null, 12, "#7f86a3"); ctx.setLineDash([]); }
  ctx.restore();
  if (c.ready && !c.open) for (let i = 0; i < 5; i++) twinkle(ctx, x + Math.cos(now * 2 + i * 1.26) * 92, y - 44 + Math.sin(now * 2 + i * 1.26) * 70, 15, "#ffffff");
}
