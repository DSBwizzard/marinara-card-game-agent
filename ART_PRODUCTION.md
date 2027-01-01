# Aces High · Print production

[Open the local print room](ART_REVIEW.html) · [Batch list](production/batches.json) · [Art direction](assets/ART.md) · [Playtest gates](PLAYTEST_CHECKLIST.md)

Each gameplay ID gets one review record. Standard, Full Art, hand, Bench and battle views all belong to that record. **250 presentations** covers 125 First Message cards and 125 Professor Mari cards, including four basic Aces.

See the [discussion draft for automatic art requests, variety and Full Art counts](production/ART_REQUESTS.md). The review record tracks official production. Players do not have to complete it to play.

## What stays fixed

- Use the game's [Pinstripe renderer](src/pinstripe.js) and [styles](src/pinstripe.css). Keep the ordinary green bar, Royal straight black nameplate, silver-gray Spades on black and charcoal Spades on light Full Art headers, gold crown and rounded piping. Use regular-weight rules in both editions. Keep the wide Royal Standard border and the two slim Full Art lines. Preserve Utility perforations, Equipment stripes, blue Clubs and orange Diamonds.
- Keep a single text-free master across editions. Leave titles, epithets, costs, targets, HP, rules, flavor, labels and collector codes to the renderer. Changing the composition or cropping the master is the first remedy for a conflict. Escalate a frame or wording problem for a separate decision.
- The [reference record](production/reference.json) fixes 20 registrations, their crop settings, master files and SHA-256 hashes, plus the renderer, print CSS and pip palette. Fourteen now have collectible Full Art. The historical preview flag for Superfan records her initial availability. Six references remain Standard only. Never refresh this record to clear a failing check. Compare the affected proof with its approved version and investigate.
- A crop study is a proposal. Enabling a collectible edition affects packs, crafting and ownership. The [official list](src/full-art.json) contains 30 IDs per set, including every Legendary. In [art.js](src/art.js), **standardOnly** excludes the edition and **full** selects an initial view. Check both crops in the [comparison gallery](FULL_ART.html) with `npm run art:gallery`.
- Keep Golden Mari’s approved portrait across M4, M4B and M4C. Inspect LA, RA, LL and RL separately and together around that portrait. Use the supplied portrait of Il Dottore and keep Superfan’s affectionate enthusiasm.

## Original order of work

The [50 batches](production/batches.json) are fixed by ID. A future deck update can change exposure counts without moving work between batches. The [deck inventory](output/battles/seven-maris/generated/art.csv) is a regenerated snapshot.

| Pass | Cards | Batches | Decision |
| --- | ---: | ---: | --- |
| Existing prints | 18 | 3 | Compare both frame families and the six Standard-only prints. |
| Basic Aces | 4 | 1 | Check suit legibility and stacked counts. Keep the current treatment. |
| Royal | 15 | 6 | Review partners and forms together. Compare the four shared roles to their ordinary cards. Brief Quartermaster separately. |
| Starter | 15 | 3 | Start with Recruit, Context Window and other high-use cards. |
| Shared support | 52 | 9 | Work through cards appearing in multiple official decks. |
| Single-deck cards | 132 | 25 | Check each opponent’s cards as a group. Keep the four limbs in one batch. |
| Rematch support | 4 | 1 | Shift Coordinator, Personal Trainer, Trail Nurse and Scrap Dealer. |
| Remaining collection | 10 | 2 | Include cards that can appear in packs, crafting and generated decks. |

These batches keep their original production group even if deck usage changes. The playtest adds 159 illustrated prints and registers six other Legendary prints alongside the 20 reference prints. There are 185 registered prints, including 60 collectible Full Arts. The remaining 61 illustrated cards use the existing compact reader. The four basic Aces use their own suits. The [illustration registry](src/illustrations.json) records the new source and packaged hashes. [Framing](src/illustration-crops.json) positions each illustration without changing the master. Check the source and existing crops before requesting more art. Registration does not mark a card Verified.

## Run one batch

