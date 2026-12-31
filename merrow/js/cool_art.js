// The dungeon's enemies and Samo (Charlie: "you can decide what the enemies
// look like, but they have to be cool"). Each is drawn round (0, 0), where
// its feet are, looking left.
import { INK, oval, shape, twinkle } from "./art.js";

const eyes = (ctx, spots, r, colour, hurt) => {
  for (const [x, y] of spots) {
    oval(ctx, x, y, r * 2, r * 2, colour.replace("1)", "0.28)"));
    if (hurt) shape(ctx, `M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`, null, 5);
    else { oval(ctx, x, y, r, r * 1.15, colour, 3); oval(ctx, x - r * 0.25, y, r * 0.35, r * 0.6, INK); }
  }
};

export const COOL = {
  // A moth with great glowing wings.
  moth(ctx, m, now, hurt) {
    const flap = 0.72 + Math.sin(now * 16 + m.spot.x) * 0.28, y = -58 + Math.sin(now * 4 + m.spot.x) * 9;
    ctx.translate(0, y);
    oval(ctx, 0, 0, 82, 58, "rgba(140,240,255,0.22)");
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s * flap, 1);
      shape(ctx, "M8 4 Q40 62 58 40 Q66 22 30 4 Z", hurt ? "#ffffff" : "#7a4fe0", 5);
      shape(ctx, "M6 -4 Q34 -66 74 -48 Q92 -20 62 8 Q34 18 6 4 Z", hurt ? "#ffffff" : "#38d6e8", 5);
      oval(ctx, 56, -24, 14, 13, "#ffe66b", 4);
      oval(ctx, 56, -24, 5, 6, INK);
      shape(ctx, "M14 -8 Q28 -34 44 -42 M16 0 Q34 0 50 4", null, 3.5, "#d6fbff");
      ctx.restore();
    }
    shape(ctx, "M-6 -26 Q-18 -50 -32 -48 M6 -26 Q18 -50 32 -48", null, 4);
    for (const s of [-1, 1]) oval(ctx, s * 33, -48, 5, 5, "#ffe66b", 3);
    oval(ctx, 0, 14, 12, 24, "#3b2a68", 5);
    oval(ctx, 0, -14, 19, 17, "#55409a", 5);
    eyes(ctx, [[-8, -15], [8, -15]], 6, "rgba(255,240,120,1)", hurt);
  },
  // A beetle knight in shiny armour, with a great horn.
  beetle(ctx, m, now, hurt) {
    const k = m.timer % 2.2, aiming = m.state === "chase" && k < 1;
    if (aiming) ctx.translate(Math.sin(now * 50) * 2.5, 0);
    if (m.state === "chase" && k > 1 && k < 1.8) {
      ctx.rotate(-0.12);
      shape(ctx, "M58 -20 H92 M60 -44 H104 M56 -66 H86", null, 6, "rgba(255,255,255,0.85)");
    }
    for (const x of [-30, -4, 24]) shape(ctx, `M${x} -14 l${-8 + Math.sin(now * 20 + x) * 5} 16`, null, 9);
    shape(ctx, "M-28 -12 Q-30 -78 18 -84 Q62 -76 60 -12 Q18 -2 -28 -12 Z", hurt ? "#ffffff" : "#1fa37c", 6);
    shape(ctx, "M20 -82 Q14 -44 24 -8", null, 5);
    shape(ctx, "M-10 -62 Q0 -74 12 -75", null, 7, "#8df0cf");
    for (const [x, y] of [[40, -52], [44, -26], [2, -30]]) oval(ctx, x, y, 6, 6, "#ffd23f", 3);
    // Helmet and horn.
    shape(ctx, "M-36 -54 Q-54 -78 -60 -112 Q-34 -98 -16 -66 Z", "#ffd23f", 6);
    shape(ctx, "M-58 -16 Q-66 -62 -30 -66 Q-4 -62 -6 -14 Q-32 -4 -58 -16 Z", hurt ? "#ffffff" : "#c7d2e6", 6);
    shape(ctx, "M-60 -46 H-10 V-28 H-60 Z", "#1d1636", 4);
    eyes(ctx, [[-46, -37], [-25, -37]], 5.5, "rgba(255,90,60,1)", hurt);
    shape(ctx, "M-44 -19 V-11 M-34 -18 V-9 M-24 -19 V-11", null, 4);
  },
  // A hooded flame spirit, swinging a lantern.
  wisp(ctx, m, now, hurt) {
    const w = Math.sin(now * 6 + m.spot.x), y = -14 + Math.sin(now * 3 + m.spot.x) * 7;
    ctx.translate(0, y);
    oval(ctx, 0, -44, 64, 66, "rgba(255,130,50,0.2)");
    shape(ctx, `M-36 -34 Q-44 -86 -4 ${-122 + w * 5} Q${16 + w * 8} -108 12 -96 Q44 -78 38 -30 Q42 -6 ${26 + w * 5} 6 Q18 -10 8 ${8 - w * 4} Q0 -10 -10 ${8 + w * 4} Q-20 -10 ${-28 + w * 4} 5 Q-42 -8 -36 -34 Z`, hurt ? "#ffffff" : "#f0642d", 6);
    shape(ctx, `M-24 -34 Q-28 -72 0 ${-92 + w * 4} Q28 -70 26 -32 Q20 -14 0 -16 Q-20 -14 -24 -34 Z`, "#2a1740", 4);
    eyes(ctx, [[-11, -48], [11, -48]], 7, "rgba(255,226,90,1)", hurt);
    shape(ctx, "M-13 -30 L-7 -25 L-1 -31 L5 -25 L12 -31", null, 4, "#ffe25a");
    shape(ctx, `M-36 -42 Q-56 -44 ${-58 + w * 4} -30`, null, 6);
    oval(ctx, -58 + w * 6, -14, 22, 24, "rgba(255,226,90,0.35)");
    shape(ctx, `M${-69 + w * 6} -26 h22 l3 24 h-28 Z`, "#ffe25a", 5);
  },
  // A small ice dragon, all spikes and wings.
  drake(ctx, m, now, hurt) {
    const hop = m.state === "chase" ? Math.max(0, Math.sin(m.timer * 5)) * 34 : 0, flap = Math.sin(now * 14 + m.spot.x) * 10;
    ctx.translate(0, -hop);
    for (const s of [-1, 1]) shape(ctx, `M${s * 22} -48 Q${s * 50} ${-98 + flap} ${s * 82} ${-88 + flap} Q${s * 74} ${-66 + flap} ${s * 78} ${-46 + flap} Q${s * 60} ${-52 + flap} ${s * 52} -34 Q${s * 40} -42 ${s * 22} -30 Z`, "#a9ecff", 5);
    shape(ctx, "M24 -18 Q62 -4 74 -34 L84 -20 Q70 14 20 -2 Z", hurt ? "#ffffff" : "#2f86d8", 5);
    for (const s of [-1, 1]) oval(ctx, s * 18, -5, 14, 9, "#2a6fb8", 5);
    oval(ctx, 0, -30, 31, 30, hurt ? "#ffffff" : "#3fa0ec", 6);
    oval(ctx, -3, -24, 18, 19, "#d8f6ff");
    for (const [x, h] of [[-20, 24], [0, 34], [20, 24]]) shape(ctx, `M${x - 9} -92 L${x + 2} ${-94 - h} L${x + 10} -90 Z`, "#eafcff", 5);
    shape(ctx, "M-38 -64 Q-38 -100 0 -100 Q36 -100 36 -66 Q34 -42 -2 -42 Q-36 -42 -38 -64 Z", hurt ? "#ffffff" : "#3fa0ec", 6);
    eyes(ctx, [[-17, -74], [12, -74]], 8, "rgba(255,244,130,1)", hurt);
    shape(ctx, "M-28 -92 L-8 -84 M24 -92 L4 -84", null, 5);
    shape(ctx, "M-26 -56 Q-2 -46 22 -56", null, 5);
    shape(ctx, "M-16 -53 l4 9 l5 -8 M4 -52 l5 8 l4 -9", "#ffffff", 3);
    if (m.state === "chase" && Math.sin(m.timer * 5) < 0) for (let i = 0; i < 3; i++) twinkle(ctx, -52 - i * 13, -54 + Math.sin(now * 8 + i) * 8, 8, "#dffaff");
  },
};

