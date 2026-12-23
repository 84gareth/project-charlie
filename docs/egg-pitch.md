# Charlie's egg game (pitch)

A third game for Charlie's home page, a bit like the Roblox game Steal an
Egg. Started 2026-12-21. Gareth: a third game on the home page, built as a
web page like the other two; the street game rebuild pauses meanwhile.

## In Charlie's words
"In my game, you mostly just get to all of your like and animals. You
steal the eggs from the animals, and then you hatch them until you get
eggs, until you get animals. Until you get more money, because the
animals give you money. The more money you get, the more bigger your
trader gets. The more bigger your trader gets, the more speed you can get.
The more speed you can get, the more rare animals eggs you can steal from."

## The loop, as Claude reads it (to check with Charlie)
1. Run to the animals and steal their eggs.
2. Hatch the eggs. Out come animals, which are yours.
3. Your animals make money.
4. Money makes your "trader" bigger (what a trader is: asking Charlie).
5. A bigger trader makes you faster.
6. Faster means you can reach rarer animals, with rarer eggs.

## Charlie's answers (2026-12-21)
- **The trader is a treadmill.** You run on it to get faster.
- **The chase:** "it chases you to your green line. If you pass the green
  line, the animal must stop and it should go back to the place you stole
  it from."

## First version (Claude's plan, smallest playable)
A field seen from above. Your base on the left, behind a green line, with
a nest and a pen. Chickens sit on eggs out in the field. Walk onto an egg
to grab it; the chicken jumps (a moment to get away), then chases you.
Cross the green line: it stops and walks home, and its egg grows back a
bit later. In your base the egg goes in the nest and hatches into a chick
in your pen. Every chick drops coins. Claude's picks, to check with
Charlie: if the chicken catches you, it takes its egg back; chickens are a
bit slower than you; walking into your base puts the egg in the nest.
Shapes for pictures until Charlie draws them.

## Charlie's ten egg levels and his character (2026-12-21)
- **Ten egg levels**, drawn by Charlie (`drawings/egg_levels.jpg`), level 1
  to 10, top row then bottom row: black scribble, lime, blue, red, green,
  pink, yellow, purple, brown, and a big black one.
- "each egg, the animals get faster, and the more faster you get, the more
  faster animals you can get."
- **You**: Charlie's drawing of a yellow-green girl (`drawings/egg_player.jpg`).

## Version 0.2 (Claude's numbers, to tune with Charlie)
- One animal per level sits out in the field, further out each level; its
  animal is the chicken shape in its egg's colour until Charlie draws them.
- Animal speed 250 for level 1, +50 each level (700 at level 10). You run
  330, +45 for each treadmill level (780 at 10). Level 1 and 2 you can
  outrun; from level 3 you need the treadmill.
- Stand on the treadmill with enough coins and it grows a level: 10, 25,
  50, 90, 150, 240, 360, 520, 750, 1000 coins. Lights show its level and a
  coin with the next price sits under it.
- A hatched animal makes (level x level) coins every 2 seconds.

## Charlie's changes (2026-12-22)
- "Make it so you run on the spot like a real treadmill": the belt always
  rolls and carries you backwards at your speed; run forwards to stay on
  the spot, stop and it carries you off the back, step up or down to hop
  off the side.
- "Change the nest into a tile where the eggs hatch": a big chequered
  hatching tile beside the treadmill; eggs wait on it in two rows of four.
- "Running on the treadmill should level you up more": running forwards
  on the treadmill fills a training bar; full, you gain a run level (+25
  speed, up to 20). Coins make the treadmill bigger, and each treadmill
  level trains you 50% quicker (6 s a run level on the smallest). Your run
  level shows as a lightning bolt under your coins. (Before this, coins
  alone made you faster.)
- "The higher level animals should be faster so you need to level up to
  beat them": each egg level needs 2 more run levels than the last to get
  home safe (0 for level 1 up to 18 for level 10, of 20). Animal speeds
  300, 555, 565, 600, 645, 690, 740, 790, 845, 895, found by searching the
  real rules; the jump after level 1 is because level 1's egg is close to
  home.
- A round pen "that can hold 20 chickens" (2026-12-23): one in the middle,
  a ring of 7 and a ring of 12, inside a round wooden fence. A 21st animal
  still comes and still makes coins, but shares a place.
- Five zones, two chickens in each (2026-12-23): "2 chickens in a grassy
  section, 2 chickens in a fiery zone, another 2 in a watery zone, another
  2 in a poisonous zone, and another 2 in a black zone". Nearest first, so
  eggs 1-2 grass, 3-4 fire, 5-6 water, 7-8 poison, 9-10 black. Only the
  look for now: the ground doesn't do anything to you.

## Charlie's big idea: three worlds and bosses (2026-12-23, not built yet)
"There should be 3 worlds, and you must defeat the boss before you unlock
the next boss, and then you will go to the cosmic area if you defeat the
first 2 islands, and then there in the cosmic area you find a silver,
golden, and bronze chicken, and they are the fastest chickens in the game.
They are so fast, you need 100 speed to finish the whole game, and you can
restart."

