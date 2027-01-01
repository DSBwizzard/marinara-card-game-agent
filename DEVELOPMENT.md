# Developing Aces High

Aces High builds a client-only Agent App for Marinara Engine. Use Node 24 and npm from the repository root.

```sh
npm ci
npm test
npm run build
npm run verify:package
```

The build writes a ZIP under `artifacts/`. The verifier checks its declared files, their sizes and hashes, the bundled artwork and the UI permission. See [browser and Engine checks](README.md#build-and-test) for optional integration tests.

Set `CARDS_ARTIFACTS` for the build and tests to keep a separate local package, such as `artifacts/city`. The [city guide](CITY_PLAYTEST.md) describes its screenshots, browser checks and artwork.

## Where the game lives

| Area | Files |
| --- | --- |
| City and pickup games | [Locations](src/city-map.js), [visitors](src/visitors.js), [navigation and duels](src/city.js), [styles](src/city.css) |
| Card definitions and collection rules | [Cards](src/cards.js), [sets](src/sets.js), [progress](src/progress.js) |
| Decks, opponents and rules | [Decks](src/decks.js), [opponent decisions](src/mari.js), [duels](src/duel.js) |
| Artwork, crops and prints | [Package images](assets/), [art registry](src/art.js), [illustration data](src/illustrations.json), [print renderer](src/pinstripe.js) |
| Presentation and effects | [Client](src/client.js), [motion](src/table-motion.js), [controls](src/table-input.js) |
| Table and rewards | [Physics](src/felt-physics.js), [pointer controls](src/table-toys.js), [pack opening](src/opening.js), [browser tests](tests/boosters.cjs) |
| Balance studies and art tooling | [Simulation guide](sim/README.md), [art production](ART_PRODUCTION.md) |

Keep stable card IDs when updating a card. A saved deck and a replay both depend on those IDs. Include the corresponding art and crop data in the same change. Standard and Full Art prints share an illustration.

The browser stores each player's collection, settings, decks and active duel under `marinara.cards.professor-mari` for the current Engine origin. Publishing source or installing a package does not transfer that browser data. Use synthetic profiles for tests. Keep personal characters, connection settings, deployment scripts, generated ZIPs and local captures out of commits.

The Ace of Spades tab icon has its own entry in the file manifest. Keep the package ID and storage keys stable for upgrades. The Engine package uses all 256 asset slots, including [the conversation sprite sheet](production/CITY_ART.md). The client embeds the two wrappers from `assets/boosters.webp` at build time. Table physics runs in memory. The opening reads the existing collection receipt, so it can replay the presentation after a reload without granting a second reward.

## Changes

Branch from `staging` for development. Open a pull request into `staging` and promote a tested revision through a separate pull request to `main`. Linux and Windows each build and test the app. The package comparison verifies that both runners produced the same ZIP. Neither branch deploys to an Engine or publishes to a catalog.

## Updating the shared Agent Organizer catalog

1. For changed package bytes, bump the version in both npm files before CI. Verify the package in a disposable Engine and run the browser tests.
2. After the staging merge, check the successful Linux, Windows and package parity jobs. Download both Actions artifacts. Check their digests against GitHub, then verify each build receipt against the staging commit, tree, version, ZIP length and SHA-256. Both inner ZIPs must match the tested package.
3. On a catalog publication request, create a draft GitHub prerelease here at the checked staging commit. Use the first 16 hex digits of the ZIP SHA-256 for `agent-catalog-artifacts-<digest>` and `aces-high-<version>-<digest>.zip`. Link the workflow run in the notes. Verify the uploaded digest before publishing and download the asset publicly to check it again. Never replace a published ZIP in place.
4. Read the latest [shared catalog](https://github.com/DSBwizzard/marinara-villages-agent/blob/agent-catalog/catalog.json) and its blob SHA. Update only the Aces High entry and generation time. Include the ZIP manifest, category `misc`, HTTPS release asset URL, byte count and complete SHA-256. Preserve other packages and the Villages workflow link. Use the blob SHA to avoid overwriting concurrent changes. Verify the public catalog and the update in Agent Organizer.

The owner chooses when to install. Engine manages rollback and retains one previous version. Keep live data, credentials and machine-specific files out of the package.
