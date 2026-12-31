// Every enemy, and Samo, Squay, and Braino (Charlie: "you can decide what the enemies
// look like, but they have to be cool"). Each is drawn round (0, 0), where
// its feet are, looking left.
import { INK, oval, shape, shadow, twinkle } from "./art.js";

const eyes = (ctx, spots, r, colour, hurt) => {
  for (const [x, y] of spots) {
    oval(ctx, x, y, r * 1.6, r * 1.7, colour.replace("1)", "0.16)"));
    if (hurt) shape(ctx, `M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`, null, 5);
    else { oval(ctx, x, y, r, r * 1.15, colour, 3); oval(ctx, x - r * 0.25, y, r * 0.35, r * 0.6, INK); }
  }
};

const STAR = "M" + Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 36 : 60, a = (i * Math.PI) / 5 - Math.PI / 2; return `${(Math.cos(a) * r).toFixed(1)} ${(-42 + Math.sin(a) * r).toFixed(1)}`; }).join(" L") + " Z";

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
  // The thorn beast from the start: long glowing thorns and a snaggle grin.
  burr(ctx, m, now, hurt) {
    ctx.translate(0, m.state === "chase" ? -Math.abs(Math.sin(now * 9 + m.spot.x)) * 13 : 0);
    for (const s of [-1, 1]) shape(ctx, `M${s * 8} -8 L${s * 14} 2 H${s * 32} L${s * 26} -14 Z`, "#2b1a4a", 5);
    for (let i = 0; i < 13; i++) {
      const a = Math.PI * 0.86 + (i / 12) * Math.PI * 1.28, far = (i % 2 ? 62 : 74) + Math.sin(now * 5 + i) * 2, c = Math.cos(a), n = Math.sin(a);
      shape(ctx, `M${c * 34 - n * 10} ${-42 + n * 32 + c * 10} L${c * far} ${-42 + n * far} L${c * 34 + n * 10} ${-42 + n * 32 - c * 10} Z`, i % 2 ? "#5b35a8" : "#8d4fe0", 4);
      oval(ctx, c * far, -42 + n * far, 5, 5, "#8dff9a", 2);
    }
    oval(ctx, 0, -42, 42, 40, hurt ? "#ffffff" : "#4a2a8f", 6);
    shape(ctx, "M-28 -62 Q-14 -74 4 -74", null, 6, "#8d66dd");
    eyes(ctx, [[-19, -46], [9, -46]], 8, "rgba(140,255,120,1)", hurt);
    shape(ctx, "M-36 -64 L-10 -56 M24 -64 L1 -56", null, 6);
    shape(ctx, "M-27 -26 Q-5 -34 18 -26 Q14 -12 -4 -12 Q-22 -12 -27 -26 Z", "#1d1030", 4);
    shape(ctx, "M-22 -27 l5 9 l6 -11 M2 -30 l5 11 l6 -8", "#ffffff", 3);
  },
  // Square: a riveted steel robot with a glowing visor.
  square(ctx, m, now, hurt) {
    const step = m.state === "chase" ? Math.sin(now * 12 + m.spot.x) : 0;
    for (const s of [-1, 1]) shape(ctx, `M${s * 12} -12 H${s * 36} V${-Math.max(0, step * s) * 9} H${s * 12} Z`, "#39435f", 5);
    for (const s of [-1, 1]) {
      shape(ctx, `M${s * 44} -52 L${s * 60} ${-38 + step * s * 7}`, null, 13);
      oval(ctx, s * 62, -27 + step * s * 7, 14, 14, "#ffb52e", 5);
    }
    shape(ctx, "M0 -90 V-112", null, 7);
    oval(ctx, 0, -116, 15 + Math.sin(now * 9) * 3, 15, "rgba(125,240,255,0.4)");
    oval(ctx, 0, -116, 8, 8, "#7df0ff", 4);
    shape(ctx, "M-44 -80 L-34 -92 H34 L44 -80 V-20 L34 -8 H-34 L-44 -20 Z", hurt ? "#ffffff" : "#3a78d8", 6);
    shape(ctx, "M-34 -83 L-28 -87 H12", null, 6, "#9cc6ff");
    for (const [x, y] of [[-35, -24], [35, -24], [35, -76]]) oval(ctx, x, y, 4, 4, "#cfe2ff", 2);
    shape(ctx, "M-38 -66 H30 V-42 H-38 Z", "#12142b", 5);
    eyes(ctx, [[-22, -54], [10, -54]], 7, "rgba(255,80,70,1)", hurt);
    for (let i = 0; i < 5; i++) shape(ctx, `M${-22 + i * 11} -24 V${-24 - 5 - Math.abs(Math.sin(now * 10 + i)) * 7}`, null, 6, "#7df0ff");
  },
  // Triangle: a floating crystal, with splinters flying round it.
  triangle(ctx, m, now, hurt) {
    ctx.translate(0, -12 + Math.sin(now * 4 + m.spot.x) * 7);
    const bit = (i) => { const a = now * 2.4 + i * 1.57; shape(ctx, `M${Math.cos(a) * 66} ${-46 + Math.sin(a) * 20 - 14} l8 14 l-8 12 l-8 -12 Z`, "#ffe08a", 4); };
    for (let i = 0; i < 4; i++) if (Math.sin(now * 2.4 + i * 1.57) < 0) bit(i);
    oval(ctx, 0, -46, 66, 64, "rgba(255,160,50,0.22)");
    shape(ctx, "M0 -118 L52 -18 L0 4 L-52 -18 Z", hurt ? "#ffffff" : "#ff8a2a", 6);
    if (!hurt) { shape(ctx, "M0 -114 L-48 -19 L-6 -28 Z", "#ffb75c"); shape(ctx, "M0 -114 L48 -19 L16 -25 Z", "#d9601a"); shape(ctx, "M0 -118 L52 -18 L0 4 L-52 -18 Z M-52 -18 L0 -30 L52 -18 M0 -30 V4", null, 5); }
    eyes(ctx, [[-14, -52], [10, -52]], 7, "rgba(255,250,170,1)", hurt);
    shape(ctx, "M-28 -70 L-8 -62 M24 -70 L4 -62", null, 5);
    for (let i = 0; i < 4; i++) if (Math.sin(now * 2.4 + i * 1.57) >= 0) bit(i);
  },
  // Star: a blazing comet, fire streaming out behind.
  star(ctx, m, now, hurt) {
    ctx.translate(0, -14 + Math.sin(now * 5 + m.spot.x) * 6);
    const w = Math.sin(now * 13), u = Math.cos(now * 11);
    shape(ctx, `M4 -88 Q58 ${-92 + w * 6} ${108 + w * 7} -76 Q74 -64 ${116 + u * 8} -46 Q74 -36 ${98 - w * 7} -12 Q48 -4 4 -8 Z`, "#ff6a2a", 5);
    shape(ctx, `M4 -74 Q48 -74 ${78 + u * 6} -60 Q56 -48 ${82 + w * 6} -40 Q48 -22 4 -20 Z`, "#ffc23a");
    shape(ctx, STAR, hurt ? "#ffffff" : "#ffe04a", 6);
    shape(ctx, "M-4 -84 L-12 -64 L-32 -61", null, 6, "#fff7c4");
    eyes(ctx, [[-17, -47], [10, -47]], 7.5, "rgba(255,110,60,1)", hurt);
    shape(ctx, "M-32 -64 L-9 -56 M24 -64 L2 -56", null, 5);
    shape(ctx, "M-20 -28 Q-4 -18 14 -30 Q8 -14 -5 -15 Q-16 -16 -20 -28 Z", "#8a2a12", 4);
  },
  // Blob: see-through slime, with bubbles and somebody's lost key inside.
  blob(ctx, m, now, hurt) {
    const k = Math.sin(now * 6 + m.spot.x) * 0.08;
    ctx.scale(1 + k, 1 - k);
    shape(ctx, "M-58 0 Q-66 -20 -46 -40 Q-44 -92 0 -94 Q46 -92 48 -40 Q66 -20 58 0 Q42 9 26 1 Q8 10 -8 2 Q-28 10 -58 0 Z", hurt ? "#ffffff" : "rgba(255,70,170,0.82)", 6);
    if (!hurt) {
      shape(ctx, "M-32 -46 Q-32 -78 -6 -82", null, 8, "#ffc4e6");
      for (let i = 0; i < 5; i++) { const f = (now * 0.35 + i * 0.21) % 1; oval(ctx, -28 + i * 15 + Math.sin(now * 3 + i) * 4, -8 - f * 62, 5 + (i % 3) * 2, 5 + (i % 3) * 2, "rgba(255,225,245,0.75)", 2); }
      oval(ctx, 26, -26, 6, 6, null, 4, "#ffe04a"); shape(ctx, "M32 -26 H46 M42 -26 v6", null, 4, "#ffe04a");
    }
    for (const [x, h] of [[-26, 15], [2, 22], [27, 14]]) { shape(ctx, `M${x - 6} -84 Q${x} ${-96 - h} ${x + 6} -84`, null, 5); oval(ctx, x, -93 - h, 6, 6, "#c6ff5a", 3); }
    eyes(ctx, [[-20, -54], [10, -54]], 9, "rgba(198,255,90,1)", hurt);
    shape(ctx, "M-32 -32 Q-6 -20 22 -34 Q18 -8 -5 -8 Q-28 -10 -32 -32 Z", "#5e0f45", 5);
    shape(ctx, "M-24 -30 l5 9 l7 -7 M4 -27 l6 8 l5 -11", "#ffffff", 3);
  },
  // An empty suit of armour, held up by blue fire.
  knight(ctx, m, now, hurt) {
    const w = Math.sin(now * 8 + m.spot.x);
    shape(ctx, `M-20 -30 Q-26 -6 ${-10 + w * 5} 4 Q-4 -8 ${3 - w * 4} 8 Q8 -6 ${17 + w * 4} 1 Q24 -12 20 -30 Z`, "#49c8ff", 5);
    ctx.translate(0, -10 + Math.sin(now * 3.5 + m.spot.x) * 5);
    // Sword arm behind, then plume, body, helmet, and shield.
    ctx.save();
    ctx.translate(32, -54); ctx.rotate(0.35 + (m.state === "chase" ? Math.sin(now * 6) * 0.35 : 0));
    shape(ctx, "M-6 -8 L-4 -76 L3 -90 L10 -76 L8 -8 Z", "#dbe9ff", 5); shape(ctx, "M-14 -8 H16", null, 9, "#ffd23f");
    ctx.restore();
    shape(ctx, `M4 -106 Q${26 + w * 4} -146 ${54 + w * 6} -116 Q42 -112 38 -92 Q22 -102 8 -94 Z`, "#e23b54", 5);
    shape(ctx, "M-30 -66 Q0 -78 32 -66 L24 -24 Q0 -14 -22 -24 Z", hurt ? "#ffffff" : "#5d6a8c", 6);
    shape(ctx, "M2 -66 V-22 M-24 -46 Q2 -38 28 -46", null, 4);
    shape(ctx, "M-30 -70 Q-34 -112 0 -114 Q32 -112 28 -70 Q0 -60 -30 -70 Z", hurt ? "#ffffff" : "#8796bb", 6);
    shape(ctx, "M-31 -94 H14 L8 -78 H-29 Z", "#0f1024", 4);
    eyes(ctx, [[-20, -86], [0, -86]], 5.5, "rgba(120,230,255,1)", hurt);
    shape(ctx, "M-58 -66 Q-38 -76 -18 -66 Q-16 -30 -38 -16 Q-60 -30 -58 -66 Z", "#4338a8", 6);
    twinkle(ctx, -38, -46, 15, "#ffd23f");
  },
  // A great floating eye with trailing tendrils.
  eye(ctx, m, now, hurt) {
    ctx.translate(0, -24 + Math.sin(now * 3 + m.spot.x) * 9);
    for (let i = 0; i < 6; i++) { const x = -26 + i * 11, w = Math.sin(now * 5 + i) * 9; shape(ctx, `M${x} -20 Q${x + w} 2 ${x - w} ${18 + (i % 2) * 9}`, null, 11); shape(ctx, `M${x} -20 Q${x + w} 2 ${x - w} ${18 + (i % 2) * 9}`, null, 5, "#48e0b0"); }
    oval(ctx, 0, -48, 45, 43, hurt ? "#ffffff" : "#14806e", 6);
    for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.47; shape(ctx, `M${Math.cos(a) * 42 - 6} ${-48 + Math.sin(a) * 40} L${Math.cos(a) * 66} ${-48 + Math.sin(a) * 62} L${Math.cos(a) * 42 + 7} ${-48 + Math.sin(a) * 40} Z`, "#48e0b0", 4); }
    oval(ctx, -5, -46, 32, 29, "#fffbe0", 5);
    if (hurt) { shape(ctx, "M-28 -46 H18", null, 7); return; }
    const p = Math.sin(now * 2 + m.spot.x) * 4;
    oval(ctx, -13 + p, -46, 18, 18, "#ff5a8a", 4);
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + now; shape(ctx, `M${-13 + p + Math.cos(a) * 9} ${-46 + Math.sin(a) * 9} L${-13 + p + Math.cos(a) * 15} ${-46 + Math.sin(a) * 15}`, null, 3, "#ffd23f"); }
    oval(ctx, -13 + p, -46, 6, 11, INK);
    oval(ctx, -19 + p, -53, 4, 4, "#ffffff");
    if (Math.sin(now * 1.7 + m.spot.x) > 0.97) oval(ctx, -5, -46, 32, 29, "#14806e", 5);
  },
  // A stone gargoyle, hot lava showing through the cracks.
  gargoyle(ctx, m, now, hurt) {
    const hop = m.state === "chase" ? Math.max(0, Math.sin(m.timer * 3.6)) * 52 : 0, flap = Math.sin(now * 9) * (hop ? 13 : 3), hot = 0.65 + Math.sin(now * 5) * 0.3;
    ctx.translate(0, -hop);
    for (const s of [-1, 1]) shape(ctx, `M${s * 24} -58 Q${s * 46} ${-112 + flap} ${s * 90} ${-108 + flap} L${s * 80} ${-82 + flap} L${s * 88} ${-58 + flap} L${s * 68} ${-52 + flap} L${s * 62} ${-30 + flap} Q${s * 42} -34 ${s * 24} -26 Z`, "#565b73", 6);
    for (const s of [-1, 1]) shape(ctx, `M${s * 8} -14 L${s * 10} 2 H${s * 38} L${s * 32} -20 Z`, "#565b73", 5);
    shape(ctx, "M-34 -58 Q0 -72 34 -58 Q42 -22 24 -8 Q0 0 -24 -8 Q-42 -22 -34 -58 Z", hurt ? "#ffffff" : "#7d839e", 6);
    shape(ctx, "M-6 -48 L4 -36 L-7 -26 L3 -12 M4 -36 L19 -32", null, 5, `rgba(255,120,40,${hot})`);
    for (const s of [-1, 1]) shape(ctx, `M${s * 20} -96 Q${s * 44} -104 ${s * 40} -134 Q${s * 20} -124 ${s * 8} -102 Z`, "#cfd3e2", 5);
    shape(ctx, "M-34 -78 Q-34 -108 0 -108 Q34 -108 32 -76 Q26 -52 -2 -52 Q-30 -54 -34 -78 Z", hurt ? "#ffffff" : "#7d839e", 6);
    eyes(ctx, [[-17, -83], [10, -83]], 7, "rgba(255,130,40,1)", hurt);
    shape(ctx, "M-34 -98 L-6 -90 M28 -98 L-1 -90", null, 7);
    shape(ctx, "M-22 -66 Q-3 -72 16 -66", null, 5);
    shape(ctx, "M-17 -67 l3 -10 l5 9 M4 -69 l5 -9 l3 11", "#ffffff", 3);
  },
  // A panther made of shadow and violet fire.
  cat(ctx, m, now, hurt) {
    const k = m.timer % 1.7, on = m.state === "chase", dash = on && k > 0.8 && k < 1.35, low = on && k <= 0.8, run = dash ? Math.sin(now * 30) * 17 : 0;
    if (low) ctx.translate(Math.sin(now * 46) * 2, 7);
    if (dash) for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.32 / i; oval(ctx, i * 36, -36, 48, 21, "#a05cff"); } ctx.globalAlpha = 1;
    const w = Math.sin(now * 7);
    shape(ctx, `M44 -42 Q84 -44 ${82 + w * 6} ${-88 + w * 4}`, null, 15); shape(ctx, `M44 -42 Q84 -44 ${82 + w * 6} ${-88 + w * 4}`, null, 7, "#3a2468");
    shape(ctx, `M${84 + w * 6} ${-82 + w * 4} q-14 -16 2 -32 q16 16 -2 32 Z`, "#c084ff", 4);
    for (const [x, s] of [[-22, 1], [-6, -1], [28, 1], [42, -1]]) shape(ctx, `M${x} -26 L${x - 5 + run * s} -2`, null, 14, s > 0 ? "#2a1a4c" : "#1a1032");
    shape(ctx, "M-34 -52 Q8 -66 48 -52 Q60 -32 44 -20 Q4 -12 -30 -20 Z", hurt ? "#ffffff" : "#2a1a4c", 5);
    for (let i = 0; i < 6; i++) shape(ctx, `M${-26 + i * 14} -52 Q${-18 + i * 14 + w * 4} ${-84 - (i % 2) * 10} ${-4 + i * 14 + w * 5} ${-80 - (i % 2) * 10} Q${-10 + i * 14} -64 ${-12 + i * 14} -52 Z`, i % 2 ? "#a05cff" : "#d49bff", 3);
    shape(ctx, "M-62 -72 L-56 -100 L-40 -80 H-28 L-12 -100 L-8 -70 Q-4 -40 -36 -38 Q-66 -42 -62 -72 Z", hurt ? "#ffffff" : "#2a1a4c", 5);
    eyes(ctx, [[-48, -65], [-24, -65]], 7, "rgba(120,255,190,1)", hurt);
    shape(ctx, "M-46 -51 L-36 -47 L-26 -51 M-43 -49 l3 8 l4 -7 l4 7 l3 -8", "#ffffff", 3);
  },
  // A bat that flies the wrong way up, wings glowing.
  bat(ctx, m, now, hurt) {
    const k = m.timer % 1.6, dash = m.state === "chase" && k > 0.7 && k < 1.3, flap = Math.sin(now * (dash ? 26 : 12) + m.spot.x) * 20;
    if (dash) for (let i = 1; i < 4; i++) { ctx.globalAlpha = 0.3 / i; oval(ctx, i * 34, -56, 44, 26, "#ff6ad5"); } ctx.globalAlpha = 1;
    ctx.translate(0, -112 + Math.sin(now * 4 + m.spot.x) * 8); ctx.scale(1, -1);
    for (const s of [-1, 1]) {
      shape(ctx, `M${s * 18} -66 Q${s * 50} ${-112 + flap} ${s * 94} ${-88 + flap} Q${s * 82} ${-66 + flap} ${s * 86} ${-40 + flap} Q${s * 68} ${-54 + flap * 0.6} ${s * 58} ${-28 + flap * 0.5} Q${s * 42} -46 ${s * 18} -30 Z`, hurt ? "#ffffff" : "#3b2a8c", 5);
      shape(ctx, `M${s * 26} -60 Q${s * 50} ${-92 + flap} ${s * 78} ${-78 + flap} M${s * 26} -52 L${s * 70} ${-56 + flap * 0.8} M${s * 26} -44 L${s * 54} ${-40 + flap * 0.5}`, null, 5, "#ff6ad5");
    }
    for (const s of [-1, 1]) shape(ctx, `M${s * 6} -78 L${s * 26} -112 L${s * 32} -66 Z`, "#3b2a8c", 5), shape(ctx, `M${s * 13} -80 L${s * 24} -99 L${s * 26} -72 Z`, "#ff6ad5");
    oval(ctx, 0, -52, 34, 36, hurt ? "#ffffff" : "#5140b8", 6);
    oval(ctx, -4, -34, 18, 14, "#8f7fe8");
    eyes(ctx, [[-17, -60], [9, -60]], 8, "rgba(255,226,90,1)", hurt);
    shape(ctx, "M-20 -44 Q-4 -34 14 -44", null, 5);
    shape(ctx, "M-14 -42 l4 11 l5 -9 M3 -39 l4 9 l4 -11", "#ffffff", 3);
  },
  // A jellyfish on its head, sparks jumping between its tentacles.
  jelly(ctx, m, now, hurt) {
    ctx.translate(0, -6 + Math.sin(now * 3 + m.spot.x) * 7);
    oval(ctx, 0, -50, 74, 70, "rgba(90,240,255,0.18)");
    for (let i = 0; i < 6; i++) {
      const x = -30 + i * 12, w = Math.sin(now * 5 + i * 1.2) * 12, d = `M${x} -46 Q${x * 1.3 - w} -78 ${x * 1.7 + w} ${-108 - (i % 2) * 12}`;
      shape(ctx, d, null, 12); shape(ctx, d, null, 6, i % 2 ? "#ff8ad8" : "#7df0ff");
      oval(ctx, x * 1.7 + w, -110 - (i % 2) * 12, 7, 7, "#fff39a", 3);
    }
    if (Math.sin(now * 14 + m.spot.x) > 0) shape(ctx, "M-44 -112 l16 12 l6 -14 l16 16 l10 -16 l14 14 l12 -12 l14 6", null, 5, "#fff39a");
    shape(ctx, "M-50 -50 Q-54 2 0 4 Q54 2 50 -50 Q38 -40 25 -50 Q12 -40 0 -50 Q-12 -40 -25 -50 Q-38 -40 -50 -50 Z", hurt ? "#ffffff" : "#26a6d9", 6);
    shape(ctx, "M36 -34 Q36 -14 18 -7", null, 7, "#a8ecff");
    eyes(ctx, [[-22, -26], [6, -26]], 8, "rgba(255,243,154,1)", hurt);
    shape(ctx, "M-18 -9 Q-8 -14 4 -9", null, 5);
  },
  // A ninja walking on its hands, feet kicking in the air.
  ninja(ctx, m, now, hurt) {
    const hop = m.state === "chase" ? Math.max(0, Math.sin(m.timer * 4.2)) * 34 : 0, k = Math.sin(now * 11 + m.spot.x) * (hop ? 13 : 5), w = Math.sin(now * 7) * 7;
    ctx.translate(0, -hop);
    shape(ctx, `M24 -30 Q58 ${-26 + w} 84 ${-46 + w} L80 ${-26 + w} L92 ${-14 + w} Q54 ${-8 - w} 22 -20 Z`, "#ff4a5e", 5);
    for (const s of [-1, 1]) {
      const leg = `M${s * 10} -84 Q${s * 26} -106 ${s * 18 + s * k} -126`;
      shape(ctx, leg, null, 21); shape(ctx, leg, null, 11, "#2c3360");
      shape(ctx, `M${s * 18 + s * k - 9} -122 h18 q4 -20 -14 -20 h-14 q-6 12 10 20 Z`, "#ffd23f", 5);
      const arm = `M${s * 20} -66 Q${s * 52} -48 ${s * 40} -6`;
      shape(ctx, arm, null, 21); shape(ctx, arm, null, 11, "#3d4788");
      oval(ctx, s * 41, -3, 13, 9, "#f0b88a", 5);
    }
    ctx.save(); ctx.rotate(0.5); shape(ctx, "M-9 -118 h10 v66 h-10 Z", "#cfe2ff", 4); shape(ctx, "M-20 -56 h32", null, 8, "#ffd23f"); ctx.restore();
    shape(ctx, "M-24 -92 H24 L28 -48 H-28 Z", hurt ? "#ffffff" : "#3d4788", 6);
    shape(ctx, "M-26 -76 H26", null, 9, "#ff4a5e");
    oval(ctx, 0, -30, 34, 27, hurt ? "#ffffff" : "#2c3360", 6);
    shape(ctx, "M-33 -36 Q-4 -28 28 -38 L26 -18 Q-4 -10 -30 -18 Z", "#f0b88a", 4);
    eyes(ctx, [[-18, -26], [6, -26]], 6.5, "rgba(140,255,240,1)", hurt);
    shape(ctx, "M-30 -14 L-8 -19 M20 -14 L-2 -19", null, 5);
  },
  // A spinning top, humming round on its point.
  top(ctx, m, now, hurt) {
    ctx.rotate(Math.sin(now * 5 + m.spot.x) * 0.13);
    const y = -58, spin = now * 9;
    for (let i = 0; i < 3; i++) oval(ctx, 0, -2 - i * 3, 34 + i * 15 + Math.sin(now * 20 + i) * 3, 9 + i * 4, null, 3, "rgba(255,220,90,0.55)");
    shape(ctx, "M0 -118 V-92", null, 13); shape(ctx, "M0 -118 V-92", null, 5, "#ffd23f"); oval(ctx, 0, -120, 10, 9, "#ffd23f", 5);
    const body = `M-56 ${y - 12} Q-46 -96 0 -98 Q46 -96 56 ${y - 12} Q44 -22 0 2 Q-44 -22 -56 ${y - 12} Z`;
    shape(ctx, body, hurt ? "#ffffff" : "#e8456b", 6);
    if (!hurt) {
      ctx.save(); ctx.clip(new Path2D(body));
      for (let i = 0; i < 6; i++) { const a = (spin + i * 1.047) % 6.283; if (Math.cos(a) > -0.1) { const x = Math.sin(a) * 58; shape(ctx, `M0 -100 Q${x * 1.1} -70 ${x} -52 Q${x * 0.8} -24 0 2`, null, 11 * Math.cos(a) + 3, i % 2 ? "#ffd23f" : "#ff8fb0"); } }
      ctx.restore();
      shape(ctx, body, null, 6);
    }
    for (const s of [-1, 1]) { const x = Math.cos(spin * 0.6) * 74 * s, z = Math.sin(spin * 0.6) * s; if (z > -0.3) shape(ctx, `M${x} -70 l9 12 l-9 12 l-9 -12 Z`, "#eafcff", 4); }
    shape(ctx, "M-40 -76 H34 L28 -48 H-34 Z", "#1d1030", 5);
    eyes(ctx, [[-20, -62], [8, -62]], 7.5, "rgba(120,240,255,1)", hurt);
  },
};

