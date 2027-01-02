# Aces High

Aces High runs in Marinara Engine under Home → Aces High. Play on a phone or desktop. The Agent uses UI, storage and routes for three host campaigns. Marinara supplies dialogue when you choose to talk.

Collect 375 cards across three sets. Choose one starter, challenge opponents, open boosters and build your own decks. Free play lets you try every card.

## Agent Organizer

Aces High and Villages share a [custom Agent Organizer catalog](https://raw.githubusercontent.com/DSBwizzard/marinara-villages-agent/agent-catalog/catalog.json). If your Engine already uses this catalog, open Agent Organizer, check for updates and choose **Update** on Aces High. Choose **Install** on a new Engine. Open Home → Aces High again after the update. The Engine keeps one previous version for rollback. Your browser keeps your game progress separately.

## License

The [GNU Affero General Public License version 3](LICENSE) covers this project, including the game code, card data, artwork and documentation.

## Playtest

[Next playtest checklist](PLAYTEST_CHECKLIST.md) · [Background balance results](output/battles/seven-maris/generated/REPORT.md) · [Art by deck](output/battles/seven-maris/generated/ART.md)

**Three sets** · [Collector order](src/collector.json) · [Collecting and crafting](COLLECTION.md) · [Balance results](output/battles/three-sets/README.md) · [Campaigns and builds](DEVELOPMENT.md)

Earlier two-set design work — [Official sets](OFFICIAL_SETS.md) covers the five new Legendary roles, their counters and the simulation results. Open the [searchable 250-card review](SET_REVIEW.html) to filter the ten playable changes, five isolated tests and two proposals. Existing matches from before the ten card changes keep their earlier costs and effects.

[Original two-set wording review](WORDING_REVIEW.html) and filter by set, card type or adopted ruling. See the [before-and-after balance comparison](output/battles/rulings/COMPARISON.md). Duels started before these rulings retain their previous mechanics through reloads. The [writing guide](CARD_WORDING.md) explains how targets, costs and conditional rewards work.

**Campaigns.** Choose one of three slots on your Engine. To bring an older browser save across, use the copy option on the device that holds it. The original stays in that browser. When another device advances a campaign, reload its latest move before continuing.

The five replaced Legendary slots keep their IDs and copy counts. Their decks have changed. An earlier Professor Mari match involving one of those five opponents or a player list with a replaced card cannot resume with the new rules. The app retains that match as `archivedGame` on the next save, without awarding a result. Other matches resume normally. The archive has no playback UI.

The [seven Mari rivals](PROFESSOR_MARI.md) each have an A and a B deck. The holiday pair share one portrait slot. Choose Party Mari for Countdown to Midnight or After-Party Mari for Five More Minutes. [Current results and coverage](output/battles/seven-maris/REPORT.md) include both starting orders. Saved victories follow the opponent when a former C moves to B. Retired wins stay separate and old matches keep their original cards. See the [city guide](CITY_PLAYTEST.md) for the four locations.

In Collection, the [city rivals](CITY_PLAYTEST.md#how-rivals-change) collect cards and adjust their decks as you play. Each completed duel also starts three games at other tables. Tap an opponent’s deck to see their other strategies. You can still ask for a signature deck after they branch out.

On the map, tap the newspaper for **The Daily Deal**. Tap **Who’s playing? → Players** to save favorites, check your match record and look through cards you’ve seen an opponent use. [Player profiles and the paper](CITY_PLAYTEST.md#players-and-the-daily-deal) start keeping a history with your next Collection game.

In Free play, choose an opponent and strategy. Open the opponent deck selector and choose **Generate a rival**. You may close the panel while the browser checks lists in the background. Open the same panel again to start a generated duel or choose the official deck. Generated lists never pay rewards. Keep **Auto** or choose **One action**, **Two actions** or **Replies** to control how far ahead the opponent plans. For generated opponents this also sets a [deck strength target](DECK_GENERATION.md). Aces High flags a different planning setting if the generator offers an alternative. The save records the list and pilot so that a new batch or an expired cache cannot change an unfinished duel.

## Choose how to play

Visit a building or tap **Who’s playing?** on the map. Each location has three pickup opponents. The map clock tracks the weekday and time. Finish a duel or wait one period to rotate the tables. A letter marks a [rematch invitation](CITY_PLAYTEST.md#city-clock-and-invitations). Tap **Free play** or the Dust balance to change modes or see your last boosters. Visit Classic Mari’s desk for your win record. **Menu → Quick duel** keeps the direct set and deck selector.

- **Free play** starts with every card and matchup available. Try the whole expansion here, including the five-piece deck and Discarded Research. Practice and free play leave collection wins and ownership unchanged.
- **Collection** starts with your choice of Call Your Shot or House Edge and unlimited basic Aces. Each win gives 150 Dust and two five-card boosters from the opponent’s set. A completed loss gives 25 Dust. Leaving a duel gives nothing. The first win against each Mari’s A list grants its Standard form and opens B. Golden A includes all four limbs. B wins pay normal rewards.
- **Collection** on the city map opens your binder. Browse recent pulls, any set, your favorites or the Full Arts you’ve seen. Face-up play and shop offers reveal cards. The binder keeps your discoveries when you dust your last copy. New profiles start in Collection. Existing profiles keep their mode.
- **Two of Hearts** sells single boosters for 200 Dust and individual cards at 25% off the crafting price. Hold one offer while you save. The counter changes each local day or after three Collection wins or losses. See [booster odds, daily orders and pricing](COLLECTION.md).
- **My decks** shows drafts you can browse in the current mode. Free play lists with unknown cards stay in storage until you discover those cards or return to Free play. If your current deck lacks copies when you switch, Call Your Shot takes its place.

## Social play

In Collection, visit **Two of Hearts** and tap the two portraits with the speech bubble. Choose a saved chat model on your first visit. Tap the dialogue to advance, or tap **Reply** to interrupt with your own words. Tap a character to play a game or see their other activities. **×** returns to the room. The city menu lets you change the chat model. You can always go straight to **Pickup game**.

**Who’s playing? → Players** opens profiles. Use **Chat** for a private conversation and **At the table** for match formats, stories and exchanges. **Invite a Character** lets you review a Marinara Character’s personality, art, starting deck and habits before they take a seat. [City playtest notes](CITY_PLAYTEST.md#social-play) cover the rules and what Aces High shares with the model.

## At the table

Flick a Prize chip across the felt, or hold it briefly to lift it onto another chip. Each chip still represents a Prize. Use **Menu → Table sounds** to mute the table for this session.

After a Collection win, choose **Collect boosters**. Drag either pack, swipe across its top seam, double-tap it or choose **Open a pack**. Flip cards in any order and tap a face-up card to read its print. **Reveal all** goes straight to the results. Aces High saves your rewards when the duel ends. Reloading the opening shows the same pulls.

## Build a deck

Follow the suit shapes and colors on cards, chips and filters. Clubs are blue, Diamonds orange, Hearts red and Spades black. On dark backgrounds, Spades reverse to white and the other three suits use lighter shades.

Each set has 125 cards. The 375 include 193 Characters, 102 Utilities, 76 Equipment and four basic Aces. Grand Opening (GRO) contains both casino starters and the four shared Aces. First Message (FMS) features Marinara Agents. Professor Mari (PRF) brings the seven Maris and Il Dottore, Meticulous and Il Dottore, Unbound. Only Meticulous starts in the duo list. Both editions share a collector number from 001 to 125 within their set.

1. Choose **Pickup game** at any location. Select a rival to see their strategy. Free play also shows their deck list. Each Mari offers two strategies. The High Roller stays at The Vesper for future challenges. Her card still leads Call Your Shot.
2. Open **My decks** from your binder or Two of Hearts. Build around a card, start empty or copy a deck. A win unlocks a copy of the rival’s list using only the names you’ve discovered.
3. **By type** shows a print and quantity for each name. Choose **All copies** to lay out every non-Ace copy. Both views keep one basic Ace per suit with its count underneath. Larger drafts can scroll.
4. Tap **Move costs** or a suit total. Choose a Character to see what its moves contribute per copy and across the deck. The totals count every printed symbol, including ☆ for any suit. **Suggest Aces** estimates a mix separately because a Character can reuse the same Ace across moves.
5. **Add cards** opens your collection beside the draft. **Search** matches printed text, including moves, rules, HP, damage, flavor and collector codes. Filter by type or suit. Tap a print to read it, or tap **+** under a print to preview the change before choosing **Add copy**. At 60 cards, tap the swap arrows to compare possible cuts. Undo reverses the last edit.
6. Open **…** to rename the deck, change sets, review totals or choose **Finish deck** or **Suggest Aces**. The editor saves each change.
7. **Use deck** becomes available with 60 cards, at least one Character and at most four copies of each Character, Utility or Equipment name. Restricted cards have a one-copy limit each. **Done** stores an unfinished draft. **Duel** starts the selected matchup. Close a duel from the menu before editing again.

### How rival decks are built

The city offers 19 of the 20 official lists. The original High Roller deck stays available for simulations and old replays. In Free play, choose a leader and select **Generate a rival** to try a [tested alternative](DECK_GENERATION.md). The [offline Deck lab](DECK_LAB.html) preserves the earlier 24-opponent study.

[The deck builder](src/decks.js) uses a fixed draft pool from the original playtest. It trades selected duplicate slots for [new support](src/sets.js) before calculating Aces. Each strategy has three ranked themes. Most start with three copies of the featured Mari, two Recruit and two Context Window. It scores eligible cards by theme, suit match and early attacks, then fills in the roles the strategy needs. The plans reserve picks for specific synergies, including forced swaps and Equipment recovery. The usual mix has 23 Aces. Move costs and copy counts drive automatic suit splits, with explicit mixes for strategies that need them.

[The card registry](src/cards.js) give each strategy a distinct Mari. Dottore and Golden use complete recipes for both strategies. Discarded Research lets Superfan rescue a card that her partner discards from the deck. Official Fan Club rewards spare copies of the attacker. See the [starter and research matchup study](output/battles/starter-study/REPORT.md). Golden A keeps all five Restricted pieces in hand and uses search, recovery and Storyboard to complete the set. A deck containing all five must include another Character for setup. Golden B pairs Powerlifter with Pool Shark for Spotter and Personal Best.

Official decks keep a stable list across loads. Generated rivals are optional in Free play and can be redrafted. The game shuffles them per duel. [The bot](src/mari.js) plays the selected list using its hand, the public board and legal actions. The opponent’s hidden hand, order and Prize faces are absent from its action simulations.

Spark and Surge are neutral Equipment. On an Active Character, Spark deals 10 when an effect draws exactly one card. Surge gives its wearer Empowered when an effect draws at least two cards at once. Each draw instruction is separate. The normal turn draw triggers neither. For example, Hot Streak can Empower a Surge wearer before its attack. If that attack causes recoil, Daredevil’s Lucky break can draw one and fire Spark.

**Recovery choices.** When several cards are eligible, pick the one you need. For example, use Pool Shark’s Break shot to discard an attached Ace, then use Chalk up to recover any Ace from your discard pile. You can reattach it during Prep 2 if your normal attachment is still available. Identical copies share one button. A single possible result resolves automatically.

**Choosing cards.** Volunteer Application gives a friendly Character Poisoned before you choose a basic Ace from your deck. Retcon and Change of Shift let the defender pick which Benched Character comes in if the target survives, including when Second Chance saves it. Office Mari’s Red Tape move lets her choose both Characters. Memory Nag can return another Character knocked out at the same time. Declining an optional once-per-turn trigger leaves it available for a later opportunity that turn.

### Start fresh

Professor Mari greets you and offers a guided game. Whether you play or skip the lesson, choose one starter to keep. Tap The High Roller or The Dealer to inspect the printed card before choosing **Call Your Shot** (♠♥) or **House Edge** (♦♣). In the lesson, Mari plays the other starter and guides each move until you take two Prizes. Visit **Mari’s Card Club → Classic Mari → Guided game** to replay either lesson with a loaner deck.

Starting fresh clears the selected campaign, including its cards, decks, records and current duel. Choose an empty slot to try another starter without erasing progress.

### Classic Mari practice

In **Practice** choose **Call Your Shot** or **House Edge**. Professor Mari pilots the other 60-card starter. Practice loans you the cards for that match. In Collection, the other deck joins My decks when you have enough copies of every card in its list. The opening hands repeat so you can practice the first few turns.

**Practice a combo → Try Call Your Shot** uses a fixed loaner deck based on the starter. Attach ♠ to Heavy Hitter every turn. Hit Runner for 40 on turn 3. On turn 5 use The High Roller to mark Runner, discard a card and finish with the 70 attack. Taking a Prize and drawing two cards are separate rewards.

**Practice a combo → Try Professor’s Privilege** starts a complete practice duel with a loaner deck and a repeatable opening. Attach ♠ and equip Surge to Heavy Hitter, then end the turn. On turn three attach ♥ to Heavy Hitter and play Refill. Its two-card draw gives Heavy Hitter Empowered. Tap Heavy Hitter to borrow Runner’s Sweep and hit both opponents for 40 each. Practice has no effect on wins or unlocks.

**Duel** plays a shuffled game. The prototype supports the effects on its playable cards. The full vocabulary also describes future cards.

## Playing a duel

1. Tap **Duel**. The coin toss decides who picks the starting player. The computer chooses second to get the first attack.
2. Place one or two Characters in Active slots. Add up to three Benched Characters. **Suggest team** proposes a legal opening you can change before **Ready**.
3. Tap a hand card to fan out the hand. Slide along the fan or use ← and → to browse. Tap **Play** and pick a highlighted recipient, or drag a Character, Ace or Equipment directly from your hand. Release on empty felt to cancel. Scroll long hands sideways. You may attach one Ace each turn. The first player draws one and skips Utilities and actions on turn one. The second player draws two on turn two, or three if they have at most one Ace in hand before drawing. Every later turn draws one.
4. Play cards in Prep 1. Tap an Active Character and choose a highlighted move on its print. Tap a target or drag directly from the move to a target. A single-target attack must choose an opposing Active with Taunt if one is available. An attack that hits each opposing Active needs no individual target. Ordinary hand plays pause while you act. A normal swap spends the slot. After both slots act, Prep 2 opens automatically. You can also tap **Prep 2** to forgo remaining actions. Both phases share one Utility and one normal Ace attachment. Rotate can switch in a fresh Character after combat. Actions stay closed.
5. Knock out four opponents to claim your four Prizes, clear the opposing field, or survive until your opponent fails their opening draw.

**Promotion and suits.** Before your draw, tap a reserve or an empty Active slot to promote. Fill as many vacancies as you can. After setup, play new Characters onto your Bench. Characters in either row can supply a Utility's suit. Suited Equipment must match its wearer.

**Finish.** Resolve end effects, then choose cards to discard until you have seven or fewer. Holding all five Golden pieces now reveals them to your opponent. Keep them through the opposing turn to win before your next Promotion or Draw. Golden A defaults to Hard. At every difficulty she starts with zero Prizes and cannot claim Prizes or win through them. You still get four. Golden B starts at Medium and both players get four. Copying a rival’s list never changes your rules. Older saved duels retain their original rules and opponent list.

Ordinary duplicates can fight side by side and share trigger events. Each player can field one of each Legendary name, marked with a gold crown. Each Mari deck features its own Legendary form. Both starters contain three copies of their leader.

Choose a face-down Prize after a KO. A single remaining Prize is automatic. When several different abilities trigger together, choose their order and targets before any hits resolve. The history shows how they resolved.

Tap a visible card during an animation to pause and inspect its print. Close the print to resume. **»** skips the current animation sequence. The menu includes help, the written duel history and Normal or Fast animation speed. Aces High respects your device’s reduced motion setting.

Tap the history arrow on the felt to replay the opponent’s latest turn at normal speed. **×** returns to the current board. Replay shows the original draws face down, honors revealed cards and repeats the original coin flips. It never spends a move or pays out rewards. You can also start replay from the written history after a duel. The [rulebook](RULEBOOK.md) and [mechanical vocabulary](MECHANICAL_VOCABULARY.md) cover the game rules.

## Pinstripe cards

For illustration review, see the [production workflow](ART_PRODUCTION.md) and [local print room](ART_REVIEW.html). Run `npm run art:proof` to refresh the proofs. The review tools stay outside the Agent package.

All 371 illustrated cards have Standard and Full Art prints. The four basic Aces retain their playing-card faces. The release loads the illustrations from bundled assets, including sheets of five independently cropped portraits.

Open the [Full Art gallery](FULL_ART.html) locally to compare every illustrated print. It reveals undiscovered cards.

Both rows use Pinstripe cards with live HP. Hold a card, right-click it or press ↑ with the card in focus to read the print alone. Tap the felt to close it. Gold arrows mark available moves. Swap, Borrow and other actions sit below the print. For Professor’s Privilege, tap Borrow and choose a teacher if several qualify, then tap a move on the teacher’s card.

When you aim, each target shows direct damage and the HP it would have left, or **KO**. The **50%** mark on a Confused attack shows the result on heads. The preview accounts for conditions and Equipment. The game resolves later ability choices and follow-up effects after you commit.

Tap an Equipment stripe to read the item or a condition badge to check its effect. The table groups matching Aces into counted chips. The green and red chips track the Prizes you and your rival still have to claim. Tap a face-up discard pile beside its deck to browse it, newest first. Tap a card to read it and tap it again to return to the pile.

The two editions share [one master illustration](assets/ART.md) and a deck limit. Free play lets you preview either edition. Collection saves copies by edition and shows owned Full Arts on the table by default. Free play makes both available. The display preference lasts while the table stays open.

## Engine integration

- The downloadable Agent owns the rules, opponents and table. The Engine host owns package validation, Home navigation, fullscreen and serving the declared artwork. A Home update can change the available controls without resetting a pending choice or a search. The main controls follow the host locale in English or Spanish. The authored cards, move descriptions and detailed rules are in English.
- [Progress](src/progress.js) stores a deck and action log. A reload replays legal moves from the deal seed. Stale tabs and unreadable data disable writes and show a warning. A storage failure still allows in-memory play.
- The package declares 253 assets and a separate Ace of Spades icon. Marinara manages provider credentials. The bundled art works offline.
- This release requires Capability API 1.877 and an Engine restart. The integration tests use Engine 2.5.4 with API 1.878.

## Build and test

Use Node 24. Run these commands from the Aces High checkout.

```sh
npm ci
npm test
npm run build
npm run test:browser
npm run test:engine
```

- The build writes `artifacts/aces-high-0.6.18.zip`. Run it before the Engine checks. The browser suite creates a separate test build in `artifacts/browser/`.
- Browser tests need Playwright with Chromium and WebKit. Set `PLAYWRIGHT_MODULE` to the Engine checkout's installed `@playwright/test` directory and optionally `CHROME` to a browser executable. The tests use disposable profiles.
- Set `MARINARA_ENGINE_ROOT` to a prepared staging checkout with shared built. The default is `../marinara-engine-upstream`. The Engine test installs the ZIP in an in-memory phone filesystem with a synthetic catalog. It verifies every served file, restarts offline and checks again.
- To exercise an upgrade, also set `CARDS_PREVIOUS_ZIP` to a trusted older Aces High package. The same test installs that version first, checks the update offer and verifies the rollback version after the offline restart.
- To run the Home integration test, install the ZIP in a disposable staging test runtime. Set `CARDS_LOOPBACK` to its loopback HTTP origin and run `node tests/application.cjs`. It checks the runtime and package, verifies asset hashes and exercises the actual Home tab. Use a synthetic runtime only.
- Run `node sim/catalogue.mjs` to rebuild both catalogues. See the [simulation instructions](sim/README.md) for paired battle tests. [Earlier verification](VERIFICATION.md) describes the original playtest build.
