# Additional playtests

15,872 extra games on the same deals as the main 0.6.2 sample. No changes to the playable lists or rules.

## Defender choices

The defender uses the first legal Bench slot when the named attack from the listed deck offers a choice. All other choices and both bots’ planning still use 0.6.2. The result estimates the value of the final choice. It does not reproduce older AI planning.

| Attacking deck | First replacement for | Normal | First slot | Change in points | Choices |
|---|---|---:|---:|---:|---:|
| Paper trail | Retcon | 44.8% | 46.0% | 1.26 ± 0.69 | 913 |
| Shift change | Retcon | 47.6% | 48.4% | 0.81 ± 0.64 | 753 |
| Shift change | Shift Change | 47.6% | 49.3% | 1.71 ± 0.78 | 1220 |
| Shift change | Both | 47.6% | 50.5% | 2.87 ± 1.01 | 1927 |

## Dynamic Duo

Research Notes and He Noticed Me!! both resolved on the same turn in 1322 of 1984 games (66.6%). They can resolve in either order. Simultaneous presence and a shared trigger turn measure different parts of the strategy.

## Three more Aces

Each test list exchanges one copy of each named card for three Aces of its suit. Recycled gear gets two Clubs and one Diamond. This tests the whole substitution, including the loss of the three cards. Dry turns count each player’s first three completed turns with no Ace available for a normal attachment.

| Deck | Removed | Normal | More Aces | Change in points | Dry before | Dry after |
|---|---|---:|---:|---:|---:|---:|
| Heart fortress | Cover, Sleep Mode, Bandage | 42.2% | 48.9% | 6.70 ± 2.61 | 14.2% | 8.0% |
| Club workshop | Asset Library, Tool Belt, Padding | 39.3% | 39.8% | 0.45 ± 2.64 | 8.6% | 3.9% |
| Recycled gear | Asset Library, Regenerate, Padding | 43.0% | 46.7% | 3.68 ± 2.70 | 9.3% | 4.9% |

Each row covers 1,984 games. Margins are approximate 95% intervals for the change, treating each deal and its reversed turn order as a pair. Run `node sim/probes.mjs` after the main simulation.