What that means so far:
- World 1 (an island), world 2 (an island), world 3 (the cosmic area).
- A boss in worlds 1 and 2; beating it opens the next world.
- The cosmic area has the bronze, silver, and golden chickens, the fastest
  of all. You need 100 speed to beat them (the lightning bolt number, which
  stops at 20 today).
- Beat them and you've finished the game; then you can start again.

The order (Gareth: "order is good", 2026-12-23):
1. ✅ A boss at the end of today's field (world 1): v0.8.0, below.
2. ✅ World 2, opened by beating that boss, with its own boss: v0.9.0.
3. ✅ The cosmic area, the three metal chickens, and speed up to 100: v0.10.0.
4. ✅ The ending, and starting again: v0.10.0.

## Still to ask Charlie
- What does the boss look like? (A plain giant white chicken for now.)
- Does he like world 2's boss (a fire chicken, Claude's pick)?

## World 2 (v0.9.0, 2026-12-23)
Charlie: "I want in the next world to be all the same, but with a different
boss, a different area for the boss, and a fiery pen."
- Beat world 1's boss and a swirl opens in its yard; walk in to go.
- The same field, zones, eggs and animals. The chicken pen is on fire.
- Claude's picks, to check with Charlie: the boss is a giant fire chicken
  on a volcano; you keep your coins, speed, treadmill and animals. The boss needs about 14 on the lightning bolt.
- Beating it opens the way to world 3.
- For testing (Gareth): world 1's door to world 2 is open from the start.
  Shut it before the game is finished (`SHORTCUT` in rules.js).

## World 3, the last boss, and the doors (v0.10.0, 2026-12-23)
Charlie: "Level 3 after level 2 when you've defeated the fiery chicken boss.
In the final stage, there is a mega hard boss, and you need to defeat that
boss to finish the whole game. And if you defeat that boss, then you can
restart if you want to. The cosmic area is the last area. That's where the
final boss lurks. Add portals to go back and forth between each level."
- Doors just over the green line: top goes back a world, bottom goes on
  once this world's boss is beaten. Each swirl is the colour of where it
  goes. Beaten bosses stay beaten, and bonks are kept.
- Space has only the bronze, silver, and golden chickens. They need 40, 60,
  and 80 on the lightning bolt, which now goes up to 100. After 20 each
  bolt comes twice as fast and adds less speed, or nobody could steer.
- Claude's picks, to check with Charlie: the last boss is a giant galaxy
  chicken in a crystal yard, with five bonks. Sure to win at 90; 100 leaves
  room for a wobbly thumb.
- The end: stars rain down, a gold cup, and a big round-again arrow. It
  asks with a tick and a cross, so one stray tap can't lose everything.

## Mini bosses (v0.11.0, 2026-12-23)
Charlie: "The final thing that I want to change in my game is there should
be mini bosses behind some of the chickens."
- Claude's picks, to check with Charlie: they're behind chickens 3, 6, and 9
  in worlds 1 and 2, and the golden chicken in space (`MINI_LEVELS` in
  rules.js). Each guards its chicken's egg, which sits in a bubble until
  the mini boss is beaten.
- A hammer lies near by; one bonk beats it, and it stays beaten. Without
  the hammer it bounces you back, and you lose nothing. It leaves you alone
  while you carry an egg, so the runs home are as fair as before.

## The world 1 boss (v0.8.0, 2026-12-23)
Charlie: "you bonk it on the head by next to one of its little chickens.
There's a weapon that you can bonk its head, the boss's head, on."
- Its yard is past the black zone. Walk in and it wakes up and chases you.
- The hammer lies next to one of its three little chickens; touch it to
  pick it up, then run at the boss: bonk. No buttons, like the rest.
- Claude's picks, to check with Charlie: the weapon is a hammer; it takes
  three bonks (three hearts); each bonk sends the hammer to another little
  chicken and makes the boss faster; without the hammer the boss bounces
  you out of its yard, and your bonks still count.
- You need about 9 on the lightning bolt to be sure of every hammer,
  whichever way you go in (v0.8.1).
- v0.8.0 bug, found by Charlie and Gareth: after two bonks and a bounce,
  the hammer lay in a corner behind a boss faster than anyone could run.
  Now no hammer is behind the boss, a trained you is always faster than it,
  and after a bounce it goes all the way home before it wakes again.
- Sound (v0.8.1): "For the music, I want it to be scary music." Creeping
  bass, a heartbeat and ghost notes, quicker with every bonk; squawk,
  stomps, bonk, whoosh, boing and a winning tune. Only the boss has sound.
- A beaten boss stays sat down seeing stars. World 2 will open from there.
- Do the zones do anything (hot, splashy, sticky)?
- What animal is in each egg (and their drawings).
