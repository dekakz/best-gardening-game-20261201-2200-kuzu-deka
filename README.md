# Sunpetal Farm — a 7-day gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/dekakz/best-gardening-game-20261201-2200-kuzu-deka/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/dekakz/best-gardening-game-20261201-2200-kuzu-deka/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Sunpetal Farm** is a complete, original gardening game for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). One season lasts 7 days: buy seeds, plant them in 12 beds, water them, shoo the snails, and harvest ripe crops for coins before the Day 7 Harvest Festival.

## How to play

- **Buy seeds** in the seed shop (click a card to buy, click again to select it), then click a bed to plant.
- **Water** with the watering can (W): a bed watered twice stays moist and grows a second day for free — water and soil carry between days.
- **Harvest** ripe crops with the hand (H): radishes pay in 1 day, carrots in 2, tomatoes in 3, pumpkins in 5. Slow crops pay far more.
- **Weather matters**: rain waters every bed, a heatwave dries them out. Snails arrive from Day 2 — click them to shoo before night, or they eat a growth stage.
- **End Day** (Space) grows every moist crop overnight. After Day 7 the festival ranks your season, from Sprout Tender to Master of Sunpetal.

Keyboard: `1–4` seeds · `W` watering can · `H` hand · `C` clear bed · `Space` end day · `M` mute.

## Run it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open `http://localhost:8080` in desktop Chrome. No build step, no network requests: every file the game loads sits under `game/`, and its sounds are WebAudio bleeps made at runtime.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `game/index.html` + `game/style.css` — the page.
- `game/src/config.js` — the numbers the game balances on (crops, prices, season).
- `game/src/state.js` — the season's state and rules (plant, water, harvest, weather, snails).
- `game/src/crops.js` — how each crop looks at every growth stage.
- `game/src/render.js` — all canvas drawing (beds, HUD, calendar, title and festival screens).
- `game/src/input.js` — mouse and keyboard.
- `game/src/audio.js` — WebAudio sound effects.
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|play|rain|end`).
- `game/src/random.js` — the seeded RNG.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real renders of the game's own code (the first is the cover).

## License

MIT — see [LICENSE](LICENSE).