// Braino: "a big brain with only a body and legs and arms, and he also has
// blue eyes, and he can bonk you with his brain" (Charlie).
export function drawBraino(ctx, b, now) {
  const { state, timer } = b, dizzy = state === "dizzy", hurt = state === "hurt", gone = state === "beaten", hands = state === "hands", aim = state === "aim", up = state === "leap";
  const k = up ? Math.min(1, timer / 0.95) : 0, over = state === "flipped" ? Math.PI * (1 - Math.max(0, (timer - 0.35) / 0.25)) : Math.PI * k * k;
  shadow(ctx, b.x, b.y + 6, 118 - b.z * 0.2);
  // Where its brain will land.
  if (up && b.to) { oval(ctx, b.to.x, b.to.y, 150, 105, "rgba(255,110,170,0.22)", 5, "#ff6eaa"); oval(ctx, b.to.x, b.to.y, 150 * (1 - k), 105 * (1 - k), null, 5, "#ffffff"); }
  if (state === "flipped" && timer < 0.4) for (let i = 0; i < 12; i++) { const a = i * 0.524, r = 100 + timer * 260; shape(ctx, `M${b.x + Math.cos(a) * r} ${b.y + Math.sin(a) * r * 0.5} l${Math.cos(a) * 34} ${Math.sin(a) * 17}`, null, 8, "#ffffff"); }
  ctx.save();
  const fade = gone ? Math.max(0, 1 - timer / 1.8) : 1, sway = Math.sin(now * 3);
  ctx.globalAlpha = fade;
  ctx.translate(b.x + (hurt ? Math.sin(now * 60) * 7 : aim ? Math.sin(now * 40) * 2 : 0), b.y - b.z + (aim ? 10 : 0));
  ctx.translate(0, -140); ctx.rotate(over + (gone ? now * 3 : dizzy ? Math.sin(now * 4) * 0.07 : 0)); ctx.translate(0, 140);
  ctx.scale(0.5 + 0.5 * fade, (0.5 + 0.5 * fade) * (aim ? 0.95 : 1));
  const limb = (d, wide, c) => { shape(ctx, d, null, wide + 14); shape(ctx, d, null, wide, c); };
  // Legs and big boots.
  for (const s of [-1, 1]) {
    const kick = up ? Math.sin(now * 20) * 14 * s : 0;
    limb(`M${s * 24} -74 Q${s * 42} -44 ${s * 40 + kick} -16`, 17, "#4a62d8");
    shape(ctx, `M${s * 40 + kick - 25} 4 Q${s * 40 + kick - 34 + s * 6} -26 ${s * 40 + kick} -26 Q${s * 40 + kick + 34 + s * 6} -26 ${s * 40 + kick + 25} 4 Z`, "#ffd23f", 7);
  }
  // Body, with a bolt on its front.
  shape(ctx, "M-52 -142 H52 L40 -66 Q0 -50 -40 -66 Z", hurt ? "#ffffff" : "#5f7bff", 8);
  shape(ctx, "M8 -134 L-18 -100 H-2 L-9 -70 L19 -106 H3 Z", "#ffe25a", 5);
  // Arms: down through the floor while the hands are out.
  for (const s of [-1, 1]) {
    const [ex, ey, hx, hy] = hands ? [96, -112, 104, -8] : dizzy || gone ? [80, -96, 92, -52] : up || state === "roar" ? [110, -140, 134, -196 + sway * 6] : [112, -122, 116, -76 + sway * 7 * s];
    limb(`M${s * 46} -128 Q${s * ex} ${ey} ${s * hx} ${hy}`, 17, "#ff8fb8");
    if (hands) oval(ctx, s * hx, 2, 36, 15, "#3a1a5e", 6, "#c084ff");
    else { oval(ctx, s * hx, hy, 23, 21, "#ff8fb8", 7); for (const f of [-1, 0, 1]) oval(ctx, s * hx + f * 14, hy - 18, 8, 11, "#ff8fb8", 5); }
  }
  // The brain: lobes all round, folds, and thoughts crackling over it.
  const pulse = 1 + Math.sin(now * (aim ? 16 : 4)) * (aim ? 0.035 : 0.015), pink = hurt ? "#ffffff" : "#ff9cc2";
  ctx.translate(0, -214); ctx.scale(pulse, pulse);
  if (aim || hands || up) oval(ctx, 0, 0, 190, 140, `rgba(110,190,255,${0.2 + Math.sin(now * 18) * 0.08})`);
  const lobes = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2 + 0.24; return [Math.cos(a) * 98, Math.sin(a) * 62, 38 + (i % 3) * 4]; });
  for (const [x, y, r] of lobes) oval(ctx, x, y, r, r * 0.92, pink, 16);
  for (const [x, y, r] of lobes) oval(ctx, x, y, r, r * 0.92, pink);
  oval(ctx, 0, 0, 104, 74, pink);
  if (!hurt) {
    for (const [d, wide] of [["M0 -96 Q-12 -76 2 -56 Q10 -44 0 -34", 8], ["M-104 -34 Q-78 -52 -62 -30 M-84 -68 Q-58 -84 -48 -58 Q-40 -44 -22 -54 M-34 -88 Q-22 -78 -26 -68", 7], ["M104 -34 Q78 -52 62 -30 M84 -68 Q58 -84 48 -58 Q40 -44 22 -54 M34 -88 Q22 -78 26 -68", 7], ["M-122 8 Q-100 2 -96 22 M122 8 Q100 2 96 22 M-100 52 Q-84 38 -70 54 M100 52 Q84 38 70 54", 7]]) shape(ctx, d, null, wide, "#d9578f");
    shape(ctx, "M-116 -26 Q-100 -66 -66 -84", null, 9, "#ffd3e4");
  }
  // Its great blue eyes.
  for (const s of [-1, 1]) {
    const x = s * 40, y = -2;
    oval(ctx, x, y, 34, 33, "#ffffff", 7);
    if (dizzy || gone) { ctx.beginPath(); for (let t = 0; t < 13; t += 0.4) ctx.lineTo(x + Math.cos(t + now * 6) * t * 1.8, y + Math.sin(t + now * 6) * t * 1.8); ctx.lineWidth = 6; ctx.strokeStyle = "#2f8bff"; ctx.stroke(); }
    else if (hurt) shape(ctx, `M${x + s * 18} ${y - 15} L${x - s * 12} ${y} L${x + s * 18} ${y + 15}`, null, 8);
    else {
      const lx = Math.sin(now * 1.4) * 6;
      oval(ctx, x + lx, y + 4, 23, 23, "#2f8bff", 5); oval(ctx, x + lx, y + 4, 11, 12, INK); oval(ctx, x + lx - 8, y - 5, 6, 6, "#ffffff");
      shape(ctx, `M${s * 78} -44 L${s * 12} -26`, null, 13);
    }
  }
  if (dizzy || gone) shape(ctx, "M-30 54 Q-15 40 0 52 Q15 64 30 50", null, 7);
  else if (hurt || state === "roar") oval(ctx, 0, 54, 26, 15 + Math.sin(now * 22) * 4, "#6b1140", 6);
  else { shape(ctx, "M-42 42 Q0 60 42 42 Q28 76 0 76 Q-28 76 -42 42 Z", "#6b1140", 6); shape(ctx, "M-26 49 h52 l-4 10 h-44 Z", "#ffffff", 3); }
  if ((aim || hands || up) && Math.sin(now * 23) > -0.3) for (const s of [-1, 1]) shape(ctx, `M${s * 70} -112 l${s * 14} -18 l${s * 4} 16 l${s * 18} -20`, null, 7, "#7fd4ff");
  ctx.restore();
  if (dizzy) for (let i = 0; i < 6; i++) twinkle(ctx, b.x + Math.cos(now * 3 + i * 1.05) * 140, b.y - 330 + Math.sin(now * 3 + i * 1.05) * 32, 24, i % 2 ? "#ffe14a" : "#ffffff");
  if (gone) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = timer * (90 + (i % 5) * 46); twinkle(ctx, b.x + Math.cos(a) * r, b.y - 170 + Math.sin(a) * r * 0.8, 22, i % 2 ? "#ff9cc2" : "#7fd4ff"); }
}

