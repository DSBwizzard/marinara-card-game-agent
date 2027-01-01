# Chasing one specific Full Art Legendary

**Saving and crafting took a median of 37 completed duels at a 50% win rate in both sets.** Using Dust Extras after each win shortened the median to 35. In those Dust Extras runs, only 157 of 10,000 players pulled The High Roller before crafting and 51 of 10,000 pulled Superfan.

[Simulation](../../../sim/full-art-chase.mjs) · [Full results and fixture IDs](results.json) · [Booster rules](../../../src/booster.js) · [Collection rewards](../../../src/collection.js)

## Packs alone

Both sets have 30 simulated Full Arts, including every Legendary. The current booster rolls a Legendary 5% of the time and Full Art independently 5% of the time. On a double hit it chooses uniformly among that set’s Legendary cards. Any Full Art Legendary therefore averages one per 400 packs. The other Full Art slots never compete with a Legendary on this roll.

| Target | Chance per pack | Chance per two-pack win | Median wins | Mean wins | Wins for 90% chance | Chance by 100 wins |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| The High Roller | 1 in 2,400 | 0.0833% | 832 | 1,200.3 | 2,763 | 8.00% |
| Dottore Mari, Superfan | 1 in 7,600 | 0.0263% | 2,634 | 3,800.3 | 8,750 | 2.60% |

The win thresholds use the exact chance of at least one hit in 2 × wins independent packs. For L Legendaries, P(hit by win n) = 1 − (1 − 0.0025 / L)^(2n). There is no guaranteed drop. First-win awards and the starter supply Standard copies.

| Direct simulation | Packs | Full Arts | Full Art Legendaries | Target hits |
| --- | ---: | ---: | ---: | ---: |
| First Message | 1,000,000 | 50,132 | 2,494 | 414 |
| Professor Mari | 1,000,000 | 50,035 | 2,496 | 123 |

## Earn the card by pulling or crafting it

All times below are completed duels, including losses. The player starts with the protected starter, unlimited basic Aces and zero Dust. The player pursues one card, opens the two packs earned for every win against that set and crafts the target as soon as 3,200 Dust is available. A completed win grants 150 Dust and a completed loss grants 25. Pulling the target from either pack on the decisive win counts as a pull.

| Set | Win rate | Keep all cards, median | Dust Extras, median | Dust Extras, middle 80% | Dust Extras, pulled before crafting |
| --- | ---: | ---: | ---: | ---: | ---: |
| First Message | 30% | 52 | 50 | 41–59 | 1.43% |
| First Message | 50% | 37 | 35 | 30–41 | 1.57% |
| First Message | 70% | 28 | 27 | 24–31 | 1.50% |
| First Message | 100% | 22 | 20 | 20–21 | 1.63% |
| Professor Mari | 30% | 52 | 49 | 40–59 | 0.36% |
| Professor Mari | 50% | 37 | 35 | 29–41 | 0.51% |
| Professor Mari | 70% | 28 | 27 | 23–31 | 0.50% |
| Professor Mari | 100% | 22 | 20 | 19–21 | 0.49% |

Dust Extras converts only surplus Standard copies above the playable limit. Full Arts and starter cards stay intact. The scenarios use the same match results and booster contents. There is no other crafting or manual dusting in the comparison. Unspent Dust carries between matches. A different starting collection or spending pattern changes the result.

## Reproduction

Run `node sim/full-art-chase.mjs` from the Aces High checkout. The script runs 10,000 fresh collections per set and win rate, 80,000 total, plus one million independent boosters per set and a check of all bonus-roll intervals. It applies the actual collection functions to sampled completed wins and losses. The rates are inputs, independent of deck strength, and no live profile is involved. Opponents rotate within the target set in registry order after each win. The JSON includes both outcomes per run group and a separate reward-only saving baseline.

First Message tests 6 Legendary, 8 Rare, 8 Uncommon and 8 Common treatments. Professor Mari tests 19, 4, 4 and 3. Non-Legendary IDs serve as test fixtures. The simulated pool exists only in the simulation process. No image-generation requests or player spending settings are part of this test.
