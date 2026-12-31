# Two starters and the research decks

The Dealer won 1,291 of 2,500 games against The High Roller (51.6%). He won 656 of 1,250 going first and 635 of 1,250 going second. I would keep both lists intact for the next human playtest.

## Where to start

**Call Your Shot** (♠♥) rewards planning a knockout. Mark a target and use Heavy Hitter to finish it. **House Edge** (♦♣) rewards playing the two Active slots in order. Attach to The Dealer’s partner, draw a card, attack with that partner, then use Double Down for 50.

Each deck contains three copies of one casino Legendary, six other Character designs in ink, 13 Utilities, seven Equipment and 22 basic Aces. Both have 18 Characters and the same mix of rarities. Choosing a side in Professor Mari’s lesson sets the matchup for that practice game. The player keeps both decks.

The Dealer takes Scrapyard Lookout’s collector slot. Quartermaster keeps her Equipment deck, now with two Hustlers. First Message still has a full play path through Narrative Director, Lorebook Keeper, Switchboard Siren, Relationship Tracker and Quartermaster. The two sets keep 125 distinct cards and 30 Full Art editions each. All 125 Professor Mari names appear across the 14 Mari lists. After the two starters and ordinary opponents, 26 First Message names still rely on discovery through the shop or boosters.

## Results

Each row covers 2,370 games. First Message contributes 1,250 and Professor Mari contributes 1,120. Percentages count wins over all games, with half the games in each starting order. Treat differences of a couple of points as tentative.

| List | First Message | Professor Mari | First | Second | Overall |
| --- | ---: | ---: | ---: | ---: | ---: |
| A · Discarded Research | 50.1% | 52.1% | 49.8% | 52.2% | 51.0% |
| A · Il Dottore only | 49.5% | 50.1% | 50.0% | 49.5% | 49.8% |
| A · Superfan only | 46.3% | 46.2% | 46.4% | 46.1% | 46.2% |
| A · Neither | 47.7% | 48.7% | 47.6% | 48.7% | 48.1% |
| B · Official Fan Club | 52.7% | 51.0% | 48.5% | 55.3% | 51.9% |
| B · Without President | 50.1% | 46.2% | 46.9% | 49.5% | 48.2% |
| House Edge | 55.8% | 52.2% | 53.7% | 54.6% | 54.1% |
| Call Your Shot | 55.0% | 50.2% | 52.9% | 52.6% | 52.7% |

### What drives the results

- **A** pairs Peer Review with Can I Keep That?! The player can keep the first discard or wait for the next two from Failed Experiment. Taking a card still powers Priceless Memorabilia, but leaves one fewer in the pile for Breakthrough. Both partners occupied the Active slots together in 1,737 games (73.3%). Superfan took a discard in 1,699 (71.7%), including discards from Lab Photographer and Echo Announcer.
- **Il Dottore alone** used Peer Review in 2,076 games. Both attacks originally dealt 10 more damage. The initial build won 761 of 1,250 against the First Message regulars, and the researcher without Superfan won 738. Lowering those attacks to 20 and 30 brought both variants close to even. Il Dottore, Meticulous uses the tested research slot and the same artwork for both editions.
- **Superfan alone** can draw, discard and trigger her own damage bonus. Echo Announcer now discards the top two cards with Live commentary for ♠. With no Il Dottore, Superfan took a partner’s discard in 520 of 2,370 games (21.9%), up from 258 (10.9%) in the earlier build. Her solo win rate barely moved. The new interaction gives her more choices.
- **B** turns duplicates into a choice between a future attacker and damage now. The President paid the copy cost in 1,206 games (50.9%). Reducing the bonus from 20 to 10 brought her closer to A. She still won more going second.
- The controls exchange three copies of the researcher for Trickster, three Superfans for Music DJ, or three Presidents for Trickster. All other slots stay fixed. These measure how well each card supports this shell. A dedicated solo deck could perform differently.

## Reproduction

Use the built-in pilot on both sides. Each variant faces five First Message regulars and all 14 Mari lists. The encounter rules include Golden A’s prize restriction. Seeds repeat across variants and both starting orders. The High Roller belongs to the separate starter matchup. The first eight variants contribute 18,960 games. The direct matchup brings the total to 21,460.

```sh
node sim/starters.mjs 125 780001 duo,soloR,soloM,neither,club,clubControl,dealer,roller first
node sim/starters.mjs 40 882001 duo,soloR,soloM,neither,club,clubControl,dealer,roller mari
node sim/starters.mjs 1250 920001 mirror first
```

The [earlier build](baseline.jsonl) used +20 and Echo Announcer dealt damage without discarding. A separate [bonus trial](alternative.jsonl) changed only the President’s bonus to +10. In the final build both changes apply to both players.

Raw game counts and matchup wins appear in [A](group1.jsonl), [A controls](group2.jsonl), [B](group3.jsonl) and [starters](group4.jsonl).
