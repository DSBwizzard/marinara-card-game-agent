# First Message and Professor Mari

The [seven-rival roster](PROFESSOR_MARI.md) has 20 official opponents. See the [current results](output/battles/seven-maris/REPORT.md). The design trials and earlier counts below describe the previous roster.

**Local playtest** · [Browse all 250 cards and filter the 17 decisions](SET_REVIEW.html) · [First Message](FIRST_MESSAGE.md) · [Professor Mari](PROFESSOR_MARI_CARDS.md)

Both sets have 125 gameplay cards. The five approved Legendary roles, Equipment Manager, the approved opponent updates and ten revised cards are playable. The other five trials, two new ideas and Mari substitutions are for review.

The [seven approved deck updates](output/battles/seven/REPORT.md) affect Quartermaster, all three Office decks, Dottore B, Golden A and Feral C. They follow the [initial three changes](output/battles/three-live/REPORT.md). Golden C now uses [stepped Training Partner, two Second Chances and a third-Ace decision](output/battles/training/REPORT.md).

## What I would change first

**Let the decks show more of the collection.** All 18 Mari decks can use the new base cards. None of them actually does. Their draft pool predates the 42 newer First Message cards. The existing lists already devote 429 of 670 non-Ace slots to First Message, but those slots use just 70 different base cards. Recruit is in all 18 lists and Context Window is in 17. In the opposite direction, 112 of 125 Professor Mari cards appear in only one Mari deck each.

**Start with three substitutions.** They connect a common base action to a different reward in each expansion deck. The trials used both starting orders against all six First Message opponents. A small win difference does not establish a ranking.

| Mari list | Proposed change | Why this pairing | Wins per 192 games |
|---|---|---|---:|
| Going viral | 1 Finisher → 1 Rumor Broker | The player can choose between poisoning the enemy and risking a condition on a friendly partner. | 100 → 106 |
| The long way home | 1 Index Diver → 1 Switch Engineer | Guide passes an Ace on a swap. Engineer can use any Ace for Empowered or hit for 60 with two Clubs. | 98 → 105 |
| Shiny things | 1 Equipment Manager → 1 Prop Builder | Recover an item by attacking. Replay it on the Bench in Prep 2 for Magpie’s draw. | 103 → 109 |

**Make the expansion useful without its leader.** Try secondary homes for Lecture Notes with Final Cut, Trick Cue with Living Archive, Continuity Checker with On Call, First Aid Pouch with Kindred Spirits and Magpie with Quartermaster. Use these as player deck examples. All six First Message opponents should remain base-only. For Mari decks, test a second home for shared support such as Office Hours in Field Clinic and Lecture Notes in Fan Club. Leave the five Golden pieces, the Dynamic Duo and the Spotter partnership intact.

Ten First Message cards have no example in the starter or 24 opponent lists. All ten can still be pulled or crafted. Cliffhanger left Fan Club when Choose Your Path came in. Bad Reception now has a separate simulation control. Try **First aid kit** with Rotate, **Crosswind** in Night Shift, **Cache** alongside Living Archive and **Workshop** in a deck that spends Equipment. The rebuilds freed four more cards for other examples. Try **Double Dare** with Bracer, **Cast Reunion** in Golden A, **Lucky Pin** on Duelist and **Bell Charm** in Field Clinic.

## Ten updated cards in the local game

Foley Artist rewards damaging both enemy Actives. Thread Puller accepts any Ace for Loose End. Process Server mills two with Enforce. Fan Artist empowers its partner with Best Angle. Paid Holiday heals a wounded reserve and protects an Active. Meet and Greet draws two only after a knockout. Exhibit Guide recovers an Ace and orders the next two cards privately. One More Rep, Campsite Stories and Antique Fair pay their draws for training, three distinct Bench names and three equipped allies, respectively.

The [current 38-deck audit](output/battles/ten-cards/FINDINGS.md) covered 14,060 duels. The starter won 51.5%, Living Archive 48.0% and Kindred Spirits 47.8% with the in-game bot. Office A was weakest at 39.9%. The second bot won 54.7% with Office A, so its results depend heavily on how it is played.

## Five experiments outside the game

Each card was changed **alone** in a separate simulator process. Its official deck faced the other 24 official lists on the same deals, alternating seats and testing both starting orders. The in-game bot played 768 games per version and the second bot played 384 per version. Small differences can come from a few changed outcomes. [Results by seat and policy](sim/five-trials.json)

