# First Message balance playtest · 0.5.0

**The starting seat is close to even.** The Mari and Tempo bots scored 54.5% and 54.6% when going first in 0.4.3. In 0.5.0 they scored 50.3% and 49.8%. The second player now draws two cards on their first turn. The median duel still lasts 18 turns with Mari and 19 with Tempo.

**More decks compete.** 22 of 32 lists scored between 45% and 55%, up from 7. The starter leads the main tournament at 61.1%. The weakest deck is Full Bench at 38.6%. In a separate test, Spades with Guard and Knowledge Router scored 69.6%. That combination warrants more human play.

| Measure | 0.4.3 | 0.5.0 |
| --- | ---: | ---: |
| First player | 54.6% | 50.0% |
| First player, built-in decks only | 55.3% | 50.3% |
| Spade rush | 86.1% | 57.2% |
| Draw into Spark | 62.9% | 52.7% |
| Office Mari, three decks | 35.6% | 47.0% |
| Office games with Paid leave resolving | 10.0% | 18.2% |
| Club workshop | 31.6% | 50.0% |
| Diamond mill | 38.7% | 55.0% |
| All games ending by deck-out | 1.8% | 3.9% |
| Three-suit good stuff | 61.4% | 41.6% |

## What changed

- **Spades.** Runner’s first hit drops from 30 to 20. Haptic Feedback deals 30 instead of 40 and still takes 10 recoil. Combat opens for 10 and hits for 20 or 40 with Combo breaker, keeping its 80-damage finisher. Music DJ and Narrative Director each deal 20 with their opening move. Spark and Surge stay neutral and keep their 0.4.3 effects.
- **Hearts.** Guard needs two Hearts to attack and one to Protect. With Taunt, Guard can intercept attacks while Cover supplies Protected. All three Office decks now include that pair. Calls, Long-Term Memory and Modern Life Sim deal 20 on their first move. None of the seven Legendary cards changed.
- **Clubs.** Quartermaster can reclaim an item while hitting for 20. Quartermaster and Inventory Tracker start their Equipment attacks at 30. Illustrator’s Restoration hits for 40. Tool Belt adds 20 if another ally has gear, even on the Bench. Safari C and Feral C now include Tool Belt and Offline Cache.
- **Diamonds.** Prose Guardian and Knowledge Router hit for 40 with two Aces. The three mill attacks each discard three cards. Lost Context discards four. Noodle’s Hot take deals 20. Diamond mill won by deck-out in 1,523 of 3,270 victories (46.6%, up from 28.2%).
- **Opening.** Going first still means drawing one and skipping Utilities and actions for that turn. Going second gives a two-card turn draw before a full turn. Subsequent draws are one. Neither opening draw triggers Spark or Surge. Ongoing older saves retain the previous values, deck lists and timing.

[Full card text and opponent lists](../../../FIRST_MESSAGE.md) · [Rules](../../../RULEBOOK.md)

## Why keep suit choices open?

The original three-suit test deck fell to 41.6%. A different three-suit list scored 69.6%. Both are legal. The specific cards matter enough that one three-suit result would give a misleading picture.

Each row uses the same aggressive shell and 19 Aces. Add Diamonds by swapping four Combat for four Knowledge Router, Hearts by swapping four Runner for four Guard, and Clubs by swapping three Heavy Hitter for three Quartermaster. The deck builder splits the Aces. The first two columns use four Context Window. The last column swaps all four for Refill. This also explains why the mono-Spade row differs from the main tournament’s Rush list, which uses two Recruit and two Refill in those slots.

| Suits | 0.4.3 | 0.5.0 | 0.5.0 with Refill |
| --- | ---: | ---: | ---: |
| ♠ | 85.6% | 62.7% | 65.0% |
| ♠♦ | 74.0% | 65.1% | 67.8% |
| ♠♥ | 86.1% | 68.5% | 69.5% |
| ♠♥♦ | 76.3% | 69.6% | 69.0% |
| ♠♣ | 76.7% | 55.1% | 58.0% |
| ♠♦♣ | 61.4% | 54.9% | 57.0% |
| ♠♥♣ | 77.3% | 61.2% | 61.9% |
| ♠♥♦♣ | 61.5% | 57.3% | 55.3% |

The ♠♥♦ list uses 11 Spades, five Hearts and three Diamonds. It remains at 69.0% with Refill. Even ♠♥ scores 69.5% with Refill. The next useful comparison is what Guard buys the low-cost Spade attackers when opponents know how to play around Taunt. The evidence for changing Ace search or limiting suits is weak. A swap changes both the character and the Ace distribution.

## Every deck

Scores are the average of the two bots’ results. The last columns identify each deck’s lowest and highest observed score against another list in 0.5.0. Each matchup has only 48 paired deals per bot. Treat the extremes as leads for further testing.

