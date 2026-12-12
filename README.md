# TIDEFALL SPIRE — a roguelike deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Nghyuu/roguelike-deckbuilder-entry-1/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Nghyuu/roguelike-deckbuilder-entry-1/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

The bell drowned. The tide learned your name. Climb anyway.

You are the **tide-witch**, ascending a flooded clocktower through **3 acts** —
the Shallows, the Bellworks, and the Abyssal Crown — one drafted card at a time.

## How to play

- **Map:** each act is a branching road of rooms — battles, elites (☠), rest
  sites (🔥 heal or upgrade a card), shops (🪙 buy cards/relics/potions or
  remove a card), events (❓ choices with consequences), treasure (🧰), and a
  **boss** (♛) at the top. Pick a glowing room; the water rises behind you.
- **Combat:** you have **3 Energy** and draw 5 cards a turn. Every enemy shows
  its **intent** (⚔ attack for X, 🛡 defend, ⬆ buff, ⬇ debuff, ◉ charging a
  huge hit, ✚ summon, ♨ Scald) before you commit — plan around it.
- **Builds:** stack **♨ Scald** (damage every turn), crack shells with
  **◎ Exposed** (+50% damage taken), blunt big hits with **💧 Sodden**, retain
  Block, or go wide with multi-hit and AoE. 44 cards (attacks, skills, powers,
  a curse), all upgradeable, plus 14 relics and 4 potions.
- **Rewards:** after each fight draft 1 of 3 cards (or skip to stay lean) and
  take the gold; elites and bosses grant relics. Beat the third boss — the
  Drowned God — to ring the bell again. Die, and the tide keeps your name.
- **Controls:** mouse, or keys **1–9** to play cards, **Tab** to switch target,
  **E** to end turn. Click the deck counter to view your deck. Runs are seeded
  (shown on the title screen) and fully reproducible.

## Run it

Hand the game in (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/tidefall-out node main.ts
```

Or just play it: open `game/index.html` in a desktop browser — static files,
no build step, no network requests. Vanilla JS/CSS with WebAudio sound effects.

## Source layout

- `game/src/cards.js` — the 44-card pool (effects as data, upgrades, rarities)
- `game/src/enemies.js` — 10 enemies, 3 elites, 3 bosses, intent patterns
- `game/src/relics.js` — 14 relics, 4 potions
- `game/src/map-gen.js` — branching act maps
- `game/src/engine.js` — run + combat rules (pure state transitions)
- `game/src/render.js` — DOM rendering for every screen
- `game/src/audio.js` — WebAudio oscillator sound effects
- `game/src/rng.js` — seeded RNG; `game/src/main.js` — input and glue

MIT licensed. All names, art (CSS/emoji glyphs), and sounds are original.
