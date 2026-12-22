# Spelltide

PokéTide by Mnilax (https://x.com/Mnilax). Original repository: https://github.com/Mnilax/poketide

Spelltide is a wizard survival game built on the PokéTide engine. You pick one of four wizards, steer with one thumb,
and your spells cast themselves. At level 10 you choose a second element, at level 20 you become an archmage, and at
minute 30 the First Mage arrives.

## Play and build

Needs Node 20 or newer.

    cd spelltide
    npm install
    npm run art      # draws every sprite and icon into art/out (about 20 seconds)
    npm run build    # writes dist/index.html, one file that runs offline

Open `dist/index.html` in a browser. On a computer, move with WASD or the arrow keys and dash with Space.

Playtests need Playwright: `node test/run.mjs 1 4 portrait 8 shots` lets a bot play Ember for four minutes, and
`node test/scenes.mjs portrait shots` visits the menus, shop, rift and final boss.

## What is changed from PokéTide

- All characters, monsters, items and map objects are new. `art/` draws them in code. Nothing in `assets/pokemon`,
  `assets/objects` or `assets/items` is read by the build.
- Names, spells, elements, places and the four wizards with their twelve second elements are in `src/` and `art/cast.mjs`.
- `engine.mjs` lists the engine scripts in use and the edits applied to them at build time. The files in `../js` are untouched.
- Online play, accounts, collections, eggs and Mega forms are left out. `src/stubs.js` answers for them.
- The build stops if a Pokémon word is left in the game's text.

## Tuning

| Change | File |
| --- | --- |
| Wizard health, speed, attack, second elements | `art/cast.mjs` |
| Spell names, elements, numbers | `src/spells.js` |
| Item names and icons | `src/items.mjs` |
| Card odds and early level speed | `engine.mjs` |

## Licences

The engine is used under the PokéTide Visible Attribution License in `../LICENSE`. The credit line above must stay in this
file and in the game's Credits screen. Spell effect sheets are from pixelfx (MIT, Copyright 2026 Patch, Hugo Duprez).
The typeface is Pixelify Sans (SIL Open Font License 1.1). See `../CREDITS.md` and `../THIRD_PARTY/`.
