# Aces High | Starter and opponent activation audit

The starter now includes two Surges. The 20 official opponents and the lesson lists keep their existing cards.

The in-game bot played both sides of 6,840 duels. Each pairing used seeds 1, 3, …, 19 with both starting orders. The 20 opponents played one another. The two starters each faced the same 19 opponents, excluding The High Roller. Trial decks kept the same shuffle seat as their original. Small win-rate differences need a larger sample.

## Call Your Shot

| Starter | First wins | Second wins | Win rate | Equips | Triggers | Games with a trigger |
|---|---|---|---|---|---|---|
| Spark | 85/190 | 80/190 | 43.4% | 390 | 0 | 0/380 |
| Surge | 89/190 | 86/190 | 46.1% | 389 | 200 | 99/380 |

Refill and Call Your Shot each draw two cards in one instruction. Surge gives its Active wearer Empowered for +20 on the next attack. Neither searching nor the normal turn draw triggers Spark. A nearly empty deck could shorten a two-card draw to one. The audit treats that as an edge case.

## Official decks

The checks look for usable providers, payable moves, compatible suits, correct actors and distinct cards where the rules require them. Missing means no regular route in that deck. Thin means only one or two supporting copies for an effect that needs another card. Conditional marks optional bonuses and conditions the opponent could supply. A dash means no such flag. The last column shows games with an effect out of games in which the bot played that card. It flags rates below 10% for review.

| Opponent | Going first | Going second | Win rate | Support concerns | Below 10% |
|---|---|---|---|---|---|
| L1 · Double or nothing · The High Roller | 104/190 | 103/190 | 54.5% | — | — |
| F19 · On the air · Narrative Director, Final Cut | 88/190 | 86/190 | 45.8% | Noodle (afflict a friendly Character, 2 sources, thin) | — |
| F20 · Living archive · Lorebook Keeper, Living Archive | 111/190 | 91/190 | 53.2% | — | — |
| F22 · Night shift · Switchboard Siren, On Call | 82/190 | 63/190 | 38.2% | — | — |
| F24 · Gather round · Relationship Tracker, Kindred Spirits | 97/190 | 95/190 | 50.5% | — | — |
| F26 · Spare parts · Quartermaster, Fully Equipped | 119/190 | 106/190 | 59.2% | — | — |
| M1A · Borrowed thunder · Classic Mari | 100/190 | 98/190 | 52.1% | — | Echo Announcer 7/127 |
| M1B · Cover the class · Classic Mari, Class Captain | 104/190 | 108/190 | 55.8% | — | Typing Indicator 12/156 |
| M2A · Paper trail · Office Mari | 92/190 | 79/190 | 45.0% | — | — |
| M2B · Records department · Office Mari, Archivist | 88/190 | 81/190 | 44.5% | Surge (draw two or more, 0 sources, missing) | Surge 0/122 |
| M3A · Dynamic Duo · Dottore Mari, Superfan | 93/190 | 87/190 | 47.4% | Echo Announcer (partner hits both Actives, 2 sources, thin) | Echo Announcer 1/258 |
| M3B · Going viral · Dottore Mari, Hype Squad | 91/190 | 92/190 | 48.2% | — | — |
| M4A · The Golden One · Mari, the Golden One | 80/190 | 93/190 | 45.5% | — | — |
| M4B · Backspin · Golden Mari, Powerlifter | 119/190 | 107/190 | 59.5% | — | Personal Trainer 3/128 · Lifting Straps 11/140 |
| M5A · Full party · Safari Mari | 106/190 | 81/190 | 49.2% | — | — |
| M5B · The long way home · Safari Mari, Guide | 95/190 | 75/190 | 44.7% | — | — |
| M6A · Trash to treasure · Feral Raccoon Mari | 83/190 | 88/190 | 45.0% | — | Equipment Manager 21/265 |
| M6B · Shiny things · Feral Mari, Magpie | 90/190 | 79/190 | 44.5% | — | Equipment Manager 9/272 |
| M7A · Countdown to Midnight · Party Mari | 114/190 | 106/190 | 57.9% | Enthusiastic Extra (afflict a friendly Character, 0 sources, conditional) · Enthusiastic Extra (afflict an opponent, 0 sources, conditional) | — |
| M7B · Five More Minutes · After-Party Mari | 112/190 | 110/190 | 58.4% | — | — |

## Candidate swaps for review

