# First Message · balance playtest

**15,872 finished duels** across 32 decks and 496 matchups. The starter and all 18 Mari decks faced every other deck. Thirteen additional lists cover the four single suits, all six pairs and a three-suit deck. [Matchup data](matchups.csv) · [All game results and lists](games.json.gz) · [Card art](../../../assets/ART.md)

## Is going first an advantage?

| Pilot on both sides | Games | First wins | Second wins | Draws | First minus second, points |
|---|---:|---:|---:|---:|---:|
| Mari | 11,904 | 50.5% | 49.2% | 0.3% | +1.3 ± 1.5 |
| Second policy | 3,968 | 49.3% | 50.3% | 0.4% | -1.0 ± 2.5 |

The starting player gets a setup turn. The second player may attack and play a Utility immediately and draws two on their first turn, or three if they hold at most one Ace before drawing. This counts as one turn draw, so it never triggers Spark or Surge.

Mari decks ranged from **45.3%** (Feral Mari, Magpie) to **56.3%** (Golden Mari, Gym Leader) against the field with the live AI. Order still matters to particular strategies. The largest estimates for going first and second were Office Mari (+10.2 points going first) and Poison and punish (-10.2 points going first).

## Deck results

Each deck played 744 games with Mari’s AI and 248 with the second policy. The first two win columns use the live AI. The last column tests how much results move when both players use a different strategy.

| ID | Deck or featured Character | First | Second | Both | First minus second, points | Second policy |
|---|---|---:|---:|---:|---:|---:|
| Starter | Call Your Shot | 47.0% | 53.2% | 50.1% | -6.0 ± 6.1 | 48.0% |
| M1A | Classic Mari | 52.4% | 53.8% | 53.1% | -1.3 ± 5.8 | 48.8% |
| M1B | Classic Mari, Risk Taker | 52.2% | 54.0% | 53.1% | -1.1 ± 5.9 | 52.0% |
| M1C | Classic Mari, Class Captain | 51.1% | 50.5% | 50.8% | +0.3 ± 5.9 | 47.6% |
| M2A | Office Mari | 52.7% | 42.5% | 47.6% | +10.2 ± 5.4 | 51.6% |
| M2B | Office Mari, Archivist | 53.2% | 49.2% | 51.2% | +4.0 ± 5.8 | 51.2% |
| M2C | Office Mari, Shift Lead | 47.6% | 46.8% | 47.2% | +0.8 ± 6.2 | 48.8% |
| M3A | Dottore Mari, Superfan | 50.5% | 47.3% | 48.9% | +3.1 ± 5.8 | 47.6% |
| M3B | Dottore Mari, Fan Club President | 51.3% | 46.2% | 48.8% | +5.2 ± 5.8 | 48.0% |
| M3C | Dottore Mari, Hype Squad | 53.8% | 48.7% | 51.2% | +4.6 ± 5.4 | 51.2% |
| M4A | Mari, the Golden One | 46.5% | 48.7% | 47.6% | -2.2 ± 5.9 | 48.0% |
| M4B | Golden Mari, Powerlifter | 48.4% | 44.1% | 46.2% | +4.3 ± 6.3 | 45.2% |
| M4C | Golden Mari, Gym Leader | 58.3% | 54.3% | 56.3% | +4.4 ± 5.7 | 54.0% |
| M5A | Safari Mari | 52.7% | 44.6% | 48.7% | +8.1 ± 5.8 | 44.4% |
| M5B | Safari Mari, Field Medic | 56.2% | 52.2% | 54.2% | +4.2 ± 5.7 | 59.7% |
| M5C | Safari Mari, Guide | 51.9% | 50.8% | 51.3% | +0.9 ± 5.8 | 58.1% |
| M6A | Feral Raccoon Mari | 51.9% | 48.9% | 50.4% | +3.0 ± 5.6 | 56.9% |
| M6B | Feral Mari, Bin Raider | 49.5% | 50.5% | 50.0% | -1.1 ± 6.0 | 50.4% |
| M6C | Feral Mari, Magpie | 46.0% | 44.6% | 45.3% | +1.3 ± 6.2 | 53.6% |
| Rush | Spade rush | 51.3% | 46.5% | 48.9% | +4.7 ± 5.5 | 48.0% |
| Ward | Heart fortress | 57.0% | 46.8% | 51.9% | +10.2 ± 5.7 | 63.3% |
| Mill | Diamond mill | 48.4% | 53.2% | 50.8% | -4.8 ± 6.3 | 51.2% |
| Tools | Club workshop | 49.5% | 46.5% | 48.0% | +2.7 ± 5.9 | 52.8% |
| Venom | Poison and punish | 47.6% | 58.1% | 52.8% | -10.2 ± 5.9 | 44.4% |
| Spark | Draw into Spark | 47.8% | 51.6% | 49.7% | -3.5 ± 5.4 | 34.3% |
| Relay | Swap and relay | 47.6% | 56.2% | 51.9% | -8.3 ± 6.0 | 39.5% |
| Lock | Protection and denial | 49.2% | 50.0% | 49.6% | -0.8 ± 5.6 | 51.2% |
| Lab | Self-poison | 51.1% | 50.3% | 50.7% | +0.4 ± 6.0 | 41.5% |
| Burst | Discard and reload | 53.2% | 52.2% | 52.7% | +0.8 ± 5.7 | 56.5% |
| Camp | Full Bench | 50.8% | 44.6% | 47.7% | +6.0 ± 5.9 | 46.0% |
| Scrap | Recycled gear | 46.0% | 44.9% | 45.4% | +1.2 ± 6.0 | 52.0% |
| Trio | Three-suit toolbox | 43.3% | 43.8% | 43.5% | -0.8 ± 5.7 | 48.0% |

## What happened on the table

- A duel ran 18.0 turns on average, counting each player’s turn separately.
- The Golden One assembled in 317 of 744 Golden A games. The simulation fails if the assembly strategy ever plays a piece from hand.
- Superfan and Dr. Quill shared the two Active slots in 70.6% of Dynamic Duo games.
- Across 202,459 completed turns, the acting player ended with over seven cards 6.9% of the time and over ten 2.3% of the time. The largest hand at that point was 29. No forced discard was added. Hands were measured before end-of-turn effects.
- During the first three completed turns per player, 3.6% of those turns went by without an Ace available to attach. The simulator tracks availability in Prep and whether an Ace was played from hand.

## Method and limits

Each pair of decks played the same deal twice, switching who went first. The physical seats alternate across deals. Every game checks final card inventories, legal play and the chain guard. The two bots share the engine and setup. Strategy decisions can change after the order switch, so this estimates results under those policies. Human play can differ.

Win percentages exclude draws from wins and include them in the denominator. Each order difference gives half a point for a draw and uses one observation per matched deal. The ± figure is an approximate 95% margin from the sample standard deviation of the paired differences. These are individual intervals across a fixed field. The largest and smallest of 32 estimates are especially noisy.

Reproduce with `node sim/audit.mjs 12 4 799101 final` then `node sim/audit-report.mjs`. The result file includes both pilot groups and the seed for each pair.
