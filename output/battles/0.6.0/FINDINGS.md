# First Message · 0.6.0 balance results

**29 of 32 decks scored between 45% and 55%.** In 0.5.0, 22 did. Among the starter and the 18 Mari decks the count changed from 14 to 18 of 19. Scores count wins plus half of draws.

Across the 32 decks, the mean distance from even changed from 4.5 to 2.5 percentage points. The previous range was Full Bench (38.6%) to Ace’s Relay (61.1%). This time it was Three-suit good stuff (39.8%) to Protection and denial (56.3%).

| Measure | 0.5.0 | 0.6.0 |
| --- | ---: | ---: |
| First player | 50.0% | 50.1% |
| First player, built-in decks only | 50.3% | 50.4% |
| Ace’s Relay | 61.1% | 48.5% |
| Spade rush | 57.2% | 52.0% |
| Full Bench | 38.6% | 46.4% |
| Draw into Spark | 52.7% | 46.3% |
| Discard and reload | 44.9% | 50.2% |
| Heart fortress | 45.0% | 49.0% |
| Club workshop | 50.0% | 49.8% |
| Diamond mill | 55.0% | 53.8% |
| All games ending by deck-out | 3.9% | 2.7% |

First-player scores were 50.3% and 49.8% under the two bots. The median duel took 18 and 19 turns respectively. These tests use the same two-card opening draw for the second player in both versions.

## What changed

- **Recovery.** Choose any eligible card, regardless of discard or attachment order. Cache includes its newly milled Aces. Workshop allows two copies. If there is only one outcome the game takes it automatically. Dottore Mari can choose which negative condition to give away. The seven Legendaries keep their abilities, damage and costs.
- **Early pressure.** Finisher’s Venom now costs ♠☆ for 20 plus Poisoned. Heavy Hitter’s 40-damage Strike, Daredevil’s All in and Haptic Feedback’s Aftershock need ♠♠. Daredevil has 110 HP and deals 40 with All in. Knowledge Router needs ♦♦ for Detour. Guard has 120 HP.
- **Payoffs.** Warden’s second attack deals 40. Calls has 110 HP. Call waiting and Music DJ’s Drop the bass each start at 40 before their bonus. New horizons starts at 30, Panorama costs ♣♣ and Plug and play starts at 40. Noodle has 110 HP. Going viral hits both opposing Active Characters for 20 each, or 30 each when either friendly Active Character has a negative condition.
- **8-Ball Pool.** Chalk up deals 30 and can reclaim the Ace that matters to you. Break shot still deals 60 and discards an attached Ace. Use the regular attachment in Prep 2 to reload after Chalk up, or use Restore Backup to put a discarded Ace on a Benched ally. The same resource creates two distinct plans.
- **Opponents.** Classic B uses Long-Term Memory to protect a recoil attacker. Office B adds Warden. Dottore B pairs Persona Stats and Music DJ with Noodle. Golden Chad A adds Duelist, Safari B adds Memory Nag, and Feral Raccoon C uses Padding and Card Evolution Auditor. Rival Ace counts follow the revised costs. The starter list and all 13 custom tournament lists kept their card counts.

[All cards and built-in lists](../../../FIRST_MESSAGE.md) · [Rules](../../../RULEBOOK.md)

## Stress test for mixed suits

The most successful mixed list in these trials was ♠♥ with Refill at 61.5%, down from 69.5%. Guard can absorb hits while the Spade attacker builds up. The next human playtest should compare targeting Guard, using attacks that hit both Active slots, and removing Equipment. Across the main field, the three-suit list with four different Legendaries scored 39.8%. These results give little reason for a blanket suit limit.

The ♠♥♦ variant with Guard and Knowledge Router scored 69.6% before and 59.1% now. The same build with Refill instead of Context Window scored 69.0% before and 57.3% now. There is no suit limit.

| Suits | 0.5.0 search | 0.6.0 search | 0.5.0 Refill | 0.6.0 Refill |
| --- | ---: | ---: | ---: | ---: |
| ♠ | 62.7% | 56.0% | 65.0% | 58.0% |
| ♠♦ | 65.1% | 59.1% | 67.8% | 59.8% |
| ♠♥ | 68.5% | 57.8% | 69.5% | 61.5% |
| ♠♥♦ | 69.6% | 59.1% | 69.0% | 57.3% |
| ♠♣ | 55.1% | 47.0% | 58.0% | 46.8% |
| ♠♦♣ | 54.9% | 45.9% | 57.0% | 46.1% |
| ♠♥♣ | 61.2% | 49.5% | 61.9% | 49.5% |
| ♠♥♦♣ | 57.3% | 42.3% | 55.3% | 39.5% |

All eight lists have 19 Aces. Each replaces two Recruit and two Refill in Spade rush with four Context Window or four Refill. Diamonds replace four Combat with Knowledge Router. Hearts replace four Runner with Guard. Clubs replace three Heavy Hitter with Quartermaster. The deck builder recalculates the Ace split. Each row tests the whole list, including the new costs. This explains why the mono-Spade row differs from the tournament’s Rush list.

## Where to play next

- **8-Ball Pool.** The dedicated discard and reload list went from 44.9% to 50.2%. The built-in Backspin list went from 45.6% to 48.7%. These are deck-level results. They do not isolate the effect of a single card.
- **Outliers.** Above the target are Protection and denial (56.3%) and Classic Mari A · Borrowed thunder (55.4%). Below it is Three-suit good stuff (39.8%). Check whether protection and denial gives opponents enough chances to respond before adjusting the whole suit.
- **Deckbuilding.** The benefit of adding another suit depends on what the extra cards do together. One test piles up individually powerful cards with competing Ace needs. Another uses Guard to keep a cheap attacker safe. Both use 19 Aces and four Context Window in their search versions.

