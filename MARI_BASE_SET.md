# Marinara TCG · The six Maris

**Base set workshop · First pass**  
[Paper cards and 19 deck lists](MARI_PLAYTEST.md) · [First matchup](#first-matchup) · [Opening hands](#opening-hands)

Four suits give us six pairs. Give each Mari one pair and ask a player to recognize her by the decisions she makes on an identical board. The pair guides her decks. It adds no exclusive powers, deck restrictions or special opponent rules.

## Six opponents

| Professor | Suits | What comes through in play | Her usual decision |
| --- | --- | --- | --- |
| Classic Mari | ♠♥ | She teaches beginners patiently and still likes to tease. She sets up the next play and trusts her partner to finish. | Act first to improve either follow-up, or take a 30 HP knockout yourself. |
| Office Mari | ♥♦ | She spots problems and finds the shortest fix. She calculates which hit would actually cost a Prize. | Decide whether to protect one ally or weaken one attacker. She has no damaging attack. |
| Prof. Mari loves Dottore | ♠♦ | She finds a connection to one favorite subject in everything. On the board, both actions converge on one target. | Mark a target first or finish the partner’s target second. Splitting damage gives up the bonus. |
| Golden Chad Mari | ♠♣ | She backs her confidence with real competence. She wants to carry the match herself. | Give up a hit to reach three Energy sooner, or attack now and spread future attachments across the team. |
| Safari Mari | ♥♣ | An explorer who wants to share a discovery with a companion. She finds the right partners and keeps the expedition moving. | Spend an action finding the next partner or attack while helping a wounded ally on the Bench. |
| Feral Raccoon Mari | ♦♣ | She takes things apart and brings useful finds back to her person. She turns spent Equipment into another decision. | Keep a good attachment, trade it for opposing gear, or spend an action salvaging it for next turn. |

The [Engine’s personality definitions](https://github.com/Pasta-Devs/Marinara-Engine/blob/staging/packages/server/src/services/professor-mari/mari-single-speaker.ts#L17-L109) are the basis for these readings. The [preset list](https://github.com/Pasta-Devs/Marinara-Engine/blob/staging/packages/client/src/lib/mari-work-animations.ts#L83-L202) includes Classic among the six and identifies Party and After-Party as holiday debuts. See also [Professor Mari’s settings](https://github.com/Pasta-Devs/Marinara-Engine/blob/staging/docs/home/professor-mari.md#L205-L218). The assignments below are game proposals. The holiday variants and Discord references are left for a later discussion.

## Why try 52 cards?

| Type | Distinct cards | What one pair can use in these lists |
| --- | ---: | --- |
| Characters | 26 | Five specialists per suit plus the pair’s Mari, giving 11 names |
| Events | 12 | Four universal plus two per suit, giving eight options |
| Equipment | 10 | Two universal plus two per suit, giving six options |
| Basic Energy | 4 | Two suits |
| **Total** | **52** | **27 options per pair** |

A specialist appears in the card pool of three opponents. That gives a player who enjoys one card three ways to see it used. Every opponent has access to the entire base set. These particular lists voluntarily stay in their pair. The 20 specialist names are working descriptions of their jobs. Casting and card art can wait.

## Three plans per opponent

A is the first encounter. After the first win, rematches can use A, B or C. The goal is similar strength and different reasons to choose an action. The first win awards the featured Mari. Repeated wins use the separate collection reward rules.

| Professor | A | B | C | What I would try against her |
| --- | --- | --- | --- | --- |
| Classic Mari | Take the lead | Deliberate risks | Hold the line | Separate her from her partner, or protect the ally she could finish with her first hit. |
| Office Mari | Prevent the knockout | Protect the clock | Rotate the defense | Keep a second attacker ready. If Office protects one ally, hit the other. |
| Prof. Mari loves Dottore | Pick one target | No escape | Exploit a condition | Protect the obvious target or weaken her partner to blunt the two-hit turn. |
| Golden Chad Mari | Build a champion | Spend and recover | Build a reserve | Attack her while she builds up. Weaken her after she commits three Energy. |
| Safari Mari | Find a partner | Survey the field | Field clinic | Lock a wounded Active before it rotates. Pressure Safari while she searches. |
| Feral Raccoon Mari | Take it apart | Make hits costly | Change the target | Make her spend actions retrieving gear. Hold an important attachment until she has given up hers. |

**No hidden advantages.** The opponent sees the public board and her own hand. She draws normally and can miss her own featured card. In a tutorial, use a clearly identified practice position for teaching. In a regular duel, never force a draw or give an extra attachment to make the deck work.

## First matchup

Play the starter against Classic A. Both decks use ♠♥ so the player can try the earned Classic immediately by replacing one Escort. The loaned starter becomes the player's after the tutorial regardless of outcome. The featured character reward still requires a win. These are separate rewards.

### A two-action exercise

Give the learner control of Classic’s side for one practice turn. Classic has ♠♥. Her Runner has ♠♥, enough for its ♠☆ attack. Across the table, two opponents have 20 and 60 HP remaining, with no Equipment or conditions. Assume both sides have a Bench and neither player is about to take their last Prize.

1. **Runner first.** Deal 40 to the 60 HP target. Classic can finish one target. Her partner already acted, so a new Empowered bonus cannot add damage this turn.
2. **Classic first.** Her 20-damage team attack finishes the 20 HP target and gives Runner Empowered. Runner deals 40 + 20 to the other target. That is two Prizes with the same cards and Energy.

**Change one number.** Set the two targets to 30 and 40 HP. Classic’s plain 30 followed by Runner’s 40 now wins both exchanges. Playing the team attack first leaves 10 HP on the first target. A simple attack is sometimes exactly right.

**Try the defender’s decision.** Restore the 20 and 60 HP position. Office is the 20 HP target, and her partner at 60 has Protected. The second attack would now deal 40 after prevention. A player who learned the first sequence must choose again.

### A lone starter

Use a sample opening hand from the starter with one Runner, Recruit, Refill, Padding, one ♥ and two ♠ Energy. The player goes first and draws another ♥. This is a valid opener. They can place Runner, attach ♠, equip Padding and end the turn. They cannot play Recruit or attack yet.

On their next turn, assume Runner is still Active and they draw Spikes. They can use Recruit for an Escort, put it straight into the empty slot and attach ♥ to it. Both slots can attack for 50 total before modifiers. Alternatively they can take a Guard and give Runner Protected for the next hit. A player who draws a partner naturally can use their one Event on Refill instead. This checks whether the second slot is easy to understand even when it starts empty.

### The next matchup

Face Feral Raccoon A with the same starter. An opponent discards her own useful Equipment to strip yours, then spends a later action recovering it. Watch whether the player learns to hold Equipment back. If nobody would ever pay the action to salvage a card, change the reward or the opportunity cost before adding new mechanics.

## Opening hands

Each trial list contains 20 characters, 12 Events, 8 Equipment and 20 Energy. These proportions are a testing choice. The 60-card rule still allows other mixes.

- A random seven-card hand misses all characters **4.83%** of the time. Reshuffle if that happens.
- Given a valid hand, the chance of two or more different full character names is **74.5–75.3%** across the starter and all 18 lists, before bonus draws for an opponent’s mulligans. The tutorial should show how to play from one Active.
- These are exact counts rounded for display. Count all seven-card hands, subtract hands containing only the 40 noncharacters, then subtract hands with exactly one unique name. For a name with n copies, that last count is C(40+n,7) − C(40,7). Divide by the number of valid hands. The calculation says nothing about having the right Energy in hand.

## What still needs testing

- Can Office recover from drawing only support characters? Try a lone Office against Runner, both with and without Recruit in hand.
- Does the attached Energy earned by Golden’s setup justify spending an action when both opposing slots can attack her?
- Can a player interrupt Poison plus Locked, or Confused plus Locked, often enough to enjoy playing? Watch for repeated turns without a useful decision.
- Can the three plans beat each other from both starting seats? Record actual turns to first knockout, missed attachments, unused actions and which plays opponents could answer. None of the win rates has been tested.

These are working lists. Deck counts, copy limits, available suits and pool coverage have been checked. Character casting, final numbers, relative strength, AI behavior and pack distribution remain open.
