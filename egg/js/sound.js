// The boss's sound effects and music, made with Web Audio: no sound files.
// iPads only let a page make sound after a tap, so it all starts from the
// first tap or key press (and wakes again after the iPad has been asleep).
import { notesAt, stepSeconds, musicOn } from "./boss_music.js";

const hz = (note) => 440 * 2 ** ((note - 69) / 12);

// One tone: a wave that slides through `freqs` and fades away.
function tone(ctx, out, t, { type = "sine", freqs, len, vol, attack = 0.005, low = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqs[0], t);
  freqs.slice(1).forEach((f, i) => o.frequency.exponentialRampToValueAtTime(f, t + (len * (i + 1)) / (freqs.length - 1)));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  let last = o;
  if (low) {
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = low;
    last = o.connect(f);
  }
  last.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
  return o;
}

const hiss = new WeakMap();
function noise(ctx, out, t, { from, to, len, vol }) {
  if (!hiss.has(ctx)) {
    const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    hiss.set(ctx, b);
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = hiss.get(ctx);
  f.type = "bandpass";
  f.Q.value = 1.5;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + len * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out);
  s.start(t);
  s.stop(t + len);
}

// The sound effects, by name. Each starts at time `t`.
export const EFFECTS = {
  // The boss wakes: a giant BA-GAWK.
  wake(ctx, out, t) {
    tone(ctx, out, t, { type: "sawtooth", freqs: [150, 230, 170], len: 0.22, vol: 0.4, low: 1300 });
    tone(ctx, out, t + 0.26, { type: "sawtooth", freqs: [220, 620, 480, 180], len: 0.65, vol: 0.55, low: 1900 });
    tone(ctx, out, t + 0.26, { type: "square", freqs: [110, 310, 240, 90], len: 0.65, vol: 0.2, low: 900 });
  },
  stomp(ctx, out, t) {
    tone(ctx, out, t, { freqs: [130, 45], len: 0.18, vol: 0.5 });
    noise(ctx, out, t, { from: 300, to: 120, len: 0.09, vol: 0.25 });
  },
  // You pick the hammer up.
  hammer(ctx, out, t) {
    [79, 84, 91].forEach((n, i) => tone(ctx, out, t + i * 0.07, { type: "triangle", freqs: [hz(n), hz(n)], len: 0.2, vol: 0.35 }));
  },
  bonk(ctx, out, t) {
    noise(ctx, out, t, { from: 2500, to: 500, len: 0.07, vol: 0.7 });
    tone(ctx, out, t, { type: "triangle", freqs: [620, 190], len: 0.22, vol: 0.8 });
    tone(ctx, out, t + 0.07, { type: "square", freqs: [900, 1500, 700], len: 0.2, vol: 0.12, low: 3000 });
  },
  // The hammer flies off to another little chicken.
  whoosh(ctx, out, t) {
    noise(ctx, out, t + 0.12, { from: 400, to: 2600, len: 0.5, vol: 0.45 });
  },
  // Bounced out: boing-oing-oing.
  bounced(ctx, out, t) {
    tone(ctx, out, t, { type: "triangle", freqs: [140, 420, 200, 480, 240, 520, 300, 560], len: 0.75, vol: 0.6 });
  },
  // A mini boss is beaten and its bubble pops.
  minibeaten(ctx, out, t) {
    tone(ctx, out, t + 0.2, { freqs: [300, 1400], len: 0.09, vol: 0.5 });
    [72, 76, 79].forEach((n, i) => tone(ctx, out, t + 0.3 + i * 0.1, { type: "square", freqs: [hz(n), hz(n)], len: 0.18, vol: 0.18, low: 3500 }));
  },
  // You won!
  beaten(ctx, out, t) {
    [[67, 0], [72, 0.14], [76, 0.28], [79, 0.42], [76, 0.62], [79, 0.76]].forEach(([n, at]) =>
      tone(ctx, out, t + 0.35 + at, { type: "square", freqs: [hz(n), hz(n)], len: 0.24, vol: 0.2, low: 3500 }));
    for (const n of [60, 64, 67, 72, 84]) tone(ctx, out, t + 1.3, { type: "triangle", freqs: [hz(n), hz(n)], len: 1.3, vol: 0.2 });
  },
};

