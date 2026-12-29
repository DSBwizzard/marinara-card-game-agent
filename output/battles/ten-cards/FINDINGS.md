# First Message and Professor Mari · balance playtest

**14,060 finished duels** across 38 decks and 703 matchups. The starter, six First Message opponents and all 18 Mari decks faced every other deck. Thirteen additional lists cover the four single suits, all six pairs and a three-suit deck. [Matchup data](matchups.csv) · [All game results and lists](games.json.gz) · [Card art](../../../assets/ART.md)

## Is going first an advantage?

| Pilot on both sides | Games | First wins | Second wins | Draws | First minus second, points |
|---|---:|---:|---:|---:|---:|
| Mari | 11,248 | 49.5% | 50.2% | 0.3% | -0.6 ± 1.5 |
| Second policy | 2,812 | 48.6% | 50.9% | 0.4% | -2.3 ± 3.0 |

The starting player gets a setup turn. The second player may attack and play a Utility immediately and draws two on their first turn, or three if they hold at most one Ace before drawing. This counts as one turn draw, so it never triggers Spark or Surge.

Mari decks ranged from **39.9%** (Office Mari) to **55.1%** (Classic Mari, Class Captain) against the field with the live AI. Order still matters to particular strategies. The largest estimates for going first and second were Heart fortress (+8.8 points going first) and Diamond mill (-10.6 points going first).

## Deck results

Each deck played 592 games with Mari’s AI and 148 with the second policy. The first two win columns use the live AI. The last column tests how much results move when both players use a different strategy.

| ID | Deck or featured Character | First | Second | Both | First minus second, points | Second policy |
|---|---|---:|---:|---:|---:|---:|
| Starter | Call Your Shot | 51.4% | 51.7% | 51.5% | -0.3 ± 6.9 | 43.9% |
| L1 | The High Roller | 53.4% | 53.4% | 53.4% | 0.0 ± 6.4 | 52.0% |
| F19 | Narrative Director, Final Cut | 52.0% | 58.8% | 55.4% | -6.6 ± 6.4 | 62.8% |
| F20 | Lorebook Keeper, Living Archive | 46.3% | 49.7% | 48.0% | -3.4 ± 6.3 | 57.4% |
| F22 | Switchboard Siren, On Call | 55.1% | 49.7% | 52.4% | +5.4 ± 6.7 | 55.4% |
| F24 | Relationship Tracker, Kindred Spirits | 45.3% | 50.3% | 47.8% | -5.4 ± 6.6 | 50.0% |
| F26 | Quartermaster, Fully Equipped | 51.0% | 51.4% | 51.2% | -0.3 ± 6.6 | 55.4% |
| M1A | Classic Mari | 45.6% | 47.0% | 46.3% | -1.2 ± 5.8 | 48.0% |
| M1B | Classic Mari, Risk Taker | 53.7% | 55.4% | 54.6% | -1.5 ± 6.4 | 49.3% |
| M1C | Classic Mari, Class Captain | 56.4% | 53.7% | 55.1% | +2.7 ± 6.3 | 45.9% |
| M2A | Office Mari | 42.2% | 37.5% | 39.9% | +4.6 ± 6.5 | 54.7% |
| M2B | Office Mari, Archivist | 48.0% | 46.3% | 47.1% | +1.7 ± 6.4 | 41.9% |
| M2C | Office Mari, Shift Lead | 48.0% | 47.0% | 47.5% | +1.0 ± 6.5 | 48.6% |
| M3A | Dottore Mari, Superfan | 48.3% | 53.4% | 50.8% | -5.1 ± 6.7 | 48.6% |
| M3B | Dottore Mari, Fan Club President | 52.7% | 48.3% | 50.5% | +4.1 ± 6.6 | 45.9% |
| M3C | Dottore Mari, Hype Squad | 51.4% | 49.7% | 50.5% | +2.4 ± 5.8 | 46.6% |
| M4A | Mari, the Golden One | 44.3% | 50.3% | 47.3% | -5.9 ± 5.9 | 52.7% |
| M4B | Golden Mari, Powerlifter | 48.0% | 50.3% | 49.2% | -2.5 ± 6.6 | 40.5% |
| M4C | Golden Mari, Gym Leader | 49.0% | 50.3% | 49.7% | -1.2 ± 6.7 | 49.3% |
| M5A | Safari Mari | 48.3% | 47.0% | 47.6% | +1.5 ± 6.3 | 34.5% |
| M5B | Safari Mari, Field Medic | 53.4% | 46.6% | 50.0% | +6.6 ± 5.9 | 54.7% |
| M5C | Safari Mari, Guide | 54.1% | 48.0% | 51.0% | +5.9 ± 6.8 | 54.7% |
| M6A | Feral Raccoon Mari | 55.4% | 52.0% | 53.7% | +3.0 ± 6.5 | 50.0% |
| M6B | Feral Mari, Bin Raider | 53.7% | 53.4% | 53.5% | +0.2 ± 6.5 | 64.9% |
| M6C | Feral Mari, Magpie | 47.3% | 46.6% | 47.0% | +0.7 ± 6.6 | 53.4% |
| Rush | Spade rush | 49.3% | 48.0% | 48.6% | +1.5 ± 6.6 | 50.7% |
| Ward | Heart fortress | 53.0% | 44.3% | 48.6% | +8.8 ± 6.1 | 53.4% |
| Mill | Diamond mill | 50.0% | 60.5% | 55.2% | -10.6 ± 6.6 | 49.3% |
| Tools | Club workshop | 49.3% | 48.6% | 49.0% | +1.0 ± 6.3 | 56.1% |
| Venom | Poison and punish | 48.0% | 50.7% | 49.3% | -2.5 ± 6.2 | 50.0% |
| Spark | Draw into Spark | 51.0% | 55.1% | 53.0% | -4.4 ± 6.9 | 43.9% |
| Relay | Swap and relay | 47.6% | 48.3% | 48.0% | -0.5 ± 6.5 | 37.8% |
| Lock | Protection and denial | 49.3% | 51.4% | 50.3% | -2.0 ± 6.0 | 46.6% |
| Lab | Self-poison | 44.9% | 48.6% | 46.8% | -3.7 ± 6.4 | 49.3% |
| Burst | Discard and reload | 55.1% | 53.4% | 54.2% | +1.9 ± 6.5 | 56.8% |
| Camp | Full Bench | 43.6% | 51.7% | 47.6% | -8.3 ± 6.6 | 40.5% |
| Scrap | Recycled gear | 43.2% | 49.0% | 46.1% | -5.7 ± 6.8 | 53.4% |
| Trio | Three-suit toolbox | 44.3% | 49.0% | 46.6% | -4.9 ± 6.4 | 42.6% |