| Trial | In-game bot | Second bot | What happened with the in-game bot |
|---|---:|---:|---|
| Front Desk Clerk, Courtesy Call 40 → 20 | 42.8% → 39.6% | 47.4% → 42.2% | The bot used the move in just 2 games, down from 262. The one-Ace opener does the same damage and protects. |
| Front Desk Clerk, follow-up test at 30 | 42.8% → 41.7% | 47.4% → 44.5% | The bot used it in 185 games. This is a better starting point if we revise the Clerk. |
| Trailhead Host, heal partner 10 | 50.7% → 50.9% | 53.1% → 53.4% | Healable partner in 45 of 69 games using the attack. Worth a human trial. |
| Window Shopper, 10 and strip gear | 45.1% → 44.8% | 46.4% → 46.1% | Found gear in 84 of 115 games using the attack. Useful against equipment decks. |
| Class Activity, draw only after damaging both | 46.7% → 46.9% | 46.1% → 44.8% | Qualified in 259 of 289 games using the card. Protected and Padding only reduce attacks, so neither can stop this Utility. |
| Signed Photograph, draw only with another condition | 50.3% → 49.2% | 47.9% → 47.7% | Qualified in 52 of 361 games. An unmarked target still receives Vulnerable just like Spoiler. |

**Earlier Office A trials.** On the same 768 deals against official decks, the two old Office cards won 403 games. Changing only Process Server won 389, only Paid Holiday won 346 and both won 329. Paid Holiday was used in 126 games with the new pair, down from 515. A trial replacing two of its three copies with Rotate won 356 games (46.4%). An intermediate list used two Refill. The current list uses two Safety Drill and keeps all three Clerks. [Office A measurements](sim/office.json)

## A check for official and player-made expansions

Compare a proposed card with the closest existing card of the same suit, cost and timing. Describe a common turn where you would prefer **each** one. When the new card can always do everything the old one does and sometimes more, a conditional bonus still leaves the old card without a job. Try an actual cost, a narrower legal target or a different outcome. Compare individual decisions as well as win rates. Rarity and art do not compensate for a free upgrade.

- **Thank You Note, proposal.** Remove Protected from one friendly Active to give the other Empowered and draw one card. Require both allies and the shield. Rally works with one attacker and preserves an existing shield. The Note converts defense to offense and enables single-draw partners.
- **Museum Pass, proposal.** Put a Character from hand on the bottom of the deck. Recover a differently named Character from discard and draw one. Require both cards. Long-Term Memory recovers a lost Character with an otherwise empty hand. The Pass trades an unwanted duplicate for a specific partner and a fresh draw.
- **Class Activity and Signed Photograph.** Their tested versions still cover the entire job of Push Story and Spoiler. Try requiring an actual commitment before the card can be played, or split the effect. For example, let Class Activity deal 10 to both opposing Actives and draw one only when both friendly Actives have an Ace attached, with that board state required for the entire play. Let Signed Photograph target only an enemy already carrying a different negative condition.

## Earlier builds

The [post-rebuild audit](output/battles/rebuilt/FINDINGS.md) used the old card text. The three proposed Mari deck substitutions above and the original comparison tables in the interactive review also predate the ten updates.

## Before the rebuilds

The [38-deck audit](output/battles/roles-review/FINDINGS.md) ran 14,060 games over 703 matchups in both starting orders. With the in-game bot the starter won 51.4%. The 18 Mari lists ranged from 45.1% to 55.4%. The first player won 50.0%, the second won 49.7% and 0.3% were draws. Individual matchups can still favor one seat.

| First Message opponent | Live bot, 592 games each | Second bot, 148 games each |
|---|---:|---:|
| The High Roller | 52.5% | 50.7% |
| Narrative Director, Final Cut | 56.4% | 65.5% |
| Lorebook Keeper, Living Archive | 36.7% | 52.7% |
| Switchboard Siren, On Call | 53.7% | 54.1% |
| Relationship Tracker, Kindred Spirits | 35.0% | 32.4% |
| Quartermaster, Fully Equipped | 51.7% | 56.1% |

With the in-game bot, a [separate comparison](sim/foundations.json) ran 6,912 games with one substitution per Mari list and 192 more for the starter. The current Mari lists won 1,772 of 3,456 games against the base six, the trial lists 1,768. Both groups drew six games. The [five leader trials](sim/role-trials.json) ran 4,320 more games. Replacing two Runners with Curtain Callers reduced Close-Up games from 53 to 36 out of 432 while wins increased from 250 to 264. Removing sweep partners looks like a poor way to tune the Director.

### How the two rebuilds were chosen

[An additional 3,456 games](sim/partners.json) tested alternative base-only lists for the two weaker opponents. Each version played the starter and all 23 other original official lists on 12 fresh deals per opponent in both starting orders. Both second trials are now in the game.

| List | Original wins | First trial | Adopted build | Games with signature ability, original → adopted |
|---|---:|---:|---:|---:|
| Living Archive | 216 / 576 | 271 / 576 | 284 / 576 | 382 → 366 |
| Kindred Spirits | 208 / 576 | 243 / 576 | 274 / 576 | 75 → 63 |

