// Both sets share this registry. Each printing has one definition. Keys are used by
// deck recipes, the art registry and the deterministic duel engine.
// Keep each named rule addressable for the card face. The table, search and
// catalogue read the same rules as one continuous description.
export function namedRules(...rules){
  return {rules,passive:rules.map(r=>r.kind+' · '+r.text).join(' ')}
}
export const cards = {
  "M1": { key: "M1", name: "Classic Mari", suit: "♠♥", hp: 110,
    ...namedRules({kind:"Professor’s Privilege",text:"Once per turn while Active, your partner may use a Benched ally’s move. Your partner pays and acts, then may swap with that ally if unlocked."}),
    type: "Character", portrait: "M1", form: "A", themes: ["bench","focus"], legendary: true, trigger: "", lend: true, moves: [
    { cost: "♠", amount: 30, text: "", effect: "", kind: "Strike"},
    { cost: "♠♥", amount: 20, text: "Give your partner Empowered.", effect: "empower", kind: "Tag team"},
  ] },
  "L1": { key: "L1", name: "The High Roller", suit: "♠♥", hp: 110,
    ...namedRules({kind:"Call Your Shot",text:"Once in Prep 1 while Active, you may discard a card to mark target opposing Active. If that Character is knocked out this turn, draw two cards."}),
    type: "Character", trigger: "bet", legendary: true, themes: ["focus","shield"], moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Hedge Your Bets"},
    { cost: "♠♥", amount: 30, text: "+20 if the target has 50 HP or less.", effect: "finish", kind: "Cash Out"},
  ] },
  "S1": { key: "S1", name: "Runner", art: 1, suit: "♠", hp: 90, passive: "", type: "Character", themes: ["sweep","focus"], moves: [
    { cost: "♠", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♠☆", amount: 40, text: "", effect: "", kind: "Strike"},
    { cost: "♠☆", amount: 20, text: "Hit each opposing Active Character.", effect: "", kind: "Sweep", each: true},
  ] },
  "S2": { key: "S2", name: "Finisher", art: 2, suit: "♠", hp: 110, passive: "", type: "Character", themes: ["venom","focus"], moves: [
    { cost: "♠", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♠☆", amount: 30, text: "+20 if the target has 50 HP or less.", effect: "finish", kind: "Strike"},
    { cost: "♠☆", amount: 20, text: "Give the target Poisoned.", effect: "Poisoned", kind: "Venom"},
  ] },
  "S3": { key: "S3", name: "Duelist", art: 7, suit: "♠", hp: 110, passive: "", type: "Character", themes: ["focus","shield"], moves: [
    { cost: "♠", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♠♠", amount: 30, text: "+20 if this Character is at full HP.", effect: "full", kind: "Strike"},
  ] },
  "S4": { key: "S4", name: "Heavy Hitter", art: 6, suit: "♠", hp: 130, passive: "", type: "Character", themes: ["power","focus"], moves: [
    { cost: "♠♠", amount: 40, text: "", effect: "", kind: "Strike"},
    { cost: "♠♠☆", amount: 70, text: "To attack, discard one Ace from this Character.", effect: "spend", kind: "Strike"},
    { cost: "♠", amount: 10, text: "Hit the same target twice.", effect: "", kind: "One-two", hits: 2},
  ] },
  "S5": { key: "S5", name: "Daredevil", art: 9, suit: "♠", hp: 110, ...namedRules({kind:"Lucky break",text:"While Active, when a friendly Active takes recoil damage, you may draw a card."}), type: "Character", trigger: "recoilDraw", themes: ["risk","draw"], moves: [
    { cost: "♠", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♠♠", amount: 40, text: "This Character takes 10 recoil damage.", effect: "recoil", kind: "All in"},
  ] },
  "H1": { key: "H1", name: "Escort", art: 4, suit: "♥", hp: 120, ...namedRules({kind:"Second wind",text:"Once per turn while Active, when your partner recovers HP, you may give them Empowered."}), type: "Character", trigger: "onHeal", themes: ["heal","focus"], moves: [
    { cost: "♥", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♥☆", amount: 30, text: "Heal your partner for 10 HP.", effect: "restore", kind: "Strike"},
  ] },
  "H2": { key: "H2", name: "Medic", art: 10, suit: "♥", hp: 100, passive: "", type: "Character", themes: ["heal","shield"], moves: [
    { cost: "♥", kind: "Heal", text: "Heal target injured friendly Active Character for 30 HP."},
    { cost: "♥☆", kind: "Cleanse", text: "Target a friendly Active Character who is injured or has a negative condition. Heal them for 20 HP. Remove one negative condition from them if able."},
    { cost: "", kind: "Triage", text: "Heal your injured partner for 10 HP. This Character can’t use Triage on your next turn.", cooldown: 1},
  ] },
  "H3": { key: "H3", name: "Guard", art: 3, suit: "♥", hp: 120, ...namedRules({kind:"Taunt",text:"While this Character is Active, opposing single-target attacks must target them if able."}), type: "Character", taunt: true, themes: ["shield","bench"], moves: [
    { cost: "♥", kind: "Protect", text: "Give your partner Protected."},
    { cost: "♥♥", amount: 40, text: "", effect: "", kind: "Strike"},
  ] },
  "H4": { key: "H4", name: "Avenger", art: 5, suit: "♥", hp: 110, passive: "", type: "Character", themes: ["bench","recycle"], moves: [
    { cost: "♥", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♥☆", amount: 30, text: "+20 if your partner took damage from an attack during your opponent’s last turn.", effect: "answer", kind: "Strike"},
    { cost: "♥", kind: "Recall", text: "Once per duel, put one Character from your discard pile into an empty slot on your Bench.", once: true},
  ] },
  "H5": { key: "H5", name: "Warden", art: 8, suit: "♥", hp: 100, ...namedRules({kind:"Regenerating",text:"When you attach a second Ace of Hearts to this Active Character, they gain Regenerating. Moving an Ace doesn’t count."}), type: "Character", trigger: "regen", themes: ["shield","heal"], moves: [
    { cost: "♥", amount: 20, text: "", effect: "", kind: "Strike"},
    { cost: "♥♥", amount: 40, text: "Give your partner Protected.", effect: "protect", kind: "Strike"},
  ] },
  "E1": { key: "E1", name: "Refill", art: 0, text: "Draw two cards.", suit: "", type: "Utility", themes: ["draw"]},
  "E2": { key: "E2", name: "Recruit", art: 1, text: "Search your deck for a Character, reveal it and put it into your hand. Shuffle your deck.", suit: "", type: "Utility", themes: ["bench","focus"]},
  "E3": { key: "E3", name: "Rotate", art: 2, text: "Swap target unlocked friendly Active Character with target friendly Benched Character. This uses no action.", suit: "", type: "Utility", themes: ["swap"]},
  "EH1": { key: "EH1", name: "Patch up", art: 3, text: "Heal target injured friendly Active or Benched Character for 30 HP.", suit: "♥", type: "Utility", themes: ["heal"]},
  "ES1": { key: "ES1", name: "Rally", art: 4, text: "Give target friendly Active Character Empowered.", suit: "♠", type: "Utility", themes: ["power","focus","sweep"]},
  "EH2": { key: "EH2", name: "Cover", art: 5, text: "Give target friendly Active Character Protected. Remove one negative condition from them if able.", suit: "♥", type: "Utility", themes: ["shield","heal"]},
  "G1": { key: "G1", name: "Reserve pack", art: 6, text: "When an attack knocks out the wearer, draw two cards.", suit: "", type: "Equipment", trigger: "lastDraw", themes: ["draw","recycle"]},
  "G2": { key: "G2", name: "Padding", art: 7, text: "Prevent up to 20 damage from the next attack that hits the wearer. Then discard this Equipment.", suit: "", type: "Equipment", themes: ["shield"]},
  "GS1": { key: "GS1", name: "Bracer", art: 8, text: "The wearer deals 10 more attack damage while injured.", suit: "♠", type: "Equipment", themes: ["risk"]},
  "GS2": { key: "GS2", name: "Spikes", art: 9, text: "The wearer deals 10 more attack damage to Characters at full HP.", suit: "♠", type: "Equipment", themes: ["sweep"]},
  "GH1": { key: "GH1", name: "Bandage", art: 10, text: "At the end of your turn, if the wearer is Active, heal them for 10 HP.", suit: "♥", type: "Equipment", trigger: "bandage", themes: ["heal"]},
  "GH2": { key: "GH2", name: "First aid kit", art: 11, text: "When the wearer swaps onto your Bench, heal that Character for 30 HP. Discard this Equipment even if it moved.", suit: "♥", type: "Equipment", trigger: "aid", themes: ["swap","heal"]},
  "G3": { key: "G3", name: "Spark", text: "When you draw exactly one card from an effect while the wearer is Active, deal 10 damage to target opposing Active.", suit: "", type: "Equipment", trigger: "spark", themes: ["draw","sweep"]},
  "G4": { key: "G4", name: "Surge", text: "When you draw two or more cards at once from an effect while the wearer is Active, give the wearer Empowered.", suit: "", type: "Equipment", trigger: "surge", themes: ["draw","control"]},
  "G5": { key: "G5", name: "Second Chance", text: "If the wearer would be knocked out, instead discard this Equipment and leave the wearer at 10 HP.", suit: "", type: "Equipment", survive: 10, themes: ["risk","shield"]},
  "G6": { key: "G6", name: "Gloves", text: "Replace the wearer’s first move with Jab (☆, 20). Give the target Vulnerable.", suit: "", type: "Equipment", replace: { cost: "☆", amount: 20, text: "Give the target Vulnerable.", effect: "Vulnerable", kind: "Jab"}, themes: ["venom","focus"]},
  "E4": { key: "E4", name: "Crosswind", text: "Choose Weakened, Locked or Confused. Give target opposing Active Character that condition.", suit: "", type: "Utility", themes: ["control","venom"]},
  "E5": { key: "E5", name: "Wild shot", text: "Deal 20 damage to a random opposing Active Character. Discard the top card of your deck.", suit: "", type: "Utility", themes: ["risk","recycle"]},
  "M2": { key: "M2", name: "Office Mari", suit: "♥♦", hp: 130,
    ...namedRules({kind:"Paper Trail",text:"While Active, gain one File whenever Protected reduces attack damage to a friendly Active. Maximum three Files."}),
    type: "Character", portrait: "M2", form: "A", themes: ["shield","control","swap"], legendary: true, trigger: "file", moves: [
    { cost: "♥", kind: "Protect", text: "Give your partner Protected."},
    { cost: "♦", kind: "Red Tape", text: "Spend one File to swap target opposing Active with target opposing Benched Character. Give the new Active Vulnerable and your partner Empowered.", enemy: true, file: true, empower: true},
  ] },
  "M3": { key: "M3", name: "Dottore Mari, Superfan", suit: "♠♦", hp: 110, ...namedRules({kind:"He Noticed Me!!",text:"Once on your turn while Active, when you draw exactly one card from an effect, you may give target friendly Active Character Empowered."}), type: "Character", portrait: "M3", form: "A", themes: ["risk","venom","focus"], legendary: true, trigger: "photo", moves: [
    { cost: "♦", amount: 20, text: "Give the target Locked.", effect: "Locked", kind: "Wait, One More Photo!"},
    { cost: "♠☆", amount: 30, text: "Draw a card.", effect: "draw", kind: "Signed Copy"},
  ] },
  "M4": { key: "M4", name: "Mari, the Golden One", suit: "♠♣", hp: 130,
    ...namedRules({kind:"The Golden One",text:"You win when you have this card and all four different Golden limbs in hand at the same time."}),
    type: "Character", portrait: "M4", form: "A", themes: ["draw","shield","recycle"], legendary: true, golden: true, restricted: true, moves: [] },
  "M5": { key: "M5", name: "Safari Mari", suit: "♥♣", hp: 120,
    ...namedRules({kind:"Field notes",text:"Once on your turn while Active, when you play a Character from your hand onto your Bench, draw a card."}),
    type: "Character", portrait: "M5", form: "A", themes: ["bench","heal","draw"], legendary: true, trigger: "notes", moves: [
    { cost: "♣", amount: 30, text: "You may return one of your Benched Characters to your hand. If you do, discard their attachments.", effect: "trail", kind: "Trail Marker"},
    { cost: "♥♣", amount: 30, text: "+10 per distinct full Character name on your Bench, up to +30.", effect: "expedition", kind: "The Whole Expedition"},
  ] },
  "M6": { key: "M6", name: "Feral Raccoon Mari", suit: "♦♣", hp: 110, ...namedRules({kind:"Trash Panda",text:"Once on your turn while Active, when your Equipment goes from play to discard, you may return an Equipment card with a different name from your discard pile to your hand."}), type: "Character", portrait: "M6", form: "A", themes: ["gear","recycle","control"], legendary: true, trigger: "salvage", moves: [
    { cost: "♣", amount: 20, text: "Discard the top two cards of your deck.", effect: "dig", kind: "Dumpster Dive"},
    { cost: "♦♣", amount: 30, text: "If the target has a partner, you may discard one of your Equipment cards in play. If you do, deal 20 damage to that partner.", effect: "yeet", kind: "YEET!"},
  ] },
  "S6": { key: "S6", name: "Echo Announcer", suit: "♠", hp: 100, ...namedRules({kind:"The crowd goes wild",text:"When your partner deals damage to both opposing Actives with one attack, draw a card."}), type: "Character", themes: ["draw","sweep"], trigger: "crowd", legendary: false, moves: [
    { cost: "♠", amount: 20, text: "", effect: "", kind: "Live commentary"},
    { cost: "♠♠", amount: 30, text: "+10 per card you drew this turn, up to +30.", effect: "surge", kind: "Encore"},
  ] },
  "S7": { key: "S7", name: "Combo Breaker", suit: "♠", hp: 120, passive: "", type: "Character", themes: ["focus","power"], trigger: "", legendary: false, moves: [
    { cost: "♠", amount: 10, text: "", effect: "", kind: "Clash"},
    { cost: "♠☆", amount: 20, text: "+20 if your other Active slot has spent its action this turn.", effect: "second", kind: "Combo breaker"},
    { cost: "♠♠☆", amount: 80, text: "To attack, discard one Ace from this Character.", effect: "spend", kind: "Finishing blow"},
  ] },
  "S8": { key: "S8", name: "Aftershock", suit: "♠", hp: 100, passive: "", type: "Character", themes: ["risk","sweep"], trigger: "", legendary: false, moves: [
    { cost: "♠", amount: 30, text: "This Character takes 10 recoil damage.", effect: "recoil", kind: "Overdrive"},
    { cost: "♠♠", amount: 20, text: "Hit each opposing Active Character.", effect: "", kind: "Aftershock", each: true},
  ] },
  "S9": { key: "S9", name: "Music DJ", suit: "♠", hp: 100, passive: "", type: "Character", themes: ["draw","focus"], trigger: "", legendary: false, moves: [
    { cost: "♠", amount: 20, text: "Draw a card.", effect: "draw", kind: "Sound check"},
    { cost: "♠☆", amount: 40, text: "+20 if your other Active slot has spent its action this turn.", effect: "second", kind: "Drop the bass"},
  ] },
  "S10": { key: "S10", name: "Narrative Director", suit: "♠", hp: 110, passive: "", type: "Character", themes: ["power","focus","sweep"], trigger: "", legendary: false, moves: [
    { cost: "♠", amount: 20, text: "Give your partner Empowered.", effect: "empower", kind: "Action!"},
    { cost: "♠♠☆", amount: 30, text: "Hit each opposing Active Character.", effect: "", kind: "Final cut", each: true},
  ] },
  "H6": { key: "H6", name: "Memory Nag", suit: "♥", hp: 110,
    ...namedRules({kind:"You forgot someone",text:"When this Character is knocked out, return another Character of your choice from your discard pile to your hand."}),
    type: "Character", themes: ["recycle","heal"], trigger: "memory", legendary: false, moves: [
    { cost: "♥", kind: "Heal", text: "Heal target injured friendly Active Character for 30 HP."},
    { cost: "♥☆", amount: 20, text: "+10 per Character in your discard pile, up to +30.", effect: "memory", kind: "Ancient history"},
  ] },
  "H7": { key: "H7", name: "Relationship Tracker", suit: "♥", hp: 110, passive: "", type: "Character", themes: ["heal","focus"], trigger: "", legendary: false, moves: [
    { cost: "☆", amount: 20, text: "", effect: "", kind: "Hello"},
    { cost: "♥☆", amount: 30, text: "Heal each friendly Active Character for 10 HP.", effect: "bond", kind: "Heart to heart"},
  ] },
  "H8": { key: "H8", name: "Switchboard Siren", suit: "♥", hp: 110, passive: "", type: "Character", themes: ["swap","draw"], trigger: "", legendary: false, moves: [
    { cost: "♥", amount: 20, text: "Draw a card.", effect: "draw", kind: "Pick up"},
    { cost: "♥☆", amount: 40, text: "+20 if your team swapped this turn.", effect: "relayBonus", kind: "Call waiting"},
  ] },
  "H9": { key: "H9", name: "Keepsake Curator", suit: "♥", hp: 120, passive: "", type: "Character", themes: ["recycle","shield"], trigger: "", legendary: false, moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Hold on"},
    { cost: "♥♥", amount: 30, text: "Choose a Character in your discard pile and return it to your hand.", effect: "remember", kind: "Keepsake"},
  ] },
  "H10": { key: "H10", name: "The Mimic", suit: "♥", hp: 90, passive: "", type: "Character", themes: ["shield","heal"], trigger: "", legendary: false, moves: [
    { cost: "♥", amount: 30, text: "", effect: "", kind: "Wink"},
    { cost: "♥☆", amount: 30, text: "+20 if a friendly Character recovered HP this turn.", effect: "healthy", kind: "All smiles"},
  ] },
  "D1": { key: "D1", name: "Continuity Checker", suit: "♦", hp: 110, ...namedRules({kind:"Plot hole",text:"While Active, whenever an opposing Character swaps into an Active slot, give them Vulnerable."}), type: "Character", themes: ["swap","control","focus"], trigger: "plot", legendary: false, moves: [
    { cost: "♦", amount: 20, text: "", effect: "", kind: "Discrepancy"},
    { cost: "♦☆", amount: 30, text: "If the target survives, your opponent swaps it with a Benched Character of their choice if able.", effect: "retcon", kind: "Retcon"},
  ] },
  "D2": { key: "D2", name: "Prose Guardian", suit: "♦", hp: 120, passive: "", type: "Character", themes: ["control","mill"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 10, text: "Give the target Weakened.", effect: "Weakened", kind: "Copy edit"},
    { cost: "♦☆", amount: 40, text: "Discard the top three cards of your opponent’s deck.", effect: "mill", kind: "Cut for length", mill: 3},
  ] },
  "D3": { key: "D3", name: "Knowledge Router", suit: "♦", hp: 100, passive: "", type: "Character", themes: ["mill","draw"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 10, text: "Discard the top two cards of your opponent’s deck.", effect: "mill", kind: "Dead link", mill: 2},
    { cost: "♦♦", amount: 40, text: "Draw a card.", effect: "draw", kind: "Detour"},
  ] },
  "D4": { key: "D4", name: "Beholder", suit: "♦", hp: 100, passive: "", type: "Character", themes: ["venom","focus"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 10, text: "Give the target Vulnerable.", effect: "Vulnerable", kind: "Unblinking"},
    { cost: "♦☆", amount: 30, text: "+20 if the target has a negative condition.", effect: "punish", kind: "Open wound"},
  ] },
  "D5": { key: "D5", name: "Card Evolution Auditor", suit: "♦", hp: 110, passive: "", type: "Character", themes: ["gear","control"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 20, text: "Discard the target’s Equipment.", effect: "strip", kind: "Confiscate"},
    { cost: "♦♦", amount: 30, text: "Give the target Locked.", effect: "Locked", kind: "Under review"},
  ] },
  "D6": { key: "D6", name: "World State", text: "Discard the top three cards of your opponent’s deck. If their discard pile now has at least six cards, deal 10 damage to each opposing Active.", suit: "♦", type: "Utility", themes: ["mill","control"], trigger: ""},
  "D7": { key: "D7", name: "Test Subject Zero", suit: "♦", hp: 100, passive: "", type: "Character", themes: ["venom","risk"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 10, text: "Give the target Poisoned. If you have a partner, give them Poisoned too.", effect: "experiment", kind: "Test subject"},
    { cost: "♦☆", amount: 30, text: "+20 if the target has a negative condition.", effect: "punish", kind: "Readout"},
  ] },
  "D8": { key: "D8", name: "Character Tracker", suit: "♦", hp: 110, flavor: "The tracks were hers. They were an hour ahead of her.", passive: "", type: "Character", themes: ["venom","control"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 20, text: "Give the target Locked.", effect: "Locked", kind: "Tracking shot"},
    { cost: "♦☆", amount: 30, text: "Give the target Poisoned.", effect: "Poisoned", kind: "Slow burn"},
  ] },
  "D9": { key: "D9", name: "The Tallyman", suit: "♦", hp: 100, passive: "", type: "Character", themes: ["mill","focus"], trigger: "", legendary: false, moves: [
    { cost: "☆", amount: 20, text: "", effect: "", kind: "Tally"},
    { cost: "♦☆", amount: 30, text: "+20 if your opponent’s discard pile has at least six cards.", effect: "erode", kind: "Count down"},
  ] },
  "D10": { key: "D10", name: "Grandmaster", suit: "♦", hp: 120, passive: "", type: "Character", themes: ["swap","control"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 10, text: "Give the target Confused.", effect: "Confused", kind: "Fork"},
    { cost: "♦♦", amount: 30, text: "+30 if the target has no partner.", effect: "alone", kind: "Checkmate"},
  ] },
  "C1": { key: "C1", name: "Equipment Manager", suit: "♣", hp: 120, ...namedRules({kind:"Standard issue",text:"On a friendly swap, pass the outgoing ally’s Equipment to the incoming ally if they can legally equip it. Works from the Bench."}), type: "Character", themes: ["gear","swap","recycle"], trigger: "issue", legendary: false, moves: [
    { cost: "♣", amount: 20, text: "Choose an Equipment card in your discard pile and return it to your hand.", effect: "loot", kind: "Requisition"},
    { cost: "♣☆", amount: 30, text: "+10 per equipped friendly Character in play, up to +40.", effect: "equip", kind: "Fully equipped"},
  ] },
  "C2": { key: "C2", name: "Lorebook Keeper", suit: "♣", hp: 110, flavor: "Somewhere in the stacks is the first draft of you.", passive: "", type: "Character", themes: ["recycle","power"], trigger: "", legendary: false, moves: [
    { cost: "", kind: "Charge", text: "Attach one Ace of your choice from your discard pile to this Character."},
    { cost: "♣☆", amount: 20, text: "+10 per Ace attached to this Character, up to +30.", effect: "build", kind: "Deep lore"},
  ] },
  "C3": { key: "C3", name: "Capsule Smith", suit: "♣", hp: 100, passive: "", type: "Character", themes: ["gear","risk"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 30, text: "This Character takes 10 recoil damage.", effect: "recoil", kind: "Overheat"},
    { cost: "♣☆", amount: 40, text: "+20 if this Character has Equipment.", effect: "outfit", kind: "Masterwork"},
  ] },
  "C4": { key: "C4", name: "Inventory Tracker", suit: "♣", hp: 110, passive: "", type: "Character", themes: ["gear","draw"], trigger: "", legendary: false, moves: [
    { cost: "☆", amount: 20, text: "", effect: "", kind: "Stock check"},
    { cost: "♣☆", amount: 30, text: "+10 per equipped friendly Character in play, up to +40.", effect: "equip", kind: "Full pack"},
  ] },
  "C5": { key: "C5", name: "Cartographer", suit: "♣", hp: 110, passive: "", type: "Character", themes: ["bench","draw"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 10, text: "Draw a card.", effect: "draw", kind: "Survey"},
    { cost: "♣☆", amount: 30, text: "+10 per Character on your Bench, up to +30.", effect: "camp", kind: "New horizons"},
  ] },
  "C6": { key: "C6", name: "Quest Tracker", suit: "♣", hp: 120, passive: "", type: "Character", themes: ["power","focus"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 20, text: "", effect: "", kind: "Accept quest"},
    { cost: "♣♣", amount: 20, text: "+10 per Ace attached to this Character, up to +30.", effect: "build", kind: "Level up"},
  ] },
  "C7": { key: "C7", name: "Index Diver", suit: "♣", hp: 100, passive: "", type: "Character", themes: ["recycle","draw"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 20, text: "Choose an Ace in your discard pile and return it to your hand.", effect: "recycle", kind: "Index"},
    { cost: "♣☆", amount: 20, text: "+10 per card you drew this turn, up to +30.", effect: "surge", kind: "Full text"},
  ] },
  "C8": { key: "C8", name: "Scenery Giant", suit: "♣", hp: 120, passive: "", type: "Character", themes: ["bench","power"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 20, text: "", effect: "", kind: "Set the scene"},
    { cost: "♣☆", amount: 40, text: "+10 per Character on your Bench, up to +30.", effect: "camp", kind: "Panorama"},
  ] },
  "C9": { key: "C9", name: "Illustrator", suit: "♣", hp: 110, passive: "", type: "Character", themes: ["gear","bench"], trigger: "", legendary: false, moves: [
    { cost: "☆", amount: 20, text: "", effect: "", kind: "Sketch"},
    { cost: "♣☆", amount: 40, text: "Choose an Equipment card in your discard pile and return it to your hand.", effect: "loot", kind: "Restoration"},
  ] },
  "C10": { key: "C10", name: "Storyboard", text: "Play only if your deck has cards. Look at its top three cards. Put one into your hand and the rest on the bottom in their original order.", suit: "♣", type: "Utility", themes: ["draw","focus"], trigger: ""},
  "B2": { key: "B2", name: "Rush Hour Regular", suit: "♥♦", hp: 110, passive: "", type: "Character", themes: ["shield","control"], trigger: "", legendary: false, moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Work from home"},
    { cost: "♥♦", amount: 40, text: "Give the target Weakened.", effect: "Weakened", kind: "Rush hour"},
  ] },
  "B3": { key: "B3", name: "Noodle", suit: "♠♦", hp: 110, flavor: "“Mild,” said the waiter, backing away.", passive: "", type: "Character", themes: ["venom","sweep","draw"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 20, text: "Give the target Poisoned.", effect: "Poisoned", kind: "Hot take"},
    { cost: "♠♦", amount: 20, text: "Hit each opposing Active Character. +10 to each if any friendly Active has a negative condition.", effect: "viral", kind: "Going viral", each: true},
  ] },
  "B4": { key: "B4", name: "Pool Shark", suit: "♠♣", hp: 120, passive: "", type: "Character", themes: ["power","recycle"], trigger: "", legendary: false, moves: [
    { cost: "♣", amount: 30, text: "Choose an Ace in your discard pile and return it to your hand.", effect: "recycle", kind: "Chalk up"},
    { cost: "♠♣", amount: 60, text: "To attack, discard one Ace from this Character.", effect: "spend", kind: "Break shot"},
  ] },
  "B5": { key: "B5", name: "Choose Your Path", text: "Choose one. Draw two cards or heal each friendly Active Character for 20 HP.", suit: "", type: "Utility", themes: ["bench","heal"], trigger: ""},
  "B6": { key: "B6", name: "Plug-in Poltergeist", suit: "♦♣", hp: 100, flavor: "“I uninstalled it twice. Now there are three.”", passive: "", type: "Character", themes: ["gear","mill"], trigger: "", legendary: false, moves: [
    { cost: "♦", amount: 20, text: "Discard the top three cards of your opponent’s deck.", effect: "mill", kind: "Broken embed", mill: 3},
    { cost: "♦♣", amount: 40, text: "+10 per equipped friendly Character in play, up to +40.", effect: "equip", kind: "Plug and play"},
  ] },
  "E6": { key: "E6", name: "Context Window", text: "Search your deck for a basic Ace, reveal it and put it into your hand. Shuffle your deck.", suit: "", type: "Utility", themes: ["draw","power"]},
  "E7": { key: "E7", name: "Regenerate", text: "Play only if your discard pile contains Equipment. Return one Equipment card from it to your hand. Draw a card.", suit: "", type: "Utility", themes: ["recycle","gear"]},
  "E8": { key: "E8", name: "New Chat", text: "Play only if your Bench has an empty slot. Draw a card for each empty slot on your Bench.", suit: "", type: "Utility", themes: ["draw","bench"]},
  "ES2": { key: "ES2", name: "Push Story", text: "Deal 10 damage to each opposing Active Character.", suit: "♠", type: "Utility", themes: ["sweep","focus"]},
  "ES3": { key: "ES3", name: "Overclock", text: "Give target friendly Active Character Empowered. Deal 10 damage to them.", suit: "♠", type: "Utility", themes: ["risk","power"]},
  "ES4": { key: "ES4", name: "Hot Streak", text: "Draw two cards. If any friendly Character in play is injured, draw three instead.", suit: "♠", type: "Utility", themes: ["draw","risk"]},
  "ES5": { key: "ES5", name: "Cliffhanger", text: "Deal 20 damage to target opposing Active Character with 50 HP or less.", suit: "♠", type: "Utility", themes: ["focus","venom"]},
  "EH3": { key: "EH3", name: "Comfort Chat", text: "Heal each friendly Active and Benched Character for 10 HP.", suit: "♥", type: "Utility", themes: ["heal","bench"]},
  "EH4": { key: "EH4", name: "Long-Term Memory", text: "Play only if your discard pile contains a Character. Return one Character from it to your hand.", suit: "♥", type: "Utility", themes: ["recycle","bench"]},
  "EH5": { key: "EH5", name: "Sleep Mode", text: "Give target friendly Active Character Regenerating.", suit: "♥", type: "Utility", themes: ["heal","shield"]},
  "ED1": { key: "ED1", name: "Delete Message", text: "Play only if your opponent has a card in hand. They discard one at random.", suit: "♦", type: "Utility", themes: ["control","mill"]},
  "ED2": { key: "ED2", name: "Lost Context", text: "Discard the top four cards of your opponent’s deck.", suit: "♦", type: "Utility", themes: ["mill","control"], mill: 4},
  "ED3": { key: "ED3", name: "Uninstall", text: "Discard target Equipment on an opposing Active or Benched Character.", suit: "♦", type: "Utility", themes: ["gear","control"]},
  "ED4": { key: "ED4", name: "Spoiler", text: "Give target opposing Active Character Vulnerable.", suit: "♦", type: "Utility", themes: ["venom","focus"]},
  "ED5": { key: "ED5", name: "Volunteer Application", text: "Give target friendly Active Character Poisoned. Search your deck for a basic Ace, reveal it and put it into your hand. Shuffle your deck.", suit: "♦", type: "Utility", themes: ["risk","venom"]},
  "EC1": { key: "EC1", name: "Restore Backup", text: "Attach one Ace from your discard pile to target friendly Benched Character. This is an extra attachment.", suit: "♣", type: "Utility", themes: ["power","recycle"]},
  "EC2": { key: "EC2", name: "Asset Library", text: "Search your deck for an Equipment card, reveal it and put it into your hand. Shuffle your deck.", suit: "♣", type: "Utility", themes: ["gear","draw"]},
  "EC3": { key: "EC3", name: "Adventure Log", text: "Play only if you have a Benched Character. Draw a card for each Character on your Bench.", suit: "♣", type: "Utility", themes: ["bench","draw"]},
  "EC4": { key: "EC4", name: "Cache", text: "Discard the top three cards of your deck. Then return one Ace of your choice from your discard pile to your hand if able.", suit: "♣", type: "Utility", themes: ["power","recycle"]},
  "EC5": { key: "EC5", name: "Workshop", text: "Play only if your discard pile contains Equipment. Return two Equipment cards from it to your hand, or one if there’s only one.", suit: "♣", type: "Utility", themes: ["gear","recycle"]},
  "G7": { key: "G7", name: "Bookmark", text: "When the wearer is knocked out, return one of their attached Aces of your choice to your hand.", suit: "", type: "Equipment", themes: ["recycle","bench"], trigger: "bookmark"},
  "G8": { key: "G8", name: "Typing Indicator", text: "When the wearer swaps onto your Bench, draw two cards. Discard this Equipment even if it moved.", suit: "", type: "Equipment", themes: ["draw","swap"], trigger: "typing"},
  "GS3": { key: "GS3", name: "Crit Die", text: "The wearer deals 10 more attack damage if your other Active slot has spent its action this turn.", suit: "♠", type: "Equipment", themes: ["risk","focus"]},
  "GH3": { key: "GH3", name: "Friendship Pin", text: "While the wearer is Active, their partner takes 10 less damage from each hit of an attack.", suit: "♥", type: "Equipment", themes: ["shield","focus"]},
  "GD1": { key: "GD1", name: "Red Pen", text: "The wearer deals 10 more attack damage to Characters with a negative condition.", suit: "♦", type: "Equipment", themes: ["venom","focus"]},
  "GD2": { key: "GD2", name: "Mute Button", text: "When the wearer is knocked out, give each opposing Active Character Weakened.", suit: "♦", type: "Equipment", themes: ["control","swap"], trigger: "mute"},
  "GD3": { key: "GD3", name: "Shredder", text: "When an attack knocks out the wearer, discard the top four cards of your opponent’s deck.", suit: "♦", type: "Equipment", themes: ["mill","control"], trigger: "shred"},
  "GC1": { key: "GC1", name: "Power Supply", text: "The wearer deals 20 more attack damage while they have at least three Aces attached.", suit: "♣", type: "Equipment", themes: ["power","recycle"]},
  "GC2": { key: "GC2", name: "Tool Belt", text: "The wearer deals 20 more attack damage if another friendly Character in play has Equipment.", suit: "♣", type: "Equipment", themes: ["gear","bench"], bonus: 20},
  "GC3": { key: "GC3", name: "Offline Cache", text: "When you play this Equipment, draw a card.", suit: "♣", type: "Equipment", themes: ["draw","gear"], trigger: "cache"},
  "♠": { key: "♠", name: "Ace of Spades", type: "Ace", suit: "♠", text: "Attach this Ace to target friendly Active or Benched Character. It pays for one ♠ or ☆. It stays attached unless an effect says otherwise."},
  "♥": { key: "♥", name: "Ace of Hearts", type: "Ace", suit: "♥", text: "Attach this Ace to target friendly Active or Benched Character. It pays for one ♥ or ☆. It stays attached unless an effect says otherwise."},
  "♦": { key: "♦", name: "Ace of Diamonds", type: "Ace", suit: "♦", text: "Attach this Ace to target friendly Active or Benched Character. It pays for one ♦ or ☆. It stays attached unless an effect says otherwise."},
  "♣": { key: "♣", name: "Ace of Clubs", type: "Ace", suit: "♣", text: "Attach this Ace to target friendly Active or Benched Character. It pays for one ♣ or ☆. It stays attached unless an effect says otherwise."},
  "M1B": { key: "M1B", name: "Classic Mari, Risk Taker", suit: "♠♥", hp: 90, ...namedRules({kind:"Live and Learn",text:"While Active, when a friendly Active takes recoil damage, give the other friendly Active Empowered."}), type: "Character", portrait: "M1", form: "B", themes: ["bench","focus"], legendary: true, trigger: "learn", moves: [
    { cost: "♠", amount: 30, text: "This Character takes 10 recoil damage.", effect: "recoil", kind: "Extra Credit"},
    { cost: "♠♥", amount: 30, text: "Heal each friendly Active Character for 10 HP.", effect: "bond", kind: "Study Break"},
  ] },
  "M1C": { key: "M1C", name: "Classic Mari, Class Captain", suit: "♠♥", hp: 100,
    ...namedRules({kind:"Team Spirit",text:"While Active, your partner deals 20 more attack damage if they have Protected."}),
    type: "Character", portrait: "M1", form: "C", themes: ["bench","focus"], legendary: true, trigger: "team", moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Cover Me"},
    { cost: "♠♥", amount: 30, text: "+20 if your other Active slot has spent its action this turn.", effect: "second", kind: "Final Exam"},
  ] },
  "M2B": { key: "M2B", name: "Office Mari, Archivist", suit: "♥♦", hp: 100, ...namedRules({kind:"Paper Shredder",text:"While Active, whenever Protected reduces attack damage to a friendly Active, discard the top two cards of your opponent’s deck."}), type: "Character", portrait: "M2", form: "B", themes: ["shield","control","swap"], legendary: true, trigger: "shred", moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Classified"},
    { cost: "♥♦", amount: 30, text: "+20 if your opponent’s discard pile has at least six cards.", effect: "erode", kind: "Audit"},
  ] },
  "M2C": { key: "M2C", name: "Office Mari, Shift Lead", suit: "♥♦", hp: 110, ...namedRules({kind:"Paid Leave",text:"While Active, when Protected reduces attack damage to your partner, heal that Character for 20 HP if they survive."}), type: "Character", portrait: "M2", form: "C", themes: ["shield","control","swap"], legendary: true, trigger: "leave", moves: [
    { cost: "♥", amount: 20, text: "Give your partner Protected.", effect: "protect", kind: "Clock In"},
    { cost: "♥♦", amount: 40, text: "If the target survives, your opponent swaps it with a Benched Character of their choice if able.", effect: "retcon", kind: "Shift Change"},
  ] },
  "RQ": { key: "RQ", name: "Dr. Quill", suit: "♦♠", hp: 120, ...namedRules({kind:"Research Notes",text:"Once on your turn while Active, when you give an opposing Active a new negative condition, draw a card."}), type: "Character", legendary: true, trigger: "research", themes: ["control","draw"], moves: [
    { cost: "♦", amount: 10, text: "Give the target Weakened.", effect: "Weakened", kind: "Controlled Trial"},
    { cost: "♠♦", amount: 30, text: "Copy one negative condition of your choice from the target to their partner if able.", effect: "repeat", kind: "Repeat Experiment"},
  ] },
  "M3B": { key: "M3B", name: "Dottore Mari, Fan Club President", suit: "♠♦", hp: 110, ...namedRules({kind:"Encore!",text:"Once on your turn while Active, when you draw two or more cards at once from an effect, give your partner Empowered."}), type: "Character", portrait: "M3", form: "B", themes: ["risk","venom","focus"], legendary: true, trigger: "encore", moves: [
    { cost: "♠", amount: 20, text: "Draw a card.", effect: "draw", kind: "Fan Mail"},
    { cost: "♠♦", amount: 30, text: "+10 per card you drew this turn, up to +30.", effect: "surge", kind: "Standing Ovation"},
  ] },
  "M3C": { key: "M3C", name: "Dottore Mari, Hype Squad", suit: "♠♦", hp: 110, ...namedRules({kind:"It’s Catching!",text:"Once per turn while Active, when this Character gains a new negative condition, draw a card."}), type: "Character", portrait: "M3", form: "C", themes: ["risk","venom","focus"], legendary: true, trigger: "fan", moves: [
    { cost: "♠", amount: 20, text: "+20 if this Character has a negative condition.", effect: "afflicted", kind: "Caught the Bug"},
    { cost: "♠♦", amount: 40, text: "If this Character has a negative condition, move one of your choice from them to the target.", effect: "share", kind: "Everyone Needs to Know"},
  ] },
  "LA": { key: "LA", name: "Left Arm of the Golden One", suit: "♠", hp: 60, ...namedRules({kind:"The Golden One",text:"You win when you have Mari, the Golden One and all four different Golden limbs in hand at the same time."}), type: "Character", golden: true, limb: true, themes: [], restricted: true, moves: [
    { cost: "☆", amount: 10, text: "", effect: "", kind: "Nudge"},
  ] },
  "RA": { key: "RA", name: "Right Arm of the Golden One", suit: "♠", hp: 60, ...namedRules({kind:"The Golden One",text:"You win when you have Mari, the Golden One and all four different Golden limbs in hand at the same time."}), type: "Character", golden: true, limb: true, themes: [], restricted: true, moves: [
    { cost: "☆", amount: 10, text: "", effect: "", kind: "Nudge"},
  ] },
  "LL": { key: "LL", name: "Left Leg of the Golden One", suit: "♣", hp: 60, ...namedRules({kind:"The Golden One",text:"You win when you have Mari, the Golden One and all four different Golden limbs in hand at the same time."}), type: "Character", golden: true, limb: true, themes: [], restricted: true, moves: [
    { cost: "☆", amount: 10, text: "", effect: "", kind: "Nudge"},
  ] },
  "RL": { key: "RL", name: "Right Leg of the Golden One", suit: "♣", hp: 60, ...namedRules({kind:"The Golden One",text:"You win when you have Mari, the Golden One and all four different Golden limbs in hand at the same time."}), type: "Character", golden: true, limb: true, themes: [], restricted: true, moves: [
    { cost: "☆", amount: 10, text: "", effect: "", kind: "Nudge"},
  ] },
  "PX": { key: "PX", name: "Prize Exchange", text: "Look at your Prizes. You may exchange one for a card in your hand. Either way, shuffle your Prizes face down.", suit: "", type: "Utility", themes: ["draw"]},
  "M4B": { key: "M4B", name: "Golden Mari, Powerlifter", suit: "♠♣", hp: 130, ...namedRules({kind:"Spotter",text:"Once on your turn while Active, when your partner discards an Ace to attack, you may attach that Ace to this Character."}), type: "Character", portrait: "M4", form: "B", themes: ["power","risk","recycle"], legendary: true, trigger: "lift", moves: [
    { cost: "☆", amount: 20, text: "", effect: "", kind: "Warm-up"},
    { cost: "♠♣☆", amount: 70, text: "To attack, discard one Ace from this Character.", effect: "spend", kind: "Personal Best"},
  ] },
  "M4C": { key: "M4C", name: "Golden Mari, Gym Leader", suit: "♠♣", hp: 120, ...namedRules({kind:"Training Partner",text:"While this Character is Active, your partner deals 10 more attack damage if this Character has two Aces attached, or 20 more if it has three or more."}), type: "Character", portrait: "M4", form: "C", themes: ["power","risk","gear"], legendary: true, trigger: "training", moves: [
    { cost: "♠", amount: 30, text: "This Character takes 10 recoil damage.", effect: "recoil", kind: "Heavy Set"},
    { cost: "♠♣", amount: 40, text: "+20 if this Character has Equipment.", effect: "outfit", kind: "Max Out"},
  ] },
  "M5B": { key: "M5B", name: "Safari Mari, Field Medic", suit: "♥♣", hp: 120, ...namedRules({kind:"First Response",text:"Once per turn while Active, when your partner recovers HP, you may give them Empowered."}), type: "Character", portrait: "M5", form: "B", themes: ["bench","heal","draw"], legendary: true, trigger: "onHeal", moves: [
    { cost: "♥", kind: "Heal", text: "Heal target injured friendly Active Character for 30 HP."},
    { cost: "♥♣", amount: 40, text: "+20 if a friendly Character recovered HP this turn.", effect: "healthy", kind: "Clean Bill"},
  ] },
  "M5C": { key: "M5C", name: "Safari Mari, Guide", suit: "♥♣", hp: 120, ...namedRules({kind:"Trail Guide",text:"Once per turn, even from the Bench, when your team swaps, you may move one Ace from the outgoing Character to the incoming one."}), type: "Character", portrait: "M5", form: "C", themes: ["bench","heal","draw"], legendary: true, trigger: "relay", moves: [
    { cost: "♣", amount: 20, text: "Choose an Equipment card in your discard pile and return it to your hand.", effect: "loot", kind: "Lost and Found"},
    { cost: "♥♣", amount: 40, text: "+20 if your team swapped this turn.", effect: "relayBonus", kind: "Home Stretch"},
  ] },
  "M6B": { key: "M6B", name: "Feral Mari, Bin Raider", suit: "♦♣", hp: 110, ...namedRules({kind:"Junk Heap",text:"While Active, this Character deals 10 more attack damage per Equipment card in your discard pile, up to +30."}), type: "Character", portrait: "M6", form: "B", themes: ["gear","recycle","control"], legendary: true, trigger: "trash", moves: [
    { cost: "♦", amount: 10, text: "Discard the top three cards of your opponent’s deck.", effect: "mill", kind: "Bin Raid", mill: 3},
    { cost: "♦♣", amount: 40, text: "Discard the target’s Equipment.", effect: "strip", kind: "Mine Now!"},
  ] },
  "M6C": { key: "M6C", name: "Feral Mari, Magpie", suit: "♦♣", hp: 110, ...namedRules({kind:"Finders Keepers",text:"Once on your turn while Active, when you play Equipment on a Benched ally, draw a card."}), type: "Character", portrait: "M6", form: "C", themes: ["gear","recycle","control"], legendary: true, trigger: "shiny", moves: [
    { cost: "♣", amount: 20, text: "", effect: "", kind: "Shiny!"},
    { cost: "♦♣", amount: 30, text: "+10 per equipped friendly Character in play, up to +40.", effect: "equip", kind: "Hoard"},
  ] },
  "EC6": { key: "EC6", name: "Knowledge Retrieval", text: "Play only if your discard pile contains an Ace. Return one Ace from it to your hand. Draw a card.", suit: "♣", type: "Utility", themes: ["recycle","draw"], trigger: ""},
  "GS4": { key: "GS4", name: "Haptic Feedback", text: "When the wearer takes recoil damage, deal 10 damage to each opposing Active Character.", suit: "♠", type: "Equipment", themes: ["risk","sweep"], trigger: "haptic"},
  "GC4": { key: "GC4", name: "Immersive HTML", text: "When the wearer swaps into an Active slot, give them Protected.", suit: "♣", type: "Equipment", themes: ["gear","swap"], trigger: "embed"},
}
