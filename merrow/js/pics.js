// Little pictures used both on buttons and in the world, as SVG.
const INK = "#261a40";
const svg = (w, h, inside) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inside}</g></svg>`;

export const NOTE_COLOURS = ["#e8504a", "#ff9a3c", "#ffd84d", "#4fb95a", "#4a90e2"];

// The fairy ocarina, squished out of Play-Doh: lumpy, with thumb marks, a
// rolled-up yellow mouthpiece, and dough wings.
export const OCARINA = svg(150, 110, `
  <path d="M58 40 Q34 4 20 14 Q8 26 44 52 Z M84 36 Q92 0 110 8 Q122 20 98 44 Z" fill="#bff0ff"/>
  <path d="M112 50 Q124 38 138 42 Q148 48 144 60 Q138 70 118 70 Z" fill="#ffd84d"/>
  <path d="M124 48 Q120 56 125 66 M133 45 Q129 55 133 67" fill="none" stroke-width="2.5" stroke="#c99a1e"/>
  <path d="M14 66 Q8 46 30 40 Q48 28 70 34 Q98 28 116 46 Q128 60 118 76 Q104 96 76 94 Q56 102 36 92 Q16 88 14 66 Z" fill="#ff7fb8"/>
  <path d="M26 54 Q34 44 48 43 M98 84 Q108 78 111 69" fill="none" stroke="#ffc1dd" stroke-width="5"/>
  <path d="M60 84 q8 6 16 0 M22 76 q5 -4 9 1" fill="none" stroke="#d6528f" stroke-width="3"/>
  ${NOTE_COLOURS.map((c, i) => `<ellipse cx="${[32, 50, 68, 86, 103][i]}" cy="${[66, 60, 66, 59, 64][i]}" rx="7" ry="7.5" fill="${c}" stroke-width="3"/>`).join("")}`);

// The big one you play: wide enough for five finger-sized notes.
export const BIG_OCARINA = svg(230, 110, `
  <path d="M84 36 Q58 0 42 10 Q28 24 66 50 Z M128 34 Q144 -2 164 8 Q176 24 144 46 Z" fill="#bff0ff"/>
  <path d="M192 50 Q206 36 218 42 Q228 50 224 62 Q214 72 194 70 Z" fill="#ffd84d"/>
  <path d="M204 47 Q200 57 205 68 M213 44 Q209 56 213 68" fill="none" stroke-width="2.5" stroke="#c99a1e"/>
  <path d="M6 66 Q2 42 34 38 Q66 26 104 32 Q148 24 180 40 Q206 54 202 74 Q190 98 146 96 Q104 106 62 98 Q14 96 6 66 Z" fill="#ff7fb8"/>
  <path d="M22 48 Q38 41 56 40 M166 91 Q184 88 193 78" fill="none" stroke="#ffc1dd" stroke-width="5"/>
  <path d="M96 95 q8 5 16 0" fill="none" stroke="#d6528f" stroke-width="3"/>`);

export const SONG_PICS = {
  flowers: svg(64, 64, `<path d="M32 40 V60 M32 54 Q42 52 46 44" fill="none" stroke="#3f9b57" stroke-width="6"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="13" rx="8" ry="10" fill="#ff9ecb" stroke-width="3" transform="rotate(${a} 32 26)"/>`).join("")}<circle cx="32" cy="26" r="7" fill="#ffd84d" stroke-width="3"/>`),
  sun: svg(64, 64, `<path d="${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [x, y] = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; return `M${32 + x * 22} ${32 + y * 22} L${32 + x * 28} ${32 + y * 28}`; }).join(" ")}" fill="none" stroke="#f08a1c" stroke-width="6"/><circle cx="32" cy="32" r="15" fill="#ffd84d"/><path d="M26 35 Q32 41 38 35 M27 28 V29 M37 28 V29" fill="none" stroke-width="3"/>`),
  rain: svg(64, 64, `<path d="M16 34 a11 11 0 0 1 2 -21 a15 15 0 0 1 28 0 a11 11 0 0 1 2 21 Z" fill="#ffffff"/><path d="M20 43 L16 54 M33 43 L29 58 M46 43 L42 54" fill="none" stroke="#3b7dd8" stroke-width="6"/>`),
  night: svg(64, 64, `<path d="M40 8 A25 25 0 1 0 56 42 A21 21 0 0 1 40 8 Z" fill="#ffe57a"/><path d="M50 12 l3 6 6 1 -5 4 1 6 -5 -3 -5 3 1 -6 -5 -4 6 -1 Z" fill="#ffffff" stroke-width="3"/>`),
  tree: svg(64, 64, `<path d="M22 60 Q27 48 26 32 H38 Q37 48 42 60 Z" fill="#9a6a45"/>${[[14, 26, "#ffb8da"], [50, 26, "#e3f5ff"], [23, 16, "#77cf66"], [41, 16, "#ffab45"], [32, 27, "#ffd84d"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="11" fill="${c}" stroke-width="3"/>`).join("")}`),
  inside: svg(64, 64, `<path d="M12 58 V28 A20 20 0 0 1 52 28 V58 Z" fill="#c98d4e"/><path d="M20 58 V30 A12 13 0 0 1 44 30 V58 Z" fill="#fff0ad"/><path d="M32 52 V36 M25 42 L32 35 L39 42" fill="none" stroke="#e2574c" stroke-width="5"/>`),
  // Out of the dungeon: up and away to the sunshine.
  out: svg(64, 64, `<circle cx="46" cy="17" r="10" fill="#ffd84d"/><path d="M8 60 V38 A14 14 0 0 1 36 38 V60 Z" fill="#46305e"/><path d="M22 52 Q24 30 42 32 M34 23 L44 32 L35 42" fill="none" stroke="#e2574c" stroke-width="6"/>`),
  field: svg(64, 64, `<circle cx="44" cy="19" r="11" fill="#ffd84d"/><path d="M4 56 V44 Q18 28 34 42 Q48 32 60 44 V56 Z" fill="#7cc36b"/><path d="M17 48 l-3 -7 M20 48 V39 M41 50 l-3 -6 M44 50 V42" fill="none" stroke="#3f8f4a" stroke-width="3"/>`),
};

// The same pictures for drawing on the canvas.
const images = new Map();
export function drawPic(ctx, text, x, y, w, turn = 0) {
  let i = images.get(text);
  if (!i) {
    i = new Image();
    i.src = "data:image/svg+xml," + encodeURIComponent(text);
    images.set(text, i);
  }
  if (!i.complete || !i.naturalWidth) return;
  const h = (w * i.naturalHeight) / i.naturalWidth;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.drawImage(i, -w / 2, -h / 2, w, h);
  ctx.restore();
}
