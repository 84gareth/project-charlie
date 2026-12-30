// The ocarina's soft, round whistle, made with Web Audio (no sound files).
// Safari needs a tap first.
const HZ = [523.25, 587.33, 659.25, 783.99, 880];
let ctx = null;
export const heard = [];   // the notes played, for tests

function wake() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx = ctx || new Audio();
  if (ctx.state !== "running") ctx.resume?.().catch(() => {});
}
for (const type of ["pointerup", "keydown", "click"]) window.addEventListener(type, wake, { capture: true });

export function whistle(n, delay = 0, len = 0.5) {
  heard.push(n);
  if (!ctx || ctx.state !== "running") return;
  const t = ctx.currentTime + delay, out = ctx.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.3, t + 0.05);
  out.gain.setValueAtTime(0.3, t + len * 0.6);
  out.gain.linearRampToValueAtTime(0, t + len);
  out.connect(ctx.destination);
  const wobble = ctx.createOscillator(), depth = ctx.createGain();
  wobble.frequency.value = 5.5;
  depth.gain.value = 5;
  wobble.connect(depth);
  for (const [times, vol] of [[1, 1], [2, 0.12], [3, 0.05]]) {
    const o = ctx.createOscillator(), v = ctx.createGain();
    o.frequency.value = HZ[n] * times;
    v.gain.value = vol;
    depth.connect(o.frequency);
    o.connect(v);
    v.connect(out);
    o.start(t);
    o.stop(t + len + 0.05);
  }
  wobble.start(t);
  wobble.stop(t + len + 0.05);
}
