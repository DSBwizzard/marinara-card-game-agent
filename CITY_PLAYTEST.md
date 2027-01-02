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

## Players and The Daily Deal

- Open **Who’s playing? → Players** to star a player or start a game. A star moves them up the list and gives their stories priority in the paper. It has no effect on their cards, decisions or rewards.
- A profile shows your record, last five games and streak across all their decks. Party Mari and After-Party Mari share one record. Profiles also show how many different cards each opponent owns, deck changes and their results against other players.
- Tap a deck you’ve faced to see your record against it and browse the cards you saw across those meetings. A card can stay in this history after its owner takes it out of the deck. Tap a print to read it. Other tables never reveal card faces.
- A player can mention a close finish, a broken streak or a deck change when you meet again. Their invitation still shows every special rule. Deck ratings stay private.
- Tap the newspaper on the map for **The Daily Deal**. Each issue covers one in-game day. The paper leads with a highlight and lists other results with the time, finish and turn count. Tap a story for the featured player. Use the arrows for older issues. The paper keeps the latest 96 stories and shows pending rematches with the latest issue.
- Existing saves keep their old victory counts. Detailed history starts with the first completed Collection duel after the update. Free play, practice, concessions and waiting add no results.

## Social play

1. In Collection, visit **Two of Hearts**. Tap the portraits with the speech bubble and choose a saved chat model. The two speakers know each other independently of you. Tap the current line to hear the next one. Use **Reply** to interrupt at any time. Tap a character to see their activities, or **Duel** to choose an opponent. **×** backs out of the current action or leaves the conversation and cancels a pending request. Going straight to pickup games opens no model picker.
2. Encounters rotate with city time. The café favors everyday conversations. The Club favors deck advice, the Vesper favors competitive banter and the Diamond favors tournament preparation. The High Roller stays at the Vesper and outside the pickup pool.
3. **Who’s playing? → Players** leads to private chat, **At the table** and **Invite a Character**. Open **Character details and dialogue** to review the description, backstory, appearance, scenario, greetings, example dialogue and enabled lore entries. You can edit or clear fields. Review the voice, interests, story, home, hour, competitive style and First Message starting deck too. Aces High checks for existing full-body art first, then an expression or avatar. A cutout stands in when the library has no usable art. An update preserves the original deck, collection and history.
4. With more than twelve residents, the game rotates twelve seats each period. A meeting reserves its seat only for that period. Profiles let you challenge a player even when they have no seat. Each completed Collection game advances three background matches. NPCs remember results against each other, including **The Daily Deal** stories about repeated contests. The paper also covers new arrivals and completed best-of-three matches.
5. Relationships run in both directions. Shared time, close games, quick defeats, conversations, trades and keeping a promise can change how a player treats you. Waiting alone never lowers anyone’s opinion. No relationship unlocks are necessary for pickup games, regular duel rewards or deckbuilding.

### Optional activities

- Play a best of three with the same decks. Each game offers ordinary rewards. **Next game** continues until somebody wins twice. A draw leaves the score alone. Returning to the city ends the series.
- A regular may offer an experimental game. They change a support card in a temporary copy of their deck. Practice leaves collections, wins, learning and the clock alone.
- When both players have enough Dust, a competitive acquaintance may offer a 25 Dust wager. Acceptance commits 25 from each side. The winner takes 50 on top of ordinary rewards. A draw returns both stakes. Leaving the game forfeits your stake. A rematch requires a new agreement to wager.
- A gift or trade uses a spare Standard copy. The game protects last copies, Aces, Restricted cards, starter grants, Full Arts and the quantities in saved decks or the opponent’s promised deck. Trades match rarity and require room in both playsets. Review the exact prints before confirming. Incoming offers show only cards you have discovered. Another game with that person refreshes trade eligibility. A gift from them requires affection and at least five games between gifts.
- Arrange a rematch two periods ahead when both calendars allow. The usual warning applies before you miss the meeting. The game never creates an appointment from generated text.

### Model and save behavior

Aces High asks the Engine for dialogue when you start a new scene or send a reply. Advancing through a response and reopening the same conversation in the same period use the local save. The game keeps upcoming lines separate from the transcript and memories. A successful interruption discards unheard dialogue.

The prompt includes the venue, the speakers’ reviewed personalities, public events, play patterns, short memories and recent dialogue from the same participants. Aces High keeps hands, deck lists, Prize cards, account details and relationship numbers out of the prompt. The game sends your words to the selected model when you press Send. Choose **Chat model** in the city menu to switch. The provider may charge for requests. If a request fails, you can edit the unsent line, choose **Retry** or leave. A failed turn never enters the conversation or affects relationships. Retry sends a new request.

### Checking a conversation