1. **Brief.** Select a batch in the print room. Clear filters to search the whole pool by card name, ID or official opponent ID. Compare the partner or ordinary role at hand size. Identify the distinguishing silhouette, prop or action. Write the brief in the card's notes.
2. **Prepare.** Reuse an accepted source where possible. For a new illustration, record its source and permission, reference, prompt or artist direction, and revision. Keep working files outside the Agent's assets, for example in `.playtest/art/M3/r02/`. Preserve the original and prior revisions. Retain durable originals and provenance with the approved art before cleaning temporary files.
3. **Compose.** Aim for a 1060 × 1484, 5:7 master. Leave space at the top, carry the scene to the bottom and keep the defining details together in a band about 45% of portrait height. Standard crops to 40% height with 57-unit side insets. Check contrast under the Full Art rules. Use the ability name as its heading, with the rules below it. High Roller’s **Call Your Shot** is the reference. Use the [composition guide](assets/ART.md) for square exceptions.
4. **Proof.** Try a local WebP, PNG or JPEG. Adjust Standard independently. On square Royal images, compare Square fit and Wide crop. Use **Record crop** to append the file and settings to notes. Selecting another card clears the temporary image. **Current hand** shows the game's existing compact art. Compare the replacement there after registration. Use **Revise** for a failure and **Ready** to request review.
5. **Review together.** Show the owner a small batch with both crops where applicable, the current hand, table context, what changed, and any decision needed. Record the accepted version or requested revision per ID. Keep the working set small until that direction is settled. No bulk approval from passing tests.
6. **Register accepted work.** Add the approved WebP once to the asset registry, keep aliases deliberate and verify the same master resolves through the compact and print paths. Default new prints to Standard only until selected for the official list. Retire a matching entry in [Royal studies](production/studies.json) on registration. Check for old role or portrait aliases before promoting M4B, M4C or a shared role. Keep the game ID, rules, rarity, unlocks and deck copies intact.
7. **Verify.** Rebuild the proof book, capture the accepted revision, then run the actual game checks below. Resolve any **Recheck** against the registered version. Record owner confirmation and proof locations before marking **Verified**.

### Brief and review notes

Use short entries that another artist can act on.

- **Identity** — set, ID, title, frame, ordinary counterpart or partner.
- **Scene** — who is doing what, the one detail that must survive at hand size, and what to avoid.
- **Source** — approved reference or new art, provenance, revision, master path and dimensions.
- **Cuts** — thumbnail focus, Standard crop, optional square or wide Full Art settings and any obstruction.
- **Result** — change requested or owner acceptance, date, device checks and evidence paths. Record any separate edition decision independently.

### Accepted batch · Royal 01

The room opens on [Superfan](ART_REVIEW.html#M3). Move one card forward for [Il Dottore, Meticulous](ART_REVIEW.html#RQ). Both editions of Il Dottore use the same supplied portrait. [Art settings](src/art.js) and [framing](src/illustration-frames.css) position the portrait in each edition. The [study file](production/studies.json) holds proposals for future batches.

| Card | Standard crop | Full Art wide position | Detail to preserve |
| --- | ---: | ---: | --- |
| M3 · Dottore Mari, Superfan | 56% | 14% | Delighted expression and camera above the rules. |
| RQ · Il Dottore, Meticulous | 0% | 0% with a 14% top inset | Keep the mask and blue earring clear of the title. |

## Save the handoff

The room keeps edits in memory, with no connection to game storage. **Export reviews** downloads a JSON snapshot. Keep it before closing. Export includes notes and recorded crops, never the image bytes. Keep the source files with the handoff. Merge the changed IDs into [production/reviews.json](production/reviews.json) and regenerate the room. Preserve other reviewers’ entries. The build never writes to that file.

The exported revision ties each entry to the card, illustration, printing, study settings, compact view and renderer. Old entries stay readable as **Recheck**. Inspect the new proof and select a stage again to bind the notes to that version. **Verified** is reserved for a recorded owner decision and successful game checks. Set that stage in the review file only after these checks, keeping the current exported revision and evidence in notes. A reference marked Pending still retains its original design approval. Pending only describes this pass.

## Reproduce the checks

Run from the Aces High checkout. The room works offline beside the local assets. The browser test uses the same Playwright installation as the other browser checks.

| Command | Purpose |
| --- | --- |
| `npm run art:check` | Validate the 250 IDs, packaged source paths, approved references and edition pool without writing files. |
| `npm run art:proof` | Run preflight and regenerate ART_REVIEW.html from the current workspace. |
| `npm run test:art` | Rebuild, decode assets, render every ID, check titles, costs, rules, frame selection, attachments, mobile width and review export in offline Chromium and WebKit. |
| `npm test` | Run the Aces High test suite, including approval and drift checks. |
| `npm run art:complete` | Require all 250 records to be Verified for their current revisions. This deliberately fails while work remains. |

To capture one batch, set the process environment variable `ART_BATCH` to a unique batch prefix such as `Royal 01` for the browser test. Each browser writes a fresh folder under `.playtest/proofs/` with a paired sheet, individual print images, table context and revision list. Captures use two device pixels per CSS pixel. Read type on the individual print or the live SVG before judging a reduced sheet. Archive the relevant evidence with the handoff. These are local review files.

### In-game exit checks

- [ ] Read the complete title, costs, ability names, amounts, targets and collector line in the reader. Check line breaks and contrast in both orientations. Optional flavor must leave rules readable.
- [ ] Compare album, editor, pack reveal, hand, Bench and Active views where applicable. Verify both partners remain easy to distinguish. Check Equipment tucks, damage, live HP, chip counts and all suits. Inspect both actually enabled editions.
- [ ] Use a disposable profile and an isolated package build. Check the starter and all 20 opponents, the generated pool and the collection-only cards. Run phone and desktop checks, verify packaged assets, track size, memory and load times, then restart offline.
- [ ] Keep the previous playtest, player saves and deployment untouched. Follow the [playtest checklist](PLAYTEST_CHECKLIST.md) for the separate build and installation decision.