- **Living Archive.** Three Runners replace one each of Arena Cook, Arcade Keeper and Buried Archivist. Two Gloves replace Power Supply. The adopted version also replaces two Double Dares with Second Take, two Lucky Pins with Spark and two Spades with Clubs. It won 49.3% and recovered a Character in 63.5% of games through Cross-Reference.
- **Kindred Spirits.** Two copies each of Switchboard Siren, Rotate, Gloves and Spark replace Memory Nag, Cast Reunion, Friendship Pin and Bell Charm. A fourth Mimic replaces one Switch Engineer. Two Hearts replace two Clubs. Wins rose to 47.6%, but Shared Moment fired in only 10.9% of games. Check how often human players use Rotate to bring in a wounded ally before healing the pair.
- **Next bot test.** Before adding strength to the cards, let the bot compare an attack now with saving spent Aces, or rotating a wounded reserve in before Comfort Chat. Keep the same deals and count real ability uses as well as wins.

Across these four runs, 28,940 duels completed. The comparisons use different opponents and seeds. Do not pool their win rates.

## A baseline for player-made sets

A new character should have a recognizable turn with First Message alone. Professor Mari should offer a different way to build around the same character. For a small set, a useful first design is one featured Character and three supporting cards, one each of Character, Utility and Equipment. The size is a suggestion, not a minimum. Follow the [character design checks](RULEBOOK.md#31-character-design) and [import design draft](CARD_GENERATION_RESEARCH.md) for the character’s behavior and trade-off.

**Worked example using existing rules.** A player brings in a courier whose role is helping a new partner after a swap. Build one version with Rotate, Switchboard Siren and Typing Indicator. The outgoing ally draws two, the incoming Siren gains damage and the movement preserves the slot’s action. A second version uses Equipment Manager and Safari Guide to pass gear and an Ace together. Locked interferes with voluntary swaps, Uninstall answers stored gear and the outgoing ally must have something to pass. Pick one of arrival, departure or transfer as the courier’s trigger so one swap cannot pay three times for the same card.

**For a full set**, add a second way to reach existing conditions before introducing another condition. Give every theme multiple partners, a counter in the base pool and a useful support card outside its featured deck. Exercise the starter, each existing list and representative mixed decks in both starting orders. Track how often the new effect happens. A winning deck can still hide its featured card.

**Implementation choices to review before imports.** Register each set with a stable ID, card membership, opponent lists and reward pool. Today the two-set catalog defaults unknown membership to First Message. Extend that lookup and the fixed draft pool before admitting outside IDs. Preserve ownership by stable gameplay ID and keep art editions separate from the shared deck limit. Reuse the four Aces. Use explicit effect definitions drawn from the duel engine so every card can be used by the editor, bot and replay.

A four-card set cannot supply the current five-name packs. The present booster rules need at least three distinct Commons, two Uncommons, one Rare, one Legendary and approved Full Art choices at Legendary and at Common or Uncommon. For a small set I would discuss a direct first-win grant and a shared repeat pool. Dedicated packs make more sense for a larger set. Reward rules and import support are unchanged.

## The six First Message roles in play

The High Roller (♠♥) keeps Call Your Shot and the starter. The five new roles below keep the old card IDs, edition counts and deck slots. The four roles with ordinary versions share their original portraits. Quartermaster has its own portrait. Equipment Manager and Inventory Tracker each remain one ordinary card.

### ♠♦ Narrative Director, Final Cut · 110 HP

*The ordinary Director hits both enemies. The Legendary directs the follow-up.*

- **Close-Up** · Once on your turn while Active, after your partner damages both opposing Active Characters with one attack, you may give one of those surviving targets Vulnerable.
- **Cue the Lights** · ♦ · 20 damage. Give your partner Empowered.
- **End Scene** · ♠♦ · 40 damage. If this attack knocks out its target, draw a card.

**Play it.** Have Runner use Sweep for 20 on both foes. Mark one with Close-Up and hit it for 60 with End Scene. Against one enemy, lead with Cue the Lights instead. Foley Artist is a second base partner. Professor Mari's Lecture Notes can give a Spade ally a cheap attack that hits both enemies.

**Play against it.** Protected can reduce one 20-damage hit to zero and deny Close-Up. A double hit on a single target never qualifies.

### ♠♣ Lorebook Keeper, Living Archive · 110 HP

*The ordinary Keeper charges itself. The Legendary turns the discard pile into a way to rebuild the team.*

- **Cross-Reference** · Once in Prep 1 while Active, you may put two basic Aces of different suits from your discard pile on the bottom of your deck to return one Character from your discard pile to your hand. Both Aces and the Character must be present.
- **Unearth** · ♣ · 20 damage. Discard the top two cards of your deck.
- **Burn the Page** · ♠♣ · 60 damage. Discard an attached Ace.

**Play it.** Heavy Hitter can spend a Spade and Arcade Keeper can spend a Club. Next turn, retrieve a lost partner and replay them. Alternatively, use Buried Archivist to fill your discard pile. Professor Mari's Trick Cue gives you another spender. Spotter competes for the same spent Ace, so catching it now can delay your recovery.

**Play against it.** Pressure the Keeper before it has both suits. The ability returns a Character to hand with no attached Aces. It cannot retrieve a buried Prize.

### ♥♦ Switchboard Siren, On Call · 100 HP

*The ordinary Siren hits harder after a swap. The Legendary lets your swap disrupt the opposing lineup.*

- **Call Forwarding** · Once on your turn when this card swaps from your Bench into an Active slot, you may choose an opposing Active. Your opponent chooses a Benched replacement and swaps it in. This cannot trigger on setup, a promotion or a play from hand.
- **Hold Music** · ♥ · 20 damage. Give your partner Protected.
- **Busy Signal** · ♥♦ · 40 damage. Deal 20 more if the target has a negative condition.

**Play it.** Use Rotate before acting. An ordinary Switchboard Siren in your other slot can now hit for 60. Or have Prose Guardian apply Weakened before Busy Signal. Professor Mari's Continuity Checker makes a forced arrival Vulnerable. A fresh Vulnerable arrival can take 80 from Busy Signal.

**Play against it.** You choose the replacement. An empty Bench gives Call Forwarding no target. A manual swap still spends that slot's action.

### ♥♣ Relationship Tracker, Kindred Spirits · 110 HP

*The ordinary Tracker heals both allies. The Legendary rewards keeping both allies in the fight.*

- **Shared Moment** · Once on your turn while Active, when one effect restores at least 10 HP to each of your two Active Characters, draw two cards.
- **Check In** · ♥ · 20 damage. Heal your partner for 10 HP.
- **Reunion** · ♥♣ · 30 damage. Heal both your Active Characters for 10 HP each.

**Play it.** A single Comfort Chat can draw two with this ability, enable The Mimic's bonus and trigger Surge. Alternatively, the ordinary Tracker can attack to heal both allies, leaving your Utility available. Professor Mari's Choose Your Path now has a reason to pick the healing mode even when you need cards.

**Play against it.** Focus attacks on one ally. Healing one injured ally while the other is at full HP gives no cards. Two separate heals also give no cards.

### ♦♣ Quartermaster, Fully Equipped · 100 HP

*Inventory Tracker rewards equipped allies. Equipment Manager transfers gear during swaps. Quartermaster returns it to hand for reuse.*

- **Check Out** · Once in Prep 1 while Active, you may return one piece of Equipment from your Bench to your hand. Replaying it follows the normal suit and empty-slot restrictions.
- **Take Stock** · ♦ · 20 damage. Discard the target's Equipment.
- **Custom Fit** · ♦♣ · 40 damage. Deal 20 more if this Character is wearing Equipment.

**Play it.** Move Tool Belt from a reserve onto the attacker who needs it. Or replay Offline Cache to draw a card. With Professor Mari's Magpie in the second Active slot, replaying Cache onto the Bench draws a second card. Returning Equipment to hand never triggers Trash Panda's discard ability.

**Play against it.** Strip the gear or force its wearer off the Bench. Check Out can only move one item per turn. Each draw from the Cache and Magpie combination is a separate one-card event.

### More combinations tested with existing cards

| First Message | Professor Mari | What happens |
|---|---|---|
| Stunt Double | Classic, Risk Taker | Fall Guy takes recoil and powers up Mari's 30-damage attack to 50. |
| Cutting Room Editor | Office, Archivist | Final Trim puts two cards in the enemy discard. Going from four to six raises Audit from 30 to 50. |
| Second Take | Dottore, Superfan | Deal 10 and draw one in Prep. Mari can cheer Dr. Quill before either ally acts. |
| Arcade Keeper | Golden, Powerlifter | Pay for High Score with a Spade as the flexible Ace. Discard it and use Spotter to finish paying for Personal Best. |
| Trail Cook | Safari | Add Cook as the third different Bench name. Field Notes draws one and The Whole Expedition rises from 50 to 60. |
| Prop Builder | Feral, Magpie | Recover Padding by attacking. Equip it on the Bench in Prep 2 for Magpie's draw. |
| The High Roller | Safety Drill and Captain’s Badge | Protect the wearer and draw one. Hedge Your Bets rises from 20 to 40. This works without fielding any Mari. |

See the [turn-level tests](tests/legends.test.mjs) and [reproduction commands](sim/README.md).
