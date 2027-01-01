# Local Collection checks

## A new city

`node sim/city-live.mjs 200 8642` exercised 200 automated Collection duels with the two starter decks, 600 games between the other residents and the worker’s private deck trials. The runner saved and restored the city each round. It checked ownership, legal lists, the four-deck limit, separate opponents at each table and Golden A’s fixed difficulty.

| Player duels | Active decks across 12 rivals | Accepted edits | Edits using observed pairs | Easy / Medium / Hard |
|---:|---:|---:|---:|---:|
| 0 | 19 | 0 | 0 | 0 / 18 / 1 |
| 10 | 19 | 4 | 0 | 0 / 18 / 1 |
| 25 | 20 | 8 | 1 | 5 / 10 / 5 |
| 50 | 32 | 16 | 3 | 7 / 17 / 8 |
| 100 | 44 | 31 | 12 | 10 / 23 / 11 |
| 200 | 47 | 63 | 24 | 12 / 22 / 13 |

The rivals kept 63 of 361 proposed edits. The simulated player faced an alternate in 54 duels. Opponents won 16/33 Easy games, 52/113 Medium games and 33/54 Hard games. This changing schedule mixes different decks, opponents and experience. The small Easy sample finished slightly ahead of Medium.

The final city occupied 136,713 bytes of JSON. Node took a median of 1.77 seconds per background round, with 95% finishing within 4.57 seconds. This measures local computation including deck trials. Mobile devices will vary. The game runs it separately from table interactions.

## Mature cities

`node sim/city-ratings.mjs` uses the [previous study](rival-audit.md) checkpoints for eight cities. It assigns levels using ordinary NPC games, then tests the current decision code and stronger personality preferences. All 350 ordinary decks faced both starters in both starting orders on fresh deals. No trial or verification match affected learning.

| Level | Games | NPC points | NPC score |
|---|---:|---:|---:|
| Easy | 468 | 179.5 | 38.4% |
| Medium | 460 | 238 | 51.7% |
| Hard | 472 | 277 | 58.7% |

A win counts as one point and a draw counts as half. The mature test shows separation across these starter matchups. It does not predict individual human results or measure eight new careers with the live rules.