| ID | Deck | 0.4.3 | 0.5.0 | Hardest opponent | Easiest opponent |
| --- | --- | ---: | ---: | --- | --- |
| Starter | Ace’s Relay | 65.6% | 61.1% | Lock (43.8%) | Camp (74.5%) |
| M3A | Dottore Mari A · I volunteer! | 62.6% | 58.4% | Relay (43.5%) | M4B (75.3%) |
| M1A | Classic Mari A · Borrowed thunder | 60.5% | 58.0% | Starter (45.8%) | Camp (76.6%) |
| M1B | Classic Mari B · Calculated risks | 66.0% | 57.8% | M6B (45.3%) | Camp (78.6%) |
| Rush | Spade rush | 86.1% | 57.2% | Starter (38.5%) | M5C (71.4%) |
| M3C | Dottore Mari C · One track mind | 60.9% | 56.6% | M1A (40.6%) | M2B (77.1%) |
| Mill | Diamond mill | 38.7% | 55.0% | M3A (34.1%) | Camp (76.6%) |
| Venom | Poison and punish | 56.2% | 54.3% | M3A (43.5%) | M6B (68.2%) |
| Lock | Protection and denial | 49.3% | 53.6% | Mill (35.4%) | Ward (82.3%) |
| M4A | Golden Chad Mari A · Personal best | 59.1% | 53.0% | Venom (34.6%) | Scrap (67.2%) |
| Spark | Draw into Spark | 62.9% | 52.7% | Mill (27.6%) | M5C (74.2%) |
| M5B | Safari Mari B · Field clinic | 55.4% | 52.6% | M1B (35.9%) | Lab (70.6%) |
| M4C | Golden Chad Mari C · No pain, no gain | 52.2% | 50.8% | Starter (27.3%) | Camp (65.1%) |
| M6C | Feral Raccoon Mari C · Shiny things | 41.2% | 50.3% | M1A (36.7%) | Camp (65.1%) |
| Tools | Club workshop | 31.6% | 50.0% | Starter (31.8%) | M3B (63.8%) |
| M2C | Office Mari C · Shift change | 38.5% | 49.6% | Mill (38.0%) | M2A (67.7%) |
| M5C | Safari Mari C · The long way home | 34.2% | 49.2% | Spark (25.8%) | Ward (65.6%) |
| M6A | Feral Raccoon Mari A · Trash to treasure | 38.2% | 48.7% | M3C (30.7%) | Mill (65.6%) |
| M6B | Feral Raccoon Mari B · Bin raid | 36.7% | 48.6% | Venom (31.8%) | Camp (64.6%) |
| M1C | Classic Mari C · Cover the class | 48.0% | 47.2% | Lock (32.3%) | Camp (66.7%) |
| M2A | Office Mari A · Paid leave | 37.2% | 46.2% | Mill (26.0%) | Ward (60.9%) |
| Lab | Self-poison | 50.7% | 46.2% | M5B (29.4%) | Burst (62.2%) |
| Relay | Swap and relay | 50.6% | 46.1% | Lock (29.2%) | Lab (60.9%) |
| M3B | Dottore Mari B · Going viral | 44.9% | 45.7% | M1B (28.1%) | M2B (63.0%) |
| M5A | Safari Mari A · Full party | 46.4% | 45.6% | M1A (26.8%) | Camp (66.1%) |
| M4B | Golden Chad Mari B · Backspin | 50.0% | 45.6% | M3A (24.7%) | M2B (69.8%) |
| M2B | Office Mari B · Paper trail | 31.1% | 45.2% | M3C (22.9%) | Spark (60.9%) |
| Ward | Heart fortress | 43.5% | 45.0% | Lock (17.7%) | Greed (69.0%) |
| Burst | Discard and reload | 62.0% | 44.9% | Starter (29.7%) | M6B (62.0%) |
| Scrap | Recycled gear | 33.8% | 44.8% | M4A (32.8%) | Ward (55.7%) |
| Greed | Three-suit good stuff | 61.4% | 41.6% | Ward (31.0%) | Camp (54.4%) |
| Camp | Full Bench | 44.4% | 38.6% | M1B (21.4%) | Scrap (56.5%) |

## How to read this test

- **242,176 completed games.** Each version has 97,280 tournament games including 2,048 mirror games excluded from scores. Three separate suit trials add 15,872 games each. The main tournament covers 19 built-in decks and 13 custom lists. All 104 cards appeared under each bot. Both players finished with all 60 cards accounted for across zones.
- **Equal opponents and starts.** Every list faced all 31 other lists on 48 deals per pairing, reversing who starts each deal. Each bot played both sides of its own tournament. The suit trials used 16 deals against each opponent in both orders, excluding Rush. A win counts as one point, a draw as half. Paid leave counts games with at least one logged resolution, including any healing lost to the HP cap.
- **Limits.** Both bots share deals and opening logic, so the two scores are correlated. Comparisons measure the entire update, including the opponent lists. A bot can miss a combo or fail to play around it. Human experience, counterplay and whether a deck feels fun still need playtesting.

[Per-bot standings](standings.csv) · [All head-to-head scores](matchups.csv) · [Deck lists](field-lists.json) · [Suit tests](suits.json) · [Refill tests](suits-no-search.json) · [Previous suit tests](suits-previous.json) · [Reproduction steps](../../../sim/README.md)
