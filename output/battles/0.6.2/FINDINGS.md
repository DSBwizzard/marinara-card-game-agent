# First Message · 0.6.2 playtest

**Keep the new choices. Test Club workshop and Office Mari next.** The first player won 50.2% of games with the game AI. The median duel ended on turn 18. Switching from the old rules to the new ones changed the result of 375 of 31,744 matched games. Most of the original spread between decks is still there.

[Explore all 32 decks](balance.html) · [Full results](RESULTS.md) · [Choice and Ace experiments](PROBES.md) · [Eight rematches](REMATCHES.md)

## How the Maris performed

Each letter played 1,984 games against the rest of the field with the game AI. The last two columns average all three lists for that Mari. The second bot uses a simpler strategy that favors immediate rewards.

| Mari | A | B | C | All three | Second bot |
|---|---:|---:|---:|---:|---:|
| Classic | 56.5% | 55.9% | 57.2% | 56.5% | 53.1% |
| Office | 44.8% | 49.5% | 47.6% | 47.3% | 52.9% |
| Dottore | 53.1% | 51.8% | 53.2% | 52.7% | 51.9% |
| Golden | 46.5% | 47.9% | 49.4% | 47.9% | 52.7% |
| Safari | 50.4% | 51.9% | 56.1% | 52.8% | 51.1% |
| Feral | 50.5% | 55.7% | 51.6% | 52.6% | 52.4% |

- **Classic.** All three lists are near the top. Calculated risks beat Draw into Spark in roughly two out of three games under both pilots in fresh rematches. Check whether Classic's shared cards are doing too much before adjusting any one Legendary.
- **Office.** Shift change fell from 51.1% to 47.6%. Forcing the defender to use the first legal replacement against both Retcon and Shift Change brought it back to 50.5%, with the new AI planning left intact. Most of that drop is consistent with defenders making useful choices. Try playing around the opponent’s best replacement before increasing damage. Paper trail was weakest with the game AI at 44.8% but reached 53.9% under the second bot.
- **Dottore.** Dynamic Duo put both partners in the Active slots together in 71.4% of games. Research Notes and He Noticed Me!! both resolved on a shared turn in 66.6% of games. The deck won 53.1% overall. There is no obvious reason to raise the reward for pairing them.
- **Golden.** The Golden One won 46.5%. Assembly delivered 763 of 923 wins. Only 25 of 1,984 games ended by assembling the pieces by turn six. In the larger rematch sample, the game AI won 69.3% against Heart fortress and 40.4% against Self-poison. Check whether slower opponents have enough ways to pressure the assembly deck.
- **Safari.** The largest disagreement between pilots came from Full party at 50.4% versus 35.2%. The long way home went the other way at 56.1% versus 66.4%. Human play would help separate the strength of these cards from how the bots handle swapping and filling the Bench.
- **Feral.** Bin raid stayed near 56% with both pilots. The other two lists were close to even. Look at Bin raid separately if Feral needs tuning.

## Where to start in the deckbuilder

**Club workshop** won 39.3% overall and lost 72.3% of its larger rematch against the starter with the game AI. Moving from 18 to 21 Aces more than halved its early turns without an Ace, yet its win rate only reached 39.8%. I would test a stronger attack payoff for using Equipment before adding more resource support.

**Heart fortress** benefited from going from 17 to 20 Aces. Trading a copy each of Cover, Sleep Mode and Bandage for three Hearts raised its win rate from 42.2% to 48.9%. **Recycled gear** went from 43.0% to 46.7% with two more Clubs and one more Diamond. Those are candidate lists for playtesting. All three experiments also changed which cards were cut.

**Call Your Shot**, the starter, led at 58.2%. **Draw into Spark** finished at 47.7%, giving little evidence that the draw package dominates this field. **Three-suit good stuff** was last at 30.9%. It deliberately mixes expensive cards and competing suit requirements. Its result says little about a tuned three-suit list.

## Scope

The post-update run included 99,456 simulated games. The main comparison included 31,744 games under 0.6.1 rules and 31,744 under 0.6.2 on the same deals, plus 11,904 games under 0.6.2 with the second bot. Another 15,872 games replayed those deals for focused tests. The last 8,192 games used fresh deals for selected rematches. Those replays share the same starting deals as the main comparison. The primary deck table uses only the main comparison.

The 32 lists cover all 122 cards. Results describe these exact lists and bots. A low win rate for a particular list does not establish that the whole suit needs a buff. The diagnostic changes stayed in the simulator. The Pi runs the tested 0.6.2 build with the original deck lists.