// Squay: a sea-witch of a beast in a coral crown, floating on a skirt of
// tentacles, with a third eye, and two great ghostly hands.
export function drawSquay(ctx, b, now) {
  const dizzy = b.state === "dizzy", hurt = b.state === "hurt", gone = b.state === "beaten", roar = b.state === "roar", busy = b.state === "call" || b.state === "hands";
  oval(ctx, b.x, b.y + 4, 122 - b.z * 0.3, 40 - b.z * 0.1, "rgba(20,10,30,0.4)");
  ctx.save();
  const fade = gone ? Math.max(0, 1 - b.timer / 1.8) : 1, skin = hurt ? "#ffffff" : "#127a8a", deep = "#0b4a63";
  ctx.globalAlpha = fade;
  ctx.translate(b.x + (hurt ? Math.sin(now * 60) * 7 : 0), b.y - b.z + (dizzy ? 0 : Math.sin(now * 2.4) * 9));
  ctx.rotate(gone ? now * 3 : dizzy ? Math.sin(now * 4) * 0.06 : Math.sin(now * 1.3) * 0.03);
  ctx.scale(0.5 + 0.5 * fade, 0.5 + 0.5 * fade);
  oval(ctx, 0, -130, 190, 160, `rgba(90,255,220,${0.1 + Math.sin(now * 3) * 0.04})`);
  // Tentacles, with glowing suckers.
  for (let i = 0; i < 8; i++) {
    const s = i < 4 ? -1 : 1, n = i % 4, x = s * (16 + n * 22), w = Math.sin(now * 3 + i * 1.3) * 17, tip = s * (34 + n * 38) + w, path = `M${x} -70 Q${x + s * 26 - w} -28 ${tip} ${-4 + (n % 2) * 9} Q${tip + s * 24} ${-6} ${tip + s * 20} ${-28}`;
    shape(ctx, path, null, 31 - n * 2); shape(ctx, path, null, 19 - n * 2, hurt ? "#ffffff" : n % 2 ? deep : "#1897a0");
    oval(ctx, x + s * 10 - w * 0.3, -44, 5, 5, "#8dffe0"); oval(ctx, tip - s * 4, -8 + (n % 2) * 9, 5, 5, "#8dffe0");
  }
  // Fins, head, and crown.
  for (const s of [-1, 1]) shape(ctx, `M${s * 74} -170 Q${s * 128} ${-218 + Math.sin(now * 4) * 7} ${s * 150} -178 L${s * 126} -164 L${s * 144} -138 L${s * 112} -138 L${s * 116} -112 Q${s * 92} -112 ${s * 74} -128 Z`, "#e0508f", 6);
  shape(ctx, "M-90 -84 Q-112 -240 0 -254 Q112 -240 90 -84 Q46 -58 0 -60 Q-46 -58 -90 -84 Z", skin, 9);
  shape(ctx, "M-66 -196 Q-52 -226 -20 -234", null, 10, "#5ad0cc");
  for (const [x, y, r] of [[66, -196, 9], [78, -170, 6], [-78, -120, 7], [54, -218, 6]]) oval(ctx, x, y, r, r, deep);
  shape(ctx, "M-62 -232 L-76 -300 L-38 -270 L-22 -326 L0 -278 L24 -326 L38 -270 L76 -300 L62 -232 Q0 -258 -62 -232 Z", "#ff7a59", 7);
  for (const [x, y] of [[-76, -302], [-22, -328], [24, -328], [76, -302]]) oval(ctx, x, y, 10, 10, "#ffe66b", 4);
  // Eyes: two, and a great one above.
  for (const [x, y, r] of [[-42, -140, 24], [42, -140, 24], [0, -192, 19]]) {
    oval(ctx, x, y, r + 5, r + 3, "#071b30", 5);
    if (dizzy || b.state === "call") { oval(ctx, x, y, r + 1, r - 1, "#1897a0"); shape(ctx, `M${x - r} ${y + 1} Q${x} ${y + r * 0.8} ${x + r} ${y + 1} M${x - r * 0.5} ${y + r * 0.45} l-5 9 M${x + r * 0.5} ${y + r * 0.45} l5 9`, null, 6); }
    else if (gone) { ctx.beginPath(); for (let t = 0; t < 11; t += 0.4) ctx.lineTo(x + Math.cos(t + now * 6) * t * 1.6, y + Math.sin(t + now * 6) * t * 1.5); ctx.lineWidth = 5; ctx.strokeStyle = "#ffe25a"; ctx.stroke(); }
    else { oval(ctx, x, y, r * 0.86, r * 0.8, y < -180 ? "#ff5a8a" : "#c6ff5a"); oval(ctx, x, y, r * 0.66, r * 0.2, INK); }
  }
  if (!dizzy && !gone) for (const s of [-1, 1]) shape(ctx, `M${s * 78} -176 L${s * 20} -156`, null, 11, deep);
  if (roar || hurt) oval(ctx, 0, -92, 34, 19 + Math.sin(now * 22) * 4, "#071b30", 6);
  else shape(ctx, dizzy || gone ? "M-36 -90 Q-18 -104 0 -92 Q18 -80 36 -94" : "M-52 -110 Q0 -84 52 -110 Q38 -70 0 -70 Q-38 -70 -52 -110 Z", dizzy || gone ? null : "#071b30", 6);
  if (!dizzy && !gone && !hurt && !roar) shape(ctx, "M-38 -104 l7 15 l9 -11 M-10 -98 l9 15 l10 -15 M22 -100 l9 12 l8 -16", "#ffffff", 3);
  // Its own hands: raised while it works its magic.
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * 172, (busy ? -190 : dizzy ? -36 : -110) + Math.sin(now * 4 + s) * 9);
    if (busy) oval(ctx, 0, -14, 58, 54, `rgba(192,110,255,${0.3 + Math.sin(now * 12) * 0.12})`);
    ctx.scale(s * 0.62, 0.62);
    hand(ctx, "#8d5cf0", now);
    ctx.restore();
  }
  ctx.restore();
  if (dizzy) for (let i = 0; i < 6; i++) twinkle(ctx, b.x + Math.cos(now * 3 + i * 1.05) * 140, b.y - 290 + Math.sin(now * 3 + i * 1.05) * 36, 24, i % 2 ? "#ffe14a" : "#ffffff");
  if (gone) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = b.timer * (90 + (i % 5) * 46); oval(ctx, b.x + Math.cos(a) * r, b.y - 130 + Math.sin(a) * r * 0.8, 12, 12, "rgba(160,250,255,0.7)", 4); }
}