| Opponent | Trial only | Current wins | Trial wins | Trial win rate | Relevant effect |
|---|---|---|---|---|---|
| M2B | 1 × Surge → Spark | 169 | 173/380 | 45.5% | Spark 63/122 |
| M2B | 1 × Surge → Reserve pack | 169 | 174/380 | 45.8% | Reserve pack 78/122 |
| M3A | 2 × Echo Announcer → Noodle | 180 | 192/380 | 50.5% | Echo Announcer 1/147 |
| M3A | 2 × Echo Announcer → Opening Act | 180 | 188/380 | 49.5% | Echo Announcer 0/146 |
| M3A | 3 × Echo Announcer → Music DJ | 180 | 193/380 | 50.8% | Dottore Mari, Superfan 313/347 |
| M7A | 1 × Enthusiastic Extra → Opening Act | 220 | 238/380 | 62.6% | Party Mari 346/363 |

**Office Mari B.** Her list has no multi-card draw. Spark works with Knowledge Router, Paper Chase and Carbon Copy. Reserve pack offers a slightly different play pattern, drawing after the wearer falls to an attack. Both swaps keep her suit balance.

**Dottore Mari A.** Her two ordinary Narrative Directors each need three Aces to hit both Actives. Echo Announcer contributed 575 moves and drew 1 extra card. Music DJ draws for one Spade and can finish a turn with Drop the bass. In the three-copy trial, Mari’s ability fired in 313 games versus 299 before.

**Party Mari A.** Enthusiastic Extra has useful base attacks. Its status bonuses came up in 10 of 90 games with the card in play. Swapping it for Opening Act pushed this already strong deck higher.

**Other low counts.** Echo Announcer needs a specific partner in the other Active slot. Typing Indicator and Equipment Manager need swaps with Equipment in the right place. Personal Trainer and Lifting Straps need Aces on a particular Active. These counts reflect bot decisions as well as deck construction.

## Practice decks

| Loaner | Support concerns |
|---|---|
| Professor’s Privilege | — |
| Call Your Shot | Spark (draw exactly one, 0 sources, missing) |
| Instructor | — |

The Call Your Shot lesson uses its own fixed deal and still has two Sparks. It shares the old starter’s problem. The practice check inspects the lists only.

## Generated decks

| Pool | Drafts | Missing before | Missing after | Thin before | Thin after | Unique after | Variants checked | Variants with gaps |
|---|---|---|---|---|---|---|---|---|
| Official leaders | 800 | 54 | 0 | 59 | 0 | 800 | 773 | 0 |
| Guest · crowd | 40 | 1 | 0 | 5 | 0 | 40 | 36 | 0 |
| Guest · lift | 40 | 4 | 0 | 9 | 0 | 40 | 30 | 0 |
| Guest · shared | 40 | 3 | 0 | 7 | 0 | 40 | 34 | 0 |

Forty seeds per lead. The audit compares each raw draft to its revised list. Missing and thin can overlap. The thin check here covers triggered abilities and worn Equipment. The first four seeds per lead also exercise alternate support and combat lists. Three synthetic guest leaders test partner attacks that hit both foes, partner Ace spending and healing both Actives together. The generator gives no special treatment to their names. Playtesting still determines how often a combo comes together.

### Balance check on changed drafts

The generator adjusted 105 of 800 official-leader drafts. In 1,680 additional games, each changed draft faced four opponents on identical deals in both starting orders before and after the adjustment. This small sample covers only the drafts that needed work. The background generator still playtests candidates against the full field before accepting them.

| Version | Going first | Going second | Wins | Win rate |
|---|---|---|---|---|
| before | 173/420 | 187/420 | 360/840 | 42.9% |
| after | 171/420 | 176/420 | 347/840 | 41.3% |

## Effect counts

Each fraction counts games with at least one activation over games where the card entered play, including opening Characters. The simulation counts trigger resolutions, replacement moves, special actions, Padding consumption and attack bonuses or reductions. It counts a trigger even if a later step has no effect. Forced targeting has no separate activation event. Golden Mari won by assembly in 168 games.

