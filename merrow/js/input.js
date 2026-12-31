// Collects fingers, keys and the game controller from the page. The rules
// for what they mean live in js/controls.js; this file only listens.
import * as C from "./controls.js";

// `hasSword()`, `hasItem()`: are their buttons showing?
export function createInput(canvas, hasSword, hasItem = () => false, win = window) {
  const held = new Set();     // key codes held down
  const presses = [];         // attacks started since the last takePresses()
  let stick = null;           // { id, origin, point } while a thumb is down
  const buttonFingers = new Map();  // pointerId -> "sword" or "item"
  let padBefore = [];
  let padDir = { x: 0, y: 0 };
  let touchSeen = (win.navigator.maxTouchPoints || 0) > 0;

  const size = () => ({ w: canvas.clientWidth, h: canvas.clientHeight });
  const where = (e) => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  win.addEventListener("keydown", (e) => {
    const action = C.keyAction(e.code);
    const walkKey = ["left", "right", "up", "down"].some((k) => C.KEYS[k].includes(e.code));
    if (action || walkKey) e.preventDefault();
    if (e.repeat) return;
    held.add(e.code);
    if (action) presses.push(action);
  });
  win.addEventListener("keyup", (e) => held.delete(e.code));
  // Let go of everything.
  const letGo = () => { held.clear(); stick = null; buttonFingers.clear(); };
  win.addEventListener("blur", letGo);
  win.addEventListener("pagehide", letGo);
  win.document.addEventListener("visibilitychange", letGo);

  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") touchSeen = true;
    // The first finger down: any we think are still there have gone. The
    // iPad doesn't always say when a thumb slides off the edge of the
    // screen, which left the stick stuck (Charlie's iPad, 2026-12-30).
    if (e.isPrimary) { stick = null; buttonFingers.clear(); }
    const p = where(e);
    const { w, h } = size();
    const action = C.buttonAt(C.buttons(w, h, hasSword(), hasItem()), p);
    if (action) {
      presses.push(action);
      buttonFingers.set(e.pointerId, action);
    } else if (!stick) {
      stick = { id: e.pointerId, origin: p, point: p };
    }
    try { canvas.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", (e) => {
    if (stick && stick.id === e.pointerId) stick.point = where(e);
  });
  const lift = (e) => {
    if (stick && stick.id === e.pointerId) stick = null;
    buttonFingers.delete(e.pointerId);
  };
  for (const type of ["pointerup", "pointercancel"]) win.addEventListener(type, lift, { capture: true });
  canvas.addEventListener("lostpointercapture", lift);
  // No fingers left on the screen at all: nothing can be held.
  for (const type of ["touchend", "touchcancel"]) win.addEventListener(type, (e) => {
    if (e.touches.length === 0) { stick = null; buttonFingers.clear(); }
  }, { capture: true, passive: true });

  // Read the game controller; call once per frame.
  function poll() {
    const pads = win.navigator.getGamepads ? win.navigator.getGamepads() : [];
    const pad = [...pads].find((p) => p && p.connected);
    if (!pad) { padDir = { x: 0, y: 0 }; padBefore = []; return; }
    const pressed = pad.buttons.map((b) => b.pressed);
    padDir = C.padVector(pad.axes, pressed);
    presses.push(...C.padActions(pressed, padBefore));
    padBefore = pressed;
  }

  return {
    poll,
    letGo,
    // Where the player wants to walk: length 0 to 1.
    direction() {
      const thumb = stick ? C.stickVector(stick.origin, stick.point) : { x: 0, y: 0 };
      return C.combine(C.keyVector(held), thumb, padDir);
    },
    // Attacks started since last asked, oldest first.
    takePresses() { return presses.splice(0); },
    // For drawing the on-screen controls.
    get stick() { return stick; },
    buttonsDown() { return new Set(buttonFingers.values()); },
    showTouch() { return touchSeen; },
  };
}
