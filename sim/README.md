# First Message and Professor Mari battle tests

## Starter and deck support

Run `node sim/activation.mjs` for the [activation report](../output/battles/activation/REPORT.md). The audit checks the starter and 20 official decks against their mechanical descriptions. It records actual duel effects, compares proposed substitutions on the same deals and checks generated lists before and after the generator repairs gaps. This simulation leaves the official rival lists alone.

## Seven Mari rivals

Run `node sim/roster.mjs 64` for the official [paired field and set coverage](../output/battles/seven-maris/REPORT.md). Every matchup gets 64 seeds with alternating seats and both starting orders. The starter plays all 20 rivals separately. This produces 26,880 games.

## Full-field balance and diversity

```sh
node sim/diversity.mjs .playtest/my-study - 6 10
node sim/league.mjs .playtest/my-study 4
node sim/recheck.mjs .playtest/my-study 3
node sim/field-report.mjs .playtest/my-study
```

Use a new directory for each run. Replace `-` with a local JSON array of temporary Character cards to include guest leaders. Keep that directory private. It contains the test designs, seed schedule, candidate checks, exact decks and the resulting report. No Engine service or save is needed. Use the same catalog and pilot for all four commands.

The first command runs six independent requests per leader using up to ten workers. It compares accepted lists, opening drafts and official lists on the same unseen deals. The second uses up to four workers to run one round robin per completed seed, with a bye on a failed request. It can resume between rounds. Both give equal weight to the normal and greedy pilots and both starting orders. The third retests lists outside 41–59% in the independent audit on twice as many new deals. The fourth reports win rates and pairwise differences in the actual cards, excluding basic Aces, the lead and fixed assembly pieces.

## Playable background rivals

Run from the Aces High root using Node 24. The first command prepares a repeatable sample for all 20 leaders and an original guest. The second checks the resulting decks on fresh deals. The third writes the [art coverage](../output/battles/seven-maris/generated/ART.md) and the blank CSV inventory. Keep any annotations on a separate copy of the CSV.

```sh
node sim/background.mjs
node sim/background-check.mjs
node sim/art-audit.mjs
```

See the [results](../output/battles/seven-maris/generated/REPORT.md) and [next playtest checklist](../PLAYTEST_CHECKLIST.md). The package tests run the actual browser worker. The UI has one cache entry per official leader, separate from progress. A revision derived from the compiled worker invalidates obsolete entries. A saved generated duel retains the exact deck independently of that cache.

The art audit rebuilds the deck coverage snapshot. Use [print production](../ART_PRODUCTION.md) to record reviews. Run `npm run art:proof` independently of the battle simulations.

## Generated support and opponent balance

The [support experiment](../output/battles/drafts/REPORT.md) uses the archived open drafts and the current official opponents. Run these from the Aces High root with Node 24.

```sh
node sim/draft-diagnosis.mjs
node sim/support-trial.mjs
node sim/support-trial.mjs --confirm
node sim/support-report.mjs
```

The first command holds the deal and opposing deck fixed while swapping one card type at a time. Disabled passives are local to individual worker games. The next two commands separate opponents for choosing a list from opponents used for reporting. These historical trials used the earlier sampler. Running them again with the current sampler can produce different lists. The live background generator shares the support options and uses its own selection and confirmation checks.

## Earlier studies using the retired A/B/C roster

These commands and results refer to the original 24-opponent checkout.

## Golden C and both official sets

Read the [balance report](../output/battles/training/REPORT.md). All three changes now run in the local application. To compare the playable game with the archived 52,992 results without replacing them, run `node sim/set-study.mjs --verify`. To rebuild the study, run these commands from the Aces High root with Node 24.

```sh
node sim/set-study.mjs
node sim/gym.mjs --field
node sim/set-study.mjs --starter
node sim/set-study.mjs --rematch
node sim/set-study.mjs --isolated
node sim/set-study.mjs --open
node sim/training-report.mjs
```

The first command creates the 24-deck reference field with all three changes. The second reuses its Golden C deals for the eight combinations, including the unchanged control. The rematch run selects all First Message pairs and any other pairing where either side won at least 60% in the reference field. The generated trials use six drafts per leader. The open run keeps the base decks fixed and gives Mari access to both sets. The report checks that the drafts share deal seeds, both orders, the same pilots and identical results for unchanged base-only pairs.

The earlier joint study shares the signature-play counters. To check those counters against the archived games without replacing the results, run the following commands.

```sh
node sim/generator-trials.mjs --joint --verify
node sim/generator-trials.mjs --joint --confirm --verify
```

## Seven approved changes and Golden C

Read the [combined comparison](../output/battles/seven/REPORT.md) and [Gym Leader investigation](../output/battles/seven/GOLDEN_C.md). The original generator tests still use the pre-review lists. The joint mode uses all seven changes in both seats. To repeat from the Aces High root, use Node 24 and run the following commands.

```sh
node sim/audit.mjs 8 2 1012487 seven
node sim/audit.mjs 8 2 2114571 seven-confirm
node sim/generator-trials.mjs --joint
node sim/generator-trials.mjs --joint --confirm
node sim/gym.mjs
node sim/seven-report.mjs
```

The Gym Leader workers compare a fixed field against one altered list, rule or pilot at a time and several combinations. Module substitutions exist only in worker memory. The baseline must reproduce wins, turn counts and signature attacks from the joint study. The second half uses new seeds. Pass a variant key such as `safeThird` to replay just that experiment.

## Generator and deck review

Open [Deck lab](../DECK_LAB.html) locally. The [report](../output/battles/generator/REPORT.md) compares unchanged controls with separate candidates. Rebuild the lab from the recorded trials using `node sim/generator-report.mjs`. To repeat the entire study, run these commands from the Aces High root.