## What happened on the table

- A duel ran 17.7 turns on average, counting each player’s turn separately.
- The Golden One assembled in 255 of 592 Golden A games. The simulation checks for playing pieces, trading them into Prizes or spending them on a bet.
- Superfan and Dr. Quill shared the two Active slots in 69.9% of Dynamic Duo games. Mari cheered while they were together in 66.6% of all Dynamic Duo games.
- In 592 Backspin games, Powerlifter accepted Spotter in 300 and used Personal Best after Spotter on the same turn in 81.
- Safari A had repeated names on the Bench for 50 of 330 uses of The Whole Expedition.
- Across 188,154 completed turns, the acting player ended with over seven cards 5.8% of the time and over ten 1.6% of the time. The largest hand at that point was 29. No forced discard was added. Hands were measured before end-of-turn effects.
- During the first three completed turns per player, 3.7% of those turns went by without an Ace available to attach. The simulator tracks availability in Prep and whether an Ace was played from hand.

## Method and limits

Each pair of decks played the same deal twice, switching who went first. The physical seats alternate across deals. Every game checks final card inventories, legal play and the chain guard. The two bots share the engine and setup. Strategy decisions can change after the order switch, so this estimates results under those policies. Human play can differ.

Win percentages exclude draws from wins and include them in the denominator. Each order difference gives half a point for a draw and uses one observation per matched deal. The ± figure is an approximate 95% margin from the sample standard deviation of the paired differences. These are individual intervals across a fixed field. The largest and smallest of 38 estimates are especially noisy.

Reproduce with `node sim/audit.mjs 8 2 1012487 ten-cards` then `node sim/audit-report.mjs ten-cards`. The result file includes both pilot groups and the seed for each pair.
