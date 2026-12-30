// The Great Raru Tree's voice: the iPad's own, slow and deep; and the pool
// baddies' (`who`, from KINDS in mobs.js), each its own way. Safari only
// lets a page speak after a tap, so the first tap or key wakes it up.
const synth = window.speechSynthesis;
let ready = false, talking = null;

function wake() {
  if (ready || !synth) return;
  ready = true;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  synth.speak(u);
}
for (const type of ["pointerup", "keydown", "click"]) window.addEventListener(type, wake, { capture: true });
window.addEventListener("pagehide", () => synth?.cancel());

export const said = [];   // for tests
export function say(text, who = null) {
  said.push(text);
  if (!synth || !ready) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices().filter((v) => v.lang?.startsWith("en"));
  u.voice = (who && voices[who.voice % voices.length]) || voices.find((v) => /Daniel/.test(v.name)) || voices.find((v) => v.lang === "en-GB") || voices[0] || null;
  u.lang = u.voice?.lang || "en-GB";
  u.pitch = who?.pitch ?? 0.4;
  u.rate = who?.rate ?? 0.85;
  u.onend = u.onerror = () => { if (talking === u) talking = null; };
  talking = u;
  synth.speak(u);
}
// A friendly voice for the names of places.
export const NARRATOR = { pitch: 1.1, rate: 0.9 };
export function hush() { talking = null; synth?.cancel(); }
// Is it still talking? (The rules stop waiting after a while, whatever.)
export const speaking = () => talking !== null;
