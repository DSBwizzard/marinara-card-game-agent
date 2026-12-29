# Target and the eight rulings

Both runs compare the same deck lists, pilots, seeds, seats and starting orders under the old and new rules. The first uses the [previous recorded results](../ten-cards/FINDINGS.md). The second uses a separate set of seeds. Each of the 703 matchups has 16 duels per run with the Mari bot and four with the alternate bot. The two starting orders share one deal.

[Replay analysis](REPLAYS.md) · [First run by matchup](matchups.csv) · [First run details](FINDINGS.md) · [Replays with different winners](changed-winners.csv)

## Matched results

| Sample | Duels per ruleset | Winner changed | First wins, old → new | Second wins, old → new | Draws, old → new | Mean turns, old → new |
|---|---:|---:|---:|---:|---:|---:|
| Original seeds | 14060 | 12 | 49.37% → 49.35% | 50.31% → 50.33% | 0.32% → 0.32% | 17.864 → 17.865 |
| New seeds | 14060 | 14 | 49.09% → 49.05% | 50.68% → 50.73% | 0.23% → 0.23% | 17.845 → 17.848 |
| Mari bot | 22496 | 19 | 49.37% → 49.35% | 50.37% → 50.40% | 0.26% → 0.26% | 17.710 → 17.711 |
| Alternate bot | 5624 | 7 | 48.67% → 48.61% | 51.00% → 51.05% | 0.34% → 0.34% | 18.435 → 18.439 |
| Both runs | 28120 | 26 | 49.23% → 49.20% | 50.50% → 50.53% | 0.27% → 0.27% | 17.855 → 17.857 |

26 of 28,120 matched duels changed winner (0.092%). The matchups are the same in both runs. The seeds are distinct.

## Deck results

The field contains the starter, six First Message opponents, all 18 Mari strategies and 13 comparison decks. Each deck plays 1,480 games per ruleset. Rates are outright wins divided by all games, including draws. Change is in percentage points. Gains and losses count individual results that became or stopped being wins. The two final columns split the revised results by turn order.