// Samo: a huge beast of bark and roots, crystal antlers, burning eyes, a mane
// of leaves from all four seasons, and great floating fists.
const MANE = ["#ff9ecb", "#58b851", "#f58a2e", "#bfe4fb"];
export function drawSamo(ctx, b, now) {
  const dizzy = b.state === "dizzy", hurt = b.state === "hurt", gone = b.state === "beaten", roar = b.state === "roar";
  const squash = b.state === "aim" ? 0.9 + Math.sin(now * 40) * 0.02 : dizzy ? 0.93 + Math.sin(now * 5) * 0.02 : 1 + Math.sin(now * 3) * 0.015;
  oval(ctx, b.x, b.y + 4, Math.max(40, 125 - b.z * 0.2), Math.max(14, 42 - b.z * 0.07), "rgba(20,10,30,0.4)");
  if (b.state === "leap") for (const r of [95, 140]) oval(ctx, b.to.x, b.to.y, r, r * 0.42, null, 6, "rgba(255,90,60,0.8)");
  ctx.save();
  const fade = gone ? Math.max(0, 1 - b.timer / 1.8) : 1;
  ctx.globalAlpha = fade;
  ctx.translate(b.x + (hurt ? Math.sin(now * 60) * 7 : 0), b.y - b.z);
  ctx.rotate(gone ? Math.sin(now * 20) * 0.08 : dizzy ? Math.sin(now * 4) * 0.05 : 0);
  ctx.scale(1.02 / squash, squash * (0.55 + 0.45 * fade));
  const bark = hurt ? "#ffffff" : "#5b3a52", dark = "#3a2340";
  // Crystal antlers.
  for (const s of [-1, 1]) {
    shape(ctx, `M${s * 40} -206 Q${s * 66} -262 ${s * 126} -274 M${s * 72} -246 Q${s * 74} -284 ${s * 58} -306 M${s * 98} -266 Q${s * 118} -296 ${s * 112} -318`, null, 24);
    shape(ctx, `M${s * 40} -206 Q${s * 66} -262 ${s * 126} -274 M${s * 72} -246 Q${s * 74} -284 ${s * 58} -306 M${s * 98} -266 Q${s * 118} -296 ${s * 112} -318`, null, 13, "#a07a5c");
    for (const [x, y] of [[132, -276], [56, -314], [112, -326]]) {
      oval(ctx, s * x, y, 26, 26, `rgba(120,240,255,${0.28 + Math.sin(now * 4 + x) * 0.12})`);
      shape(ctx, `M${s * x} ${y - 20} L${s * x + 12} ${y} L${s * x} ${y + 17} L${s * x - 12} ${y} Z`, "#7df0ff", 5);
    }
  }
  // Mane, then root legs and body.
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.92 + (i / 14) * 1.16), r = 118 + Math.sin(now * 3 + i) * 4;
    oval(ctx, Math.cos(a) * r, -118 + Math.sin(a) * r * 0.86, 32, 27, MANE[i % 4], 6);
  }
  for (const s of [-1, 1]) shape(ctx, `M${s * 22} -34 Q${s * 40} -8 ${s * 30} 4 H${s * 94} Q${s * 86} -20 ${s * 84} -50 Z`, dark, 7);
  shape(ctx, "M-104 -84 Q-112 -206 0 -212 Q112 -206 104 -84 Q94 -20 0 -18 Q-94 -20 -104 -84 Z", bark, 9);
  shape(ctx, "M-84 -70 Q-74 -44 -44 -36 M84 -70 Q74 -44 44 -36 M-14 -204 Q-20 -188 -8 -176 M20 -204 Q26 -190 18 -178", null, 6, dark);
  // Burning eyes under a heavy brow.
  for (const s of [-1, 1]) {
    oval(ctx, s * 44, -136, 46, 40, "rgba(255,120,30,0.3)");
    oval(ctx, s * 44, -134, 28, 25, "#22122e", 6);
    if (dizzy || gone) {
      ctx.beginPath();
      for (let t = 0; t < 11; t += 0.4) ctx.lineTo(s * 44 + Math.cos(t + now * 6) * t * 1.9, -134 + Math.sin(t + now * 6) * t * 1.7);
      ctx.lineWidth = 5; ctx.strokeStyle = "#ffe25a"; ctx.stroke();
    } else {
      oval(ctx, s * 44, -132, 19, 17, "#ffb52e");
      oval(ctx, s * 44, -132, 6, 14, "#c22a1c");
      shape(ctx, `M${s * 80} -172 L${s * 14} -146`, null, 15, dark);
    }
  }
  // Mouth: a wide jagged grin; round when it roars.
  if (roar || hurt) oval(ctx, 0, -72, 42, 26 + Math.sin(now * 22) * 4, "#22122e", 7);
  else shape(ctx, dizzy || gone ? "M-46 -66 Q-24 -84 0 -68 Q24 -52 46 -70" : "M-62 -92 Q0 -66 62 -92 Q50 -44 0 -42 Q-50 -44 -62 -92 Z", dizzy || gone ? null : "#22122e", 7);
  if (!dizzy && !gone && !hurt) shape(ctx, roar ? "M-26 -88 l8 15 l9 -18 M9 -91 l9 18 l8 -15" : "M-48 -86 l10 20 l12 -14 l12 18 l14 -18 l14 18 l12 -18 l12 14 l10 -20", "#fff6dc", 4);
  // Floating fists.
  for (const s of [-1, 1]) {
    const lift = roar ? -110 : b.state === "leap" ? -90 : dizzy ? 24 : b.state === "aim" ? -40 : 0, x = s * 158, y = -62 + lift + Math.sin(now * 3 + s) * 8;
    shape(ctx, `M${x - 38} ${y - 10} Q${x - 40} ${y - 44} ${x} ${y - 44} Q${x + 40} ${y - 44} ${x + 38} ${y - 6} Q${x + 34} ${y + 32} ${x} ${y + 32} Q${x - 36} ${y + 32} ${x - 38} ${y - 10} Z`, bark, 8);
    shape(ctx, `M${x - 16} ${y + 8} V${y + 28} M${x + 2} ${y + 8} V${y + 30} M${x + 20} ${y + 6} V${y + 26}`, null, 5, dark);
    oval(ctx, x, y - 20, 12, 10, "#7df0ff", 4);
  }
  ctx.restore();
  // Stars round its head: bonk it now!
  if (dizzy) for (let i = 0; i < 6; i++) twinkle(ctx, b.x + Math.cos(now * 3 + i * 1.05) * 140, b.y - 250 + Math.sin(now * 3 + i * 1.05) * 36, 24, i % 2 ? "#ffe14a" : "#ffffff");
  if (gone) for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = b.timer * (90 + (i % 5) * 46);
    oval(ctx, b.x + Math.cos(a) * r, b.y - 120 + Math.sin(a) * r * 0.8, 17, 10, MANE[i % 4], 4);
  }
}