const VOICES = {
  bass(ctx, out, t, n, len) {
    tone(ctx, out, t, { type: "sawtooth", freqs: [hz(n), hz(n)], len, vol: 0.42, low: 650 });
    tone(ctx, out, t, { type: "square", freqs: [hz(n + 12), hz(n + 12)], len: len * 0.6, vol: 0.08, low: 900 });
  },
  thump(ctx, out, t, n) {
    tone(ctx, out, t, { freqs: [n ? 95 : 120, 42], len: 0.2, vol: n ? 0.35 : 0.55 });
  },
  // A shivering chord.
  chord(ctx, out, t, n, len) {
    const g = ctx.createGain(), shake = ctx.createOscillator(), depth = ctx.createGain();
    g.gain.value = 0.6;
    shake.frequency.value = 9;
    depth.gain.value = 0.4;
    shake.connect(depth).connect(g.gain);
    g.connect(out);
    shake.start(t);
    shake.stop(t + len);
    tone(ctx, g, t, { type: "sawtooth", freqs: [hz(n), hz(n)], len, vol: 0.14, attack: 0.15, low: 1200 });
    tone(ctx, g, t, { type: "sawtooth", freqs: [hz(n) * 1.008, hz(n) * 1.008], len, vol: 0.14, attack: 0.15, low: 1200 });
  },
  // A wobbly "wooo-ooo".
  ghost(ctx, out, t, n, len) {
    const o = tone(ctx, out, t, { freqs: [hz(n - 1), hz(n), hz(n)], len, vol: 0.2, attack: 0.08 });
    const wob = ctx.createOscillator(), depth = ctx.createGain();
    wob.frequency.value = 6;
    depth.gain.value = hz(n) * 0.018;
    wob.connect(depth).connect(o.frequency);
    wob.start(t);
    wob.stop(t + len);
  },
};

export function playStep(ctx, out, step, t, seconds) {
  for (const { voice, note, steps } of notesAt(step)) VOICES[voice](ctx, out, t, note, steps * seconds);
}

// Keeps very loud moments from crackling.
export function makeOutput(ctx) {
  const master = ctx.createGain(), squash = ctx.createDynamicsCompressor();
  master.gain.value = 0.6;
  master.connect(squash).connect(ctx.destination);
  return master;
}

const STOMP_EVERY = 0.39;
const MUSIC_VOLUME = 0.95;

export function createSounds(win = window) {
  let ctx = null, out = null, music = null;
  let playing = false, step = 0, next = 0, stompIn = 0;
  const played = [];   // the latest effects' names, for tests

  // Only a real tap or key counts (a finger lifting, on an iPad).
  const unlock = (e) => {
    if (!e.isTrusted) return;
    if (!ctx) {
      const Audio = win.AudioContext || win.webkitAudioContext;
      if (!Audio) return;
      ctx = new Audio();
      out = makeOutput(ctx);
      music = ctx.createGain();
      music.gain.value = 0;
      music.connect(out);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => { /* next tap */ });
  };
  for (const type of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) win.addEventListener(type, unlock, true);
  // Quiet when the game isn't on the screen.
  win.document.addEventListener("visibilitychange", () => {
    if (ctx) (win.document.hidden ? ctx.suspend() : ctx.resume()).catch(() => { /* next tap */ });
  });

  function play(name) {
    played.push(name);
    if (played.length > 100) played.shift();
    if (ctx && ctx.state === "running") EFFECTS[name](ctx, out, ctx.currentTime + 0.01);
  }

  // Once a tick: this tick's events, and the boss.
  function update(events, boss, dt) {
    for (const e of events) {
      if (e.t in EFFECTS) play(e.t);
      if (e.t === "bonk" && !e.mini && boss.state !== "beaten") play("whoosh");
    }
    stompIn -= dt;
    if (boss.state !== "chase") stompIn = 0;
    else if (stompIn <= 0) { play("stomp"); stompIn = STOMP_EVERY; }

    const on = musicOn(boss);
    if (on && !playing) { step = 0; next = 0; }
    playing = on;
    if (!ctx || ctx.state !== "running") return;
    // Softer while the boss is dizzy; fades away when the chase is over.
    music.gain.setTargetAtTime(!on ? 0 : boss.state === "dizzy" ? MUSIC_VOLUME * 0.45 : MUSIC_VOLUME, ctx.currentTime, on ? 0.05 : 0.25);
    if (!on) return;
    // Line up the next bit of music a moment early, so it never stutters.
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    const seconds = stepSeconds(boss.bonks);
    while (next < ctx.currentTime + 0.2) {
      playStep(ctx, music, step, next, seconds);
      next += seconds;
      step += 1;
    }
  }

  return { update, played, get music() { return playing; }, get state() { return ctx ? ctx.state : "waiting for a tap"; } };
}
