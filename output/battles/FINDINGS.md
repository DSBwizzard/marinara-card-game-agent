# First Message playtest

**Marinara Cards 0.4.2 · 200,448 simulated duels · 32 tournament decks · 104 cards played**

The most promising result was a chain that started with one of our own Characters getting knocked out. The biggest balance problem was how consistently the deck behind that chain could win even against decks trying to do completely different things.

## A turn worth keeping

In [a recorded duel](#reproduce-a-duel) against the starter, Daredevil was wearing Spark. On turn 11 the normal draw and three cards from Hot Streak put 40 damage on Heavy Hitter. Haptic Feedback then hit for 40. Recoil knocked out Haptic Feedback, so the starter claimed a Prize. The same recoil triggered Daredevil’s Lucky break. That extra draw triggered Spark for another 10, knocked out Heavy Hitter and earned a Prize back. Daredevil still had its action and attacked Ace.

That is the kind of interaction this test can identify. Whether it feels satisfying to the player across the table needs human playtesting.

## Where I would start

1. **Keep the recoil and draw chain. Test the payoff on repeated draws.** Draw into Spark scored 87.3% and 88.2% in the tournament. Its closest challenger was Spade rush at 51.6% and 52.6% from Spark’s perspective. Even the next closest matchup gave Spark at least 70% under each bot. In fresh paired games, replacing the eight damage-on-draw Equipment with four Second Chance and four Padding cost 26.9–27.8 percentage points. I would test whether the two effects should stack when both are in front, then vary the payout for additional cards in a single draw. A blanket ban on trigger chains would obscure the useful interactions.
2. **Test fast Spades independently.** Spade rush scored 82.9–84.2% with no Spark or Surge. Replacing Haptic Feedback with Duelist cost it only 2.3–2.4 points. Check how many other strategies can answer multiple one-Ace attackers before increasing global HP or changing action counts. The three-suit list placed third with both pilots. It used four Sparks and premium Spade attacks. That does not establish that suit restrictions are too weak.
3. **Give Office Mari a way to convert protection into progress.** All three Office decks scored 33.1–36.3%. Paid leave resolved in only about 10% of their games across her three decks. In her A list, swapping all three copies of Office for Relationship Tracker raised score from 33.9% to 50.5% with Mari and 34.3% to 46.6% with Tempo. That swap also changes suits, attack access and Legendary restrictions. Prioritizing attackers during setup alone improved the A list by only 1.2 and 0.7 points. Try easier ways to protect the partner or turn healing into offensive pressure. Preserve the option of a non-attacking Character.
4. **Reward setting up the Bench.** Safari C saw its signature in 61.0–68.2% of games but scored just 29.8–35.5%. The same list with Reserve pack and Bookmark replaced by Spark and Surge gained 14.8–16.2 points. The draw engine already works. Try a payoff tied specifically to Bench activity to give it a separate identity.
5. **Test Mari’s coin-flip choice.** Mari currently chooses second. Going first scored 54.5% with Mari and 54.4% with Tempo, with about ±0.33 percentage points of paired sampling uncertainty for each. Every deck's observed first-player score was higher than its second-player score under both pilots. Reversing who started changed the winner in about 28% of paired deals with two decisive results. Start with the AI’s choice before changing turn rules.

These are proposals for a later playtest. No cards, AI rules, decks or live installations were changed.

## What to put in the starter

With both copies of Context Window kept, **24 Aces** gave a smoother start at essentially the same score as 22. Cut one Padding and one Patch up, and add two Aces of Spades. That gives 14 ♠ and 10 ♥. This conclusion applies to this starter and these substitutions. A low-cost draw deck could win with 16 Aces.

| Aces | Mari score | Tempo score | Early shortage, Mari | Early shortage, Tempo |
|---:|---:|---:|---:|---:|
| 18 | 62.9% | 61.0% | 22.4% | 23.7% |
| 20 | 66.0% | 63.1% | 16.3% | 16.7% |
| 22 | 67.9% | 66.5% | 10.3% | 11.0% |
| 24 | 67.5% | 66.4% | 6.8% | 7.4% |
| 26 | 67.1% | 66.1% | 4.5% | 4.7% |

An early shortage means at least one of the first three completed personal turns passed with no normal attachment and no Ace in hand at an open Prep decision. Wrong-suit Aces are a separate issue. The 24-versus-22 changes were −0.3 and −0.1 points, each with an approximate ±2.4-point margin. Small differences in rounded scores do not establish a winner. At 26 the shortage rate fell further but both copies of Padding and Patch up were gone.

## Equipment substitutions

Each row has 1,488 games per pilot against the same 31 other decks. The fresh deals here differ from the tournament. Each row changes the original draw deck independently.

| Draw deck change | Mari | Tempo |
|---|---:|---:|
| Original with four Spark and four Surge | 89.0% | 89.4% |
| Surge → Padding | 79.4% | 81.6% |
| Spark → Second Chance | 76.0% | 77.2% |
| Both replacements | 62.1% | 61.6% |
| Haptic Feedback → Combat | 91.1% | 90.9% |
| Two Regenerate and two Reserve pack → four more Aces | 88.9% | 89.0% |

The two Equipment effects are especially strong alongside this much draw. In the starter, replacing the two Sparks with Surge cost only 0.8–1.3 points. This is a reason to test the interaction first. The experiment does not isolate the optimal damage number or a universal value for any card.

**Draw into Spark, 60 cards**
- 4 Music DJ, 4 Daredevil, 4 Haptic Feedback, 3 Echo Chamber, 3 Runner
- 4 Refill, 4 Hot Streak, 3 New Chat, 3 Recruit, 2 Regenerate
- 4 Spark, 4 Surge, 2 Reserve pack
- 16 Ace of Spades

**Spade rush, 60 cards**
- 4 Haptic Feedback, 4 Combat, 4 Runner, 4 Daredevil, 3 Heavy Hitter
- 4 Hot Streak, 4 Rally, 3 Cliffhanger, 2 Recruit, 2 Refill
- 4 Bracer, 3 Second Chance
- 19 Ace of Spades

## Playing the current Agent

The starter versus Classic Mari A is a good baseline. The starter went 48–48 with Mari and 49–47 with Tempo. The same starter scored 69.0–73.3% against the full built-in opponent pool. A close tutorial matchup can hide the rest of the pool’s spread.

For three other close pairings in the current card pool try Dottore A against Swap and relay, Office A against Feral A, and Safari A against Feral C. The last two use existing lists on both sides. A 96-game matchup is much noisier than a deck's full 2,976-game result.

## Tournament standings

Sorted by the mean of the two scores. Each bot controls **both sides** of a separate tournament on the same deals. A draw counts as half a win. All 31 opponents have equal weight. Each deck had 2,976 non-mirror games per bot.

| Source | Deck | Aces | Mari | Tempo |
|---|---|---:|---:|---:|
| Test | Draw into Spark | 16 | 87.3% | 88.2% |
| Test | Spade rush | 19 | 84.2% | 82.9% |
| Test | Three-suit good stuff | 19 | 70.4% | 74.4% |
| Starter | Ace’s Relay | 22 | 68.7% | 65.8% |
| Classic Mari A | Borrowed thunder | 23 | 65.8% | 64.8% |
| Classic Mari B | Calculated risks | 23 | 64.9% | 61.1% |
| Test | Discard and reload | 20 | 58.6% | 60.5% |
| Dottore Mari A | I volunteer! | 23 | 59.4% | 59.6% |
| Dottore Mari C | One track mind | 23 | 58.4% | 58.0% |
| Golden Chad Mari A | Personal best | 23 | 55.1% | 57.1% |
| Test | Full Bench | 19 | 52.9% | 53.2% |
| Test | Poison and punish | 19 | 55.8% | 50.2% |
| Safari Mari B | Field clinic | 23 | 53.0% | 52.0% |
| Dottore Mari B | Going viral | 23 | 50.5% | 50.6% |
| Golden Chad Mari C | No pain, no gain | 23 | 49.9% | 48.2% |
| Test | Self-poison | 18 | 48.0% | 48.8% |
| Test | Swap and relay | 19 | 50.2% | 44.7% |
| Golden Chad Mari B | Backspin | 23 | 46.5% | 48.0% |
| Test | Protection and denial | 20 | 46.1% | 46.7% |
| Classic Mari C | Cover the class | 23 | 45.1% | 45.5% |
| Safari Mari A | Full party | 23 | 44.3% | 42.9% |
| Test | Heart fortress | 17 | 42.1% | 40.4% |
| Feral Raccoon Mari B | Bin raid | 23 | 39.2% | 39.8% |
| Feral Raccoon Mari C | Shiny things | 23 | 38.0% | 39.9% |
| Feral Raccoon Mari A | Trash to treasure | 23 | 37.1% | 36.3% |
| Office Mari C | Shift change | 23 | 36.1% | 36.3% |
| Office Mari A | Paid leave | 23 | 34.9% | 35.3% |
| Test | Diamond mill | 18 | 36.3% | 33.9% |
| Office Mari B | Paper trail | 23 | 34.4% | 33.1% |
| Safari Mari C | The long way home | 23 | 29.8% | 35.5% |
| Test | Recycled gear | 17 | 30.8% | 34.2% |
| Test | Club workshop | 18 | 26.4% | 32.1% |

## Pace and alternative wins

Both tournaments had a median length of 18 individual turns and a median first knockout on turn 6. The middle 80% lasted 11–27 turns with Mari and 12–28 with Tempo. Fewer than 0.5% ended by turn 4. Draw into Spark averaged about 13 turns. Protection and denial averaged about 30.

| Ending | Mari | Tempo |
|---|---:|---:|
| Prizes | 41,586 | 42,089 |
| Empty field | 5,175 | 4,893 |
| Empty deck on draw | 855 | 634 |

Diamond mill scored only 33.9–36.3%, but it did win by exhausting the opponent’s deck 307 and 274 times respectively in 2,976 games per bot. Deck-out is a real alternate win. These pilots both tend to pursue immediate damage, so this is a weak basis for ruling out control, mill or a patient human opponent.

## How often each centerpiece mattered

Percentage of games in the original lists with at least one observed use. Frequency alone cannot tell us how many wins the ability caused. The starter has one list. Each Mari has three.

| Character | Measured event | Mari | Tempo |
|---|---|---:|---:|
| Ace | Transfer via Relay | 43.3% | 53.9% |
| Classic | Partner borrowed a move | 31.8% | 29.8% |
| Office | Paid leave resolved | 10.1% | 9.9% |
| Dottore | Passive draw resolved | 31.9% | 24.4% |
| Golden Chad | Attack with Spotter active | 26.6% | 11.6% |
| Safari | Field notes resolved | 68.8% | 63.0% |
| Feral Raccoon | Attacked with Equipment in discard | 49.4% | 45.3% |

Golden Chad is especially sensitive to how the bot allocates Aces. One bot invests specifically in reaching three Aces on her. The other values immediate payoff more heavily. A human should test that sequencing before judging Spotter.

## Audit

- 95,232 tournament games across 496 distinct pairings plus 2,048 mirrors. The two pilots reuse deal seeds. Mirror games are excluded from rankings and overall pace.
- 71,424 matched deck substitution games across five families. 31,744 additional setup games. These make **200,448 completed battles**. Replays and discarded test runs are excluded.
- All 104 cards were played under each pilot. Every counted match finished and conserved all 120 cards. No illegal-action failure, chain cap, game-length cap or unclassified result occurred. Sampled replays matched. Some interactions may still behave incorrectly outside those tests.
- Every comparison is conditional on these deck lists, opponent weights and policies. The pilots share the engine, opening rules and a tendency to value immediate damage. They do not learn, bluff, or optimize a deck against a changing metagame. The test can expose recurring patterns and plausible risks. Human players must judge how the games feel.
- [Protocol and reproduction](../../sim/README.md) · [Standings](standings.csv) · [All matchups](matchups.csv) · [Deck lists](decklists.csv) · [Card coverage](coverage.csv) · [Signatures](signatures.csv) · [Substitutions and margins](changes.csv) · [Opening test](openings.csv) · [Run summary and source hashes](summary.json)

### Reproduce a duel

Run `node sim/replay.mjs field 59397817` from the project root. In the first game Draw into Spark plays first and wins on turn 15. Look for turn 11. The second game uses the same opening deal and reverses the starting player. This example was chosen to illustrate the chain. Its frequency was not measured.
