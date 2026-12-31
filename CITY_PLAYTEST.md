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

Your profile keeps a city seed, location, match type and completed pickup count. Reopening a location, restarting Cards and conceding keep the lineup. The next visit on a different local day or after every third completed pickup draws a new lineup. Wins, losses and draws count. Desk games, practice, quick duels and No Contest do not count. An immediate rematch keeps your opponent even if they moved.

Select a portrait to meet an opponent. Tap to continue to the duel invitation. Tap their deck for strategies, difficulty and rewards or your own deck to change it. The invitation shows special conditions before you accept. Decline returns you to the local players. Each Mari occupies one seat. Party Mari changes to After-Party Mari when you choose Five More Minutes. Free play includes generated opponents. Collection uses official lists and the [existing rewards](COLLECTION.md), including Standard A gifts, the four limbs for Golden A, and the B unlocks. The counter sells five-card packs for 200 Dust and singles at a 25% discount. Craft & dust uses normal prices. Browsing never creates a draft.

This build includes official visitors only. A future Engine Character importer can supply extra profiles to the seating function. It must also supply playable cards, deck definitions, art, save handling and reward rules before a guest can enter a live duel.

## Local verification

The ZIP includes two maps, two interior sheets and one [conversation sprite sheet](production/CITY_ART.md). The rooms contain anonymous patrons. The named hosts enter when you select them.

Use `node --test tests/visitors.test.mjs` for the seating and save checks. After building, run `node tests/city.cjs` with Playwright to exercise both browser engines. The test uses isolated profiles, a local clock and real legal duel replays. See [development](DEVELOPMENT.md) for build instructions.

## Guided game

Both [lessons](src/lessons.js) use the actual starter decks and duel rules. Mari guides setup, Ace costs, Equipment, a Utility, attacks, promotion and Prizes. The High Roller marks a target before a knockout. The Dealer lets a partner act first to set up Double Down. Each player starts with two Prizes. Either Prize choice works, and the game resumes from the last action. Lessons grant no collection rewards.

Run `node --test tests/lessons.test.mjs` to check both Prize choices and replay every action. The city browser test also plays both lessons through the on-screen controls.

## Tournament design for review

Try eight players, three rounds, a single legal deck per run and a bracket that survives a reload. Decide between elimination and three guaranteed rounds before implementing registration, entry, rewards and withdrawals.
