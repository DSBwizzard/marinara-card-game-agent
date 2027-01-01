# Comparing rival progression

These offline simulations use synthetic collections. They do not read or update a player profile. Run from the Aces High checkout with Node 24.

```sh
node --test sim/rival-habits.test.mjs
node sim/city-progression.mjs 8 .playtest/city-study 8 both base
node sim/city-progression.mjs 8 .playtest/city-habits 8 both habits
node sim/city-holdout.mjs 200 4 .playtest/city-habits .playtest/city-study
node sim/city-report.mjs 8 .playtest/city-habits output/battles/city-habits .playtest/city-study
```

The comparison uses eight cities. The second 8 in the progression commands and the 4 in the holdout command set parallel worker counts. Lower these values to use fewer CPU cores. Workers reuse complete results. Pick fresh directories for both arms if you change the generator, engine, study settings or game data.

Open `output/battles/city-habits/REPORT.html` locally. It includes all active decklists at each checkpoint. The CSVs contain the underlying summaries.

## Controlled inputs

- Each city plays 200 player duels and 600 NPC games. The two versions use the same venue schedules, NPC pairings, deal seeds, opening orders, starting lists and initial collections. They also use the same skill caps, economy and shop cadence.
- The simulated player alternates between the two starter decks with a Standard pilot. The player never upgrades. Only career matches advance NPC progression. Trials, starter tests and independent checks grant no cards, Dust or experience.
- The study keeps all 12 pickup opponents. It starts each with the cards for their authored lists, shared across those lists, one pack from each set and unlimited basic Aces. The first win against each Mari's A list gives the matching form, including the four limbs for Golden A. Her special win condition stays with her original encounter.
- Learning decisions affect later RNG draws within a rival's own sequence, including future pack contents. Equal starting conditions do not guarantee equal collections or luck.

## Revised rules

- Derive each rival's preferred effects from their original leaders and support cards. Favor cards that fit those effects, work with the current leader, or complete a compatible pair the rival saw in an NPC win. Reduce the priority of repeatedly encountered leaders. No hidden hands or decklists inform these preferences.
- An edit needs one extra point against the incumbent in six matched games. For a new leader, rank up to six drafts on opening attacks, pressure, card access, support, preferred mechanics and learned pairs. Test the best draft against six opponents in both orders. A new deck needs at least six points, two or more per order, and a tie or better with the reference list. Early exits occur only after qualification becomes impossible.
- Keep the original strategies. Once a rival has four active decks, allow a new list to displace a non-signature deck after it has seen six games. Require a one-point advantage. Keep the retired leader out of the running for 30 personal matches.
- Choose a signature deck 65% of the time when an alternative exists. Use past wins and games to weight choices within each group. Before the first new deck, use the original selection procedure.

## Interpreting the results

The regular test scores 3,840 matchups per checkpoint per arm, spread across both starters, both turn orders, 12 rivals and eight cities. A draw counts as half a win. The original and frozen-skill controls change only the tested seat at that checkpoint. No trial trains on the starter results.

The separate check scores every active new deck equally, with four additional deals, two starters and both starting orders. Both pilots use Standard. Each arm tests its own lists, so qualifying fewer decks affects this comparison. The regular test answers what players face. The independent check asks how well the alternate decks perform on their own.

The fit metric counts non-Ace, non-Legendary copies that use or supply any of the owner's three most prominent mechanics. It averages those proportions across alternate lists. The control scores each list against the other eleven profiles. This measures alignment with the same descriptions the generator uses. It cannot establish whether a player would recognize a personality from play alone.

The city-level interval in `matched-cities.csv` uses the paired mean difference and the sample standard error across eight seeds, with a two-sided 95% t multiplier of 2.365. Individual rival scores and small subgroups have more uncertainty. Changes in this experiment travel together, so it cannot attribute any score change to a single rule. The guest tests cover three synthetic abilities in generation and battle, outside the long-running city study.
