# Writing rules for Aces High

Use these conventions for First Message, Professor Mari and player-made sets. The [rulebook](RULEBOOK.md#21-resolving-a-play) and [timing vocabulary](MECHANICAL_VOCABULARY.md#03-timing-words) cover timing. Proposed changes are marked separately.

## The two official sets

The [wording review](WORDING_REVIEW.html) compares all 250 printings with their wording before the first pass. Each set has 120 revised and five retained printings. The eight rulings are in effect for new games. [Interaction tests](tests/wording.test.mjs) cover them, including which effects can trigger during Midturn. The [balance report](output/battles/rulings/COMPARISON.md) compares both rulesets.

**Write what the player has to do.** State the timing, who chooses, the required payment and the result. Keep bonus conditions beside the reward. Use “one” for a single selection, “each” for the whole eligible group and “both” when two results are required. Name the Active row, the Bench or both. Use “your partner” for the other friendly Active. Refer to a spent slot separately from a Character that acted. A card can move while a slot stays spent.

**Separate a requirement from an attempted effect.** Patch up needs an injured ally. Tea Break can heal an Active at full HP for zero and still draw. Regenerate needs Equipment in discard before you can play it. Museum Pass can draw with no Characters in discard. “If able” means perform that instruction whenever possible. “You may” lets the player decline.

**Make events specific.** Use “recovers HP” for actual healing and “deals damage” for a positive hit. A successful attack can apply a condition through full prevention. Use “draw” only for draws. Returning a card to hand, searching, keeping a card from Storyboard and taking a Prize do not trigger Spark. To describe milling, identify whose deck loses cards and how many go to discard.

## What needs a target?

**Target** identifies a recipient chosen on declaration or when ordering a trigger. An ordinary attack targets one opposing Active by default. Aces and Equipment played from hand target an eligible friendly Character. Spell out both targets when a play needs two. A missing target blocks the play before it spends anything. See [§12](RULEBOOK.md#12-choosing-targets) and [§22](RULEBOOK.md#22-losing-a-target).

| Play | What you decide | When |
|---|---|---|
| Runner’s Strike | One opposing Active. If only Guard has Taunt, choose Guard. | When declaring the attack. |
| Second Take | One opposing Active. A Utility ignores Taunt. | When playing the Utility. |
| Paid Holiday | One injured Benched ally and one friendly Active. | Choose both before spending the Utility. |
| Spark | One opposing Active per trigger. | Lock in all choices in the trigger group before resolving its hits. |
| Sweep | No choice. Hit each opposing Active, even if only one remains. | Use the opposing Active row when the attack resolves. |
| Wild shot | The game picks one opposing Active at random. | The current engine rolls when playing the Utility. |
| Protect | Only your partner can receive it. A lone Guard cannot use Protect. | The interface confirms the fixed recipient. |
| Retcon | The attacker picks the target. The defender picks the incoming reserve. | Choose the attack target first. The reserve decision follows damage. |
| Cache | No battlefield target. Choose an Ace from discard if available. | After discarding the top three cards, including any Ace just discarded. |

A missing required recipient blocks the play before payment. That differs from an already committed trigger losing its target. Two Sparks can aim at the same Character. If one knocks that Character out, the other loses its target. A replacement in the same slot does not take the hit.

**Writing future printings.** Use “Deal 10 damage to target opposing Active Character” for an aimed Utility. Use “choose” for a mode, a payment, an attachment to move, a discarded card to recover or a replacement chosen after damage. Use “your partner” for a fixed recipient. “Each” affects the group and “random” lets the game select. Keep both separate from player-selected targets.

**How Magic differs.** In [Magic’s Comprehensive Rules, §§115, 601.2c, 603.3d and 608.2b](https://media.wizards.com/2026/downloads/MagicCompRules%2020261106.txt), card text or a rule such as the one for an Aura specifies targets. A choice alone does not indicate targeting. Targets are chosen when casting a spell, activating an ability or putting a triggered ability on the stack. On resolution, losing every target stops the spell or ability, including an independent draw. With at least one legal target left, it resolves as far as possible. Aces High has similar lost-target rules for chosen recipients. Its actions and trigger groups resolve through a queue without a general window for counterplays. The engine checks recipients in each supported effect. It does not implement a universal Magic stack or target system.

## Thank You Note

**Current local card.** Give target friendly Active Character Empowered. Draw a card. A legal play needs no Protected ally. The game does not spend a shield.

**Recommended wording for the proposed exchange**

> Play only if you have two Active Characters.
>
> As an additional cost to play this card, remove Protected from one of them.
>
> Give your other Active Character Empowered and draw a card.

The shield pays for both benefits. Without two Actives and a removable shield, the play is unavailable. Keep the card, the shield and the Utility allowance. If both allies have Protected, choose which one pays. The other ally keeps its shield. An already Empowered recipient still gets the refresh and its controller still draws one. The payment is what matters for the draw.

**If the intended checkpoint is during resolution**, use this sentence instead of the cost and reward lines.

> Remove Protected from one of your Active Characters. If you do, give your other Active Character Empowered and draw a card.

This links both rewards to the removal. If the card should be disabled when no shield is available, state that restriction up front or use the cost version. Moving “Draw a card” to a new sentence outside the condition would make it an independent instruction.

## Choose the wording by asking when the check matters

| Question | Suggested form | What the player can expect |
|---|---|---|
| Can I start this play? | Play only if … | An unmet requirement blocks the play before spending anything. |
| What must I give up? | As an additional cost to play this card, … | Declare what pays. Pay in full when committing. |
| Are these separate instructions? | Do X. Then do Y. | Follow the order. If the play still resolves, attempt Y even when X proved impossible. |
| Must the first step succeed? | Do X. If you do, do Y and Z. | Both Y and Z depend on X. Keep them together. |
| Can I decline? | You may do X. If you do, do Y. | Declining skips Y. Include “may” only for a real choice. |
| Does the amount or result matter? | If both opposing Actives took damage this way, … | Check actual damage to both. An attempted hit is insufficient. |
| Must something still be true later? | If … is still … when this resolves, … | State the second check explicitly under Aces High rules. |

Aces High uses **“If you do”** on cards for the full-success check called **“If you did”** in §21. For partial outcomes, name the precise event. For instance, “If you discarded a card this way” can succeed after discarding one of two, while full payment of a two-card cost requires both.

### Keep the condition next to its reward

- **Foley Artist** can attack a lone enemy. Only the draw depends on damaging two enemies.
- **Meet and Greet** checks the actual knockout. Second Chance prevents the knockout, so there is no bonus draw.
- **Museum Pass, proposed exchange.** Choose a Character in your discard pile. As an additional cost to play this card, put a differently named Character from your hand on the bottom of your deck. Return the chosen Character to your hand and draw a card. Require the selection and payment before committing. The current printed version has no exchange cost.

## What Magic contributes

Wizards uses three particularly useful patterns in its [Modern Horizons 2 release notes](https://magic.wizards.com/en/news/feature/modern-horizons-2-release-notes-2021-06-04). Faithless Salvaging can draw with an empty hand. Territorial Kavu links a draw to a discard. Bone Shards requires payment before casting. These isolate sequence, dependence and cost using a familiar action.

The [Magic Comprehensive Rules](https://magic.wizards.com/en/rules) cover full payment and additional costs in 118.3, 118.8 and 601.2h, resolution costs in 118.12, and instruction order, targets and impossible actions in 608.2b–c and 609.3. Two differences are worth preserving in Aces High.

- In Magic, “if you do” checks choosing an optional payment or starting a mandatory payment during resolution. A replacement can change the actual event. For Aces High, keep the existing success check and name the actual result when prevention or replacement matters.
- Magic’s intervening “if” in 603.4 can check a trigger twice. Aces High checks the trigger once unless the card explicitly requests another check. Target legality has its own check in [§22](RULEBOOK.md#22-losing-a-target).

Wizards recommends comparing similar recent wording and testing different readings with players in [Nuts & Bolts 8](https://magic.wizards.com/en/news/making-magic/nuts-bolts-troubleshooting-2016-02-15). For each new card, ask a reader what happens when the first step fails, who pays, who chooses, which benefits remain and whether the Utility is spent. Compare those answers with the legal plays, preview and result.

## Keep every card worth a deck slot

Before adding a card, name the closest existing alternative. Give one ordinary turn where you would prefer the existing card and one where you would prefer the new card. Compare suit access, timing, legal targets, costs and outcomes. A sometimes-free bonus can still leave the original card without a purpose.

With one attacker, or when a shield is vital, **Rally** preserves the defense. With two allies and a shield to spare, **Thank You Note** could trade defense for offense and a draw. This is a decision the player can see in the wording.
