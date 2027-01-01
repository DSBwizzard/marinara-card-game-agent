# Aces High 0.6.4 verification

The official Pasta-Devs/Marinara-Engine staging head was fetched and checked against the remote before development, then confirmed again during verification. The isolated host ran Engine 2.5.4 at `e32cae975be3434abd780ccdb7746ea4b658db1c`. No Engine source changes were needed.

The ZIP is 21,207,581 bytes. Its SHA-256 is `382dd6333b14e8801f72ee8d5413c6be8934193c27ba2da4be129444017865a2`. [Build and test instructions](README.md#build-and-test) describe the required fixtures.

## What changed

First Message has a single set of 125 printings, a single duel engine and one browser save format. The deck generator drafts directly against this set with explicit picks for synergies. The simulator calls the same team selection function as Mari. Card text, stats, effects, costs, art and the order and quantities of the 18 rival lists and starter are preserved. Regenerating [the catalogue](FIRST_MESSAGE.md) changed only the package version.

The player starts fresh. Aces High reads and writes only its own browser key. A second tab with stale data cannot overwrite a newer saved move. A damaged or unavailable save produces a visible warning. The two guided practice deals, selectable rivals, custom decks and duel history remain local.

Engine owns the package lifecycle, asset allowlist, Home layout and fullscreen. Aces High consumes the host properties and updates controls without rebuilding the editor on every host event. The package is client-only and requests UI access. There is no server code to port to a platform adapter, no Engine chat or summary records to store and no generation or provider requests. The browser has no Node dependency. Only integration tests import the staging checkout.

## Checks performed

| Check | Result |
| --- | --- |
| Aces High behavior | 91 tests passed, including trigger order, selection, conditions, Golden pieces, duplicate Legendaries, deck limits, first-turn compensation and progress safeguards |
| Recorded outcomes | 3,968 games replayed with no differences in winner, ending, turn count or first knockout. The sample covers all 496 matchups, both bots, both physical seats and both starting orders. |
| [New paired audit](output/battles/current/FINDINGS.md) | 15,872 games completed across 32 decks. The results matched before and after consolidating the opening logic. |
| Chromium and WebKit | All 125 faces, search, locale changes, preserved keyboard focus and selection, optional fullscreen, escaped deck names and protected storage checked |
| Chromium gameplay | Seven layouts from 320 to 1,380 CSS pixels wide, both practice duels, reloaded choices, rematches and completed phone and desktop battles |
| Engine staging | `pnpm check` passed with 24 existing client lint warnings and zero errors. Eight isolated package regression suites and seven desktop smoke tests passed. |
| Staging Home | A temporary loopback Engine instance loaded the package. The client and 93 assets matched their hashes. A new touch profile copied Golden A, started a duel against Dynamic Duo, reloaded, used fullscreen and retained a search. A desktop layout started another duel. |
| Standalone phone core | The actual web-core bundle installed the ZIP from a synthetic catalog into an in-memory device filesystem. It served the client and 93 assets before and after an offline restart and rejected an undeclared asset. |

## Limits

These checks used browser emulation and Engine's phone-core fixtures. Physical phones, native desktop shells and Engine 2.5.3 were not tested. Standalone iPhone installation of a private executable package is outside Engine's official-catalog policy. The Spanish interface covers primary controls. Card effects, detailed rules and some prompts remain in English.

All cards and opponents are available for playtesting. Trading, account collections, story progression, PvP and model-generated expansions remain future work. The simulations measure two automated policies, and individual matchup results can differ from human play.