// A big ghostly hand, wrist at the bottom, claws up.
function hand(ctx, colour, now, shut = 0) {
  const w = Math.sin(now * 7) * 4;
  for (const [x, top, lean] of [[-40, -92, -16], [-14, -116, -6], [14, -114, 6], [38, -90, 16]]) {
    const y = top + shut * 46, tip = x + lean * (1 - shut * 2) + w * 0.5, path = `M${x} -34 Q${x + lean} ${(y - 34) / 2} ${tip} ${y}`;
    shape(ctx, path, null, 31); shape(ctx, path, null, 19, colour);
    shape(ctx, `M${tip - 7} ${y - 3} L${tip} ${y - 23} L${tip + 7} ${y - 3} Z`, "#eafcff", 4);
  }
  shape(ctx, `M-50 -44 Q-92 -58 ${-82 + shut * 34} -88`, null, 31); shape(ctx, `M-50 -44 Q-92 -58 ${-82 + shut * 34} -88`, null, 19, colour);
  shape(ctx, "M-54 -52 Q0 -72 54 -52 Q58 -8 32 12 L36 46 H-36 L-32 12 Q-58 -8 -54 -52 Z", colour, 7);
  oval(ctx, 0, -24, 21, 17, "#ffe66b", 5); oval(ctx, 0, -24, 5, 12, INK);
}

