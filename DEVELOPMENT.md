# Developing Cards

Cards builds a client-only Agent App for Marinara Engine. Use Node 24 and npm from the repository root.

```sh
npm ci
npm test
npm run build
npm run verify:package
```

The build writes a ZIP under `artifacts/`. The verifier checks its declared files, their sizes and hashes, the bundled artwork and the UI permission. See [browser and Engine checks](README.md#build-and-test) for optional integration tests.

## Where the game lives

| Area | Files |
| --- | --- |
| Card definitions and collection rules | [Cards](src/cards.js), [sets](src/sets.js), [progress](src/progress.js) |
| Decks, opponents and rules | [Decks](src/decks.js), [opponent decisions](src/mari.js), [duels](src/duel.js) |
| Artwork, crops and prints | [Package images](assets/), [art registry](src/art.js), [illustration data](src/illustrations.json), [print renderer](src/pinstripe.js) |
| Presentation and effects | [Client](src/client.js), [motion](src/table-motion.js), [controls](src/table-input.js) |
| Balance studies and art tooling | [Simulation guide](sim/README.md), [art production](ART_PRODUCTION.md) |

Keep stable card IDs when updating a card. A saved deck and a replay both depend on those IDs. Include the corresponding art and crop data in the same change. Standard and Full Art prints share an illustration.

The browser stores each player's collection, settings, decks and active duel under `marinara.cards.professor-mari` for the current Engine origin. Publishing source or installing a package does not transfer that browser data. Use synthetic profiles for tests. Keep personal characters, connection settings, deployment scripts, generated ZIPs and local captures out of commits.

## Changes

Branch from `staging` for development. Open a pull request into `staging` and promote a tested revision through a separate pull request to `main`. Linux and Windows each build and test the app. The package comparison verifies that both runners produced the same ZIP. Neither branch deploys to an Engine or publishes to a catalog.
