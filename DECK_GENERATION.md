# Background deck generation in Aces High

The [local Free play feature](src/rival-cache.js) runs only when requested. The existing [Deck lab](DECK_LAB.html) is an earlier snapshot for comparison. Official opponent lists and Collection rewards remain separate.

## From a Character to a tested opponent

1. [Describe](src/mechanics.js) the actual costs, targets, zones, effects, timing and limits. For example, exactly one draw by an effect is different from drawing two or searching the deck.
2. [Infer the plan](src/generator.js) from what the Character needs, what it supplies and whether a proposed partner can act in the available slots. A teammate that enables the lead and also benefits from the lead’s actions is a stronger pairing. No name lookup or per-leader score table is required. A designer can still explicitly request partners or supply weights for an experiment.
3. [Draft](src/random-deck.js) legal teams within the available copies and set restrictions. Reserve setup cards, consider the effects already covered and allocate Aces from move costs. An alternate win condition declares its pieces as data. It is kept apart from ordinary combat leaders.
4. For each of three drafts, compare the original with a [support variation](src/support-options.js) and a [combat variation](src/combat.js). Preserve the inferred partner and all required pieces. If there is no legal combat change, try another support mix. Remove duplicate lists before testing. For a hand-only objective, try the six suit pairs around its required pieces. Prefer cheap repeatable draw, reliable Utilities and durable attackers. Omit Prize exchange effects when the encounter has no Prizes.
5. [Play both orders](src/rival-generator.js) on two shared deals against each of the other 19 official opponents. The two closest lists get two more deals per opponent. Check one finalist with five new deals per opponent. The first verification costs up to 684 + 152 + 190 games per batch, or 1,080 per guest batch against 20 opponents. A second verification for an alternate level adds 190 or 200 games. The deals are new each time. The opponents repeat.
6. [Cache](src/rival-cache.js) a successful list with the worker revision. Each table runs at most one worker and can cancel it. Failures leave ordinary duels available. No deck, phone profile or chat history leaves the device.

## Collection opponents

The [city worker](src/careers.js) uses the same generator with the rival's own available copies. The [city guide](CITY_PLAYTEST.md#how-rivals-change) explains the rotation. The [study runner](sim/city-live.mjs) exercises the live policies with both starters, plays both starting orders and reloads the population every round. Run `node sim/city-live.mjs 200 8642` to repeat it.

The worker compares each proposed edit with the current list against three opponents, using the same deals in both starting orders. A change needs one more point than the current list. A win earns one point and a draw earns half. A new deck must differ from every existing one by twelve or more non-Ace copies. It needs six points in twelve games with two or more in each order, and must at least tie the reference deck. Replacing another deck requires a one-point advantage. Trials never award cards, ratings or experience.

## Difficulty and special conditions

[Encounter settings](src/encounter.js) define separate choices for planning, target win rate and duel rules. An opponent definition can set a default difficulty and a conditions object with a Prize count and hand limit. For example, Golden A specifies `difficulty: 'Hard', conditions: {prizes: 0}`. The invitation, duel, pilot and simulator use the same values. The player keeps the normal rules. To compare a different setup, pass two explicit seat descriptions to [battle](src/sparring.js).

| Difficulty | Own actions to compare | Opposing attacks to anticipate | Generated target |
|---|---:|---:|---:|
| Easy | 1 | 0 | 40% |
| Medium | 2 | 0 | 50% |
| Hard | 2 | 1 | 57.5% |

The [pilot](src/mari.js) compares lines using visible Characters, Equipment, attached Aces and public counts. On Hard, the pilot [estimates retaliation](src/decision.js) on the most promising lines and prioritizes disruption against a revealed win. It cannot look at the opponent’s hidden cards or predict the next draw. Fixed decks keep their cards at every level. A target describes a generated matchup against the test field. It promises no particular win rate against people or with an official list.

The worker tries up to three batches. Each candidate uses the requested pilot and conditions. Verification requires a win rate nearest the requested target, within nine percentage points, and a gap of at most 20 points between starting orders. If the results suggest another level, the worker retests with that pilot on fresh deals. It may offer the closest verified alternative under its actual label. The player chooses whether to accept. The cache separates requests by opponent, level and worker revision. An unfinished duel retains its actual list and pilot, even after the cache changes.

A guest using existing effects can be added to a temporary worker registry and removed after testing. Unknown mechanics still need rules, test cases and a description. The player-facing import flow, user-supplied artwork, custom-card persistence and tournament routing remain open. Official lists still specify cards. The [pilot](src/mari.js) and the [alternate pilot](sim/foil.mjs) inspect actions, move costs, triggers and [Utility effects](src/pilot-effects.js) instead of looking up preferred cards by name. Legacy card definitions and the rules that resolve their effects still use card keys.

## What the generator measures

Conditional paths describe how protecting a partner can earn a File, how a forced switch sets up the other Active, and how a spare card and a finishing hit can pay for a mark. They influence the draft without counting any hit as a guaranteed knockout. The combat check resolves affordable moves with one and two Aces on healthy and damaged boards, both before and after the other slot acts. It compares damage, healing, recoil and prevention on an incoming hit. It only proposes changes to ordinary Characters. The complete duel screens determine which list qualifies.

