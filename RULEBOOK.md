# Marinara Cards | Comprehensive duel rulebook

**First pass • Workshop edition 11**  
A two-player trading card game for Marinara Engine.

This is the rules reference for the next engine. It takes precedence over earlier paper sheets and prototype behavior. The local playtest includes First Message and Professor Mari. This edition clarifies recovery choices, Active slots and the Bench.

[All 250 card wordings and the eight rulings](WORDING_REVIEW.html) · [Card writing guide](CARD_WORDING.md) · [Balance comparison](output/battles/rulings/COMPARISON.md)

This edition includes the 17 workshop rulings and 20 first-pass vocabulary rulings. See section 30 for the index. **Trial** marks balance targets for testing. Examples illustrate play without adding cards to the set.

## Contents

- **At the table** · [01 Quick start](#01-quick-start) · [02 Winning a duel](#02-winning-a-duel) · [03 Legal decks](#03-legal-decks) · [04 Cards and suits](#04-cards-and-suits) · [05 Playing area](#05-playing-area) · [06 Opening setup](#06-opening-setup)
- **Taking a turn** · [07 Turn sequence](#07-turn-sequence) · [08 Preparation](#08-preparation) · [09 Actions and swaps](#09-actions-and-swaps) · [10 Paying for moves](#10-paying-for-moves) · [11 Moving Aces](#11-moving-aces) · [12 Choosing targets](#12-choosing-targets)
- **On the battlefield** · [13 Redirection and replacement](#13-redirection-and-replacement) · [14 Damage and knockouts](#14-damage-and-knockouts) · [15 Conditions](#15-conditions) · [16 Duration and Midturn](#16-duration-and-midturn) · [17 Passives and movement](#17-passives-and-movement) · [18 Changing zones](#18-changing-zones)
- **Card interactions** · [19 Counters and limits](#19-counters-and-limits) · [20 Changing moves](#20-changing-moves) · [21 Resolving a play](#21-resolving-a-play) · [22 Losing a target](#22-losing-a-target) · [23 Trigger order](#23-trigger-order) · [24 Chain safety](#24-chain-safety)
- **Reference** · [25 Deck and hand](#25-deck-and-hand) · [26 Discard and Prizes](#26-discard-and-prizes) · [27 Worked turns](#27-worked-turns) · [28 First pass boundaries](#28-first-pass-boundaries) · [29 Engine checks](#29-engine-checks) · [30 Rulings index](#30-rulings-index)
- **Design appendix** · [31 Character design](#31-character-design) · [32 Rivals and rewards](#32-rivals-and-rewards)

## 01 Quick start

Summon Characters from across the Marinara multiverse. Your two Active Characters fight as a team. Each can attack either opposing Character. The order you choose can decide a duel.

| For each player | Starting numbers |
|---|---|
| Deck | 60 cards, at least 1 Character |
| Opening hand | 7 cards, redraw on no Character |
| Battlefield | 1 or 2 Active Characters, up to 3 on the Bench |
| Prizes | 4 cards from your own deck, face down, unless Special Conditions say otherwise |

### Your turn in six steps

1. **Promotion.** Fill vacant Active slots from your Bench until both slots are full or your Bench runs out.
2. **Draw.** Draw one card. On the second player's first turn, draw two instead, or three if you have at most one Ace in hand before drawing.
3. **Prep 1.** Play Characters onto your Bench. Play Equipment, Aces and Utilities in any legal order.
4. **Act.** Each occupied Active slot may attack, use an activated ability or swap. Finish one action before choosing the next. Ordinary hand plays pause here.
5. **Prep 2.** Play cards again, including Prizes just taken. Both Preparation phases share one normal Ace attachment and one Utility for the whole turn. Actions are finished.
6. **Finish.** Resolve end-of-turn effects, discard down to seven cards and reveal the Golden One if you hold all five pieces. Resolve Midturn. Then the next turn begins.

**First turn of the duel only.** Promote if needed, draw, use Prep 1 without Utilities and end your turn.

> **Win** by keeping the revealed Golden One until your next turn, taking your fourth Prize, leaving the opposing field empty after all triggers or leaving your opponent unable to make their required start-of-turn draw.

## 02 Winning a duel

### One knockout, one Prize

Players have no life total. Each opposing Character knocked out (KO'd) earns you one Prize, even on the Bench, from Poisoned or through recoil. Leaving play for another reason awards no Prize.

**Choose** one remaining face-down Prize of your own and put it into your hand. If you take it during your actions, wait for Prep 2 to play it.

> **An Ace as a Prize.** Your second attack earns you an Ace. If you still have your normal attachment, you can use it in Prep 2 once all triggers and choices finish.

### Special Conditions

Read the invitation before accepting a duel. **Golden Mari A** starts with **no Prizes** at every difficulty. Her knockouts still remove Characters and trigger abilities. She cannot take Prizes or win through Prizes. You still set aside four and can win by taking the fourth. She can win with the five pieces, by clearing your field or if you cannot draw at the start of your turn.

**Golden Mari B** uses the usual four Prizes on both sides. Copying either deck gives you the cards. Only the opponent in the specified encounter gets its special rules.

In Collection, Golden A plays on Hard and Golden B plays on Standard. In Free play you can change the opponent’s difficulty. Difficulty affects planning and generated deck selection. It leaves the Special Conditions intact.

### The Golden One

At the end of your turn, after discarding down to seven, reveal **Mari, the Golden One**, her Left Arm, Right Arm, Left Leg and Right Leg if you hold all five. They stay in your hand and count toward your limit. Your opponent sees only those five cards. A piece on the field, in the discard pile or in a Prize does not count.

Keep all five in hand until your next turn starts to win before Promotion or Draw. Your opponent gets a full turn to answer. If a piece leaves your hand, you must reveal the complete set again at the end of one of your turns. Finding the last piece during setup, Midturn or your opponent’s turn still requires a reveal at the end of your own turn.

**Prize Exchange** uses your Utility for the turn. Look at your remaining Prizes, then optionally trade one for one card in your hand. Shuffle the remaining Prizes face down even if you declined. The Prize count stays the same.

### When the duel ends

- **Final Prize.** Resolve simultaneous KOs together. Award available Prizes. Taking your fourth wins immediately, before pending triggers. If both players take their last Prize together, draw.
- **Empty battlefield.** Finish the entire chain, including nested triggers. A player with no Characters in either Active slot or on the Bench then loses. If both fields are empty, draw.
- **Required draw.** Failing the start-of-turn draw loses immediately. Drawing the last card or falling short on extra draws is safe.

> **Last chance.** Your last Character falls. A triggered ability can still bring a Character back from discard and keep you in the duel. If the KO gave your opponent their final Prize, the duel is already over.

## 03 Legal decks

### Before the duel

- Each **Restricted** card has a one-copy deck limit. This applies independently to Mari, the Golden One and to each of her four limbs, even in a deck with just one piece. A deck with the complete set must include another Character. Only a non-piece Character satisfies its opening hand requirement.

- Bring **exactly 60 cards**, including at least one Character. Any mix of the four card types is legal within these limits.
- For each full card name other than basic Aces and Restricted cards, include at most **four copies** and at most the number you own. Four copies in the deck require four owned copies. Alternate art shares the same limit.
- Basic Aces have no four-copy limit. Each counts toward 60. There is no suit cap or fixed quota for each type.

### On the battlefield

Ordinary Characters may appear in multiples anywhere on your field. Each copy has its own HP, attachments, conditions and local limits. Both Active slots may hold the same Character.

**Legendary** limits each player to one copy of that full name across the Active slots and Bench. Check this before every entry, including setup and returns from discard. A second copy cannot enter while the first remains in play. Opponents can each field their own copy. Legendary limits the field. A Legendary still follows the normal deck limit unless it is also Restricted.

The full name includes the version title. The person, the named version, the artwork and the individual copy are distinct. Importing a Character grants no copies.

> **Example.** Two Heavy Hitters can trade places with a swap. You can field The High Roller and Classic Mari together, but a second Classic Mari cannot join them. Two Legendary versions such as Roxie, Street Racer and Roxie, Garage Regular have different full names and may fight side by side.

The four-copy rule limits a deck. It places no ceiling on the size of a collection.

## 04 Cards and suits

### Four kinds of card

**Characters** have a full name, suit or suit pair, maximum HP and up to three printed mechanics. Count each attack, activated ability and passive as one. Passives are used sparingly, with at most one printed per Character. A Character can have no damaging attacks.

**Aces** stay attached to Characters to power moves. The four basic Aces are Ace of Spades, Ace of Hearts, Ace of Diamonds and Ace of Clubs.

**Utilities** are single-use plays. **Equipment** stays on its wearer. Utilities and Equipment can be neutral or suited.

| Suit | What it does well |
|---|---|
| ♠ Spades | Pressure, direct attacks and finishing weakened foes |
| ♥ Hearts | Protection, healing and taking hits for a partner |
| ♦ Diamonds | Disruption, misdirection and interfering with an opponent's hand |
| ♣ Clubs | Building, converting and recovering resources |

A dual-suit Character counts once for “each Character” and supplies both suits for “each different suit.” Count each distinct suit once across the group. Either suit can qualify the Character for a suited card. Each move has its own cost. Single suits favor specialization and simpler costs.

Every suit can support combos. Opponent hand disruption is reserved for cards with ♦. There is no automatic weakness or resistance between suits.

## 05 Playing area

Each player has their own deck, hand, battlefield, discard pile and Prize area. **The two Active slots and the Bench form one battlefield zone.**

| Area | What players can see |
|---|---|
| Deck | Count visible. Order and faces hidden until authorized by an effect. |
| Hand | Count visible. Faces private to the holder unless revealed or inspected. |
| Battlefield | Both Active slots, up to three Benched Characters, HP, conditions, counters, attachments and available actions are public. |
| Discard pile | Face up. Either player may inspect either pile at any time. |
| Prizes | Count visible. Cards stay face down unless a rule or effect gives access. |

### Reading the board

A Character in an **Active slot** is **Active**. Two friendly Active Characters are **partners**. A lone Active Character and Benched Characters have no partner. **Friendly** means on your side. **Opposing** means on the other side.

“Your partner” means the current partner when the instruction resolves. “That Character” or “the partner who attacked” identifies the same individual after a swap. Check chosen targets again (§22).

Targeting and “each” affect Active Characters by default (§12). A trigger watching for an opposing Character's KO sees either row.

Attachments sit with their wearer. Keep both discard piles accessible and mark a pile when it contains a potentially usable effect. Either player can check those effects before making a play.

## 06 Opening setup

1. **Decide who starts.** Flip a coin. The winner chooses which player takes the first turn.
2. **Deal.** Each player shuffles their 60-card deck and draws seven cards.
3. **Redraw if necessary.** A hand with no eligible opening Character must be revealed, shuffled back and redrawn. Repeat until each player has an eligible Character. A legal opening hand must be kept.
4. **Apply the difference.** The player who took fewer redraws may draw up to one extra card per redraw of difference. Equal counts give no bonus.
5. **Choose a team from hand.** Place one or two Characters in Active slots and optionally up to three on the Bench. Duplicates are legal. Check Legendary names. No other cards are played during setup.
6. **Set Prizes.** Each player puts the top four cards of their own deck face down as Prizes. Begin the first turn.

### A quiet opening

No abilities trigger during opening setup. This includes entering play, taking an Active slot, joining the Bench and setup draws. There is no backlog of setup triggers. Continuous passives apply when play begins.

> **Example.** You redraw once and Mari redraws three times. You may draw zero, one or two bonus cards before choosing your starting Characters.

## 07 Turn sequence

### 1. Promotion

Refresh the turn's allowances, including the action for each Active slot. Before you draw, choose a Benched Character and move them into a vacant Active slot. Repeat until both slots are full or your Bench runs out. If you have just one reserve and two vacancies, choose which slot to fill. Skip Promotion if you have no vacancies or no reserves. The reason a slot opened makes no difference.

### 2. Draw

The starting player draws one card. On the second player’s first turn, count the Aces in their hand before drawing. With zero or one Ace they draw three cards. With two or more they draw two. Draw one card on every later turn. If your deck is empty when this step begins, you lose immediately. Otherwise draw as many as you can.

### 3. Prep 1

Play hand cards in any legal order. Resolve each play and its follow-ups before the next. Committing your first action closes Prep 1. You can end your turn directly if you are finished.

### 4. Act

Choose either occupied, unspent Active slot. Resolve its action and all follow-ups. Ordinary plays from hand, including Aces, pause until Prep 2. You can use the other slot, skip remaining actions to enter Prep 2 or end your turn. Once every occupied Active slot has acted, finish all triggers and choices, then enter Prep 2 automatically if the duel continues.

### 5. Prep 2

Play hand cards again with the same limits as Prep 1. Used allowances stay spent. Filling or swapping an Active slot cannot reopen actions. You can go straight to the end of the turn.

### 6. End the turn

Resolve end-of-turn effects, discard down to seven (§25), then reveal the Golden One if you hold all five pieces (§02). Both players resolve the neutral Midturn phase (§16). Once-per-turn uses refresh at the next turn's start. Stop if the duel ends.

> **Opening exception.** On the very first turn of the duel the starting player may play Characters and Equipment and attach an Ace. They cannot play a Utility, attack, use an activated move or spend an action to swap. After their opening draw, the second player may use a Utility and take actions as usual.

## 08 Preparation

### Characters

After setup, play Characters from hand into empty Bench slots. You may play several Characters, including identical ordinary copies. Check the Legendary limit and Bench space each time. A vacancy in the Active row gives you no extra Bench space. You can still swap or use a card effect that explicitly moves or places a Character.

### Aces

Once on your turn, you may attach one Ace from hand to any friendly Character, including a Benched Character. Choose Prep 1 or Prep 2 for that attachment. Wait for the current play, Prize choices and all triggers to finish. Attaching an Ace uses no action. Effects can move or attach Aces separately as described in §11.

### Utilities

Play at most one Utility per turn. A suited Utility requires a matching friendly Character in either row at play time. A dual-suit Character supplies both suits. Check the Utility's targets and other requirements separately. Resolve the card, then discard it unless its text sends it elsewhere. Playing a Utility from discard uses the same allowance.

### Equipment

Equip a friendly Active Character or on the Bench. A suited item must match its wearer. Each Character can wear one piece. A move-replacing item requires an existing first move. Apply the same checks when Equipment Manager passes an item during a swap. If Typing Indicator or First aid kit changes wearers before its trigger resolves, discard that same item after the effect. The original wearer receives the healing. You may equip several different Characters in a turn. An occupied slot must first be freed by a legal effect.

> **Between actions.** A resolving ability can carry out a specific instruction, such as attaching an Ace or equipping an item from discard. Ordinary hand plays wait for Prep 2.

## 09 Actions and swaps

Each **Active slot** has one action per turn. The allowance belongs to the position. Emptying, refilling or changing the occupant of a spent slot never refreshes it. Combo Breaker and Crit Die check the other slot. A swap action there qualifies, even though the incoming partner has yet to act.

| Action | What happens |
|---|---|
| Attack | Use an affordable attack. Choose a legal target if required. Both Characters may attack the same foe. |
| Activated ability | Use a legal non-attack move. Even a move that requires no Aces spends the slot's action. |
| Swap | Exchange the acting Character with a friendly Benched Character. The incoming Character occupies a spent slot. |

### Three ways to change who is Active

**Promote.** During Promotion, move a Benched Character into an empty Active slot. Promotion costs no action. If a slot opens later, wait for your next Promotion step unless a card explicitly fills it.

**Swap as an action.** The swap spends that slot’s action and closes Prep 1 if it was still open. The incoming Character can trigger abilities and use its passive, but cannot spend the same action again. An effect that prevents voluntary swaps stops this play.

**Swap by effect.** The Utility Rotate exchanges an unlocked Active Character with a Benched Character during either Preparation phase. It spends the Utility allowance. The incoming Character can act in the upcoming Act phase if you used Rotate in Prep 1. A Prep 2 swap leaves actions closed.

Retcon and Shift Change let the defender choose which Benched Character swaps with the surviving target. A target saved by Second Chance survives at 10 HP and must still swap if able. Red Tape lets its user target both Characters. If the Bench is empty, skip the swap after an attack. Red Tape needs both targets to start. With only one legal replacement, the swap is automatic.

Only an exchange counts as a swap. Forced swaps count unless the text says “voluntarily.” Promotion and direct entry can move a Character into an Active slot without a swap.

If both opposing Active slots are empty, Benched Characters stay there until promotion or a legal effect. Empty Active slots never grant permission to attack the Bench.

## 10 Paying for moves

**Read the symbols on the move.** Each ♠, ♥, ♦ or ♣ needs one attached Ace of that suit. Each ☆ needs one Ace of any suit. Each Ace can satisfy only one symbol in a single payment. An attack or activated ability may have a printed cost of zero.

| Cost | Works | Falls short |
|---|---|---|
| ♠☆ | ♠♥ or ♠♠ | One ♠ alone |
| ♠♥ | One of each | ♠♠ |
| ♠♠☆ | ♠♠♦ | ♠♥♦ |

### Requirements and payments

Aces normally stay attached after use. Check the final requirement, including discounts, increases and conversions, before paying any separate cost. If a move also requires discarding an Ace, choose and discard it once. An Ace used to satisfy a symbol can pay that discard if eligible.

Generic reductions remove ☆ requirements, down to zero. Suited symbols still need a match. Conversion can provide one. Discounts never waive an additional cost such as discarding a card.

> **Example.** Heavy Hitter has ♠♠♥. Its ♠♠☆ attack requires discarding one attached Ace. It can discard the ♥ and finish with two ♠. A discount of one ☆ would let it start with just ♠♠, but it would still discard one.

## 11 Moving Aces

Keep these operations distinct. They create different choices and different triggers.

| Operation | Ruling |
|---|---|
| Attach | Put an Ace onto a Character from a source such as hand or discard. The normal hand attachment uses the turn's allowance. |
| Accelerate | An effect explicitly attaches an extra Ace from its named source. This counts as an attachment for triggers. |
| Transfer | Move an Ace already attached to one Character onto another. It uses no normal attachment and does not trigger “when attached.” |
| Convert | Change what suit an Ace can satisfy as stated. It still supplies one symbol at a time. |
| Recover | Return an Ace from discard to hand. You still need an attachment to put it into play. |

**Warden.** Attaching a second Ace of Hearts to an Active Warden grants Regenerating. Playing from hand and using a borrowed Charge both count. Moving an already attached Ace through Trail Guide is a transfer.

### Disruption

Effects may move an opponent's attached Ace to another eligible Character or return it to hand. Forcing the opponent to discard attached Aces as disruption is deferred. A move can require its own user to discard an Ace. Attachments still go to discard during normal KO cleanup.

> **Example.** You transfer two Aces from an injured Active Character to a Benched Character. You can still make your normal attachment. An ability that rewards attaching an Ace sees only the new attachment.

## 12 Choosing targets

**Target** identifies a recipient you select when declaring a play or ordering a trigger. “Target” followed by a description introduces a choice. “The target” refers back to that same recipient. Paid Holiday needs an injured ally on the Bench and an Active ally. Choose both before spending your Utility. If any required target is missing, the play is unavailable. See §22 if a committed play loses a target.

An ordinary attack targets one opposing Active Character by default. Equipping or attaching from hand targets one eligible friendly Character on either row. If a move says “each,” hit the whole eligible group. A Utility can also require a target. Second Take lets you choose either opposing Active, even beside Guard. Paying with an Ace or choosing a mode is a separate decision. See the [target examples](CARD_WORDING.md#what-needs-a-target).

**Target opposing Active Character.** The ability's controller chooses unless the text says otherwise. Both attackers may choose the same foe. “Two” needs distinct targets. “Up to two” allows zero, one or two. “One or two” requires at least one.

**At random.** The game picks uniformly from the eligible group. Wild shot requires an opposing Active but has no player-selected target. Taunt does not affect the roll.

**Each opposing Active Character.** Affect the eligible group together at resolution. Ignore targeting restrictions. Prevention and replacements still apply. If the group is empty, continue independent instructions.

Only Active Characters are affected by default on either side. Name the Bench to include it.

### Attack restrictions

- **Taunt** requires selection if legal. Attack restrictions apply only to attacks.
- With one opposing Active Character with Taunt, attacks that choose a target must choose it. With two, choose either one.
- “Each” bypasses Taunt. Attacks remain limited to Active Characters unless they explicitly include the Bench.

## 13 Redirection and replacement

### Where did the hit go?

**Redirect the attack.** Choose another legal target on the defender's team. Target-dependent damage and effects follow it. Redirect an attack at most once. An “each” instruction has no target to change.

**Redirect the damage.** Change who takes the damage. Other instructions about the original target stay with that target. Conditions tied to taking damage check what actually happened.

> **Example.** A move deals 30 and applies Poisoned. Intercept the attack and the interceptor takes both. Move only the damage and the original target becomes Poisoned.

### Competing replacements

A replacement changes what **would** happen. A trigger responds to what **did** happen. If several replacements apply, the **affected player** chooses which to apply first, regardless of who controls the sources. After each change, recheck the remaining options. Each replacement can apply only once to that event.

> **Example.** Indomitable discards two Aces to survive a KO at 30 HP. Second Chance discards itself to survive at 10. You choose one. The KO disappears, so the other cost stays unpaid. No Prize is taken and no KO ability triggers.

## 14 Damage and knockouts

### Count the damage

Apply flat attack bonuses once per recipient, on the first hit. Protected, Vulnerable and Padding apply once. Ongoing reductions such as Friendship Pin and Weakened apply to every hit. For example, Friendship Pin reduces Heavy Hitter’s two hits of 10 to zero each. Damage dealt is the amount after prevention, down to zero. A hit for 50 against 10 HP deals 50 damage but causes only 10 HP loss. Count only HP restored by healing, up to maximum HP. Below maximum HP, a Character is injured.

“Deal 10 twice” can produce two damage events. “Deal 20” produces at most one. Track attack damage separately from recoil, other effects and Midturn damage.

### Check immediately after each attack or effect

1. Finish all hits and instructions in order, including recoil. Check everyone at zero HP or less together, before resolving ordinary follow-up triggers.
2. Apply any KO replacements. For each actual KO, remember the departing Character, its attachments and eligible triggers. A Character's own death trigger and its Equipment can both qualify.
3. Remove the KO'd Characters and discard their attachments unless replaced. Award Prizes for the entire group of KOs and check for a final Prize immediately (§02). A knockout leaves a vacancy until that player's next Promotion step unless a card explicitly fills it.
4. If play continues, resolve pending triggers. Repeat the KO and Prize checks after each effect. Check for an empty battlefield only when the entire chain is finished.

> **Example.** A defender has 30 HP and takes 30. A triggered heal cannot keep that defender in play. Its “when knocked out, draw two” ability can still resolve after it leaves.

## 15 Conditions

Conditions can coexist. Reapplying one refreshes it without stacking or banking another use. Independent modifiers can add together. Benching clears conditions.

“Becomes Poisoned” requires a new condition. “Whenever you apply Poisoned” also sees a refresh. A blocked application triggers neither.

| Condition | Effect |
|---|---|
| Poisoned | Take 10 damage each Midturn until cleared. |
| Weakened | Each hit of this Character’s attacks deals 20 less through the end of this Character's controller's next turn. |
| Vulnerable | The next qualifying incoming attack deals 20 more. |
| Locked | No voluntary swap through the end of the controller's next turn. A forced swap can still move this Character. |
| Confused | Flip a coin for each attack. Heads succeeds. Tails cancels it without self-damage. Persists until cleared. |
| Empowered | The next qualifying outgoing attack deals 20 more. |
| Protected | The next qualifying incoming attack deals 20 less. |
| Regenerating | Heal 10 HP each Midturn until cleared. |

The first five are negative. The last three are positive. Clearing a negative leaves positives intact. Confused applies only to attacks. See §16 for timing.

## 16 Duration and Midturn

### When effects expire

- **This turn** ends after end-of-turn effects, before Midturn.
- **Until the next turn starts** includes Midturn.
- **Until your next turn** expires as your next turn starts.
- **Through your next turn** includes its end effects.

Other effects can be immediate, last several turns, expire on use or removal, or depend on a source. Benching clears temporary buffs and debuffs. Recheck continuous effects as their requirements change.

### A neutral phase

Midturn follows each turn and belongs to **neither player**. “During your turn” and “during your opponent's turn” are both false. Midturn effects and otherwise eligible triggers can fire. Use the previous turn player only to order triggers (§23). Trash Panda, Research Notes and He Noticed Me!! cannot trigger here. Hype Squad’s once-per-turn ability can still trigger. Once-per-turn uses refresh only at the next turn's start.

Apply simultaneous HP changes together before checking KOs. Preserve the damage and healing as separate events.

> **Example.** At 10 HP, Poisoned deals 10 while Regenerating heals 10. Both kinds of trigger see their event. HP stays at 10, both conditions persist and there is no intervening KO.

### One-use effects

An attack with positive base damage consumes applicable next-hit effects on success, even if fully prevented. Apply a flat attack bonus once per recipient on its first qualifying hit. Empowered adds 20 to each of two foes, or just 20 total against one foe hit twice.

A failed Confused flip spends the action and costs, preserves next-hit effects and deals no recoil.

## 17 Passives and movement

A **passive** costs no action. By default it works anywhere on the battlefield. Use the words **While Active** or **While Benched** for a narrower ability. A continuous passive applies while its requirements hold. A triggered passive waits for the event it names.

**Identical passives stack.** Each eligible copy contributes its own continuous modifiers and triggers independently. Order simultaneous triggers normally. Use limits apply per source unless shared explicitly or once per duel. Applying the same condition twice still refreshes it.

> **Example.** Two Active Daredevils see the same recoil. Each offers Lucky break. You may accept both for two draws. A single instance of Protected still prevents only 20 damage.

### Read the entry verb

| Card wording | What counts after setup |
|---|---|
| Played from hand | The player plays that card out of their hand. |
| Enters play | Arrival on the battlefield, including directly from discard. |
| Becomes Active | Direct entry into an Active slot, promotion or swapping in. |
| Swaps from the Bench into an Active slot | A swap with a current Active, including Rotate. A promotion, setup or a play from hand cannot trigger Call Forwarding. |
| Becomes Benched | Direct entry onto the Bench or moving back to it. |
| Leaves play | Departing the battlefield, including to hand, deck or discard. |
| Knocked out | Only an actual KO. |

A single move can meet several descriptions. Returning a Character from discard straight into an Active slot counts as entering play and becoming Active. Promoting a Benched Character counts only as becoming Active.

> **Example.** Paramedic heals an ally when it enters play. Swapping it out and back won't trigger that heal. Returning it to hand and playing it again will.

### First Message Legendary abilities

- **Final Cut** marks one surviving target only after the same partner attack damages both opposing Actives. A prevented hit does not count. End Scene draws after a real knockout and the Prize check. Second Chance stops the knockout.
- **Living Archive** needs two different basic suits and a Character in discard. Choose the suits if several pairs qualify, then recover the Character. This uses no attachment or Utility allowance.
- **On Call** lets you choose which enemy leaves. Its controller chooses which reserve arrives. An empty opposing Bench gives no swap.
- **Kindred Spirits** draws once on your turn when one effect restores at least 10 HP to each Active. Separate heals and healing at full HP fail the check.
- **Fully Equipped** returns one Benched ally’s gear to hand in Prep 1. It never goes through discard. You may keep it in hand. Replaying can trigger equip effects and needs a compatible empty slot. Equipment Manager passes gear during swaps. Inventory Tracker counts equipped allies.

## 18 Changing zones

Track state on the card, its position and its player separately. Changing the occupant of a slot never creates an extra action.

| State | Between rows | Leaving the battlefield |
|---|---|---|
| Damage | Keep | Clear. Return at full HP by default. |
| Aces and Equipment | Keep | Discard attachments unless replaced. |
| Conditions and temporary buffs or debuffs | Clear when Benched | Clear |
| Personal counters | Keep | Clear |
| Cooldowns and per-turn card uses | Keep | Reset |
| Once-per-duel use | Keep | Keep across every zone and copy. |
| Spent slot action | Stays with slot | Stays with slot |

### Coming back

A zone change creates a fresh instance for targeting and resets local tracking. The same physical copy keeps its chain history (§24). A returning Character still needs a vacant position and must meet the Legendary limit.

Already-triggered abilities survive the source's departure. Keep the information they need from the moment it left. Resetting a card cannot reset the player's normal Ace or Utility allowance.

> **Example.** A once-per-turn ability can refresh through a return to hand and replay. A once-per-duel ability stays spent, even if you play another copy.

## 19 Counters and limits

**Countdown to Midnight.** Party Mari gains one Cheer for each successful friendly attack while Active. Multiple hits or targets still count once. A failed Confused attack adds no Cheer. On the third Cheer, clear all three and give the attacker’s partner Empowered if present.

**Five More Minutes.** Attacking uses up the chance to rest even if Confused makes the attack fail. A support move does not count as attacking. At the end of your turn, if After-Party Mari is Active and exactly one friendly Character attacked and remains Active, heal that attacker’s current partner for 20 HP. Coffee First lets the player choose one negative condition to clear from the attacker if there is one.

### A resource on a card

A card may have one type of personal counter. The card defines the counter's name, how to earn and spend it, and its cap. Counters can accumulate. Show the count to both players. Counters survive swaps and reset on a zone change.

> **Example.** The Engineer gains one Scrap when your Equipment goes to discard from play, up to three. Spend two Scrap and the acting slot's action to equip an eligible ally from discard. The cap in this example belongs to this card.

### A limit on an ability

| Wording | How often it can be used |
|---|---|
| Once per turn | Once from one turn start to the next, including Midturn if eligible. |
| Once during your turn | Once on your own turn only. |
| Cooldown N | After using it, skip your next N turns before using it again. |
| Once per duel | Once for that player and that ability across all copies and zones. |

Declining an optional trigger saves its use. A missing required target also spends nothing. Accepting a legal trigger spends the use immediately even if it fizzles later. “The first time” offers only the first opportunity.

Limits never permit out-of-turn actions. Borrowed cooldowns follow the actor. Zone changes reset local limits (§18). Once-per-duel use spans all performers.

## 20 Changing moves

### Copy an ability

Borrow a friendly move or mimic an opposing attack when a card permits it. Choose an **attack or activated ability** currently available through the source. Modified, Equipment-granted and replacement moves are eligible. A replaced original stays unavailable until restored.

A suppressed move cannot be borrowed. A copy cannot be copied again. Passives cannot be copied, shared or disabled.

### Who uses the move?

The actor spends its slot's action, meets the cost and pays any extras. Use its own Aces, partner, injury state and recoil. An attack remains an attack. An activated ability remains an activated ability.

- **Cooldown.** Only the performing Character starts that move's cooldown. Other Characters track their own.
- **Once per duel.** Using it spends your use across your whole team. Mimicking an opponent's ability leaves their use intact.

### Changing the options

Equipment may add or replace a move while worn. Other effects may replace a move for a stated duration, raise its generic cost, disable a move or restrict the last attack used. Temporary suppression lasts through the affected player's next turn, clears on benching and cannot prevent swapping.

## 21 Resolving a play

1. **Declare.** Choose the play, mode, targets and payments. Check timing, suit, resources, limits and space. Reject illegal plays without payment. Triggers choose targets when they fire (§23).
2. **Commit.** Spend the action or allowance. Pay each cost in full once. A discard cost differs from KO cleanup. “Declares an attack” sees this step.
3. **Check.** Apply restrictions and redirection. Recheck targets (§22). Resolve Confused if needed. “Attacks” requires success, even if all damage is prevented. “Deals damage” requires positive damage. A failed flip counts only as a declaration.
4. **Execute.** Do as much as possible in order. Choose from revealed cards after seeing them. Calculate amounts now unless using a recorded event. Apply modifiers and replacements. Record events and collect triggers.
5. **Settle.** Finish the effect. Check KOs and Prizes (§14). If play continues, resolve new triggers before older ones. Repeat after each effect.
6. **Continue.** Check both fields when the chain ends. If play continues, resume the phase.

**Then** gives the order. **If you do** and **if you did** require full success. Discarding one of two required cards as an effect satisfies “if you discarded a card this way” but falls short of “if you did.”

On the opponent’s turn, respond through abilities on the board or explicit discard triggers (§26). No reaction Utilities from hand.

### Examples from the official sets

- **Thunder Sheet** can hit a lone enemy. Its draw requires damage to both opposing Actives. If Protected prevents all damage to one foe, Foley Artist draws nothing. Protected and Padding reduce attack damage. Class Activity deals Utility damage.
- **Paid Holiday** needs an injured ally on the Bench. Choose that ally first, then a friendly Active for Protected. The reserve heals up to 30 HP. Neither Character moves.
- **Meet and Greet** draws two only for an actual knockout by its 10 damage. Second Chance prevents the knockout. Resolve the Prize and victory check first.
- **Exhibit Guide** resolves the Ace recovery, then privately shows the top two cards, or as many as remain. Choose which goes on top. Neither card enters the hand. This is separate from drawing.
- **One More Rep** checks the chosen ally’s own Aces. **Campsite Stories** counts distinct full names only on the Bench. **Antique Fair** counts equipped friendly Characters across both Active and Bench slots. The bonus draw is one batch.

- **Museum Pass** can be played with no Character in your discard pile. Return one if able. The draw is independent. **Regenerate** requires Equipment in your discard pile before you can play it.

## 22 Losing a target

### Before committing

Choose targets on declaration or when an ability triggers. A missing required target blocks the play. A missing partner may simply leave a secondary benefit unused.

### At resolution

A swap keeps the target only if it stays eligible. Moving to the Bench protects it from moves that cannot reach the Bench. Leaving play and returning makes the same card a new target.

- If **all chosen targets** have become illegal, the entire targeted play fizzles. No part resolves. Costs, actions and allowances remain spent.
- If at least one target remains legal, resolve what you can. Skip the lost targets. Never automatically pick a replacement.
- A play that required no target can still resolve. The departure of its source alone does not cancel a trigger.

> **Test card.** “Deal 30 damage to an opposing Character and draw a card.”

| Situation | Outcome |
|---|---|
| The only target was KO'd or is now ineligible. | No damage. No draw. |
| The legal target prevents all 30 damage. | Draw one. |
| The 30 damage knocks out the target. | Draw one. Then check the KO. |

If the text instead says “If you dealt damage this way, draw a card,” complete prevention also prevents the draw. A legal target and a successful damage event are separate questions.

## 23 Trigger order

### When an ability triggers

Check its condition **once**, unless its text explicitly requires another check. Its controller chooses whether to use a “may” trigger. Choose targets now, including for optional triggers. Check their legality again at resolution (§22). A trigger survives removal of its source. Keep its last relevant information.

### Counting triggers

“Whenever you draw **a card**” triggers for each card drawn. “Whenever you draw **one or more cards**” triggers once per instruction that draws at least one. Apply the same distinction to other events. Count only what happened.

> **Refill.** Draw two cards. The first wording triggers twice, the second once. Two separate draws of one card trigger each ability twice.

“An effect makes you draw exactly one card” checks the number drawn by a single instruction. Count all cards from the start-of-turn draw toward cards drawn this turn. Even when the second player draws two or three, this draw comes from the turn rules and cannot trigger Spark or Surge. “Two or more cards at once” requires at least two cards drawn by one instruction. Separate draws do not combine.

> **Spark and Surge.** With both wearers Active, a full Refill gives Surge’s wearer Empowered. If Refill can draw only one card, Spark deals 10 instead. Two separate effects that each draw one card can each trigger Spark.

### When several trigger together

1. The player taking the turn orders their triggers. The other player then orders theirs.
2. Resolve the other player's group first, then the turn player's group. Use each player's chosen resolution order. During Midturn, use the previous turn player for ordering only.

### When a trigger creates another

Finish the current effect and its KO and Prize checks. Resolve the new triggers and their descendants **before** returning to the older ones. Apply the same ordering to each simultaneous group.

> **Example.** You order A, draw a card, before B, heal a partner. The draw triggers C, deal 10 damage. The order is A, C, B.

> **Example.** Desperation triggers at 20 HP because its user has 30 HP or less. Healing to 40 before resolution won't cancel that draw.

## 24 Chain safety

### Follow each cause

An ability cannot trigger itself again, directly or indirectly, on the same branch. Track **physical copy and ability** through every zone change. Independent branches and other copies can still trigger, subject to use limits. Prevented damage and zero healing create no damage or healing event. See §16 for simultaneous changes.

> **Example.** Damage causes a heal, the heal causes a draw, and the draw deals damage. Skip a repeat of the original heal on this branch. Keep every completed effect.

### First-pass limit

Allow **32 triggered ability resolutions** per originating action, card play or automatic step. All branches, players and nested triggers share that count. The initiating action itself is separate. If a 33rd resolution is required, stop before it begins.

### Recovering from a fault

For this limit or an unresolvable interaction, stop and record the cards, choices and sequence of events. In single-player, restore the last valid state before the originating play. Block that exact interaction in that state and allow another legal choice.

If the fault is unavoidable, including during a mandatory Midturn step, end the duel as **No Contest**. Neither player receives a win, loss or reward. Competitive recovery is deferred.

## 25 Deck and hand

**Hand limit · Seven.** You can hold more than seven cards during play. After all your end-of-turn effects, choose and discard one card at a time until you have at most seven. You cannot play cards between discards. Only the player ending their turn discards. Cards you gain during Midturn or your opponent’s turn wait until your next cleanup.

| Instruction | Meaning |
|---|---|
| Draw | Take the top card into hand. Draw as many as remain. Only missing the required start draw loses the duel. |
| Search | Find a qualifying card in the specified zone. Reveal a deck pick. Full-deck searches require a restriction. |
| Select | Inspect the stated top cards, or as many as remain. Take eligible picks, reveal any selected by type and place the rest as instructed. |
| Mill | Move cards from the top of the named deck into discard. |
| Scry | Inspect the stated top cards. Put any number on the bottom and order the rest on top. |
| Rearrange or place | Reorder cards or put one at the stated destination. Neither counts as drawing. |

### Hidden searches

Volunteer Application gives a friendly Character Poisoned before its controller chooses a basic Ace from the deck. Reveal that Ace and put it into hand. This is a search, so effects that require a draw do not trigger.

A mandatory search must take a match if available. If none exists, reveal nothing else. Follow the shuffle instruction either way. Decide whether to use “you may search” before looking.

### Hand effects

“Discard a card” means from hand, including costs. Name other sources explicitly. The player discarding chooses unless the card says otherwise. Cards can also redraw, return to hand, shuffle back or reveal.

Only ♦ cards, including dual suits with ♦, may disrupt an opponent’s hand by inspecting it, forcing a discard or making them shuffle and redraw. Looking is private. Revealing shows both players.

## 26 Discard and Prizes

### Playing from discard

Both discard piles are public. Only explicit abilities work from discard. Mark a pile when one may apply.

**Recovery.** Choose from all eligible cards in the named pile. For example, Pool Shark’s Chalk up can recover any Ace from your discard pile. Cache mills first, then lets you choose from the whole pile, including the cards just milled. Discard order never matters. If only one outcome is possible, resolve it automatically. Identical copies count separately toward an amount, so Workshop can return two copies of the same Equipment.

Put all Characters knocked out together into their owners’ discard piles before identifying recovery choices. Memory Nag can return another Character knocked out at the same time, including another copy of Memory Nag. It cannot return itself. Bookmark can take one of the Aces the wearer had when knocked out. Make the choice when ordering triggers. If the chosen card is gone when the trigger resolves, the recovery fails.

“Goes to your discard pile” sees hand discards, milling, spent Utilities and attachments lost to a KO. Keep each cause distinct (§25).

Effects may count discarded cards, recover to hand, recycle into the deck, equip, replay a Utility or return a Character to a named row. Respect suit, timing, use limits, space and the Legendary limit. If the destination becomes illegal, leave the card in discard. A revival cannot undo a Prize.

> **The Archivist.** A passive lets you discard two hand cards to play a Utility from discard. This still uses the turn's Utility. Play it during either Preparation phase on an eligible turn. The opening turn still excludes Utilities.

### Handling Prizes

When you earn a Prize, choose one of your remaining face-down cards. Effects may let you inspect or reorder them, exchange one for a hand card, react to a Prize taken or scale with Prizes earned. An exchange preserves the count and never counts as taking a Prize.

The count only decreases through normal KO awards. Cards cannot grant extra Prizes, steal them, restore spent Prizes or change the number needed to win. Collection rewards are separate from duel Prizes.

## 27 Worked turns

### Call Your Shot

Keep The High Roller Active. In Prep 1 discard a card and mark one opposing Character. The chip follows that Character even if it moves to the Bench. Knock it out this turn to draw two cards. A prevented knockout, an ally replacing the target or a target leaving play without being knocked out earns nothing. The bet uses neither an action nor your Utility.

### Order changes the outcome

In Classic Mari's original playtest deck, her team attack deals 20 and gives her partner Empowered. Runner can attack for 40. Both have enough Aces. Two unprotected opposing Active Characters have 20 and 60 HP. Assume Benched Characters on both sides.

1. Mari knocks out the 20 HP foe. Runner gains Empowered. Take a Prize.
2. Runner deals 40 + 20 to the remaining opposing Active Character. Take a second Prize.

If Runner goes first, its 40 leaves the larger target at 20. Mari can take just one KO. The same cards produce different outcomes.

### A deck built around borrowing

For this separate example, Classic Mari has **Professor's Privilege** instead. Once per turn her partner may use an eligible move from a friendly Benched Character with the partner's own Aces (§20). After the move, the actor may swap with the source if both are still in their slots and the actor is unlocked. The action stays spent.

Heavy Hitter starts at full HP with ♠♠ and Bracer. Borrow Benched Daredevil's ♠♠ attack. Heavy Hitter hits for 40 and takes 10 recoil. The injury turns on Bracer.

Next turn, attach a third Ace and discard one to use Heavy Hitter's own 70 attack. If still injured, Bracer adds 10. That is 120 damage across two turns. Daredevil stays on the Bench with its HP and Aces unchanged.

## 28 First pass boundaries

### What cards can change

The earlier sections describe the allowed interactions. A card can change how a move is paid for, supply an alternative move or redirect a hit within those rules. It cannot grant an extra slot, action or ordinary play allowance. A card effect can explicitly attach extra Aces as in §11.

**Trial balance.** Start near 120 HP and 30 to 40 damage for an ordinary hit. Aim for roughly three to four ordinary hits per KO. Tune by playing complete turns with partners. Rarity alone never increases stats.

### Reserved for later

- Tokens, evolution, a suit weakness or resistance chart, and Stunned.
- Extra Active slots or actions, alternative victory conditions, and changing Prize counts or awards.
- Hand-played reactions during an opponent's turn and redirecting attacks into the attacker's own team.
- Unrestricted tutors, hostile destruction of attached Aces, copying or sharing passives, disabling passives, and recursive copying.
- Exceptions that deliberately let a trigger repeat inside its own chain.

Duel results settle the match. The duel itself transfers no ownership. The design appendix (§31 and §32) records the intended context around a match.

## 29 Engine checks

Players, bots and replays use the same rules. Resolve validated card definitions without a language model. The opponent sees its own hand and public information, including legal reveals. Preserve hidden information. The same card versions, deck order, choices and random results must reproduce the duel.

### Presenting a chain

| Situation | What the player sees |
|---|---|
| Mandatory, no choices | Resolve automatically. |
| Optional | Offer Activate or Decline. |
| Simultaneous | Let each controller order their group. |
| Target required | Highlight legal targets as the ability triggers. |
| Nested | Highlight the new source, show its effect, then return to waiting triggers. |
| Fizzle | Briefly show why the effect failed. |

Keep costs and results visible. Show a compact, expandable history of the current chain with each source highlighted as it resolves.

### Checks at the table

- A move that requires no Aces still spends an action. “Each opposing Character” hits both Active Characters even if one has Taunt. The Bench is safe.
- A Utility losing its only target still spends its allowance.
- Two final Prizes taken together give a draw. A rescue can save an empty field only if the duel is still running.

## 30 Rulings index

### Timing and resolution

1. Resolve nested triggers before older ones. §23
2. The affected player orders replacements. §13
3. Choose targets when the ability triggers. §23
4. Check trigger conditions once unless specified. §23
5. Final Prizes and failed start draws end play immediately. Empty fields wait for the chain. §02

### Identity and limits

6. A returning card is a new target. §22
7. Chain history follows the physical copy. §24
8. The actor takes the cooldown. §19
9. Once per duel is shared per player and ability. §20
10. Suppressed moves cannot be borrowed. §20
11. Copy the current move, including a modification, grant or replacement. §20

### At the table

12. Choose your own face-down Prize. §26
13. Midturn is neutral. It never refreshes uses. §16
14. Show choices, order and a history of triggers. §29
15. Keep simultaneous damage and healing distinct. Confused adds no self-damage. §15 and §16
16. Allow 32 trigger resolutions per origin. §24
17. Restore and block a faulty interaction. Use No Contest if unavoidable. §24

### First-pass vocabulary

The guide numbers these separately. For 1 to 5 see §05 and §12. For 6 to 10 see §04, §19 and §21. For 11 to 15 see §14, §15, §16 and §21. For 16 to 20 see §09, §16, §25 and §26.

## 31 Character design

**Design appendix.** These two sections record the direction for the Marinara Agent. They add no duel permissions and describe features beyond the Classic preview.

### Start with the person

Players choose which Marinara characters to bring into the game. Interpret each character automatically and surprise the player with the resulting cards. Give every added character at least one version worth building an entire deck around.

Find a behavior that changes how people use cards they already have. A professor might let a partner learn moves from Benched Characters. Suddenly a search for a Character can supply a healing move in the middle of a match.

### Check the idea

- Identify three existing cards that gain a new use, two distinct deck plans, one memorable turn and a way to fight back.
- Express the design with the game's supported rules. Validate costs, targets, timing, legal play and chains. Test the interactions with real partners. Revise ideas the engine cannot express.
- Save the resulting card definition. Keep its wording consistent with what the engine actually does. No model decides the outcome of a play.

Players can discover the combinations for themselves. A different version should create a different decision. A new portrait alone is alternate art.

## 32 Rivals and rewards

### Opening the game

Choose one 60-card starter, Call Your Shot or House Edge. You keep its copies and have unlimited basic Aces of all four suits. You can collect the other deck’s cards in First Message packs, buy them at the counter or craft them after discovery. You can practice with a loaner, choose one of six First Message opponents or challenge the seven Maris. Free play makes every card and list available for testing.

### Building a rival

Each rival deck features a Legendary Character as its centerpiece. Each Mari has two forms, one per list. Classic A lends moves. Call Your Shot features The High Roller. House Edge features The Dealer. In Practice at the Club, Professor Mari plays the other starter. All follow normal draw and play rules.

First Message contains 125 distinct cards, including the four shared basic Aces. Its six opponents use only that set. The seven Maris share one 125-card Professor Mari expansion. Each has two 60-card decks that mix the two sets. In Collection, face each rival’s A list first. A victory opens B for that Mari. Free play allows every matchup and card. Safari A’s The Whole Expedition counts different full Character names on the friendly Bench. Two copies of the same name give a single +10 bonus. Three different names give +30. Cartographer and Scenery Giant still count every occupied Bench slot.

**Trial pairs.** Classic ♠♥, Office ♥♦, Dottore ♠♦, Golden ♠♣, Safari ♥♣, Feral Raccoon ♦♣, Party ♠♥ and After-Party ♥♣. These are deck themes. Every Mari can use the full base set.

### Beyond a single duel

In Collection, a win gives 150 Dust and two five-card boosters from the opponent’s set, including on rematches. A completed loss gives 25 Dust and no cards. Concessions, draws, No Contest, practice and Free play give no rewards.

Each pack draws five different non-Ace names. Any card can repeat in another pack, even on the same win. The first victory against each Mari’s A list also grants her Standard form before the packs. B gives normal rewards. Golden A grants the four different limbs as well. The opponent keeps their deck.

Each pack starts with three Commons and one Uncommon. The fifth card is Uncommon (80%), Rare (15%) or Legendary (5%). Independently, 5% of packs include a Full Art. If both Legendary and Full Art are rolled, the Legendary is Full Art (0.25% of packs).

The collection can hold more copies than a deck. Turn earned copies into Dust or craft specific cards from either set. Rarity and edition determine prices. Starter copies and Aces are protected. Bulk conversion keeps at least four per name or one per Restricted card when available, and keeps every Full Art. Both editions share the deck limit. Saved decks share copies. See [Collection](COLLECTION.md) for examples.

The longer-term plan includes a story built around card battles, exploring locations and meeting rivals. Future human play includes casual duels without stakes, optional mutual ante and trading. None changes the four in-duel Prizes. Trading and stake procedures remain separate from these rules.

