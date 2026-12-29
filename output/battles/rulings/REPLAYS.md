# What changed the result?

[All 38 decks](COMPARISON.md) · [The 26 replays that changed winner](changed-winners.csv)

The two rulesets produced different winners in 26 of 28,120 matched duels. The table groups those replays by the first visible difference and the corresponding rule. Some bots changed their attack choices after evaluating the new outcomes. The counts describe the reviewed games. They do not measure the independent strength of each rule.

| Interaction | First run | Second run | Example |
|---|---:|---:|---|
| Ongoing reductions on repeated hits | 5 | 8 | Seed 2165583299. Heavy Hitter’s second hit against Guard dropped from 10 to zero through Friendship Pin. Heart fortress won the revised game. |
| Forced swap after Second Chance | 7 | 4 | Seed 1070027471. Aftershock survived Shift Change at 10 HP. Hype Squad swapped in before Continuity Checker could finish Aftershock. Shift Lead went on to win. |
| Neutral Midturn | 0 | 2 | Seed 1506422933. A poison knockout used to return Padding through Trash Panda. Without the Midturn recovery, the starter won. |

Three games in the second run diverged at the bot’s choice of action. In seed 3936037227 a Weakened Stunt Double switched from two ineffective hits to Fall guy. In seed 3624548553 the bot changed the attack order while facing Friendship Pin. In seed 4068669539 Hall Monitor attacked first, leaving Cutting Room Editor to use a different move against a holder of Second Chance.

**Shift Lead** was involved in seven changed results. Three became wins and four became losses. A forced swap can expose a stronger defender or let the opponent protect a nearly defeated Character. The new timing helps both sides in different positions.

**Powerlifter** lost four additional games, the largest absolute change for any deck at 0.27 percentage points. All four involved Heavy Hitter. Personal Best and Spotter were unaffected by the rules themselves.

The other rulings were covered by [specific interaction tests](../../../tests/wording.test.mjs). A rare interaction may never occur in these bot matches. For example, the Golden One bot keeps the pieces in hand and does not field a moveless Mari to test passing Equipment onto her.

## Balance judgment

Keep the rulings. No change to card values or lists is justified by this comparison. Narrative Director, Final Cut won 58.18% both times. Office Mari A moved from 43.04% to 42.91%. Those two decks warrant separate testing. The first-player and second-player split for Narrative Director was 52.43% and 63.92% under the revised rules, so turn order deserves a separate look there.
