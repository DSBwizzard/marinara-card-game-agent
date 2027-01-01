# Collecting both sets

Each Collection win gives **150 Dust and two packs of five cards**. A completed loss gives **25 Dust**. Leaving the duel, practice, Free play, draws and No Contest give no rewards. Reopening a finished duel never pays again.

Win against any First Message opponent for First Message packs. Beat any Mari for Professor Mari packs, even if she finished with a First Message card. The entire associated set supplies its rewards. A rematch pays the same Dust and two packs.

The first win against each Mari’s A deck grants its Standard Legendary and opens B. Golden A also gives the four different limbs. Rematches and B wins give normal rewards. Dusting a reward leaves B unlocked. These gifts are separate from the odds below.

## Find cards

New profiles start in Collection. Choose Free play to see every card in a sandbox. In Collection the city map opens a binder. Look through recent acquisitions, both sets, favorites or Full Arts. A numbered sleeve hides a card until you see it in play, at the counter or in your own collection. The binder dims cards you lack and remembers names after you trade away your last copy. Each set tracks 125 names. The four unlimited Aces count toward First Message.

Choose one starter at Mari’s Card Club. Call Your Shot starts you with 20 First Message names and House Edge with 19, including all four unlimited basic Aces. You can dust earned copies, but you always keep your starting copies. Practice loans you either deck for the duel.

Both lists use 13 of the same non-Ace copies. Collect the other 25 through First Message packs, the counter or crafting to see the other full list in My decks. You can use individual cards as soon as you get them. If you dust a copy that the list needs, your original starter stays playable. Players who already had both starters keep them unless they choose Start fresh.

## Visit Two of Hearts

* **Card counter** offers one new name while any remain, one card per set and one premium slot (60% Rare, 20% Legendary, 20% Full Art). You can buy one copy per offer. Each costs 75% of its normal craft price. The selection changes on a new local date or after three Collection wins or losses since the last restock. Hold one card across restocks until you release or buy it.
* **Special order** becomes available once you discover 100 names in a set. Ask for up to three unseen names from one eligible set each day. Pick one at the same discount. All the names stay available to craft. You can still buy one of those offers until tomorrow even if the ordinary shelf changes.
* Open a **booster** from either set for **200 Dust**. Paid and earned packs have identical odds. Drag, tear or shake a purchased booster on the table. Reopen your last purchase at the counter. Its receipt stays separate from your last win.
* **Craft & dust** handles known names at regular prices. You can craft Full Art after discovering the base card. The binder reveals a Full Art print only after you acquire it or see that premium offer. Dust extra copies preserves starter copies, a playable set and all Full Arts.
* **My decks** lists both starters and your drafts. Choose New deck to copy a deck, build around a card or start empty. Collection only offers copies of rivals you beat, and only includes the names you discovered. No opponent list changes for discovery. The 26 First Message names outside normal opposing decks and the starter can appear in packs, at the counter and in special orders.

## Price study

Run `node sim/counter.mjs 2000 0.5`. The study pairs the same 60 results per profile, alternating sets at six duels per day. It samples six distinct non-basic opponent faces per duel as a discovery estimate. It includes first victories, protected starter copies and conversion of surplus Standard copies. The shop policy visits every three games and buys affordable missing names cheapest first, with special orders first when available. Pack buyers alternate sets and spend all affordable Dust on packs. These are modeled strategies, not observed player behavior.

| Spending policy | Owned after 12 | Owned after 30 | Owned after 60 | Seen after 60 | Of 26 seen | Dust left |
|---|---:|---:|---:|---:|---:|---:|
| Save Dust | 68.7 | 119.1 | 165.9 | 209.8 | 16.9 | 5,522 |
| Packs at 150 | 89.3 | 149.6 | 192.6 | 222.1 | 20.2 | 83 |
| Packs at 200 | 83.9 | 142.8 | 187.3 | 219.7 | 19.6 | 107 |
| Packs at 250 | 80.7 | 138.5 | 183.7 | 218.0 | 19.1 | 133 |
| Singles at craft price | 75.6 | 132.3 | 183.9 | 229.5 | 21.5 | 345 |
| Singles at 20% off | 76.3 | 133.7 | 186.7 | 229.5 | 21.5 | 387 |
| Singles at 25% off | 76.5 | 134.2 | 187.5 | 229.5 | 21.5 | 401 |
| 25% off with daily orders | 76.5 | 134.6 | 189.6 | 237.5 | 25.5 | 379 |

The 200 price gives packs an early advantage while discounted singles catch up. Even liquidating an entire pack returns about 117 Dust on average. Special orders help with discovery. After 60 duels the buyer owns 21.5 of the 26 on average. At 30% and 70% wins across 1,200 profiles each, the same policy yields 157.3 and 207.9 names respectively.

## What’s in a pack

