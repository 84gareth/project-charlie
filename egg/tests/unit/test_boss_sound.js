// The boss's music and sounds: when they play, and that every note and
// every boss event has a sound.
import { test, assert } from "../framework.js";
import * as M from "../../js/boss_music.js";
import { EFFECTS } from "../../js/sound.js";

test("the scary music plays only while the boss is after you", () => {
  const on = (state) => M.musicOn({ state });
  assert.eq(["sleep", "wake", "chase", "dizzy", "home", "beaten"].map(on), [false, true, true, true, false, false]);
});

test("the music gets quicker with every bonk", () => {
  for (let n = 1; n < 5; n++) assert.lt(M.stepSeconds(n), M.stepSeconds(n - 1), `${n} bonks`);
  assert.eq(M.stepSeconds(5), M.stepSeconds(4), "and copes when the last boss is beaten");
});

test("every step has real notes, and the tune goes round again", () => {
  const voices = new Set();
  for (let s = 0; s < M.STEPS; s++) {
    const notes = M.notesAt(s);
    assert.ok(notes.length > 0);
    for (const n of notes) {
      voices.add(n.voice);
      assert.ok(Number.isFinite(n.note) && n.steps > 0, `step ${s} ${n.voice}`);
    }
    assert.eq(M.notesAt(s + M.STEPS), notes);
  }
  assert.eq([...voices].sort(), ["bass", "chord", "ghost", "thump"]);
});

test("everything the boss does has a sound", () => {
  for (const t of ["wake", "hammer", "bonk", "bounced", "beaten", "minibeaten"]) assert.eq(typeof EFFECTS[t], "function", t);
});