1. At The Vesper, listen when The High Roller and Golden Mari share a table. Address Golden directly. Either regular can answer, interrupt or stay quiet. Check that the light follows each speaker and only Golden offers a duel.
2. If the model fails to respond, check that your draft stays in place. Choose **Retry** or leave. A failed turn must never change the conversation or relationship.
3. Mention a match you won or Dust you spent. Ordinary dialogue can include those words. Only game controls can change possessions, accept a wager or record a game result.
4. Revisit the same group in another period. Aces High can recall up to three earlier exchanges for that group from the last 18 conversation turns. A private exchange stays private. Each active scene keeps up to 30 recent lines. The new dialogue format starts fresh when you reopen an older scene that may contain placeholder replies.

Aces High uses the [original eight Mari personalities](https://github.com/Pasta-Devs/Marinara-Engine/blob/bc3b661f2f642330c1a1f405d6e1a33ab9638157/packages/server/src/services/professor-mari/mari-single-speaker.ts) from Marinara Engine under AGPL-3.0, plus [table habits, dialogue examples and the other regulars’ profiles](src/voices.js). An imported Character uses the copy you approve. To bring in the full dialogue fields of an older import, invite that Character again and review the refreshed text. Aces High excludes creator notes, system prompts, post-history instructions, unrelated extensions and Engine chat logs. Large Character cards can use more tokens. Your provider’s usual limits apply.

The browser save holds the selected model ID, local Character profiles, recent exchanges, game history and relationship memories. The game uses ordinary rules for social progression and background matches. Generated dialogue has no power to move cards, transfer Dust, issue rewards or change the calendar.

## City clock and invitations

Tap the time beside **Who’s playing?** to see the week and wait one period. Each day runs through morning, afternoon, evening and night. Sunday night leads into Monday of the next week. Each profile starts on Monday morning, including profiles from before the update. Real time never advances the city.

A completed duel moves the clock once, including a draw, Quick duel, Free play or a personal game at Mari’s desk. Waiting moves it one period too. Practice, tutorials, concessions, No Contest, browsing, visits and replays leave the time alone. Waiting never earns invitations, refreshes shop offers or changes rewards. The shop keeps its own local date and Collection result count.

Each period gives the twelve rivals a new seating based on the saved city seed, the period and their usual haunts. At a favorite hour, a rival favors a specific table. An immediate rematch keeps the same opponent.

The third Collection pickup win or loss (in any combination) earns a rematch invitation. After that, allow three to five eligible results between invitations. Only one invitation can be open at a time. The calendar shows an envelope, the opponent, venue and meeting period. Your opponent plays normally until that period. You can play them early without consuming the invitation.

During the meeting, choose **Meet now** or visit the table to face the same deck for normal Collection rewards. Starting the agreed duel consumes the invitation. You can decline from the calendar. Aces High warns before you wait or start a different duel that would take you past the meeting. Once the period ends the invitation expires.

Select a portrait to meet an opponent. Tap to continue to the duel invitation. Tap their deck for strategies and rewards or your own deck to change it. The invitation shows special conditions before you accept. Decline returns you to the local players. Each Mari occupies one seat. Party Mari changes to After-Party Mari when you choose Five More Minutes. Free play includes generated opponents. Collection rivals start with the official lists and keep the [existing rewards](COLLECTION.md), including Standard A gifts, the four limbs for Golden A, and the B unlocks. The counter sells five-card packs for 200 Dust and singles at a 25% discount. Craft & dust uses normal prices. Browsing never creates a draft.

This build includes official visitors only. A future Engine Character importer can supply extra profiles to the seating function. It must also supply playable cards, deck definitions, art, save handling and reward rules before a guest can enter a live duel.

## Local verification

The ZIP includes two maps, two interior sheets and one [conversation sprite sheet](production/CITY_ART.md). The rooms contain anonymous patrons. The named hosts enter when you select them.

Use `node --test tests/visitors.test.mjs tests/history.test.mjs tests/social.test.mjs` for the seating, memory, trade and save checks. After building, run `node tests/city.cjs` with Playwright to exercise both browser engines. The test uses isolated profiles, a local clock, a simulated Character library and chat model, the city worker and real legal duel replays. See [development](DEVELOPMENT.md) for build instructions.

## Guided game

Both [lessons](src/lessons.js) use the actual starter decks and duel rules. Mari guides setup, Ace costs, Equipment, a Utility, attacks, promotion and Prizes. The High Roller marks a target before a knockout. The Dealer lets a partner act first to set up Double Down. Each player starts with two Prizes. Either Prize choice works, and the game resumes from the last action. Lessons grant no collection rewards.

Run `node --test tests/lessons.test.mjs` to check both Prize choices and replay every action. The city browser test also plays both lessons through the on-screen controls.

## Tournament design for review

Try eight players, three rounds, a single legal deck per run and a bracket that survives a reload. Decide between elimination and three guaranteed rounds before implementing registration, entry, rewards and withdrawals.