## All tournament decks

The final columns show the lowest and highest observed scores against a single opponent in 0.6.0. Those individual matchups have only 48 paired deals per bot, so the extremes are leads for playtesting.

| ID | Deck | 0.5.0 | 0.6.0 | Hardest opponent | Easiest opponent |
| --- | --- | ---: | ---: | --- | --- |
| Lock | Protection and denial | 53.6% | 56.3% | M2B (40.1%) | Ward (78.1%) |
| M1A | Classic Mari A · Borrowed thunder | 58.0% | 55.4% | Lock (40.6%) | M5A (70.3%) |
| M1B | Classic Mari B · Calculated risks | 57.8% | 54.1% | Lock (27.6%) | Greed (71.1%) |
| Mill | Diamond mill | 55.0% | 53.8% | M6A (31.8%) | Spark (74.0%) |
| Venom | Poison and punish | 54.3% | 53.7% | M3A (41.1%) | M4A (66.1%) |
| M6C | Feral Raccoon Mari C · Shiny things | 50.3% | 53.5% | M1A (40.6%) | Greed (66.9%) |
| M5B | Safari Mari B · Field clinic | 52.6% | 52.6% | M6C (41.1%) | M3B (67.7%) |
| M3A | Dottore Mari A · I volunteer! | 58.4% | 52.4% | Ward (41.9%) | M4B (64.8%) |
| Rush | Spade rush | 57.2% | 52.0% | Venom (36.5%) | M4A (67.7%) |
| M6A | Feral Raccoon Mari A · Trash to treasure | 48.7% | 51.4% | M1B (36.7%) | Mill (68.2%) |
| M2C | Office Mari C · Shift change | 49.6% | 51.3% | M5B (35.9%) | M2A (70.3%) |
| M4A | Golden Chad Mari A · Personal best | 53.0% | 51.2% | Rush (32.3%) | Greed (65.9%) |
| M1C | Classic Mari C · Cover the class | 47.2% | 50.9% | Lock (30.7%) | M3B (66.4%) |
| M3C | Dottore Mari C · One track mind | 56.6% | 50.8% | Tools (43.0%) | Greed (67.7%) |
| M6B | Feral Raccoon Mari B · Bin raid | 48.6% | 50.4% | Venom (36.5%) | Greed (65.4%) |
| M5A | Safari Mari A · Full party | 45.6% | 50.3% | M1A (29.7%) | Relay (67.7%) |
| Burst | Discard and reload | 44.9% | 50.2% | Mill (39.6%) | M6B (63.5%) |
| Tools | Club workshop | 50.0% | 49.8% | M1A (38.0%) | M3B (63.0%) |
| M2A | Office Mari A · Paid leave | 46.2% | 49.3% | M2C (29.7%) | Greed (62.8%) |
| Ward | Heart fortress | 45.0% | 49.0% | Lock (21.9%) | Greed (72.4%) |
| Scrap | Recycled gear | 44.8% | 48.8% | M1B (33.9%) | Ward (58.9%) |
| M4B | Golden Chad Mari B · Backspin | 45.6% | 48.7% | M1A (33.9%) | M2B (67.7%) |
| Starter | Ace’s Relay | 61.1% | 48.5% | Lock (32.8%) | M4C (60.2%) |
| M3B | Dottore Mari B · Going viral | 45.7% | 48.0% | M1B (31.8%) | M2B (60.9%) |
| M5C | Safari Mari C · The long way home | 49.2% | 47.8% | Rush (33.6%) | Ward (61.5%) |
| M2B | Office Mari B · Paper trail | 45.2% | 47.6% | M4B (32.3%) | Spark (66.1%) |
| Lab | Self-poison | 46.2% | 47.2% | M1C (33.9%) | Burst (59.4%) |
| Camp | Full Bench | 38.6% | 46.4% | M1B (28.9%) | Scrap (60.9%) |
| Relay | Swap and relay | 46.1% | 46.4% | Mill (29.7%) | Rush (63.5%) |
| Spark | Draw into Spark | 52.7% | 46.3% | Mill (26.0%) | M5C (66.4%) |
| M4C | Golden Chad Mari C · No pain, no gain | 50.8% | 46.1% | M3A (37.2%) | Greed (58.1%) |
| Greed | Three-suit good stuff | 41.6% | 39.8% | Ward (27.6%) | Camp (50.5%) |

## Method and limits

- **129,024 games in the final build.** 97,280 tournament games, including 2,048 mirrors excluded from scores, plus 31,744 suit trials. The earlier scores use archived 0.5.0 results. Exploratory builds are excluded.
- **Schedule.** Each deck faces 31 others, 48 deals per pairing with both starts, for 2,976 games per bot. Each suit variant faces the same opponents except Rush on 16 deals with both starts. The bots play both sides of their own matches. The two bots share seeds and opening logic. Their scores are averaged with equal weight and are correlated.
- **Coverage.** Both bots used all 104 cards. Each game checks that both players still have all 60 cards across their zones. The run rejects illegal actions, trigger faults and games exceeding 900 decisions.
- **Limits.** The 45–55% band is a design target for this study. Test games informed the tuning, so these are descriptive scores for two bot policies on this field. They do not establish optimal human strategies. A list with a near-even overall score can still have a severe matchup.

[Per-bot standings](standings.csv) · [All matchups](matchups.csv) · [Exact lists](field-lists.json) · [Suit trials](suits.json) · [Refill trials](suits-no-search.json) · [How to repeat the tests](../../../sim/README.md)
