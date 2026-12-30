# The Legend of Merrow: Seasons of the Sky

Charlie's fourth game, in `merrow/`. Built so far: the start (v0.1.0) and
the baddies (v0.2.0).

## Charlie's words (2026-12-30)
"In my game, there's going to be a character, and you're going to be playing
as the character, and the computer, you can decide what it looks like, and
it's going to be called The Legend of Merrow. Seasons of the Sky. It is going
to be the longest game, like Legend of Zelda or Ocarina of Time. And it will
start off as the Great Raru Tree."

## What we know
- Name: The Legend of Merrow: Seasons of the Sky.
- You play as one character. Claude decides what they look like.
- A long adventure, in the spirit of Zelda: our own people, places, and
  pictures, nothing copied from Nintendo.
- It starts at the Great Raru Tree.

## The start (v0.1.0, 2026-12-30)
Charlie: "First you find the sword, then you talk to the great tree, then you
go inside it."
- A glade seen from above. A path wanders off to the sword, stuck in a stone.
- Come without it and the tree is asleep, dreaming of a sword and an arrow.
- Bring the sword and it wakes and talks out loud (the iPad's own voice, slow
  and deep) with a picture for each line, then its door opens.
- Inside is a round wooden room with glowing mushrooms.
- Claude's picks, to check with Charlie: the hero (cloud-white hair, sky-blue
  cloak, yellow scarf), what the tree says, its leaves in all four seasons
  (for "Seasons of the Sky"), and a sword button that swings.
- Rules in `merrow/js/rules.js`; nothing is saved yet, and a long game will
  need it.

## The baddies (v0.2.0, 2026-12-30)
Charlie: "Outside the raru tree, you will have to face baddies that have come
out of the raru tree, and there's still some mobs in the raru tree that you
have to kill all of them with only your sword."
- After the tree talks, four purple baddies jump out and its door shuts. Beat
  them all and it opens. Six red ones wait inside; beat them all and the
  tree says thank you.
- Claude's picks, to check with Charlie: prickly burrs with cross faces, two
  hits each, bursting into leaves; how many; a face at the top left for each
  one left. A bump knocks you back and you lose nothing: no hearts yet.
- Rules in `merrow/js/mobs.js`.

## To ask Charlie, one at a time
- What happens when all the baddies are gone?
- Do you have hearts?
- Who is Merrow: you, or someone you're looking for?
- What are the Seasons of the Sky?

## How we'll build it
One small place at a time, each one playable. The Great Raru Tree is first,
with the new panel on the home page.