Three Commons and one Uncommon come first. The fifth card is **80% Uncommon, 15% Rare and 5% Legendary**. Each pack has five different names, and the four basic Aces are free and excluded. Both packs can give the same cards, including a Legendary you already own. Collecting, crafting and dusting never change the odds.

| Outcome | One pack | At least once in two packs |
|---|---:|---:|
| Rare in slot five | 15% | 27.75% |
| Legendary in slot five | 5% | 9.75% |
| Rare or Legendary | 20% | 36% |
| Full Art in any slot | 5% | 9.75% |
| Full Art Legendary | 0.25% | 0.499375% |

Full Art is an edition. The pack rolls for it independently of rarity. When both the Legendary and Full Art rolls hit, the Legendary is Full Art. Otherwise a successful Full Art roll selects one eligible name uniformly among the rarities in the pack. The game fills the other slots from the corresponding tiers without repeating a name. There is no sixth card. This favors the names with approved art a little. The Full Art Legendary outcome is included in both 5% figures. One in 400 packs is a long-run average with no guaranteed deadline.

| Set | Common | Uncommon | Rare | Legendary | Basic Ace |
|---|---:|---:|---:|---:|---:|
| First Message | 54 | 36 | 25 | 6 | 4 |
| Professor Mari | 51 | 35 | 24 | 15 | 0 |

Both sets have 30 collectible Full Arts. Every Legendary has one. For spoilers, open the [gallery](FULL_ART.html) or use Free play to search for **Full Art** in the deck editor. An album ✦ marks an owned alternate edition. A ✦ on a booster receipt marks the edition received.

| Set | Legendary | Rare | Uncommon | Common |
| --- | ---: | ---: | ---: | ---: |
| First Message | 6 | 8 | 8 | 8 |
| Professor Mari | 15 | 5 | 5 | 5 |

See the [complete card lists](src/full-art.json). First victories still award Standard forms. A particular Full Art Legendary has a 1 in 2,400 chance per First Message pack or 1 in 6,000 per Professor Mari pack. These are independent draws. A player can craft either for 3,200 Dust.

## Using Dust

Open **Build decks**, open a draft and inspect a card to see its editions, prices and the shared Dust balance. Rarity has no combat bonus. Crowned Characters retain the existing Legendary field rule.

| Rarity | Craft Standard | Dust Standard | Craft Full Art | Dust Full Art |
|---|---:|---:|---:|---:|
| Common | 40 | 10 | 120 | 40 |
| Uncommon | 100 | 25 | 300 | 100 |
| Rare | 400 | 100 | 800 | 400 |
| Legendary | 1,600 | 400 | 3,200 | 1,600 |

- **Dust extra copies** previews the total from surplus Standard copies. It keeps four playable copies per name, or one for each Restricted Golden piece. Every Full Art is kept, even above the limit. If you have two Heavy Hitters in the starter plus three earned copies, this button converts one for 10 Dust.
- **Dust one copy** lets you deliberately trade a useful copy, including a Full Art. Check the edition, balance change, last-copy warning and affected decks. Affected lists stay editable. If the selected deck becomes unplayable, Call Your Shot takes its place. Starter copies and basic Aces are permanent.
- **Craft one copy** can fill gaps in either set. Four spare Standard Rares pay for a Standard Rare. Four spare Standard Legendaries pay for Il Dottore. You can craft a Full Art even if you already own four Standard copies. Crafting stops at the playable count for each edition. The two editions share the same deck limit and illustration.
- A previous collection loads with its existing numeric Dust balance and all existing copies classified as Standard. Free play and practice leave inventory alone. Free play allows both editions. In Collection, owning a Full Art lets you show it for that name in play.

Reopen the mode menu to review the last two packs. The game saves them with the final action. Resuming a completed game never rolls more cards. The four face-down Prizes in the duel remain separate.

## Pack design in other games

A rarity label can mean different things in different games. Compare the tiers from the bottom and distinguish a per-card chance from a per-pack chance.

