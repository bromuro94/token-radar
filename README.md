# token-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/bromuro94/token-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/bromuro94/token-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Launch Radar: 198 pre-token protocols (all 40 house-watchlist slugs covered) ranked by
implied launch value, each with a concrete farm plan (capital, gas, time). Static dashboard with
search/category/chain/tier/watchlist filters, five sort orders, per-protocol detail view and a
3-way compare strip. Live-token protocols are shown separately as the calibration set.

**Model** (snapshot-only, no hardcoded names):
`implied = TVL × category multiple × momentum × maturity × chain breadth`, where the category
multiple is the median market-cap/TVL of live-token protocols in the same category, shrunk toward
the global median for thin samples and clipped to [0.03, 1.20]. Momentum uses clamped 7-day TVL
change; maturity rewards time run with no token recorded. Value range = 0.35×–2.6× implied.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <snapshot.json>
node --test tests/radar.test.ts   # SNAPSHOT=<path> if not using the kit default
```

Node ≥22.18, standard library only, deterministic, no network. Writes `out/board.json`,
`out/data.js`, `out/dashboard/`, `out/screenshots/`, `out/dossier.json`.
Open `out/dashboard/index.html` in a browser (loads `../data.js`).

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