| ID | Deck or leader | Old | New | Change | Gains | Losses | First | Second |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Starter | Call Your Shot | 49.80% | 49.86% | +0.07 | 1 | 0 | 49.05% | 50.68% |
| L1 | The High Roller | 53.65% | 53.65% | 0.00 | 0 | 0 | 52.30% | 55.00% |
| F19 | Narrative Director, Final Cut | 58.18% | 58.18% | 0.00 | 0 | 0 | 52.43% | 63.92% |
| F20 | Lorebook Keeper, Living Archive | 47.97% | 47.97% | 0.00 | 1 | 1 | 46.08% | 49.86% |
| F22 | Switchboard Siren, On Call | 54.66% | 54.46% | -0.20 | 0 | 3 | 56.22% | 52.70% |
| F24 | Relationship Tracker, Kindred Spirits | 47.57% | 47.57% | 0.00 | 0 | 0 | 46.22% | 48.92% |
| F26 | Quartermaster, Fully Equipped | 51.89% | 51.89% | 0.00 | 0 | 0 | 50.81% | 52.97% |
| M1A | Classic Mari | 44.80% | 44.80% | 0.00 | 0 | 0 | 42.30% | 47.30% |
| M1B | Classic Mari, Risk Taker | 53.18% | 53.18% | 0.00 | 0 | 0 | 50.81% | 55.54% |
| M1C | Classic Mari, Class Captain | 53.11% | 53.11% | 0.00 | 0 | 0 | 53.38% | 52.84% |
| M2A | Office Mari | 43.04% | 42.91% | -0.14 | 0 | 2 | 43.24% | 42.57% |
| M2B | Office Mari, Archivist | 48.45% | 48.51% | +0.07 | 1 | 0 | 49.05% | 47.97% |
| M2C | Office Mari, Shift Lead | 46.62% | 46.55% | -0.07 | 3 | 4 | 46.35% | 46.76% |
| M3A | Dottore Mari, Superfan | 52.30% | 52.50% | +0.20 | 3 | 0 | 50.27% | 54.73% |
| M3B | Dottore Mari, Fan Club President | 52.36% | 52.36% | 0.00 | 0 | 0 | 52.70% | 52.03% |
| M3C | Dottore Mari, Hype Squad | 48.92% | 48.92% | 0.00 | 0 | 0 | 47.84% | 50.00% |
| M4A | Mari, the Golden One | 47.70% | 47.70% | 0.00 | 0 | 0 | 44.73% | 50.68% |
| M4B | Golden Mari, Powerlifter | 49.32% | 49.05% | -0.27 | 0 | 4 | 49.05% | 49.05% |
| M4C | Golden Mari, Gym Leader | 48.45% | 48.45% | 0.00 | 0 | 0 | 47.84% | 49.05% |
| M5A | Safari Mari | 46.96% | 46.96% | 0.00 | 0 | 0 | 48.51% | 45.41% |
| M5B | Safari Mari, Field Medic | 51.35% | 51.35% | 0.00 | 0 | 0 | 53.24% | 49.46% |
| M5C | Safari Mari, Guide | 54.05% | 54.05% | 0.00 | 0 | 0 | 56.08% | 52.03% |
| M6A | Feral Raccoon Mari | 50.88% | 50.88% | 0.00 | 0 | 0 | 50.95% | 50.81% |
| M6B | Feral Mari, Bin Raider | 55.41% | 55.34% | -0.07 | 0 | 1 | 55.00% | 55.68% |
| M6C | Feral Mari, Magpie | 46.01% | 46.01% | 0.00 | 0 | 0 | 46.62% | 45.41% |
| Rush | Spade rush | 48.72% | 48.58% | -0.14 | 0 | 2 | 47.97% | 49.19% |
| Ward | Heart fortress | 50.88% | 50.95% | +0.07 | 2 | 1 | 54.05% | 47.84% |
| Mill | Diamond mill | 53.18% | 53.24% | +0.07 | 3 | 2 | 48.92% | 57.57% |
| Tools | Club workshop | 50.34% | 50.47% | +0.14 | 3 | 1 | 50.95% | 50.00% |
| Venom | Poison and punish | 50.07% | 50.07% | 0.00 | 0 | 0 | 46.76% | 53.38% |
| Spark | Draw into Spark | 48.72% | 48.72% | 0.00 | 0 | 0 | 46.89% | 50.54% |
| Relay | Swap and relay | 46.89% | 47.03% | +0.14 | 2 | 0 | 46.49% | 47.57% |
| Lock | Protection and denial | 50.47% | 50.68% | +0.20 | 3 | 0 | 49.19% | 52.16% |
| Lab | Self-poison | 45.68% | 45.68% | 0.00 | 1 | 1 | 44.46% | 46.89% |
| Burst | Discard and reload | 53.31% | 53.31% | 0.00 | 2 | 2 | 52.57% | 54.05% |
| Camp | Full Bench | 45.81% | 45.81% | 0.00 | 0 | 0 | 45.27% | 46.35% |
| Scrap | Recycled gear | 48.18% | 48.04% | -0.14 | 0 | 2 | 48.65% | 47.43% |
| Trio | Three-suit toolbox | 45.95% | 46.01% | +0.07 | 1 | 0 | 46.35% | 45.68% |

## Reading the results

The replay CSV shows the first differing log entry for every changed winner. A bot can choose a different attack before any new trigger resolves, because it evaluates the updated damage and swap outcomes. The stored summaries omit individual moves, so unchanged winners can still play out differently. The figures describe these decks and pilots. Uncommon combinations such as Warden borrowing Charge have separate [interaction tests](../../../tests/wording.test.mjs).

Raw results include the [first revised run](games.json.gz), [second control](control.json.gz) and [second revised run](confirmation.json.gz). See [reproduction commands](../../../sim/README.md).
