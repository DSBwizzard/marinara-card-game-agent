# Three rival investigations

The scripts use Node 24 and local synthetic snapshots from [the action learning study](review-study.md). All tests use the game's duel engine. There are no save or app changes.

```sh
node sim/rival-audit.mjs
node sim/rival-safari.mjs
node sim/rival-aces.mjs
node sim/rival-style.mjs
node sim/rival-preference.mjs
node sim/rival-history.mjs
node sim/rival-verify.mjs
node sim/rival-audit-report.mjs
```

Workers reuse checkpoints under `.playtest/rival-audit`. Use a new directory when changing methods. The output lives under `output/battles/rival-audit`. The standalone HTML contains the results. CSVs use the game's internal names Casual for Easy and Standard for Medium.

- Safari comparisons use 512 deals per signature at Hard. Both starters play in each turn order. Each comparison changes one input and freezes the trained memory. Suppressing Ace learning removes both the general and personal scoring adjustment for Aces. Removing a single feature centers only that feature's general evidence. The comparison with other rivals keeps their existing encounter levels. Early damage includes overkill. A four-card group counts Scout, Route Scout, Birdwatcher and Scenery Giant.
- The three-level pilot comparison uses 350 ordinary lists on 32 deals each. Eight Golden A lists play at Hard separately. The final three-level verification caps every opponent at Hard. Existing histories and the earlier diagnostic comparisons retain their original settings. The report omits the retired fourth pilot settings and the earlier four-band test.
- To recover the natural match record, the history pass replays the 300 rounds after lists stabilized at duel 200, including one simulated player duel and three background games per round. It checks the final state of every learner against its previously saved snapshot. Ranking uses only ordinary background results, with draws worth half and three virtual wins and losses per opponent and deck. It excludes special matches from both sides of the history. The independent verification ranks lists in each city, divides them into thirds and plays 14,000 fresh games. Training history includes the original caps, so this tests switching to three bands in mature cities. It does not measure brand-new cities under new rules or the effect of feeding new rankings back into training.
- Style comparisons use non-overlapping career windows. Each identity has six action rates. The classifier picks the identity with the smallest mean absolute difference from the average in the other seven cities. It sees neither names nor deck lists. In the separate shared-board comparison, every trained rival in a city advises on the same decisions at Hard. A position must have at least two legal plays besides passing. Some are obvious. Equivalent empty Bench slots count as one placement. Agreement measures decisions, not how similar they feel to people.
- The preference test gives a bounded bonus to matching mechanical effects based on the original deck lists. It reuses the previous evaluation's deals, skills and frozen memories, with no retraining and no changes to player cards or rules. Intervals are exploratory paired comparisons across eight cities.
- The report counts 85,232 games in the included comparisons, plus 9,600 replays for history extraction. The preference comparison reuses earlier control scores. No human took part in these benchmarks.
