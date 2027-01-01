# Aces High · Next playable pass

The local playtest includes all 60 collectible Full Arts, the felt board, direct hand controls, targeting, opponent turn playback, the four city locations and pickup games.

## Next up · gameplay, board state and effects

These are proposed playtest goals. Keep the current rules and approved card frames while checking what the player can see and understand.

- [ ] **Check the forecast against the effect.** In a disposable Relay practice match, give Runner Second Chance after Call Your Shot on turn five. Target the 50 HP Runner with Heavy Hitter’s 70-damage Strike. Second Chance should leave 10 HP. The floating number should show a net loss of 40. The mark remains, and the player gets no Prize or bonus draw for this hit. Distinguish uncertain coin flips and player choices. Never reveal private information.
- [ ] **Read the board at a glance.** Make it easy to distinguish the selected Character from one that already acted. Show whose turn it is, the phase, the available Ace and Utility, both Active actions, legal targets and any required promotion. Keep the compact Bench, counted Aces and tucked Equipment legible at 320 and 390 pixels.
- [ ] **Explain ongoing effects.** Show each condition’s source, remaining duration and impact. Distinguish Files, Cheers, the High Roller’s mark and used once-per-turn abilities. For Call Your Shot, explain that the marked Character must be knocked out this turn to draw two.
- [ ] **Follow a sequence.** Show who played or triggered what, the target, and each resulting change, in resolution order. Check a Protected hit granting Office Mari a File, Spotter retrieving a discarded Ace and a multi-hit knockout followed by promotion and Prize selection. Use the same information for the history and the opponent’s turn.
- [ ] **Test controls and interruptions.** Exercise normal, fast and reduced motion. Check both starting orders, touch and desktop, and resume from a pending choice without replaying an effect or paying twice. Save the live rules outcome once and keep playback separate from it.

## 1. Playable foundation

- [x] Keep both 125-card sets, four shared basic Aces and 20 official decks. Preserve target wording, battle log names and the stepped Training Partner bonus on Personal Trainer.
- [x] Keep the protected starter, earned duplicates, four rarities, Standard and Full Art editions, two five-card boosters from the opponent’s set, first-win awards and unlocks.
- [x] Keep one Dust balance, 150 per Collection win and 25 per completed loss. Give no rewards in practice or Free play, on a draw, or when leaving a duel.
- [x] Add on-demand background generation in Free play. Select a rival and strategy, open the opponent deck selector and tap **Generate a rival**. Close the panel to keep playing. Open it again to view the deck or play it. The ordinary Duel button keeps its official list.
- [x] Check all 20 leaders and an original guest. Confirm an accepted list can be replayed without its cache, grant no rewards, and leave the previous playtest package alone.
- [x] Compare 432 prior-build replays, including both starting orders, and check the 20 current official opponents across 26,880 matches. The prior 52,992-game study is archived separately.
- [x] Run the original 199 automated checks, the packaged WebKit and Chromium tests, both portrait choices, and a first A win, first B win and repeat A win through reloads in a disposable profile.
- [x] Verify the local Full Art build with 203 automated checks, Chromium and WebKit Home tabs, phone and desktop duels, and two million simulated packs.
- [ ] Try the generator on the actual playtest device. Check warm and cold load times, cancellation, storage limits, background worker policy and touch targets. Keep the official option available if the host cannot run a worker.

## 2. Balance and custom Characters

