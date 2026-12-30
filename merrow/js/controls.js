// What the player's fingers, keys and game controller mean, as pure rules.
// Copied from the egg game (2026-12-30), with one button: the sword, once
// you've found it. The joystick can start anywhere else on the screen.
// The page (js/input.js) collects the raw touches and presses; these
// functions turn them into a walking direction and sword swings.

// ─── On-screen joystick ──────────────────────────
// It appears wherever the thumb lands, so a small hand can't miss it.
export const STICK_RADIUS = 70;      // screen px from the middle to the edge
export const STICK_DEADZONE = 0.2;   // a tiny wobble doesn't walk

// The walking direction for a thumb that went down at `origin` and is now
// at `point`: length 0 to 1, pointing where the thumb has moved.
export function stickVector(origin, point) {
  const dx = point.x - origin.x, dy = point.y - origin.y;
  const len = Math.hypot(dx, dy);
  if (len < STICK_DEADZONE * STICK_RADIUS) return { x: 0, y: 0 };
  const reach = Math.max(len, STICK_RADIUS);
  return { x: dx / reach, y: dy / reach };
}

// ─── The sword button (bottom right) ───────────────────────────────────────
export const BUTTON_RADIUS = 62;
export function buttons(screenW, screenH, hasSword) {
  const r = BUTTON_RADIUS;
  return hasSword ? [{ action: "sword", x: screenW - 28 - r, y: screenH - 68 - r, r }] : [];
}

// Which button (if any) a touch at `p` lands on. A little generous, for
// small fingers.
export function buttonAt(list, p) {
  for (const b of list) if (Math.hypot(p.x - b.x, p.y - b.y) <= b.r * 1.15) return b.action;
  return null;
}

// ─── Keyboard (for trying it on the Mac) ───────────────────────────────────
export const KEYS = {
  left: ["ArrowLeft", "KeyA"], right: ["ArrowRight", "KeyD"],
  up: ["ArrowUp", "KeyW"], down: ["ArrowDown", "KeyS"],
  sword: ["KeyZ", "KeyJ", "Space"],
};

// The walking direction from the keys held down (a Set of key codes).
export function keyVector(held) {
  const on = (name) => KEYS[name].some((k) => held.has(k));
  return { x: (on("right") ? 1 : 0) - (on("left") ? 1 : 0), y: (on("down") ? 1 : 0) - (on("up") ? 1 : 0) };
}

// The swing a key starts, or null.
export function keyAction(code) {
  if (KEYS.sword.includes(code)) return "sword";
  return null;
}

// ─── Game controller (Xbox or Switch, which iPads support) ─────────────────
// Browsers' "standard" layout: stick on axes 0 and 1, d-pad on buttons
// 12 to 15. Any face button swings the sword.
export const PAD_DEADZONE = 0.3;
export const PAD = { sword: [0, 1, 2, 3], up: 12, down: 13, left: 14, right: 15 };

export function padVector(axes, pressed) {
  let x = Math.abs(axes[0] || 0) >= PAD_DEADZONE ? axes[0] : 0;
  let y = Math.abs(axes[1] || 0) >= PAD_DEADZONE ? axes[1] : 0;
  if (pressed[PAD.left]) x = -1;
  if (pressed[PAD.right]) x = 1;
  if (pressed[PAD.up]) y = -1;
  if (pressed[PAD.down]) y = 1;
  return { x, y };
}

// Swings started this frame: buttons down now that weren't last frame.
export function padActions(pressed, before) {
  return PAD.sword.some((i) => pressed[i] && !before[i]) ? ["sword"] : [];
}

// Everything added up, never longer than 1.
export function combine(...dirs) {
  let x = 0, y = 0;
  for (const d of dirs) { x += d.x; y += d.y; }
  const len = Math.hypot(x, y);
  return len > 1 ? { x: x / len, y: y / len } : { x, y };
}
