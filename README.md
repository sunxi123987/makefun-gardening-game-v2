[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sunxi123987/makefun-gardening-game-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sunxi123987/makefun-gardening-game-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Mosslight Garden

A complete gardening game for the make.fun best-gardening-game bounty.
Plant seeds, keep the soil wet, chase the rain, clear the aphids, and sell
at the season's best price. One garden, four seasons, 40 days.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). Mouse and keyboard. No network requests: every file the game loads
lives under `game/`.

- **Click a bed** with the watering can in hand to plant the picked seed, or
  to water a growing crop. Watered soil grows twice as fast.
- **1–8** pick a seed, **W** watering can, **T** trowel, **H** harvest basket,
  **B** buy one seed of the picked crop, **Space** end the day, **R** restart,
  **?** help.
- Dry soil two days in a row wilts a crop — water it to revive it. Rain
  waters every bed for free; a heatwave bakes them dry. The forecast shows
  the next two days so you can plan around it.
- Aphids halve a crop's growth and sale price — clear them with the trowel.
  The trowel also digs in compost ($3) for half again at sale.
- Ripe crops glow gold; click them with the basket to pick them for coins.
  Pea Vine and Moon Melon regrow once after picking.
- Each season pays double for two crops and triple for its star crop, so
  what you plant now is a real choice against what the season rewards.

## The crops

| Crop | Days | Seed | Sells | Bonus season | Notes |
| --- | --- | --- | --- | --- | --- |
| Red Radish | 2 | $2 | $5 | Spring x2 | quick cash |
| Pea Vine | 3 | $3 | $8 | Spring x2 | regrows once |
| Golden Bean | 3 | $3 | $9 | Summer x2, Spring star x3 | |
| Star Carrot | 4 | $4 | $11 | Autumn x2 | |
| Ember Pepper | 5 | $6 | $15 | Autumn x2, Summer star x3 | |
| Moon Melon | 6 | $7 | $19 | Summer x2, Autumn star x3 | regrows once |
| Cloud Berry | 7 | $9 | $25 | Winter x2 | |
| Frost Pumpkin | 9 | $12 | $36 | Winter x2, Winter star x3 | the long bet |

## Layout

- `game/index.html` — the page; everything is drawn on one canvas.
- `game/src/config.js` — crops, seasons, weather, palette, tuning numbers.
- `game/src/random.js` — the seeded generator for weather and pests.
- `game/src/weather.js` — the 40-day forecast and what a day does to soil.
- `game/src/world.js` — the rules: planting, watering, pests, harvest, days.
- `game/src/layout.js` — where every panel, bed and button sits.
- `game/src/plants.js` — how each crop looks at each stage of growth.
- `game/src/render.js` — everything the player sees, drawn from the world.
- `game/src/input.js` — mouse and keyboard, mapped to moves on the world.
- `game/src/shots.js` — the deterministic `?shot=` scenes for screenshots.
- `game/src/main.js` — boot, frame loop, sounds, particles, `?autotest=1`.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — real renders of the game in headless Chrome, 1280x720.

## Screenshots

1. `1-cover.png` — summer, full beds: sprouts, young shoots, ripe crops, the
   watering can in hand, the seed pouch, the harvest basket and the season
   calendar on one screen.
2. `2-spring.png` — spring planting: fresh beds, rain in the forecast.
3. `3-autumn.png` — autumn harvest: ripe beds, aphids on the berries, compost
   on the melons, the basket filling up.
4. `4-winter.png` — winter, day 40: snow on the beds, the last pumpkins ripe.

## License

MIT — see `LICENSE`.
