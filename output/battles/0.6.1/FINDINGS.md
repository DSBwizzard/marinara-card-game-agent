# First Message 0.6.1 playtest

The final package went through 29,260 simulated duels. The game AI played 20,900. An independent bot that scores the current move without simulating the follow-up played 8,360. Each matchup used the same shuffled deal twice with a different player going first. Both pilots used the same setup policy. Both sides used the same pilot within each run.

The 32 decks include the starter, 18 rival lists and 13 constructed decks. Each of the 19 featured lists played all 31 alternatives. The first player won 51.1% with the game AI and 50.4% with the second bot. Draws count in each denominator. Each game checked for missing or duplicated cards, nontermination, chain faults and Golden pieces misplayed by the assembly deck.

| List | Strategy | Game AI, 1,550 games each | Second bot, 620 games each |
|---|---|---:|---:|
| Starter | Call Your Shot | 54.5% | 57.1% |
| M1A | Borrowed thunder | 56% | 52.4% |
| M1B | Calculated risks | 56.8% | 56.8% |
| M1C | Cover the class | 54.9% | 54.7% |
| M2A | Paper trail | 47% | 46.6% |
| M2B | Records department | 49.4% | 48.9% |
| M2C | Shift change | 49.7% | 52.6% |
| M3A | Dynamic Duo | 49.9% | 52.7% |
| M3B | Fan club | 50.1% | 47.7% |
| M3C | Going viral | 49.4% | 49.7% |
| M4A | The Golden One | 44.2% | 51.3% |
| M4B | Backspin | 51% | 45.2% |
| M4C | No pain, no gain | 50.7% | 56.1% |
| M5A | Full party | 50.6% | 46.1% |
| M5B | Field clinic | 51.9% | 53.1% |
| M5C | The long way home | 53.1% | 57.1% |
| M6A | Trash to treasure | 52.1% | 47.7% |
| M6B | Bin raid | 55% | 54% |
| M6C | Shiny things | 53.9% | 55.8% |

## What actually happened

- **Dynamic Duo** paired Superfan and Dr. Quill in the Active slots at least once in 70.9% of its games with the main AI. It won 49.9% overall. Reducing the early damage of Controlled Trial to 10 and removing extra damage from the supporting package kept the draw and Empowered sequence intact.
- **The Golden One** won 685 games with the main AI. It won 557 of them by completing the set in hand (81.3%). The median assembly was duel turn 16, around the player's eighth turn. Eight assemblies finished by duel turn six. The second bot assembled in 260 of 318 wins. Neither pilot put a piece in play. The result varies by pilot, so the first player tests should check how often the deck gets trapped by Prizes, whether interacting with its hand feels fair and whether it can survive fast attackers.
- **Classic B** still won 56.8% with both pilots. Keep an eye on recoil followed by an Empowered attack. Office A was at 47% with the primary pilot. Human decisions about the timing of Red Tape may change that.
- The scripts cover legal moves, deterministic seeds and game outcomes. They cannot measure enjoyment or establish human competitive balance. The 13 constructed decks are comparison opponents. They did not play each other in these runs.

## Reproduction

Run `node sim/cycle.mjs 25 "" 1089543` and `node sim/cycle.mjs 10 "" 248394 foil` using Node 24. For a targeted run, replace the empty argument with a list ID such as M4A.

The release also passed 69 automated tests and 710 archived game replays. Run `node sim/replay.mjs` separately with each of `--original`, `--previous`, `--050` and `--060`. The packaged browser suite covers mobile prompts for the duo, Red Tape, Prize Exchange, Call Your Shot and Professor’s Privilege, as well as old saves, a seven-size layout check and complete duels.

[Browse all 122 cards and deck lists](../../../FIRST_MESSAGE.md)