| Game | Distribution | Lesson for Aces High |
|---|---|---|
| Hearthstone | A [five-card Standard pack](https://hearthstone.blizzard.com/en-gb/blog/24276666/) gives at least one Rare, the second tier, or better. [Reported pack statistics](https://hearthstone.wiki.gg/wiki/Card_pack_statistics) give average rates of 21% for a normal Epic and 5% for a normal Legendary. [Blizzard guarantees the first Legendary within ten expansion packs](https://hearthstone.blizzard.com/en-us/news/20852959/hearthstone-update-upcoming-card-pack-changes-6-22-2017%C2%A0). | Our second tier is Uncommon. Our first-win Mari forms reward progress outside random packs. |
| Magic Arena | [Wizards’ odds](https://magic.wizards.com/en/mtgarena/drop-rates) give an ordinary eight-card pack five Commons, two Uncommons and one Rare or Mythic slot. Mythic upgrades vary by set, often around one in seven or one in eight. | A guaranteed third-tier slot makes Rares plentiful at two packs per win. |
| Pokémon TCG Pocket | In a [regular Genetic Apex Mewtwo pack](https://tcgpocketmeta.com/packs/a1-mewtwo), three one-diamond cards come first. Two diamonds occupy the fourth and fifth slots 90% and 60% of the time, respectively. The other outcomes include special art. | With independent rolls, about 46% of regular packs exceed two diamonds at least once. We use a single variable fifth slot and a separate edition roll. |
| Yu-Gi-Oh! Master Duel | [Master Packs](https://yugipedia.com/wiki/Master_Pack) have eight cards with at least second-tier Rare in slot eight. [Secret Pack odds](https://gameriv.com/what-are-secret-packs-in-yu-gi-oh-master-duel/) list 7.5% Super Rare and 2.5% Ultra Rare per ordinary slot. [Glossy and Royal finishes](https://duelbase.app/master-duel/pack-simulator/master-pack) have their own rates. | An independent treatment roll keeps special editions collectible without adding a fifth rarity. |

## Duplicate and crafting references

| Game | Published approach | What it suggests for Aces High |
|---|---|---|
| Hearthstone | Players can [disenchant cards and craft a specific card](https://hearthstone.blizzard.com/en-gb/news/10245930). Its [duplicate protection](https://hearthstone.blizzard.com/en-us/news/23357896/ashes-of-outland-patch-17-0-march-26) tracks earlier acquisitions, including cards later disenchanted. | Let people trade away cards they dislike. Aces High allows immediate repeats even after dusting. |
| Pokémon TCG Live | [Trade Credits](https://support.pokemon.com/hc/en-us/articles/6483661185172-What-are-the-in-game-currencies-used-in-Pok%C3%A9mon-TCG-Live-How-are-they-used) come from automatic conversion above copy limits, including special one-copy rules. Players can [get a chosen card while editing a deck](https://support.pokemon.com/hc/en-us/articles/6488739095700-How-Do-I-Exchange-Trade-Credits-to-Obtain-Cards). | Respect different deck limits. Offer bulk cleanup and let the player choose when it happens. Put crafting beside the missing card. |
| Magic Arena | [Published booster rules](https://magic.wizards.com/en/mtgarena/drop-rates) give Vault progress for extra commons and uncommons. Eligible rare and mythic duplicates get replacements or gems. [Wildcards](https://mtgarena-support.wizards.com/hc/en-us/articles/360001216746-How-to-Redeem-a-Wildcard) buy a card of the matching rarity. | Duplicates should make progress toward a specific choice. Both sets share one balance, with prices by rarity and edition. |

## Seven-rival pacing test

Run `node sim/collection.mjs`. For each set, 500 simulated players in the original study started with Call Your Shot, cycle through its opponents in list order, dust only surplus Standard copies and never craft. The test uses the actual pack and inventory functions with seeded draws. The 100,000 packs contained 79,782 Uncommon, 15,302 Rare and 4,916 Legendary fifth cards. Of 5,012 Full Arts, 259 were Legendary. Bonus cards are excluded from these counts.

The first test counts wins only. Dust includes the 150 for each win and surplus Standard copies. No losses are included in this table.

| Wins in that set | First Message names out of 121 | Dust | Professor Mari names out of 125 | Dust |
|---:|---:|---:|---:|---:|
| 5 | 49.4 | 758.1 | 42.4 | 751.2 |
| 10 | 69.2 | 1,541.6 | 70.6 | 1,570.3 |
| 20 | 89.0 | 3,261.2 | 93.5 | 3,278.7 |
| 30 | 97.5 | 5,271.2 | 101.8 | 5,304.0 |
| 40 | 101.9 | 7,610.2 | 105.8 | 7,668.6 |
| 50 | 104.8 | 10,229.0 | 108.3 | 10,308.5 |

The four free Aces are excluded. Mari players received seven different Standard Legendary forms and the four limbs as they beat the full roster. First Message has no such bonus. At 50 wins, 353 of 500 First Message players and 38 of 500 Professor Mari players could afford one of every name still missing in their chosen set.

### Chasing a deck

Another 500 simulated players had a 50% chance of winning each game. They started with First Message, retried the same rival after a loss and alternated sets on wins. They saved all match rewards and converted surplus Standard copies. Each goal is a separate spending choice. For a deck, the goal is being able to craft every copy still missing from the list.

| Goal | Median completed games | Middle 80% |
|---|---:|---:|
| Standard Legendary | 19 | 14–24 |
| Full Art Legendary | 36 | 30–42 |
| Dynamic Duo | 95 | 79–108 |
| The Golden One | 27 | 22–34 |
| Backspin | 63 | 54–73 |
| Full party | 71 | 59–82 |

Exact multi-copy lists can take much longer than trying a combo. A first victory over Golden A gives the five pieces immediately. Il Dottore has no guaranteed award. You can craft him, trade away useful copies to speed that up or try the full pairing immediately in Free play.
