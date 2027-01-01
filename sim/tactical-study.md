# Tactical learning experiment

Use Node 24 and the same eight local city snapshots as the revised arm of [the deck study](city-study.md). Run the careers once, then run the evaluation and transfer commands. Use the local Playwright path and browser setup from the project's browser tests for the timing run.

```sh
node --test sim/tactical-study.test.mjs
node sim/tactical-careers.mjs
node sim/tactical-eval.mjs 5
node sim/tactical-transfer.mjs 3
node sim/tactical-browser.mjs
node sim/tactical-report.mjs
```

The scripts write synthetic checkpoints to `.playtest/tactics` and a self-contained report and CSVs to `output/battles/tactical-learning`. Jobs reuse completed files. Use a fresh study directory if changing policy, rules or seeds. The timing script expects a local Chromium installation. If present, `browser-busy.json` records a separate stress run under concurrent simulation load.

- The simulation instruments an in-memory copy of the current pilot at four scoring sites. The original pilot remains the control. The new code does not modify rules, saved games or the app.
- Compare scores within the same checkpoint. The pilot sees the latest shared deck snapshot, with progression through duel 200. Reusing the same lists and skill caps afterward isolates the effect of 300 more player duels. There is no feedback from tactical outcomes into acquisitions or deck choices in this study.
- The test runs both orders on matched seeds. A draw scores 0.5. For group comparisons, use the paired change per city. The report shows approximate t intervals across eight cities. Repeated checkpoints and multiple analyses call for caution when interpreting small improvements.
- Each rival stores a fixed set of general feature counts and reward totals. C and D also use opponents' public plays. D remembers up to 16 opponent profiles with five estimates each. Only the recorded outcome and visible board changes contribute to tactical credit. All observed actions in one turn share the reward, which limits attribution.
- The imported fixtures use supported mechanics in novel combinations. In the behavior tests, the scripted player exaggerates its Ace allocation and targeting preferences. Treat those scores as comparisons under pressure, separate from the starter benchmark.
