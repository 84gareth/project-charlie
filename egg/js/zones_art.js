// Drawing Charlie's five zones: grassy, fiery, watery, poisonous and black,
// then the boss's straw yard.
// Where they are is a rule (ZONES in rules.js); this only paints the ground.
import { WORLD, ZONES as FIELD, LEVELS } from "./rules.js";
import { YARD, LITTLE } from "./boss.js";

const ZONES = [...FIELD, { kind: "yard", from: YARD.from, to: YARD.to }];
// Where the animals stand: no scenery there.
const STANDING = [...LEVELS, ...LITTLE];

const GROUND = { grass: "#7cc96a", fire: "#f39a4a", water: "#58b8ee", poison: "#a77bd6", black: "#24202e", yard: "#ecc768" };
// Painted past the top and bottom too, for an iPad held upright.
const OVER = 1600;

// The same "random" number (0 to 1) every time for the same place.
const rnd = (a, b, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const blob = (ctx, x, y, rx, ry, fill) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
};

function flame(ctx, x, y, size, now, seed) {
  const h = size * (1 + Math.sin(now * 7 + seed * 20) * 0.14);
  const sway = Math.sin(now * 4 + seed * 9) * size * 0.12;
  for (const [k, colour] of [[1, "#e8431f"], [0.68, "#ff9d1e"], [0.38, "#ffe45c"]]) {
    ctx.beginPath();
    ctx.moveTo(x + sway * k, y - h * k);
    ctx.quadraticCurveTo(x + size * 0.55 * k, y - h * 0.4 * k, x + size * 0.36 * k, y - size * 0.08);
    ctx.quadraticCurveTo(x, y + size * 0.14 * k, x - size * 0.36 * k, y - size * 0.08);
    ctx.quadraticCurveTo(x - size * 0.55 * k, y - h * 0.4 * k, x + sway * k, y - h * k);
    ctx.fillStyle = colour;
    ctx.fill();
  }
}

// One bit of scenery at (x, y); `s` is its own number, 0 to 1.
const SCENERY = {
  grass(ctx, x, y, s) {
    ctx.strokeStyle = "#4fa53f";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (const d of [-9, 0, 9]) { ctx.moveTo(x + d * 0.5, y); ctx.lineTo(x + d * 1.3, y - (d ? 17 : 24)); }
    ctx.stroke();
    if (s > 0.6) {
      const fx = x + 34, colour = s > 0.8 ? "#ffffff" : "#ffd94a";
      for (let i = 0; i < 5; i++) blob(ctx, fx + Math.cos(i * 1.257) * 8, y - 8 + Math.sin(i * 1.257) * 8, 6, 6, colour);
      blob(ctx, fx, y - 8, 5, 5, "#f08a2a");
    }
  },
  fire(ctx, x, y, s, now) {
    if (s < 0.35) {
      blob(ctx, x, y, 52, 20, "#d9481f");
      blob(ctx, x, y, 40, 13, "#ffb42e");
    } else flame(ctx, x, y, 40 + s * 40, now, s);
  },
  water(ctx, x, y, s, now) {
    const dx = Math.sin(now * 1.3 + s * 12) * 12;
    ctx.strokeStyle = s > 0.5 ? "#c9ecff" : "#2f8fd0";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 40 + dx, y);
    ctx.quadraticCurveTo(x - 26 + dx, y - 16, x - 12 + dx, y);
    ctx.quadraticCurveTo(x + 2 + dx, y - 16, x + 16 + dx, y);
    ctx.quadraticCurveTo(x + 30 + dx, y - 16, x + 44 + dx, y);
    ctx.stroke();
  },
  poison(ctx, x, y, s, now) {
    if (s < 0.3) { blob(ctx, x, y, 12, 6, "#7d4fb3"); return; }
    blob(ctx, x, y, 56, 24, "#5f9e1c");
    blob(ctx, x, y - 3, 50, 19, "#a6e22e");
    // Bubbles grow, then pop.
    for (let i = 0; i < 2; i++) {
      const t = (now * 0.6 + s * 5 + i * 0.5) % 1;
      const r = 4 + t * 11, bx = x - 20 + i * 38, by = y - 4 - t * 12;
      ctx.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : 1;
      blob(ctx, bx, by, r, r, "#d4ff6a");
      blob(ctx, bx - r * 0.3, by - r * 0.3, r * 0.28, r * 0.28, "#ffffff");
      ctx.globalAlpha = 1;
    }
  },
  yard(ctx, x, y, s) {
    // Bits of straw.
    ctx.strokeStyle = s > 0.5 ? "#c9973a" : "#fbe6a4";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = s * 6 + i * 0.9;
      ctx.moveTo(x - Math.cos(a) * 20 + i * 9, y - Math.sin(a) * 9);
      ctx.lineTo(x + Math.cos(a) * 20 + i * 9, y + Math.sin(a) * 9);
    }
    ctx.stroke();
  },
  black(ctx, x, y, s, now) {
    // Little twinkling stars.
    const r = (5 + s * 9) * (0.8 + 0.2 * Math.sin(now * 2.5 + s * 30));
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, d = i % 2 ? r * 0.35 : r;
      ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fillStyle = s > 0.5 ? "#fff3b0" : "#b9b2dc";
    ctx.fill();
  },
};

export function drawZones(ctx, left, width, now) {
  const right = left + width;
  for (const z of ZONES) {
    // Each zone is painted over the end of the one before, with a wavy edge.
    if (z.to < left - 60 || z.from > right + 60) continue;
    const wave = (y) => (z === ZONES[0] ? 0 : Math.sin(y / 55) * 18);
    const end = z === ZONES[ZONES.length - 1] ? Math.max(z.to, right) : z.to + 30;
    ctx.beginPath();
    ctx.moveTo(end, -OVER);
    for (let y = -OVER; y <= WORLD.h + OVER; y += 25) ctx.lineTo(z.from + wave(y), y);
    ctx.lineTo(end, WORLD.h + OVER);
    ctx.closePath();
    ctx.fillStyle = GROUND[z.kind];
    ctx.fill();
  }
  // Scenery, scattered but always in the same places, back to front. Kept
  // clear of the animals and their eggs, so they're easy to see.
  for (const z of ZONES) {
    if (z.to < left - 60 || z.from > right + 60) continue;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < Math.floor((z.to - z.from) / 130); col++) {
        const x = z.from + 75 + col * 130 + (rnd(col, row, z.from) - 0.5) * 50 + (row % 2) * 25;
        const y = 75 + row * 128 + (rnd(row, col, z.from) - 0.5) * 50;
        if (x < left - 80 || x > right + 80 || x > z.to - 50) continue;
        if (STANDING.some((l) => Math.abs(x - (l.x - 30)) < 135 && y > l.y - 150 && y < l.y + 75)) continue;
        SCENERY[z.kind](ctx, x, y, rnd(col, row, z.to), now);
      }
    }
  }
}
