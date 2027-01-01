# The Legend of Merrow: Seasons of the Sky

Charlie's fourth game, in `merrow/`. Built so far: the start (v0.1.0),
the baddies (v0.2.0), the field with the fairy ocarina
(v0.3.0), the sun song (v0.4.0), the pools
(v0.5.0), Merrow Town with its castle (v0.6.0), and Samo's
dungeon in the Raru Tree (v0.7.0), Squay's dark castle (v0.8.0), and
Braino's upside down dungeon (v0.9.0).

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

## The field and the fairy ocarina (v0.3.0, 2026-12-30)
Charlie: "First I wanted to make a field where when you go out of Raru Forest,
then you will find a fairy ocarina, which is a Play-Doh ocarina that you can
play with, and you can play different songs on. And when you've learned all
the songs, then you can do whatever you want with them. So the top row of the
songs can do stuff, and the bottom row take you somewhere."
- Walk out of the bottom of the glade into a big sunny field. The ocarina
  floats over a stump in a ring of toadstools. You can go any time; once the
  baddies are gone the tree tells you to go and find it.
- Five coloured notes to press, freely, any time you like.
- Claude's picks, to check with Charlie: six singing stones, one for each
  song. A stone plays four notes, then you copy them (the next one glows; a
  wrong one does no harm). Top row: flowers grow, rain, night. Bottom row: the
  Raru Tree, inside the tree, the field. Tunes are our own.
- The magic works once all six are learned: play the notes or tap the
  picture. Playing makes everything wait.
- Rules in `merrow/js/ocarina.js`; `sing` in `rules.js` is what songs do.

## The field's baddies and the sun song (v0.4.0, 2026-12-30)
Charlie: "There's a big field. There's a lot of bad guys. There can be the same
bad guys, and you have to fight all the bad guys with your sword. And if you
want to go back to Tree Forest, you play the tree song. And the flower song
goes flowers. Sun song makes it sunny. Raining song makes it raining. And
night song makes it night."
- 21 of the same purple baddies, in seven gangs of three. Beaten ones stay
  beaten; beat them all and stars burst out.
- A seventh song and stone, sun: sunny, and it sends rain and night away. The
  rain and night songs no longer switch off when played again.
- Claude's picks, to check with Charlie: how many; a gang waits until you come
  near, and leaves you alone while you have no sword; nothing opens yet when
  they're all beaten.
- Our field is "the big field": Zelda's field name is Nintendo's.

## The pools (v0.5.0, 2026-12-30)
Charlie: "Where you learn the songs, I do not want bad guys there. And there
should be a whole new area that is full of fields, and it has got puddles in it
and swimming pools in it. But you can't go in the swimming pools. You can only
go in the puddles, and then there's bad guys", with "different shapes and
voices".
- The song field has no baddies now. A path out of its bottom leads to the
  pools: a patchwork of fields, nine puddles that splash, five swimming pools
  you walk round. The 21 baddies moved here.
- Claude's picks, to check with Charlie: a square (beepy), a triangle (high and
  fast), a star (sing-song), and a wobbly blob (low and slow); what they say
  (`KINDS` in `merrow/js/mobs.js`). They use the iPad's own voices.

## Merrow Town and the castle (v0.6.0, 2026-12-30)
Charlie: "I want to be there in the castle, and the castle town", then "It's
called Merrow Town". And: "there's a secret that something happens in a very
long time in this game."
- A path out of the right-hand side of the pools leads to the town: a castle,
  eight houses, and a fountain. A voice says its name as you arrive. The
  castle door is open; inside is a hall with a window for each season.
- No baddies and no people yet: ask Charlie who lives there.
- **The secret isn't built.** What happens, and when, is Charlie's to say.

## Samo's dungeon (v0.7.0, 2026-12-31)
Charlie: "I want to turn the big Great Raru Tree into a dungeon when you go
inside it, and the boss is called Samo ... if you defeat it, then you play a
song and it gets you out of the dungeon, and then you get teleported to where
you were when you came in. I want about 10 rooms before the boss room. With
enemies and puzzles, and you can decide what the enemies look like, but they
have to be cool."
- It replaces the one round room and its six red burrs. Ten rooms in a line,
  two for each season and two mixed; each door opens when its room is done:
  1 moths, 2 light the mushrooms, 3 push a block home, 4 beetle knights,
  5 find the key in the pots, 6 dodge rolling acorns to a button, 7 step on
  the tiles in order, 8 ice dragons, 9 two blocks, 10 lamps and one of each.
- Claude's picks, to check with Charlie: glowing moths that flutter, beetle
  knights that aim then charge, lantern spirits, hopping ice dragons; Samo is
  a bark beast with crystal antlers, a mane of the four seasons' leaves, and
  floating fists. It leaps or charges, gets dizzy, and that's when you bonk it:
  five times. It calls moths twice.
- Beaten, a golden stone teaches the way-out song (you needn't have the
  ocarina yet), and you're back at the tree's door. It isn't one of the seven.
- You still lose nothing when bumped. Leaving a room you haven't done sets it
  out afresh, so nothing can get stuck.
- Rules in `merrow/js/dungeon.js`; pictures in `dungeon_art.js` and `cool_art.js`.

## Squay's dark castle (v0.8.0, 2026-12-31)
Charlie: "You have to do the dungeons in order ... the next dungeon is inside
a castle ... there has to be 2 castles, because one castle has to be a dungeon
and another one has to be in the town ... The boss is going to be called
Squay, and Squay can spawn mobs, and sometimes Squay can make hands that can
grab you, and if the hands grab you, the hands take you back to the start ...
Even in the field, the enemies are also cool."
- Where: dark rocks (`crag` in the rules), out of the left side of the pools.
  Its door is shut, with Samo's eyes on it, until Samo is beaten; the tree
  says where to go next.