| Deck | Character abilities | Equipment |
|---|---|---|
| starter | The High Roller 174/322 · Escort 35/230 | Padding 148/262 · Spikes 107/162 · Bandage 181/272 · Surge 99/271 |
| L1 | The High Roller 141/332 | Stage Hook 218/274 · Signal Lamp 212/319 · Padding 87/134 · Bandage 164/208 |
| F19 | Narrative Director, Final Cut 56/297 | Hand Mirror 181/236 · Photo Finish 122/241 · Spark 119/241 |
| F20 | Lorebook Keeper, Living Archive 214/366 | Bracer 268/342 · Gloves 206/228 · Spark 101/285 |
| F22 | Switchboard Siren, On Call 107/352 · Warden 26/148 | Reserve pack 239/339 · Bandage 158/238 · Red Pen 101/215 |
| F24 | Relationship Tracker, Kindred Spirits 39/347 | Surge 91/277 · Second Chance 170/248 · Gloves 238/266 · Spark 81/290 |
| F26 | Quartermaster, Fully Equipped 122/331 · Equipment Manager 45/264 | Supply Apron 135/221 · Offline Cache 355/355 · Tool Belt 180/238 |
| M1A | Classic Mari 229/345 · Echo Announcer 7/127 · Daredevil 99/185 | Spark 183/271 · Spikes 139/170 · Haptic Feedback 61/180 · Reserve pack 65/123 · Lecture Notes 112/209 |
| M1B | Classic Mari, Class Captain 246/324 · Warden 185/250 · Escort 34/92 | Typing Indicator 12/156 · Class Ring 62/136 · Padding 115/174 · Reserve pack 75/134 · Captain’s Badge 23/134 |
| M2A | Office Mari 210/319 · Warden 121/250 · Continuity Checker 89/159 · Shift Coordinator 15/141 | Bandage 153/208 · Friendship Pin 42/202 · Desk Calendar 99/166 · Padding 77/113 |
| M2B | Office Mari, Archivist 179/334 · Warden 143/263 | Shredder 51/137 · Swivel Chair 11/68 · Surge 0/122 · Mute Button 126/231 · Hole Punch 88/140 · Rubber Stamp 77/102 |
| M3A | Dottore Mari, Superfan 299/338 · Dr. Quill 280/322 · Echo Announcer 1/258 | Reserve pack 157/262 · Bookmark 105/205 · Concert Mic 73/160 · Typing Indicator 63/176 · Souvenir Pen 152/210 |
| M3B | Dottore Mari, Hype Squad 258/352 · Daredevil 165/254 · Lab Acrobat 35/73 | Bracer 140/192 · Spring Shoes 88/113 · Second Chance 93/164 · Crit Die 209/238 · Heart Sticker 39/130 |
| M4A | Memory Nag 92/320 | Offline Cache 266/266 · Reserve pack 230/303 · Reading Glasses 122/151 |
| M4B | Golden Mari, Powerlifter 182/363 · Personal Trainer 3/128 · Equipment Manager 24/148 | Power Supply 37/227 · Reserve pack 77/141 · Lifting Straps 11/140 · Bookmark 77/145 · Trick Cue 135/182 |
| M5A | Safari Mari 308/349 · Trail Nurse 47/112 | Offline Cache 250/250 · First Aid Pouch 94/167 · Tool Belt 201/284 · Reserve pack 92/187 · Field Binoculars 106/220 |
| M5B | Safari Mari, Guide 142/360 · Equipment Manager 32/236 | Offline Cache 134/134 · Immersive HTML 38/213 · Walking Stick 32/117 · Travel Journal 140/173 · Padding 153/261 |
| M6A | Feral Raccoon Mari 55/348 · Equipment Manager 21/265 | Padding 157/277 · Garden Rake 43/82 · Tool Belt 218/258 · Offline Cache 245/245 · Bottle Opener 74/151 |
| M6B | Feral Mari, Magpie 219/351 · Scrap Dealer 28/191 · Equipment Manager 9/272 | Padding 192/304 · Offline Cache 225/225 · Tool Belt 115/186 · Silver Spoon 86/166 · Price Tag 63/101 |
| M7A | Party Mari 345/362 · Escort 48/310 | Spark 76/218 · Light Stick 51/173 · Second Chance 117/232 · Friendship Pin 48/274 · Reserve pack 78/146 |
| M7B | After-Party Mari 82/365 · Trail Nurse 92/168 | Typing Indicator 10/93 · First Aid Pouch 38/98 · Friendship Pin 36/253 · Padding 151/228 · Reserve pack 111/212 |

Reproduce with `node sim/activation.mjs` from the Aces High checkout.
