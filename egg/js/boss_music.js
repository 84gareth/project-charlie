// The boss's scary music, as notes (pure: no sound made here, sound.js
// plays them). Made up for this game. Low creeping bass in D minor, a
// heartbeat, wobbly ghost notes on top. It gets quicker with every bonk.

// Music plays from when the boss wakes until it's back asleep or beaten.
export const musicOn = (b) => b.state === "wake" || b.state === "chase" || b.state === "dizzy";
export const TEMPOS = [112, 130, 150, 165, 180];    // beats a minute, after 0, 1, 2... bonks
export const stepSeconds = (bonks) => 60 / TEMPOS[Math.min(bonks, TEMPOS.length - 1)] / 2;

export const STEPS = 64;                            // 8 bars of 8 steps, then round again
// Note numbers: 60 is middle C, one more is one key up.
const BASS = [
  38, 38, 39, 38, 38, 38, 41, 39,   38, 38, 39, 38, 44, 43, 41, 39,
  38, 38, 39, 38, 38, 38, 41, 39,   37, 37, 38, 37, 43, 40, 38, 37,
];
// Chords, one a bar: D minor, creeping up and down through spooky ones.
const CHORDS = [[50, 53, 57], [50, 53, 57], [51, 54, 57], [49, 52, 55, 58],
  [50, 53, 57], [50, 53, 58], [50, 53, 56], [49, 52, 55, 58]];
// The ghost: [step, note, how many steps long].
const GHOST = [[0, 74, 6], [6, 73, 2], [8, 74, 4], [12, 77, 4], [16, 80, 6], [22, 79, 2], [24, 76, 8],
  [32, 81, 6], [38, 80, 2], [40, 77, 4], [44, 74, 4], [48, 75, 6], [54, 74, 2], [56, 73, 8]];

// Everything that starts on this step: { voice, note, steps }.
export function notesAt(step) {
  const s = step % STEPS;
  const out = [{ voice: "bass", note: BASS[s % BASS.length], steps: 0.9 }];
  if (s % 4 === 0) out.push({ voice: "thump", note: 0, steps: 1 });
  if (s % 4 === 1) out.push({ voice: "thump", note: -1, steps: 1 });   // lub-DUB
  if (s % 8 === 0) for (const note of CHORDS[s / 8]) out.push({ voice: "chord", note, steps: 8 });
  for (const [at, note, steps] of GHOST) if (at === s) out.push({ voice: "ghost", note, steps });
  return out;
}
