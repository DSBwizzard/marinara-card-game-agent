# Marinara TCG · Paper playtest

[Design notes](MARI_BASE_SET.md) · [Characters](#characters) · [Events](#events) · [Equipment](#equipment) · [Deck lists](#deck-lists)

**Draft for playtesting.** The labels identify proposed card mechanics. Each ID corresponds to one full card name across all decks, including the six different Maris. Copy limits use that name. Art, lore, rarities and exact numbers can change. No deck requires a player import.

## Reading a move

- ♠ Spades, ♥ Hearts, ♦ Diamonds and ♣ Clubs are the four basic Energy cards. ☆ accepts any one Energy. Each symbol needs its own attached Energy on that character. Leave Energy attached unless the move explicitly discards it.
- A slash separates choices. “You” in a character move means the acting character. “Your hand” or “your deck” belongs to its controller. Each costs that Active slot’s action. A passive costs no action and only applies while Active. A cost printed before “to” is paid when declaring the move. All effects finish before checking knockouts.
- **Strike** means attack either opposing Active for the listed damage. Other moves are abilities. An effect that requires the other friendly Active refers to your partner. If a secondary benefit has no recipient, the main attack still works. A move whose only required target is missing cannot be used.
- Damage boosts apply to attack damage once per hit. Add applicable bonuses and reductions before flooring at zero. An injured character has at least one damage counter. Healing never goes above maximum HP.
- For top-card searches, inspect as many as remain, reveal any card taken by type, and put the rest on the bottom in your chosen order. Deck searches that instruct you to shuffle include the entire deck.
- These are ordinary 60-card decks. A regular match has two Active slots, three Bench spaces, four Prizes and one normal Energy attachment each turn. The [battle rules](CARD_GENERATION_RESEARCH.md#6-how-a-battle-resolves) cover setup, action timing and status conditions.

## Characters

### The six professors

| ID | Working name | Suit | HP | Actions and passives |
| --- | --- | --- | --- | --- |
| M1 | Classic Mari | ♠♥ | 120 | ♠ Strike 30. / ♠♥ Strike 20, then give your partner Empowered. |
| M2 | Office Mari | ♥♦ | 110 | ♥ Give your partner Protected. / ♦ Give a foe Weakened. / ♥♦ Heal 20 from a friendly Active and give one foe Weakened. |
| M3 | Prof. Mari loves Dottore | ♠♦ | 110 | ♦ Strike 10, then give the target Vulnerable. / ♠♦ Strike 30, plus 20 if your partner already dealt attack damage to that target this turn. |
| M4 | Golden Chad Mari | ♠♣ | 120 | ♠ Strike 20. / ♣ Attach one extra ♠ or ♣ Energy from your hand to yourself. / ♠♣☆ Strike 60. |
| M5 | Safari Mari | ♥♣ | 110 | ♣ Look at the top four cards of your deck. Take one character if present and put the rest on the bottom. / ♥♣ Strike 30 and heal 20 from a Benched ally. |
| M6 | Feral Raccoon Mari | ♦♣ | 110 | ♦ Strike 20. / ♣ Return one Equipment from your discard pile to your hand. / ♦♣ Strike 30. If you and the target both have Equipment, you may discard both pieces. |

### Spades

| ID | Working role | Suit | HP | Actions and passives |
| --- | --- | --- | --- | --- |
| S1 | Runner | ♠ | 90 | ♠ Strike 30. / ♠☆ Strike 40. |
| S2 | Finisher | ♠ | 110 | ♠ Strike 20. / ♠☆ Strike 30, plus 20 if the target has 50 HP or less. |
| S3 | Duelist | ♠ | 110 | ♠ Strike 20. / ♠♠ Strike 50 at full HP, otherwise 30. |
| S4 | Heavy hitter | ♠ | 130 | ♠☆ Strike 40. / ♠♠☆ Discard one attached Energy to strike 70. |
| S5 | Daredevil | ♠ | 120 | ♠ Strike 20. / ♠☆ Strike 50 and take 10 damage yourself. |

### Hearts

| ID | Working role | Suit | HP | Actions and passives |
| --- | --- | --- | --- | --- |
| H1 | Escort | ♥ | 120 | ♥ Strike 20. / ♥☆ Strike 30 and heal 10 from your partner. |
| H2 | Medic | ♥ | 100 | ♥ Heal 30 from a friendly Active. / ♥☆ Heal 20 from a friendly Active and remove one negative condition from it. |
| H3 | Guard | ♥ | 130 | ♥ Give your partner Protected. / ♥☆ Strike 40. |
| H4 | Avenger | ♥ | 110 | ♥ Strike 20. / ♥☆ Strike 30, plus 20 if your partner took attack damage during the opponent’s last turn. |
| H5 | Warden | ♥ | 100 | ♥ Strike 20. / ♥♥ Strike 30 and give your partner Protected. / Passive — When you attach a second ♥ from hand to this Active, give it Regenerating. |

### Diamonds

| ID | Working role | Suit | HP | Actions and passives |
| --- | --- | --- | --- | --- |
| D1 | Interrupter | ♦ | 100 | ♦ Strike 20. / ♦☆ Strike 20 and give the target Weakened. / ♦♦ Discard one attached ♦ to give one foe Confused. |
| D2 | Spotter | ♦ | 110 | ♦ Strike 10 and give the target Vulnerable. / ♦☆ Strike 40. |
| D3 | Trapper | ♦ | 120 | ♦ Strike 20. / ♦☆ Strike 30 and give the target Locked. |
| D4 | Poisoner | ♦ | 100 | ♦ Strike 10 and give the target Poisoned. / ♦☆ Strike 30. |
| D5 | Opportunist | ♦ | 110 | ♦ Strike 20. / ♦♦ Strike 20, plus 30 if the target already has a negative condition. |

### Clubs

| ID | Working role | Suit | HP | Actions and passives |
| --- | --- | --- | --- | --- |
| C1 | Fitter | ♣ | 100 | ♣ Strike 20. / ♣☆ Strike 40. / Passive — While equipped and Active, this character’s attacks deal 10 more damage. |
| C2 | Recycler | ♣ | 100 | ♣ Return up to two basic Energy from your discard pile to your hand. / ♣☆ Strike 40. |
| C3 | Trainer | ♣ | 110 | ♣ Strike 20. / ♣ Attach one extra basic Energy from your hand to a Benched ally. |
| C4 | Scout | ♣ | 100 | ♣ Look at the top three cards of your deck. Take one and put the rest on the bottom. / ♣☆ Strike 40. |
| C5 | Captain | ♣ | 130 | ♣☆ Strike 30. / ♣♣☆ Strike 50, plus 10 per Benched ally, up to 70. |

## Events

Play at most one during Preparation and discard it after use. On the first player’s opening turn, none are allowed. A suited Event requires a matching Active when played. A dash indicates a universal card.

| ID | Working role | Suit | Effect |
| --- | --- | --- | --- |
| E1 | Refill | — | Draw two cards. |
| E2 | Recruit | — | Search your deck for one character. Reveal it, put it into your hand and shuffle. |
| E3 | Rotate | — | Swap one unlocked Active with a Benched ally. This happens during Preparation and leaves the slot’s action available. |
| E4 | Recover | — | Return one character or one Equipment from your discard pile to your hand. You may also return one basic Energy. |
| ES1 | Rally | ♠ | Give a friendly Active Empowered. |
| ES2 | Rush | ♠ | Discard an attached Energy from a friendly Active to give both friendly Actives +10 attack damage this turn. |
| EH1 | Patch up | ♥ | Heal 30 from one friendly character. |
| EH2 | Cover | ♥ | Give a friendly Active Protected and remove one negative condition from it. |
| ED1 | Pull forward | ♦ | Swap one opposing Active with one opposing Benched character of your choice. This is a forced swap. |
| ED2 | Expose | ♦ | Give an opposing Active Vulnerable. |
| EC1 | Supply | ♣ | Search your deck for up to two basic Energy. Reveal them, put them in your hand and shuffle. |
| EC2 | Toolbox | ♣ | Search your deck for an Equipment. Reveal it, put it in your hand and shuffle. Draw one card. |

## Equipment

Attach during Preparation. A character can have one piece at a time, including on the Bench. A suited piece needs a matching wearer. In these tests, keep Equipment until a card removes it or the wearer is knocked out. An attachment that triggers on a knockout resolves before cleanup. A retrieved card cannot be equipped during the Action Phase.

| ID | Working role | Suit | Effect |
| --- | --- | --- | --- |
| G1 | Reserve pack | — | When the wearer is knocked out by an attack, draw two cards. |
| G2 | Padding | — | Reduce the next incoming damaging attack by 20, then discard this Equipment. |
| GS1 | Bracer | ♠ | The wearer deals 10 more attack damage while injured. |
| GS2 | Spikes | ♠ | The wearer deals 10 more attack damage to targets at full HP. |
| GH1 | Bandage | ♥ | Heal 10 from the wearer at the end of your turn if it is Active. |
| GH2 | First aid kit | ♥ | When the wearer moves to the Bench, heal 30 from it and discard this Equipment. |
| GD1 | Scope | ♦ | The wearer deals 10 more attack damage to targets with a negative condition. |
| GD2 | Tripwire | ♦ | When an opposing attack knocks out the wearer, its attacker takes 20 damage before knockouts settle. |
| GC1 | Adapter | ♣ | One attached Energy on the wearer can satisfy any one suit requirement. |
| GC2 | Spare parts | ♣ | When you attach this from hand, return one basic Energy from your discard pile to your hand if possible. This stays equipped. |

## Deck lists

Each entry gives the number of copies followed by the card ID or Energy symbol. **4×S1** means four Runners. All 52 cards occur in at least one opponent list. Switching between a single Mari’s lists replaces 15–34 of 60 cards, counting Energy. Different lists still need playtests for comparable strength.

### Player starter

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| Start | Build a pair | 4×S1 · 3×S2 · 3×S4 · 4×H1 · 3×H3 · 3×H4 | 4×E1 · 3×E2 · 3×EH1 · 2×E3 | 4×G2 · 2×GS2 · 2×GH1 | 11×♠ · 9×♥ |

Attack now or give the other slot time to charge. After the first win try swapping one Escort for Classic.

### Classic Mari

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 1A | Take the lead | 4×M1 · 4×S1 · 3×S2 · 3×H1 · 2×H3 · 2×S3 · 2×H5 | 4×E1 · 3×E2 · 3×ES1 · 2×EH2 | 3×G1 · 3×GS2 · 2×GH1 | 11×♠ · 9×♥ |
| 1B | Deliberate risks | 2×M1 · 4×S5 · 3×S2 · 3×S1 · 3×H4 · 3×H1 · 2×H2 | 3×E1 · 3×E3 · 2×ES1 · 2×EH1 · 2×EH2 | 4×GS1 · 2×GH2 · 2×G1 | 12×♠ · 8×♥ |
| 1C | Hold the line | 3×M1 · 4×S3 · 4×H4 · 3×H5 · 2×H3 · 2×S4 · 2×H2 | 3×E2 · 3×EH2 · 2×E1 · 2×EH1 · 2×ES1 | 3×GH1 · 3×G2 · 2×GS2 | 10×♠ · 10×♥ |

- **1A** — Set up a finisher or split targets for two Prizes. Put the partner’s action second.
- **1B** — Take a hit with the Daredevil to power the Bracer. Heal only when the next hit would be lethal.
- **1C** — Guard an undamaged Duelist or let the Avenger answer a hit on its partner.

### Office Mari

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 2A | Prevent the knockout | 3×M2 · 4×H3 · 3×H4 · 3×D1 · 3×D2 · 2×H1 · 2×D5 | 4×E1 · 3×E2 · 3×EH1 · 2×ED2 | 4×G2 · 2×GH1 · 2×GD1 | 10×♥ · 10×♦ |
| 2B | Protect the clock | 2×M2 · 4×D4 · 4×D3 · 3×D5 · 3×H1 · 2×H5 · 2×D1 | 4×E1 · 3×ED1 · 3×EH2 · 2×E4 | 3×GD1 · 3×G2 · 2×GD2 | 7×♥ · 13×♦ |
| 2C | Rotate the defense | 2×M2 · 4×H5 · 4×H4 · 3×H1 · 3×D2 · 2×H3 · 2×D1 | 4×E3 · 3×E1 · 3×EH2 · 2×ED2 | 4×GH2 · 2×GH1 · 2×G1 | 13×♥ · 7×♦ |

- **2A** — Weaken the biggest threat and let Guards or Avengers attack.
- **2B** — Apply Poison, restrict swaps and use healing to buy another Midturn.
- **2C** — Retreat damaged allies, heal them on the Bench and keep a Warden in front.

### Prof. Mari loves Dottore

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 3A | Pick one target | 4×M3 · 4×D2 · 3×S1 · 3×S2 · 2×S4 · 2×D1 · 2×D5 | 4×E1 · 3×E2 · 3×ED2 · 2×ES1 | 3×GS2 · 3×GD1 · 2×G2 | 10×♠ · 10×♦ |
| 3B | No escape | 3×M3 · 4×D3 · 4×S2 · 3×S5 · 2×S4 · 2×D2 · 2×D1 | 4×ED1 · 3×E2 · 3×ES1 · 2×E1 | 4×GS1 · 2×GD1 · 2×G2 | 11×♠ · 9×♦ |
| 3C | Exploit a condition | 2×M3 · 4×D5 · 4×D4 · 3×D1 · 3×S1 · 2×S3 · 2×S2 | 4×E1 · 3×ED2 · 3×ES1 · 2×E3 | 4×GD1 · 2×GD2 · 2×GS2 | 7×♠ · 13×♦ |

- **3A** — Expose one target. Hit it with the second slot before it can swap.
- **3B** — Bring a damaged foe forward and use a Finisher. Lock it in place if it survives.
- **3C** — Use Poison or Weakened to enable an Opportunist while the other slot attacks.

### Golden Chad Mari

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 4A | Build a champion | 4×M4 · 4×S1 · 3×S2 · 3×C4 · 2×C3 · 2×C5 · 2×S4 | 4×E1 · 3×EC1 · 3×E2 · 2×ES1 | 4×G2 · 2×GC1 · 2×GS2 | 10×♠ · 10×♣ |
| 4B | Spend and recover | 2×M4 · 4×S4 · 4×C2 · 3×S5 · 3×S2 · 2×C4 · 2×S1 | 3×E1 · 3×ES2 · 2×EC1 · 2×E4 · 2×ES1 | 4×GS1 · 2×G1 · 2×GC2 | 13×♠ · 7×♣ |
| 4C | Build a reserve | 2×M4 · 4×C5 · 4×C3 · 3×C4 · 3×S1 · 2×S3 · 2×C2 | 4×E2 · 3×E3 · 3×EC1 · 2×E1 | 4×G2 · 2×GC1 · 2×GS2 | 7×♠ · 13×♣ |

- **4A** — Invest attachments in Golden. Use a cheap attacker to cover her setup.
- **4B** — Let a Heavy hitter discard Energy and a Recycler return it. Spend on Rush to finish.
- **4C** — Fill the Bench, charge the Captain there and rotate it in with an action ready.

### Safari Mari

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 5A | Find a partner | 4×M5 · 4×H1 · 3×H4 · 3×C4 · 2×H3 · 2×C1 · 2×C2 | 4×E3 · 3×E1 · 3×EC2 · 2×EH1 | 4×GH2 · 2×G2 · 2×GC2 | 10×♥ · 10×♣ |
| 5B | Survey the field | 3×M5 · 4×C5 · 4×C3 · 3×H3 · 2×C4 · 2×H1 · 2×H4 | 4×E2 · 3×EC1 · 3×E3 · 2×EH2 | 4×G2 · 2×GC1 · 2×GH2 | 7×♥ · 13×♣ |
| 5C | Field clinic | 3×M5 · 4×C1 · 3×H2 · 3×H5 · 3×H4 · 2×C2 · 2×H1 | 4×EC2 · 3×E3 · 3×E1 · 2×EH1 | 3×GH1 · 3×GC2 · 2×G1 | 11×♥ · 9×♣ |

- **5A** — Search for a suitable ally. Rotate early and heal the retreating ally from safety.
- **5B** — Search for allies to raise the Captain’s damage. Move a charged ally forward.
- **5C** — Use an equipped Fitter as the attacker. Choose between mending the front and rotating it out.

### Feral Raccoon Mari

| List | Plan | Characters · 20 | Events · 12 | Equipment · 8 | Energy · 20 |
| --- | --- | --- | --- | --- | --- |
| 6A | Take it apart | 4×M6 · 4×C1 · 3×D2 · 3×D1 · 2×C2 · 2×C4 · 2×D3 | 4×EC2 · 3×E1 · 3×ED2 · 2×E4 | 4×GC2 · 2×GD1 · 2×G1 | 10×♦ · 10×♣ |
| 6B | Make hits costly | 3×M6 · 4×D1 · 4×D4 · 3×D5 · 2×C1 · 2×C4 · 2×D3 | 4×E4 · 3×EC2 · 3×E1 · 2×ED1 | 4×GD2 · 2×GD1 · 2×G1 | 13×♦ · 7×♣ |
| 6C | Change the target | 2×M6 · 4×C1 · 4×C3 · 3×D2 · 3×D3 · 2×C5 · 2×C4 | 4×ED1 · 3×EC2 · 3×E3 · 2×EC1 | 3×GC2 · 3×G2 · 2×GD1 | 8×♦ · 12×♣ |

- **6A** — Choose when to break a pair of attachments. The Fitter rewards keeping your own.
- **6B** — Trade cheap defenders with Tripwire. Recover the gear and set up a fresh attacker.
- **6C** — Charge a reserve, force a swap and attack the new target with an equipped Fitter.

## Check before a first duel

For each deck, take seven cards and redraw on zero characters. Put down at least one character. Two copies of a single name cannot occupy both slots. Try the player starter against Classic 1A, then use the same deck against Raccoon 6A. Keep this composition fixed for the first comparison so changes in play come from the opposing cards.
