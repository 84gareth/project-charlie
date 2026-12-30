// The ocarina on the screen: big coloured notes to press, and the songs, the
// top row that do things and the bottom row that take you places. Only shows
// and listens; the rules are in ocarina.js.
import { SONGS, nextNote, knowsAll } from "./ocarina.js";
import { OCARINA, BIG_OCARINA, SONG_PICS, NOTE_COLOURS } from "./pics.js";

export function createPanel(game, { note, song, begin, end }) {
  const el = (id) => document.getElementById(id);
  const listen = (b, tap) => b.addEventListener("click", () => { b.blur(); tap(); });
  const make = (parent, cls, html, label, tap) => {
    const b = document.createElement("button");
    b.className = cls;
    b.innerHTML = html;
    b.setAttribute("aria-label", label);
    listen(b, tap);
    parent.append(b);
    return b;
  };
  el("play").innerHTML = OCARINA;
  listen(el("play"), begin);
  listen(el("stop"), end);
  const songs = SONGS.map((s) => make(el("songs"), "song", SONG_PICS[s.id], `${s.id} song`, () => song(s.id)));
  el("body").insertAdjacentHTML("afterbegin", BIG_OCARINA);
  const notes = NOTE_COLOURS.map((c, n) => make(el("notes"), "note", "", `note ${n + 1}`, () => note(n)));
  notes.forEach((b, n) => { b.style.background = NOTE_COLOURS[n]; });
  const lit = NOTE_COLOURS.map(() => 0);

  return {
    flash(n) { lit[n] = 0.35; },
    // Show how things are now. `free`: you could start playing.
    show(dt, free) {
      const p = game.panel;
      el("play").hidden = !game.ocarina || !free;
      el("ocarina").hidden = !p;
      if (!p) return;
      el("songs").hidden = !!p.lesson;
      el("lesson").hidden = !p.lesson;
      if (p.lesson && el("lesson").dataset.song !== p.lesson) {
        el("lesson").dataset.song = p.lesson;
        el("lesson").innerHTML = SONG_PICS[p.lesson];
      }
      songs.forEach((b, i) => {
        b.classList.toggle("known", game.learned.includes(SONGS[i].id));
        b.classList.toggle("magic", knowsAll(game));
      });
      const next = nextNote(game);
      notes.forEach((b, n) => {
        lit[n] = Math.max(0, lit[n] - dt);
        b.classList.toggle("lit", lit[n] > 0);
        b.classList.toggle("next", n === next);
      });
    },
  };
}
