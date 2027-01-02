# Developing Aces High

Aces High builds an Agent App with a client and campaign storage routes for Marinara Engine. Use Node 24 and npm from the repository root.

```sh
npm ci
npm test
npm run build
npm run verify:package
```

The build writes a ZIP under `artifacts/`. The verifier checks its declared files, their sizes and hashes, the bundled artwork and the UI, routes and storage permissions. See [browser and Engine checks](README.md#build-and-test) for optional integration tests.

Set `CARDS_ARTIFACTS` for the build and tests to keep a separate local package, such as `artifacts/city`. The [city guide](CITY_PLAYTEST.md) describes its screenshots, browser checks and artwork.

## Host campaigns

Use Node 24 and point `MARINARA_ENGINE_ROOT` at the Engine source directory. Install Playwright with Chromium and WebKit for the integration checks, or set `PLAYWRIGHT_MODULE` to the installed Playwright module. In PowerShell, run

```powershell
$env:CARDS_ARTIFACTS = 'artifacts/campaigns'
npm run build:campaigns
npm run verify:campaigns
npm run test:campaigns
npm run test:engine
```

The default build bundles all three sets, the Node server and the phone companion. It requires Capability API 1.877 and an Engine restart. Without Engine sources the build verifies the source hash and uses `production/campaign-phone.json`. With `MARINARA_ENGINE_ROOT` set it rebuilds the phone handler and compares the bytes. `npm run test:browser` builds a separate UI fixture. Keep that ZIP out of the catalog.

The Engine installation owns three campaigns in private package files under `campaigns/`. Anyone who can play on that host shares access to them. Choose a slot and a starter to begin. To copy existing progress, open the empty slot’s **•••** menu on the original browser and choose **Copy this browser’s save**. This also copies imported Characters and conversations. The original stays in that browser. An occupied slot’s menu offers a JSON download or deletion with confirmation.

Open the game menu and wait for **Saved on host** before switching devices. Open the same slot on the other device. The game replays committed actions, including the opponent’s moves. An unconfirmed selection, animation or open menu stays on the first device. Speed and sound are browser preferences.

Each save uses the previous revision. If another device moves ahead, load its save. The host keeps the revision after deletion to prevent a stale tab from restoring the old campaign. A lost response can safely retry the same write. Keep the tab open during connection failures. The request limit is 8 MiB per save.

The disk test uses a temporary Engine package store and the Node entrypoint. The Engine test installs the ZIP in the isolated phone core and restarts with the catalog offline. Both use independent Chromium and mobile WebKit profiles. Neither reads live saves.

## Grand Opening local pilot

`npm run build:expansion` writes a separate test ZIP and static distribution under `artifacts/pilot/`. Keep this build local. It shares the package ID with Aces High, needs a restart and expects a test download origin. Ordinary builds and catalog jobs retain the client-only package.

```sh
npm run build:expansion
npm run verify:expansion
node --test tests/expansion.test.mjs
```

The Node pilot defaults to a loopback source on port 48761. For a manual test, run `npm run serve:expansion` on the same machine as an isolated test Engine. For automated testing, leave the port free. After building, set `MARINARA_ENGINE_ROOT` to a prepared Engine checkout and run `npm run test:expansion` with WebKit and Chromium available through Playwright. The test runs the packaged code with Engine’s disk store in a disposable directory and its own local HTTP source. It includes a synthetic 300-image library, an interrupted install, a damaged update, two browsers sharing a library and an offline restart.

For the separate phone test, keep `MARINARA_ENGINE_ROOT` set, set `CARDS_ARTIFACTS=artifacts/phone-pilot` and `CARDS_SET_ORIGIN=https://sets.example`, then rebuild with `npm run build:expansion`, run `npm run verify:expansion` and `npm run test:engine`. Engine's phone builder adds the companion server. The test intercepts the example domain in memory. The Node build requires Capability API 1.869 and the dual build requires 1.877.

The game keeps the rules, card IDs, native Aces and print geometry. The distribution maps each Grand Opening ID to a WebP digest and byte count or a null slot. Set `CARDS_SET_REVISION` to a higher positive integer to test a replacement for an existing master. A new illustration slot requires a matching game build in this pilot. Each build writes the versioned manifest and artwork before updating `current.json`. The fixed test origin supplies the trusted pointer. Before distribution, choose a production origin and authenticate the release metadata.

On first launch the server verifies the files in small batches under `package-data/cards/expansions/grand-opening/`. The menu checks for updates on demand. An interrupted install resumes at file boundaries. An atomic index activates a complete revision, and cleanup retains the prior revision’s images for open tabs. Only the public art route uses Engine media access. The player save and custom content stay separate.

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

The Engine owns campaign data. The optional copy reads `marinara.cards.professor-mari` on the current browser origin. Use synthetic profiles for tests. Keep personal characters, connection settings, deployment scripts, generated ZIPs and local captures out of commits.

The Ace of Spades tab icon has a separate manifest entry. The package uses 253 of 256 asset paths. `src/atlas.json` maps 160 portraits to 32 five-column sheets and records their source hashes. Keep the individual masters for reprinting. A single pull uses the same illustration in both editions.

## Changes

Branch from `staging` for development. Open a pull request into `staging` and promote a tested revision through a separate pull request to `main`. Linux and Windows each build and test the app. The package comparison verifies that both runners produced the same ZIP. Neither branch deploys to an Engine or publishes to a catalog.

## Updating the shared Agent Organizer catalog

1. For changed package bytes, bump the version in both npm files before CI. Verify the package in a disposable Engine and run the browser tests.
2. After the staging merge, check the successful Linux, Windows and package parity jobs. Download both Actions artifacts. Check their digests against GitHub, then verify each build receipt against the staging commit, tree, version, ZIP length and SHA-256. Both inner ZIPs must match the tested package.
3. On a catalog publication request, create a draft GitHub prerelease here at the checked staging commit. Use the first 16 hex digits of the ZIP SHA-256 for `agent-catalog-artifacts-<digest>` and `aces-high-<version>-<digest>.zip`. Link the workflow run in the notes. Verify the uploaded digest before publishing and download the asset publicly to check it again. Never replace a published ZIP in place.
4. Read the latest [shared catalog](https://github.com/DSBwizzard/marinara-villages-agent/blob/agent-catalog/catalog.json) and its blob SHA. Update only the Aces High entry and generation time. Include the ZIP manifest, category `misc`, HTTPS release asset URL, byte count and complete SHA-256. Preserve other packages and the Villages workflow link. Use the blob SHA to avoid overwriting concurrent changes. Verify the public catalog and the update in Agent Organizer.

The owner chooses when to install. Engine manages rollback and retains one previous version. Keep live data, credentials and machine-specific files out of the package.
