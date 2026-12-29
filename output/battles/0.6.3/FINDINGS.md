# First Message · 0.6.3 playtest

**190,464 finished duels** across 32 decks and 496 matchups. This run uses fresh deals after tuning. The starter and all 18 Mari decks faced every other deck. Thirteen additional lists cover the four single suits, all six pairs and a three-suit deck. [Matchup data](matchups.csv) · [All game results and lists](games.json.gz) · [Card art](ART.html)

## Is going first an advantage?

| Pilot on both sides | Games | First wins | Second wins | Draws | First minus second, points |
|---|---:|---:|---:|---:|---:|
| Mari | 142,848 | 49.7% | 50.0% | 0.3% | -0.3 ± 0.4 |
| Second policy | 47,616 | 49.1% | 50.6% | 0.4% | -1.5 ± 0.7 |

The starting player gets a setup turn. The second player may attack and play a Utility immediately and draws two on their first turn, or three if they hold at most one Ace before drawing. This counts as one turn draw, so it never triggers Spark or Surge.

Mari decks ranged from **46.8%** (Golden Mari, Powerlifter) to **53.6%** (Safari Mari, Field Medic) against the field with the live AI. Order still matters to particular strategies. The largest estimates for going first and second were Heart fortress (+6.4 points going first) and Poison and punish (-7.7 points going first).

## Deck results

Each deck played 8,928 games with Mari’s AI and 2,976 with the second policy. The first two win columns use the live AI. The last column tests how much results move when both players use a different strategy.

| ID | Deck or featured Character | First | Second | Both | First minus second, points | Second policy |
|---|---|---:|---:|---:|---:|---:|
| Starter | Call Your Shot | 53.8% | 53.3% | 53.5% | +0.5 ± 1.7 | 46.7% |
| M1A | Classic Mari | 50.6% | 52.3% | 51.4% | -1.7 ± 1.7 | 53.5% |
| M1B | Classic Mari, Risk Taker | 50.4% | 55.2% | 52.8% | -4.7 ± 1.7 | 49.2% |
| M1C | Classic Mari, Class Captain | 52.5% | 50.9% | 51.7% | +1.6 ± 1.6 | 44.9% |
| M2A | Office Mari | 51.3% | 49.8% | 50.5% | +1.5 ± 1.6 | 55.1% |
| M2B | Office Mari, Archivist | 50.1% | 49.8% | 49.9% | +0.3 ± 1.7 | 51.5% |
| M2C | Office Mari, Shift Lead | 50.5% | 50.6% | 50.5% | -0.1 ± 1.7 | 51.9% |
| M3A | Dottore Mari, Superfan | 49.4% | 48.3% | 48.9% | +1.1 ± 1.7 | 47.6% |
| M3B | Dottore Mari, Fan Club President | 50.1% | 45.3% | 47.7% | +4.7 ± 1.7 | 47.8% |
| M3C | Dottore Mari, Hype Squad | 50.7% | 50.6% | 50.7% | -0.0 ± 1.7 | 43.9% |
| M4A | Mari, the Golden One | 45.4% | 48.9% | 47.2% | -3.5 ± 1.6 | 49.3% |
| M4B | Golden Mari, Powerlifter | 47.1% | 46.5% | 46.8% | +0.7 ± 1.7 | 53.9% |
| M4C | Golden Mari, Gym Leader | 51.8% | 53.5% | 52.7% | -1.6 ± 1.7 | 54.3% |
| M5A | Safari Mari | 50.8% | 47.4% | 49.1% | +3.3 ± 1.6 | 40.1% |
| M5B | Safari Mari, Field Medic | 55.2% | 52.0% | 53.6% | +3.2 ± 1.6 | 58.1% |
| M5C | Safari Mari, Guide | 50.8% | 49.0% | 49.9% | +1.8 ± 1.7 | 57.6% |
| M6A | Feral Raccoon Mari | 51.9% | 51.4% | 51.7% | +0.5 ± 1.7 | 53.8% |
| M6B | Feral Mari, Bin Raider | 47.7% | 47.1% | 47.4% | +0.6 ± 1.7 | 49.2% |
| M6C | Feral Mari, Magpie | 49.5% | 48.2% | 48.9% | +1.3 ± 1.7 | 49.2% |
| Rush | Spade rush | 49.6% | 51.1% | 50.4% | -1.6 ± 1.7 | 51.8% |
| Ward | Heart fortress | 55.5% | 49.2% | 52.3% | +6.4 ± 1.6 | 58.9% |
| Mill | Diamond mill | 49.4% | 55.1% | 52.3% | -5.7 ± 1.7 | 50.7% |
| Tools | Club workshop | 49.6% | 46.4% | 48.0% | +3.1 ± 1.6 | 56.6% |
| Venom | Poison and punish | 46.4% | 54.1% | 50.2% | -7.7 ± 1.7 | 47.6% |
| Spark | Draw into Spark | 46.7% | 50.3% | 48.5% | -3.6 ± 1.6 | 44.1% |
| Relay | Swap and relay | 47.0% | 49.4% | 48.2% | -2.5 ± 1.7 | 41.4% |
| Lock | Protection and denial | 45.7% | 48.1% | 46.9% | -2.4 ± 1.6 | 50.2% |
| Lab | Self-poison | 45.5% | 49.5% | 47.5% | -3.9 ± 1.7 | 41.5% |
| Burst | Discard and reload | 52.4% | 54.0% | 53.2% | -1.6 ± 1.7 | 53.6% |
| Camp | Full Bench | 48.2% | 49.2% | 48.7% | -1.1 ± 1.7 | 42.4% |
| Scrap | Recycled gear | 49.7% | 47.7% | 48.7% | +1.9 ± 1.8 | 51.1% |
| Trio | Three-suit toolbox | 46.1% | 45.4% | 45.7% | +0.7 ± 1.7 | 46.8% |

## What happened on the table

- A duel ran 18.0 turns on average, counting each player’s turn separately.
- The Golden One assembled in 3,700 of 8,928 Golden A games. The simulation fails if the assembly strategy ever plays a piece from hand.
- Superfan and Dr. Quill shared the two Active slots in 71.4% of Dynamic Duo games.
- Across 2,428,829 completed turns, the acting player ended with over seven cards 6.7% of the time and over ten 2.2% of the time. The largest hand at that point was 38. No forced discard was added. Hands were measured before end-of-turn effects.
- During the first three completed turns per player, 3.8% of those turns went by without an Ace available to attach. The simulator tracks availability in Prep and whether an Ace was played from hand.

## Method and limits

Each pair of decks played the same deal twice, switching who went first. The physical seats alternate across deals. Every game checks final card inventories, legal play and the chain guard. The two bots share the engine and setup. Strategy decisions can change after the order switch, so this estimates results under those policies. Human play can differ.

Win percentages exclude draws from wins and include them in the denominator. Each order difference gives half a point for a draw and uses one observation per matched deal. The ± figure is an approximate 95% margin from the sample standard deviation of the paired differences. These are individual intervals across a fixed field. The largest and smallest of 32 estimates are especially noisy.

Reproduce with `node sim/audit.mjs 144 48 4651201 final` then `node sim/audit-report.mjs`. The result file includes both pilot groups and the seed for each pair.