```sh
node sim/interaction-lab.mjs
node sim/random-audit.mjs
node sim/generator-trials.mjs
node sim/generator-trials.mjs --confirm
node sim/generator-trials.mjs --single
node sim/generator-trials.mjs --confirm --single
node sim/generator-report.mjs
node tests/lab.cjs
```

The trial runner uses the same two seed ranges across copy counts. The report checks matching controls and ignores repeated one-copy trials. The main deck occupies both physical seats over the sample. Each row records its own first and second start in that order. The in-game bot gets eight deals per opponent per run and the alternate gets four. Use `--lists` to preview the candidate keys without playing. Review notes in `generator-notes.txt` refer to the current outgoing and incoming keys. Revisit the notes if candidates change. The browser test uses the same Playwright setup as the packaged game smoke tests.

## Combined opponent updates

The [combined report](../output/battles/three-live/REPORT.md) compares the revised lists with both archived rulings runs, then plays the affected pairings again on new deals. The 38-deck field keeps its seed order. Bad Reception now plays in the separate original Director control. The interaction lab probes a temporary custom Character and Utility timing in scripted board states. It uses no game profiles.

```sh
node sim/audit.mjs 8 2 1012487 three-live --before-review
node sim/audit.mjs 8 2 2114571 three-confirm --before-review
node sim/trio-report.mjs
node sim/interaction-lab.mjs
```

## Three-deck diagnosis

The [results](../output/battles/three-decks/REPORT.md) separate opening rules, card text, deck composition and bot decisions. Run the following commands from the Aces High root. Only the simulation workers use experimental cards and policies. The original-sample checks depend on the lists and combat rules used for the archived rulings runs.

```sh
node sim/three-decks.mjs
node sim/three-decks.mjs --verify
node sim/three-deck-report.mjs
```

The first command writes per-deal results in `.playtest/diagnosis`. The second uses separate seeds for the selected recommendations. The last command builds the tables from both samples. Run a single experiment with a case name such as `node sim/three-decks.mjs M1A-twoDJs`.

## Current card tests

Run `node sim/five-trials.mjs` to compare each of five experimental effects independently and check the Clerk at 30 damage. Run `node sim/office.mjs` to isolate Paid Holiday and Process Server. Both commands run in their own processes. Neither edits the card definitions. Run `node sim/review.mjs` afterward to update the offline 250-card review.

## Target and the eight rulings

The [paired comparison](../output/battles/rulings/COMPARISON.md) checks the first run against the [recorded previous build](../output/battles/ten-cards/FINDINGS.md). Keep that baseline intact. A second run uses a disjoint seed range and the same previous-rules path as a resumed duel. Reproduce from the Aces High root with the following commands.

```sh
node sim/audit.mjs 8 2 1012487 rulings --rulings-decks
node sim/audit-report.mjs rulings
node sim/audit.mjs 8 2 2114571 rulings-control --rulings-decks --previous-rulings
node sim/audit.mjs 8 2 2114571 rulings-confirm --rulings-decks
node sim/rulings.mjs
```

The last command verifies identical decks, paired seeds, seats and policies. It replays every game whose winner changed through both versions of the rules, then writes the comparison, first differing log entries and recorded deals to `output/battles/rulings`. Earlier comparisons below were recorded before these rulings.

## Official set review

Run these from the Aces High root. The first three commands reproduce the original comparisons using the pre-rebuild lists as controls and write measurements alongside the scripts. The partner trials verify that each second trial matches the current 60 cards in order. The last two commands use the current opponent lists and place an independent 38-deck run under `.playtest/rebuilt`.

```sh
node sim/foundations.mjs
node sim/role-trials.mjs
node sim/partners.mjs
node sim/review.mjs
node sim/audit.mjs 8 2 1012487 rebuilt
node sim/audit-report.mjs rebuilt
```

The review generator uses one line per gameplay card in `foundation-notes.txt`. Each starts with a card ID and a comparison ID from the opposite set. A vertical bar separates an optional proposal. The generator checks coverage, then adds current card text, list membership and trial results to [SET_REVIEW.html](../SET_REVIEW.html). Rerun the simulations and check the written conclusions after mechanics or deck changes.

## General battle audit

The audit runs the Agent's rules against 38 decks. It pairs the starter, six First Message opponents, 18 Mari decks and 13 other archetypes, switches the starting player for every deal and alternates the physical seats. Mari and an independent greedy bot play separate groups of matches.

Run from the Aces High root with Node 24. The first two values choose the number of paired deals per matchup for each policy. The third controls the starting seed sequence. The final argument selects the destination. A scratch run stays under `.playtest`.

```sh
node sim/audit.mjs 32 8 1012487 professor-mari
node sim/summary.mjs professor-mari
node sim/audit-report.mjs professor-mari
node sim/safari.mjs professor-mari
node sim/collection.mjs
node sim/full-art-chase.mjs
```

The Safari comparison replays the live Safari A games with only The Whole Expedition changed to count every occupied Bench slot. The independent collection exercise runs 500 players for each set, giving [pacing estimates](../COLLECTION.md). Neither requires access to the app’s profile.

The report under `.playtest/professor-mari` includes win rates, paired starting-order differences, estimated margins, end-of-turn hand sizes and signature interactions. It measures how often Superfan cheers alongside Dr. Quill, Powerlifter follows Spotter with Personal Best, and Safari attacks with repeated Bench names. Individual deck estimates are noisy. The bots cannot establish how a person will pilot a deck. See the [Professor Mari results](../output/battles/professor-mari/FINDINGS.md). The original playtest results stay under `output/battles/current`.

The audit checks legal play, the full card inventory, loop protection and the Golden strategy's in-hand win plan. The compressed results store both plays of every deal, their seeds and the exact field.
