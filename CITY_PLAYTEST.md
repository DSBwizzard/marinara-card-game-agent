# City playtest

New players meet Professor Mari and choose a starter before visiting the city. Tap a building to enter, or use **Who’s playing?** to find an opponent across all four locations. **City** returns to the map. The menu also offers **Quick duel** for the direct set and deck selector. An unfinished duel takes precedence when you reopen the Agent.

| Location | Available now | Later |
|---|---|---|
| ♣ Mari’s Card Club | Meet Classic Mari for a guided game with either starter, the rules, practice or a personal duel. Three visitors play at the back table. | |
| ♦ The Grand Diamond | Play a pickup game in the lobby. | Tournament registration and brackets |
| ♠ The Vesper | Play a pickup game at the side tables. The High Roller keeps her own table. | The High Roller’s challenges, puzzles and scenarios |
| ♥ Two of Hearts | Play at the café, browse cards, buy a specific copy with Dust, craft or dust either edition, view your collection and edit decks. | |

## Pickup opponents

The [visitor profiles](src/visitors.js) give each of twelve opponents a favorite and a second choice. The game assigns all twelve seats together. Each favorite carries weight five, each second choice three and other locations one. Capacity affects the actual percentages. Classic Mari has zero weight for the Club because she already sits at her desk. The High Roller stays outside the visitor and quick duel lists. Her collectible card, starter, old saves and simulation list remain available.

## How rivals change

In Collection, each regular starts with the cards for their own decks and one booster from each set. They share copies across decks just as you do. After a completed duel, six other regulars play three matches at their current locations. Waiting, leaving a game, practicing and Free play give them no extra games.

- **Collecting.** Rivals earn Dust and packs, get first-win cards, turn extra copies into Dust, shop and craft. They have separate wallets and collections. Opponents who beat you earn First Message packs.
- **Decks.** A rival tests a small change every three to five games and considers another leader every ten to twenty games. Each can keep four decks. They keep their original strategies and can replace an experimental deck after six games. Once they have an alternate, they bring a signature strategy about 65% of the time. Win against their first deck to see the other options. Tap the deck name to choose. Winning against an alternate pays normal rewards and leaves A and B records alone.
- **Learning.** Rivals remember which actions paid off, including whether an Ace helped pay for an attack. They also learn from visible plays by you and other opponents. Older evidence gradually fades. Their original leaders and support cards shape the effects they prefer. The game keeps hand contents, hidden piles and unrevealed Prizes out of those observations.
- **Difficulty.** Each deck starts at Medium. After four ordinary games against other rivals, the city compares its results with other established lists. The lower, middle and upper thirds use Easy, Medium and Hard. Ties stay together. A deck change halves the weight of old results. Golden A always plays at Hard in Collection. Her special games affect neither participant’s rating. Your results never count toward these ratings.

The browser saves unfinished background work and resumes it on your next visit. You can keep playing while it runs. A confirmed duel or rematch invitation keeps its deck and difficulty even as the rival tries other cards.

## City clock and invitations

Tap the time beside **Who’s playing?** to see the week and wait one period. Each day runs through morning, afternoon, evening and night. Sunday night leads into Monday of the next week. Each profile starts on Monday morning, including profiles from before the update. Real time never advances the city.

A completed duel moves the clock once, including a draw, Quick duel, Free play or a personal game at Mari’s desk. Waiting moves it one period too. Practice, tutorials, concessions, No Contest, browsing, visits and replays leave the time alone. Waiting never earns invitations, refreshes shop offers or changes rewards. The shop keeps its own local date and Collection result count.

Each period gives the twelve rivals a new seating based on the saved city seed, the period and their usual haunts. At a favorite hour, a rival favors a specific table. An immediate rematch keeps the same opponent.

The third Collection pickup win or loss (in any combination) earns a rematch invitation. After that, allow three to five eligible results between invitations. Only one invitation can be open at a time. The calendar shows an envelope, the opponent, venue and meeting period. Your opponent plays normally until that period. You can play them early without consuming the invitation.

During the meeting, choose **Meet now** or visit the table to face the same deck for normal Collection rewards. Starting the agreed duel consumes the invitation. You can decline from the calendar. Cards warns before you wait or start a different duel that would take you past the meeting. Once the period ends the invitation expires.

Select a portrait to meet an opponent. Tap to continue to the duel invitation. Tap their deck for strategies, difficulty and rewards or your own deck to change it. The invitation shows special conditions before you accept. Decline returns you to the local players. Each Mari occupies one seat. Party Mari changes to After-Party Mari when you choose Five More Minutes. Free play includes generated opponents. Collection rivals start with the official lists and keep the [existing rewards](COLLECTION.md), including Standard A gifts, the four limbs for Golden A, and the B unlocks. The counter sells five-card packs for 200 Dust and singles at a 25% discount. Craft & dust uses normal prices. Browsing never creates a draft.

This build includes official visitors only. A future Engine Character importer can supply extra profiles to the seating function. It must also supply playable cards, deck definitions, art, save handling and reward rules before a guest can enter a live duel.

## Local verification

The ZIP includes two maps, two interior sheets and one [conversation sprite sheet](production/CITY_ART.md). The rooms contain anonymous patrons. The named hosts enter when you select them.

Use `node --test tests/visitors.test.mjs` for the seating and save checks. After building, run `node tests/city.cjs` with Playwright to exercise both browser engines. The test uses isolated profiles, a local clock and real legal duel replays. See [development](DEVELOPMENT.md) for build instructions.

## Guided game

Both [lessons](src/lessons.js) use the actual starter decks and duel rules. Mari guides setup, Ace costs, Equipment, a Utility, attacks, promotion and Prizes. The High Roller marks a target before a knockout. The Dealer lets a partner act first to set up Double Down. Each player starts with two Prizes. Either Prize choice works, and the game resumes from the last action. Lessons grant no collection rewards.

Run `node --test tests/lessons.test.mjs` to check both Prize choices and replay every action. The city browser test also plays both lessons through the on-screen controls.

## Tournament design for review

Try eight players, three rounds, a single legal deck per run and a bracket that survives a reload. Decide between elimination and three guaranteed rounds before implementing registration, entry, rewards and withdrawals.
