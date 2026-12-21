#!/usr/bin/env bash
# Cuts Charlie's ten egg levels (drawings/egg_levels.jpg, 2026-12-21) out
# of the photo: level 1 to 10, top row then bottom row, left to right.
# Each line: the egg's box in the photo, then how faint its crayon is.
set -euo pipefail
cd "$(dirname "$0")/../../.."
G="${GODOT:-$HOME/Downloads/Godot.app/Contents/MacOS/Godot}"
i=1
while read -r box faint; do
  "$G" --headless --path tools/image-fix --script res://cutout.gd -- "$PWD/drawings/egg_levels.jpg" \
    "$PWD/egg/assets/eggs/egg$i.png" "crop=$box" height=240 grow=6 sat=0.12 "faint=$faint" >/dev/null 2>&1
  echo "egg $i"
  i=$((i + 1))
done <<'BOXES'
365,620,155,200 0.1
585,595,125,205 0.1
760,600,100,140 0.1
905,575,135,185 0.1
1095,555,90,150 0.1
350,815,185,240 0.05
555,805,163,265 0.1
716,790,180,285 0.05
885,775,205,290 0.05
1095,750,440,435 0.1
BOXES
# You, the player (drawn 2026-12-21; the paper lies on a dark laptop).
# egg_player_upright.jpg: the phone photo turned upright by rotate.gd (cw):
# its hidden rotation note is ignored by Godot.
"$G" --headless --path tools/image-fix --script res://cutout.gd -- "$PWD/drawings/egg_player_upright.jpg" \
  "$PWD/egg/assets/player.png" "keep=392,742;995,748;1060,995;945,1570;860,1582;598,1440;452,950" height=400 sat=0.2 >/dev/null 2>&1
echo player