- Rooms: 1 ghost knights, 2 turn the owls so their lights meet, 3 floating
  eyes, 4 key in the pots with shadow cats, 5 spiky iron balls, 6 cats and
  eyes, 7 tiles in order, 8 stone gargoyles, 9 three blocks, 10 owls and one
  of each. Then Squay, a floating three-eyed sea beast in a coral crown.
- Squay calls two helpers (never more than four at once), then sends three
  hands (four near the end). A ring shows where each will come up 1.15 s
  before, so you can walk off it. Then Squay is worn out: bonk it. Five bonks.
- Claude's picks, to check with Charlie: "the start" is the castle's first
  room, but the doors you opened stay open, Squay's bonks still count, and a
  magic ring there takes you straight back to Squay.
- Every enemy outside is redrawn too: thorn beast, robot, crystal, comet,
  slime. Same shapes and voices as before.
- Both dungeons run on `dungeon.js` (`DUNGEONS`); outside is `crag_art.js`.

## Braino's upside down dungeon (v0.9.0, 2026-12-31)
Charlie drew a map of the whole game, with this at the bottom: a big pointy
swirl of stripes with an oval door. Gareth: use it as inspiration, not as the
picture. Charlie: "In this upside down dungeon, there's going to be a lot of
cool bad guys. There's going to be 10 rooms until the boss room, and the boss
is going to be called Braino, and Braino is a big brain with only a body and
legs and arms, and he also has blue eyes, and he can bonk you with his brain,
and he can also try to grab you with hands like the last boss."
- Where: out of the bottom of the pools (`swirl` in the rules). You walk on
  the sky, and the grass, trees and houses hang from the top. Shut, with
  Squay's eyes on the door, until Squay is beaten.
- Going in, the world turns over once. Inside, furniture hangs over your head
  and the doors are the wrong way up. You and the joystick work as always, so
  it isn't hard to steer.
- Rooms: 1 bats, 2 turn the penguins the right way up, 3 jellyfish, 4 your
  upside down twin must step on the stars (it goes the opposite way to you),
  5 ninjas on their hands, 6 beach balls, 7 key in the pots with spinning tops,
  8 tiles in order, 9 twin stars with tops and a bat, 10 penguins and one of each.
- Braino jumps twice and lands brain first (a ring shows where), goes back to
  the top and sends its hands, then is dizzy: bonk it. Five bonks; helpers
  twice. Grabbed works as with Squay: back to room 1, a magic ring back.
- Claude's picks, to check with Charlie: what "upside down" means, the four
  bad guys, the penguins, and the twin.

## Something to find in each dungeon (v0.10.0, 2026-12-31)
Charlie: "In every single dungeon, there should be a weapon that you can use to
defeat the boss of the dungeon." This replaces how each boss was beaten before.
- **The tree trunk** (Samo): "you blow through it, and it will make Samo's mind
  blow. And you need to do that 5 times." Works while Samo is dizzy; the sword
  no longer hurts it.
- **The bow and arrow** (Squay): "you have to shoot his eyes, and then he'll
  close his eyes. Then you can use your sword to hit him", five times. Its eyes
  are shut while it calls helpers, and open while its hands are out and after.
- **The long shot** (Braino): "you have to hook onto his brain, and then you can
  hit it with your sword", five times. Works when it's on its brain, sending
  hands, or looking about; it's pulled right up to you.
- Claude's picks, to check with Charlie: each is in a treasure chest halfway (tree
  room 4, castle room 6, upside down room 5), which opens when the room is done,
  and the door waits till you've opened it. A button above the sword uses it, aims by
  itself, and glows when it will work. Using only the sword gets a spoken hint.
- On ordinary baddies: the trunk blows them away, arrows and the hook hurt
  them. In a dungeon you hold its own item; outside, the last one you had.
- Rules in `merrow/js/items.js`, pictures in `items_art.js`. X uses it on the
  Mac; on a controller, the right and top face buttons.

## Charlie's map: the land of Ziregard (v0.11.0, 2027-01-01)
Charlie drew the whole world on four sheets and explained them. His names first
came from Zelda; he and Gareth chose our own: **Ziregard** is the land,
**Merrow** is the princess, and **Singla** lives in the castle with her. The
game is still The Legend of Merrow.
- **Top left:** Ziregard Field (the singing stones). **Top right:** more field,
  with Ziregard Castle on the right; Princess Merrow, Singla, and Raru live there.
- **Bottom left:** Raru's forest, where Raru Tree lives; you now leave by the
  top. **Bottom right:** Ziregard Castle Town (it was Merrow Town), with
  Garanu's castle at the side.
- A voice says each place's name as you walk in, and the three in the castle
  say hello.
- Claude's picks, to check with Charlie: what the three look like and say; Raru
  in the castle is a person with a beard of leaves, and Raru Tree is still a
  tree; Garanu's gate is padlocked until Charlie says who Garanu is; the pools,
  with Squay's castle and Braino's dungeon, aren't on the map, so they're off
  to the left of the field.
- The spiky shapes with dark middles in his drawing: ask what they are.

## To ask Charlie, one at a time
- Who is Garanu, and what opens the gate?
- What are the spiky things in the field?
- What do you win for beating Samo, Squay, and Braino?
- What is the secret that happens after a very long time?
- Who lives in the castle town?
- What happens when all the pool baddies are beaten?
- Should a song take you to the pools?
- Where should the bottom row go next?
- Do you have hearts?
- What are the Seasons of the Sky?

## How we'll build it
One small place at a time, each one playable. The Great Raru Tree is first,
with the new panel on the home page.
