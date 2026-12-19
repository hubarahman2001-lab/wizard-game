**Live: https://hubarahman2001-lab.github.io/wizard-game/**

# Wizard's Meadow

Walk the wizard around with the on-screen stick or W A S D. A moonlit meadow with a crumbling stone tower and seven spells to knock it down: Fireball, Frost, Lightning, Gale, Quake, Levitate and Arcane Nova. Pick a spell (tap the bar or press 1 to 7), then tap or click where you want to cast it.

## Copyright
© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.

The bundled Three.js library in `vendor/` keeps its own licence (`vendor/THREE-LICENSE.txt`).

## Textures
The tower stone (Rock064) and the meadow ground (Ground037) are photo-scanned textures from ambientCG, licence CC0 (free for any use, including commercial). Files are in `textures/`, with a note in `textures/CREDITS.txt`.

## Hero model
The wizard is the Mage from KayKit's Adventurers character pack by Kay Lousberg (CC0, free for any use including commercial), repainted in the meadow's indigo and gold, wearing the old wizard's white beard and glowing constellation cape, with real idle, walk, run and spell moves. Details in `models/CREDITS.txt`. The code-built wizard shows while the model loads.

## Fonts
Fonts are bundled in `fonts/` (free, SIL Open Font Licence), so the app makes no outside font requests.

## Design resources used
Checked on 10 Dec 2026 against the free design skills saved in the tool book, read in full: Emil Kowalski's animation review rules (strong ease-out curves, no animation from scale 0, no ease-in on UI, press scale 0.97, reduced motion respected) and Charles' design-principles floors (44px touch targets, 12px minimum text, 16px inputs, hover effects only on real pointers, visible focus, pinch-zoom never locked). Plus the house rules in RULEBOOK.md: drawn SVG icons instead of emoji, self-hosted fonts, its own look.

Added 11 Dec 2026: the wizard was rebuilt with the "hero character" recipe from threejs-game-skills (MIT, authoring-recipes.md read in full): robe with folds, belt, sash, shoulders, two arms with hands, face with eyes, brows and moustache, long beard, bent hat with band, every moving part its own joint. Animation follows its game-feel notes read from the same repo (anticipation, follow-through, lag): breathing, blinking, a walk swing, a wind-up and throw on every cast, and a hat tip and beard that lag behind when he moves.

## Alive meadow
Grass sways in a gentle wind, bats flap across the moonlit sky, and the camera keeps the wizard clear of the spell bar.

## Atmosphere
Cracked mossy stone, flickering torches that light the ruin, glowing runes floating around the tower, low drifting mist and a moonlit pond to the left.