Run the [field study](sim/README.md#full-field-balance-and-diversity) for independent checks on fresh deals, a second pilot, generated opponents and variation in actual deck slots. A passing screen is an estimate. It does not guarantee strength against an unseen player.

## Start from a turn the player wants to take

Imagine a player brings one ♠♥ Character who can lend a reserve’s move to a partner and can also hit both enemies with a printed attack. Give the player two ways to build around that Character.

| Plan | Who acts | Where the other cards go | Why it works |
|---|---|---|---|
| Hit both opponents | The new Character uses its own attack for ♠☆ | Echo Announcer is the other Active. Spark is on the new Character. | Two hits of 20 let Echo draw one. Spark adds 10. Protected can stop one hit and both rewards. |
| Borrow a cheap attack | The other Active pays ♠ for Sound check | The new Character stays Active with Spark. Music DJ is on the Bench. | Deal 20 and draw one. Spark adds 10. The second enemy can have Protected or be absent. |
| Borrow a wide attack | The other Active pays ♠☆ for Thunder sheet | The new Character stays Active with Spark. Foley Artist is on the Bench. | Two hits of 10 earn the draw printed on the move. Spark adds 10 if both enemies took damage. |

A useful explanation for a rejected pairing would be “Echo can borrow Runner’s Sweep. Echo won’t draw from its own attack. Have your Character hit both foes instead, or borrow Foley Artist’s Thunder sheet for the draw.”

The isolated test uses a temporary Character without theme tags and the game’s own legal actions. With the borrower and Spark fixed, it checks ordinary ♠♥-compatible reserves for a damaging move that draws one with at most two Aces. It finds **eight**. Music DJ and Switchboard Siren are in the automatic draft pool. Redline Courier, Foley Artist, Guest Lecturer, Fan Artist, Museum Docent and Birdwatcher are outside it. Seven still draw with the second foe Protected. This is a board test with known resources. It does not estimate how often a deck assembles those cards.

## Earlier hand-built draft and lessons

In the original 18-strategy study, the six First Message opponents were written by hand. The [Mari draft](src/decks.js) looked through the 125 original playtest cards, a mix of the two sets. It awarded 9, 5 and 2 points for matching themes, plus points for suit and cheap attacks. Some strategies supplied complete lists. Fixed substitutions and copy adjustments added support afterward. None of the 42 later First Message cards appeared in those 18 Mari lists. A new small expansion would face the same problem.

Three lessons from the [combined trials](output/battles/three-live/REPORT.md) apply to both generated and hand-built decks.

- **Count who can act.** Classic’s win rate improved, yet borrowed wide attacks fell from 12.0% to 9.9% of fresh games. A stronger backup plan can hide an unreliable signature play.
- **Count what the turn permits.** Office needs a wounded reserve for Paid Holiday. An ordinary swap can get one there for Prep 2. Rotate also moves the injury but spends the turn’s Utility. Equipping Desk Calendar on Mari rose from 6.9% to 18.2% of games. Spending a File barely moved, from 36.5% to 36.9%.
- **Count what wins.** Director’s Close-Up was chosen in just 10.6% of fresh games after the change. Compare the deck with one payoff disabled, and again with less generic disruption. Track going second separately. A high win rate can come from a different part of the list.

## Direction for a production generator

1. **Read the Character’s play pattern.** Start with its validated moves, triggers, costs and special objectives. Describe the actor, payer, partner, observer, zone, legal target, timing, event and result. Derive these from existing effects wherever possible. Give older effects implemented by card key explicit descriptions and tests. Handle goals such as holding the five Golden pieces separately from attack plans.
2. **Search the available collection.** Index all enabled sets by what each card can do and what it needs. Keep First Message rivals base-only. Let a player build from owned copies, with an optional unrestricted test list that shows any missing cards. One imported Character can use any enabled support. Never require it to bring a full expansion. Keep player-authored decks and approved opponent lists fixed.
3. **Prove small combinations.** Work backward from a payoff to its requirements. Assign real slots and legal targets, then try the sequence with the [duel engine](src/duel.js). Check the wrong payer, a blocked hit, a spent action and a missing target. Check who can wear an item and which move it replaces. Distinguish a draw of exactly one from drawing two, searching or taking a Prize. Separate two independently useful partners from two cards that work only together.
4. **Build several 60-card candidates.** Keep the signature pieces. Pick an early attacker, access to the plan, and a fallback when the important card is prized. Choose Ace counts for the moves the plan actually asks the actor to pay for. Adjust duplicate counts by how often the next copy has a job. Check legal counts and suits. Include a reason for each support choice and provide a legal replacement where possible.
5. **Teach the bot the same sequence.** Pass the successful setup and actions to the pilot as preferences. Recheck current legal choices, using only information the player could see. Let an immediate win, saving a threatened partner or losing a target override a plan. Record whether a failure came from drawing the wrong cards, never having the legal play, or declining it when available.
6. **Compare candidates against the same opponents and deals.** Track both starting orders, early usable actions, turns until setup, cards held without a legal target, intended plays attempted and completed, and wins with two pilots. Use fresh deals to confirm improvements. Keep distinct plans when their results are close. Run large trials in development. On mobile, use the index and a short list of board checks, then cache the result by card and rules revision.

## Player-made expansions

Marinara can suggest the fantasy and a few mechanical goals from the player’s Character. Aces High should accept only validated game effects, with local identifiers that survive renames and avoid collisions. A custom card that uses existing mechanics can join the index immediately. A genuinely new mechanic needs a rule implementation, signature examples and tests before the generator can promise support for it. Show the player which part needs review. An unfamiliar name or unusual theme alone should never exclude a card.

**Next design check** — Track when each play was possible and skipped. A missing partner, an unaffordable move and a missed opportunity call for different fixes. The combined run of the seven approved changes provides a baseline for the next check.