// A hand coming for you: a ring first, then up it bursts.
export function drawHand(ctx, a, now, warn, gone, colour = "#8d5cf0") {
  const k = Math.min(1, a.t / warn);
  oval(ctx, a.x, a.y, 66, 40, `rgba(60,16,110,${0.25 + k * 0.5})`, 6, "#c084ff");
  oval(ctx, a.x, a.y, 66 * (1 - k), 40 * (1 - k), null, 6, "#ffffff");
  if (a.t < warn) return;
  const u = (a.t - warn) / gone, up = Math.sin(Math.min(1, u) * Math.PI);
  ctx.save();
  ctx.beginPath(); ctx.rect(a.x - 140, a.y - 260, 280, 268); ctx.clip();
  ctx.translate(a.x, a.y + 130 - up * 150);
  hand(ctx, colour, now, u > 0.35 ? 1 : 0);
  ctx.restore();
}
// The one that has you: up and away.
export function drawGrab(ctx, x, y, now, colour = "#8d5cf0") {
  ctx.save();
  ctx.translate(x, y + 26);
  shape(ctx, "M-30 40 Q-24 190 -34 420 H34 Q24 190 30 40 Z", colour + "8c", 6);
  hand(ctx, colour, now, 0.6);
  ctx.restore();
}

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
  // Its mind, blown: a burst out of the top of its head.
  if (hurt || (gone && b.timer < 0.6)) {
    const k = Math.min(1, b.timer / 0.55), top = b.y - 220;
    ctx.globalAlpha = 1 - k * 0.6;
    for (let i = 0; i < 13; i++) { const a = Math.PI * (1.08 + (i / 12) * 0.84), r = 30 + k * 190, c = ["#ffe25a", "#ff7eb6", "#8dffe0", "#ff8a2a"][i % 4]; shape(ctx, `M${b.x + Math.cos(a) * 24} ${top + Math.sin(a) * 24} L${b.x + Math.cos(a) * r} ${top + Math.sin(a) * r}`, null, 13, c); twinkle(ctx, b.x + Math.cos(a) * (r + 26), top + Math.sin(a) * (r + 26), 26, c); }
    for (const [dx, up, s] of [[-46, 70, 34], [0, 112, 48], [48, 76, 36]]) oval(ctx, b.x + dx * (1 + k), top - up * k - 10, s * (0.5 + k * 0.6), s * (0.42 + k * 0.5), "#fff6dc", 6);
    ctx.globalAlpha = 1;
  }
  // Stars round its head: blow the trunk now!
  if (dizzy) for (let i = 0; i < 6; i++) twinkle(ctx, b.x + Math.cos(now * 3 + i * 1.05) * 140, b.y - 250 + Math.sin(now * 3 + i * 1.05) * 36, 24, i % 2 ? "#ffe14a" : "#ffffff");
  if (gone) for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = b.timer * (90 + (i % 5) * 46);
    oval(ctx, b.x + Math.cos(a) * r, b.y - 120 + Math.sin(a) * r * 0.8, 17, 10, MANE[i % 4], 4);
  }
}
