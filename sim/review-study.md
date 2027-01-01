# Learning from each play

These local Node 24 simulations extend [the earlier tactical study](tactical-study.md). They use its eight city histories, guest fixtures, deck choices and saved control scores. Run the earlier study first. These scripts reuse completed jobs in `.playtest/review`. Use a fresh directory if the rules or learner change.

```sh
node --test sim/tactical-study.test.mjs sim/review-study.test.mjs
node sim/review-careers.mjs 8
node sim/review-eval.mjs 6
node sim/review-probe.mjs 3
node sim/review-guests.mjs 2
node sim/review-lean.mjs 8
node sim/review-probe.mjs 2 --lean
node sim/review-guests.mjs 2 --lean
node sim/tactical-browser.mjs --review
node sim/review-report.mjs
```

Use the project's local Playwright and Chromium installation for the timing run. The report builder writes a standalone HTML file, JSON and CSVs to `output/battles/review-learning`. The browser script accepts `--busy` for a separate timing sample during concurrent work.

## Comparisons

| Key | Policy |
| --- | --- |
| A | Current pilot at each rival’s assigned difficulty |
| D | Prior learner with turn credit, public observation and individual memories |
| E | Replace turn credit with credit for each action |
| F | E plus one attack review per side per duel when possible |
| G | F plus flexible Prep |
| P | Turn on flexible Prep when evaluating the existing D memory |
| J | Follow-up that trains with action credit and flexible Prep from scratch, skipping review |

A city runs 500 player duels against bots and 1,500 other matches. Careers use fixed schedules, identical deck snapshots and skill ceilings. Only decisions and their consequences change. Decks and difficulty stay fixed from duel 200. The five earlier deckbuilding changes apply across the comparisons. All tests score draws as half a win.

- E tracks changes in health, field position through removals, Equipment, conditions, Aces and hand counts when a play resolves. It credits an Ace if a subsequent move would have been unaffordable without one matching copy through the next friendly turn. Gear gets a proxy for use if its wearer attacks with it. These proxies can miss quiet passive benefits. Visible opposing plays count at half weight. The win or loss still contributes 22%.
- F compares the last available attack from a slot against at most two legal alternatives on one selected board per side. A public projection removes both hands and substitutes neutral deck and Prize entries. The projection has a fixed seed. The engine resolves attacks and considers one visible reply. An improvement of at least eight evaluation points updates bounded preferences. The review can miss better plans earlier in a turn. It cannot establish the true value of a different line.
- G lets each eligible play category propose its best action and compares them before committing. It also considers other Ace targets using printed attack values, current threats and possible knockouts. The rule starts after six personal games, reaches its experience cap at 24 and respects the encounter level. Setup, promotions, special assembly priorities and interrupt rules stay in place. The new logic uses mechanical features and shared weights. Existing pilot priorities still apply within categories.
- J uses the same flexible Prep implementation as G. It omits attack review in training and play. The study added it after early results suggested that the review might be unnecessary.

## Sample sizes

The new runs play 64,000 career matches, 66,432 evaluation matches, 6,144 guest matches including training, and 2,304 diagnostic matches. That totals 138,880 games before unit tests, pilot checks or browser timing. The original checkpoint evaluation reuses the prior A and D results for five of six draw groups, and rechecks the remaining group. Both extra deal sets run every policy from scratch on the saved memories. J reuses the cold start at zero. Performance runs use a separate 36-game timing sample per version.

Each final score uses 4,608 starter games or 1,152 games against rival decks with the regular pilot. Each starter contributes half. The report offers original deals, extra deals or all three combined. Matched differences use the average of eight city-level changes and an approximate t interval with seven degrees of freedom. The study compares multiple policies and checkpoints, so treat the intervals as exploratory. The two new deal sets give independent draws on familiar cities. Player stand-ins use automated strategies. Test with people before drawing conclusions about enjoyment.

The guest test uses three synthetic combinations of supported effects. The probe replays separate deals with each trained version and the current pilot. F, G and J suppress their added feature on the same decision to count changed choices. For E the comparison uses D’s prior memory. No probes train the rivals. All profile data is synthetic.