The [earlier background trial](output/battles/seven-maris/generated/REPORT.md) used the old sampler. Follow the [full-field test instructions](sim/README.md#full-field-balance-and-diversity) for current measurements.

- [x] Set the [holiday opponent lineup](PROFESSOR_MARI.md#holiday-rival). One rival has Party Mari in A, **Countdown to Midnight**, and After-Party Mari in B, **Five More Minutes**. A first win unlocks B. Any future NPC sprite follows the selected deck.
- [x] Keep Class Captain, Archivist, Hype Squad, Powerlifter, Guide and Magpie as the six rematches. All 125 Professor Mari cards appear in the [paired field](output/battles/seven-maris/REPORT.md). Keep retired records separate and preserve saved matches.
- [x] Integrate Party and After-Party. Give the Standard leader on the first A victory only, plus Golden A’s four limbs. Keep normal rewards for B.

- [x] Compare initial, support and combat drafts across the entire opposing field in both orders. Test setup, damage and follow-up effects and replace named pilot preferences with effect checks. Verify a renamed control leader, non-damaging moves, restricted pools and temporary guest cleanup.
- [x] Compare six requests for each official leader and four local guest designs. Record qualification misses, first and second splits, deck differences, generated matchups, two-attack opportunities, early Ace access, unused support and actual File and mark choices. Keep the guest data and study files local.
- [x] Audit 141 successful lists from 144 requests. Compare 43,232 fresh games with the official opponents and 12,696 games between generated lists. Recheck all 17 outliers on additional deals. The three failed requests remain part of the result.
- [ ] Improve consistency across requests with a general rule. Investigate why some non-attacking leads depend heavily on the combat alternative. Check whether additional ways to find Characters and Aces would improve variety. Recheck Golden A against Office A and B by hand.
- [ ] Replay candidates against distinct pilots, multiple strength levels and a new set of opponents before using them in ranked challenges. Compare against the current pilot using the same deck and deals. Track signature plays as well as wins.
- [ ] Define separate settings for **deck strength** and **pilot skill**. For skill, compare the current planner with a pilot that considers opposing replies using public information. Keep both sides under the same draw and visibility rules. No altered draws or hidden-hand access.
- [ ] For missions, lock a tested deck, pilot and objective. For tournaments, sample a mix of approved opponents without replacement, show the expected difficulty, and save the chosen decks, pilots and bracket before round one. Do not reroll opponents in response to player wins or losses.
- [ ] Design the player-made Character import and review screen. Validate supported rules, stable identity, art and ownership. Show discovered partners and why they fit. Save an expansion revision with cached decks and in-progress matches. Handle missing or disabled packs without changing a saved match.
- [ ] Test a single guest, a small expansion and a complete set. Check renames, unavailable partners, restricted copies, conflicting IDs and an unsupported mechanic. Prefer manual review for a new effect the game cannot execute.

## 3. Art for the balanced decks

[Production workflow](ART_PRODUCTION.md) · [Local print room](ART_REVIEW.html) · [250-card inventory](output/battles/seven-maris/generated/art.csv) · [Per-deck counts](output/battles/seven-maris/generated/ART.md) · [Print direction](assets/ART.md)

The 246 non-Ace cards have illustrations. The four basic Aces retain their suit symbols. Of 185 registered Pinstripe and Royal Pinstripe prints, 60 have collectible Full Art and 125 have Standard only. Another 61 illustrated cards still use the compact reader.

- [x] Establish the 50-batch queue, locked references, crop proofs and revision checks for all 250 IDs.
- [x] Replace temporary artwork with 69 First Message and 90 Professor Mari illustrations. Preserve all earlier approved assets. Load album images as cards approach the viewport.
- [x] Enable [30 Full Arts per set](FULL_ART.html), including all 22 current Legendaries. Keep both Golden forms on the same master. Review all Full Art cuts in the renderer, preserve previous approvals and keep the existing Dust prices and pack odds.
- [x] Test the 60 editions through packs, receipt reload, duplicate copies, crafting and manual Dust. Check that the search and set filters show Full Art previews without granting ownership.
- [x] Check all packaged images in Chromium and WebKit, plus offline launch of the local preview.
- [ ] Finish the remaining 61 Standard reader registrations. Review any small generated marks on props, including Return Ticket and Rubber Stamp. Record owner approval separately from automated checks.
- [ ] Check all relevant contexts on a physical phone, including album, editor, hand, rewards, Active slots, Bench and reader. Check memory and cold start with both sets.

## 4. City and the first session

See the [city guide](CITY_PLAYTEST.md) for the current route through the game.

- [x] Open the city map with four suit destinations, separate portrait and landscape illustrations, and a **Who’s playing?** directory for all four locations.
- [x] Rotate twelve pickup rivals between four locations. Keep The High Roller at The Vesper and Classic Mari at her own desk in the Club. Let Classic Mari visit the other pickup tables.
- [ ] Build the classroom tutorial using a fixed deal and actual legal moves. Cover both Active slots, Bench, Ace costs, Equipment, Utilities, targeting, a knockout, replacement and Prize selection. Allow hints, skip, resume and replay.
- [x] Connect pickup games to both modes, unlocks, saved duels and rematches. Connect Two of Hearts to the collection, deck editor, Dust prices, crafting, salvaging and edition previews.
- [ ] Design the High Roller’s challenges and scenarios.
- [x] Build the pack-opening sequence around the existing two-pack receipt and first-win rewards. Test reloads between reveals, duplicate copies, starter protection and insufficient Dust.
- [x] Keep results on the duel table. Test Prize chip stacking, pack collisions, both opening gestures, early card flips, Full Art reveals, rematches and returning to the room.
- [ ] Agree on Tournament Arena format, entry and rewards. The proposed first test is free entry, eight entrants, three elimination rounds, normal match rewards and a trophy. Test withdrawals and interrupted runs.
- [x] Approve the city and interiors on desktop and mobile.
- [ ] Review Classic Mari guide poses, booster wrappers and tournament bracket art separately from card masters.

## 5. Final playtest gate

- [ ] Walk a fresh disposable profile through classroom → starter duel → reward reveal → shop → first deck edit → rematch → tournament. Repeat on phone and desktop.
- [ ] Check interrupted games, old saves, concessions, unlocks and offline resume. Confirm the app remains a Marinara Engine Agent App with unchanged permissions.
- [x] Review the board, touch controls and effects with the owner and check replay after reloading a duel.
- [ ] During play, record confusing decisions, decks that feel helpless, whether players recognize a combo, and whether they want a rematch.
