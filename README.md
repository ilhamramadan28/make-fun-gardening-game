# Sunny Acres — Best Gardening Game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ilhamramadan28/make-fun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ilhamramadan28/make-fun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser.
Plant seeds in 24 beds, water them with your watering can, watch crops grow
through visible stages overnight, harvest for coins, and buy more seeds.
Six crops on different schedules — carrots, lettuce, tomatoes, sunflowers,
pumpkins and strawberries — each loving one season for a +1 yield bonus,
across a 28-day year of four seasons.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step.

- Pick a seed, click a bed to plant it.
- Pick the watering can (W), click a bed to water it.
- Watered crops grow overnight — press Space or **Next Day**.
- Click a ripe crop (★ RIPE ★) to harvest and sell it for coins.
- Buy more seeds with your coins. Shovel (X) clears a bed.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` (Node 22, stdlib only).
- `game/` — the playable game: `index.html`, `style.css`, `js/crops.js`,
  `js/seasons.js`, `js/garden.js`, `js/inventory.js`, `js/main.js`.
- `screenshots/` — three real renders of the game itself.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Built for the [Best Gardening Game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on make.fun.

https://make.fun/?ref=wa8qfxzr
