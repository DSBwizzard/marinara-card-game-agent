# Card art requests

The current game bundles its illustrations and has UI permission only. An offline producer can prepare the missing artwork through the Engine’s own illustration route. The player-facing request flow remains a proposal. No change to saved provider settings, player permissions or booster odds is required.

## Official illustrations

The [stock illustration briefs](stock-illustrations.json) describe 69 First Message paintings and 90 Professor Mari paintings. Codex generated a separate 1060 × 1484 portrait for each. Keep the ink treatment for S1–S5 and H1–H5. The other artists’ media range from cut paper to clay miniatures. The client uses the same painting in every view. [Framing](../src/illustration-crops.json) controls each Standard window. [Holiday framing](../src/illustration-frames.css) adjusts the two Party editions without changing the Pinstripe template.

The historical Engine request examples below describe the earlier experiment. Their three square sizes and 156 portrait sizes belong to that route. They do not define the dimensions of the packaged illustrations.

## Offline production

[Scene briefs](scenes.json) cover 125 sketches, 22 sprites, six icons and six temporary shared portraits. [Request preparation](art-requests.mjs) filters out finished artwork and chooses a consistent art direction for each ID. Use a fresh local folder under the ignored `.playtest` directory. Keep job records and original provider output private.

1. Run `node production/art-requests.mjs <folder>/queue.json` from the repository root. Reuse that queue throughout the batch.
2. In PowerShell, run `production/request-art.ps1 -Engine <https-origin> -Folder <folder> -Model <expected-model> -Only E2,M7,P5A2` for three prompt previews. The default operation is preview only. A successful preview gives a prompt ID and dimensions. It provides no assurance about charges.
3. With the owner's spending decision, add `-Generate` for the approved IDs. Omitting `-Only` selects the entire queue. The producer reads only the default Image connection ID from the Engine list, verifies the expected model, submits one request at a time and refuses an enabled fallback. It uses Engine’s illustration operation with a prompt override. It creates no Character or gallery entry. Provider credentials stay inside Engine.
4. Keep all attempt and completion records with the batch. A completed file is checked and skipped on resume. An unanswered submission stops the batch. Resolve that submission with the provider before considering a new request. Check the returned subject, composition and identity before packaging.
5. Run `node production/import-art.mjs <folder>` with the browser-test environment. The importer checks the source hash and dimensions, removes embedded provider metadata through a local WebP encoding, and rejects missing or duplicate images. During a batch, use `--completed` for interim crop checks on finished images only. Run the full import without this flag before packaging. Run the print checks, tests and isolated package build after import. The importer does not change previous art, the reference ledger, ownership or edition eligibility.

## Who makes the art?

**First Message and Professor Mari.** Ship a complete offline set with one default illustration per card. Produce these masters once. Approve a small sample of art directions, compare contact sheets, and flag exceptions for closer review. Keep the existing reference prints and the shared Golden portrait intact.

**Player expansions.** An Image connection could supply missing illustrations. The generation and spending workflow is open for discussion. No spending limits, defaults, billing decisions or request policies have been agreed.

A possible way to reuse artwork is to associate one stored master with each gameplay ID across copies and editions. Keep that art separate from decks and saved matches.

### Integration to prove

The [Aces High manifest builder](../build.mjs) declares only UI access. In the Engine revision it targets, the [shared picker](https://github.com/Pasta-Devs/Marinara-Engine/blob/e32cae975be3434abd780ccdb7746ea4b658db1c/packages/shared/CONNECTION_PICKER.md) supports an image connection ID. The [package image interface](https://github.com/Pasta-Devs/Marinara-Engine/blob/e32cae975be3434abd780ccdb7746ea4b658db1c/packages/shared/src/types/generation-integration.ts) takes provider parameters. The [host implementation](https://github.com/Pasta-Devs/Marinara-Engine/blob/e32cae975be3434abd780ccdb7746ea4b658db1c/packages/server/src/services/capability-packages/capability-integrations.service.ts) gates generation and saving separately.

Before enabling this feature, verify a host operation that accepts the selected ID, resolves the connection inside Engine and returns a durable image handle on desktop and phone. The browser should never handle a provider key. Prove the path with a fake connection, including cancellation, interruption after submission, an unsupported reference image, no connection and offline reload. Keep provider spending off during these tests.

## How to request variety

Write one short scene per card. Use the mechanic to pick a visible moment. Give each art direction a distinct combination of medium, mark making, viewpoint, palette and lighting. Avoid a common style prefix that makes every card look like the same digital painting.

Start with twelve directions for a 125-card set. Mix them across both sets. Each can recur, like several illustrations by a returning contributor. Keep the assigned direction with the card so a retry can fix the pose without reinventing the style.

| Card or subject | Art direction | Visible moment |
| --- | --- | --- |
| Recruit | Two-color screen print, block shadows, low angle | An outstretched hand pulls a new teammate into a crowded spotlight. |
| Context Window | Cut-paper layers, hard cast shadows, top-down | A hand lifts a tiny hinged window in a sea of misfiled paper and finds one bright object. |
| Quartermaster | European adventure comic, loose ink, flat warm color | From the recipient’s viewpoint, a helmet hurtles out of a supply hatch. |
| Narrative Director | Black-and-white charcoal with a single red accent | A director’s fingers frame one face in a crowd at the decisive moment. |
| Birdwatcher | Field-journal watercolor, delicate pencil and open paper | A sketchbook rests in the foreground as a rare bird lands on the binoculars. |
| Carbon Copy | Blue risograph with offset magenta ink | Two nearly identical figures pull free of an office copier. |
| Bin Day | Flash-lit miniature diorama, glossy wet pavement | A raccoon reaches through a heap of junk for one gleaming tool. |
| Break Artist | Hard-edged sports poster, green felt and yellow light | Seen from the cushion, the cue ball is a heartbeat away from impact. |
| Archive scene | Woodcut, carved ivory lines against indigo | A sea of drawers opens in a wave. |
| Night shift | Oil on canvas, reflected neon, broad impasto | A lone figure pushes a stamp down under a flickering lamp. |
| Expedition | Gouache landscape, large shapes, distant figures | A tiny team steps onto the rim of an enormous crater. |
| Protective Equipment | Stained glass, thick leadwork and jewel colors | A shield scatters an incoming blow into shards of colored light. |

These are example briefs. Preserve accepted artwork for existing cards. Preserve a recurring Character’s silhouette, signature features and identifying props even when the medium changes. Use only the selected appearance description and approved visual references. Keep chats, unrelated Character data, gameplay instructions and provider credentials out of the art brief.

**Example request for Birdwatcher**

> A birdwatcher freezes mid-sketch as a tiny kingfisher lands on the binoculars hanging from their neck. Frame the surprised eye, binoculars and bird together across the middle of the image. Loose field-journal watercolor on warm, textured paper, a few graphite construction lines, misty reed greens and one brilliant cobalt wing. The open sketchbook below has only unfinished bird shapes. Leave the upper edge quiet. Continue the reeds to the bottom. One vertical 5 by 7 illustration, no lettering, logos, borders, symbols or interface.

The renderer adds all rules, symbols and frames. Check the landscape cut, portrait and hand thumbnail from the same art. Use the closest supported portrait size. If the model cannot use references, show that limitation before requesting a recurring Character.

## Full Art selection

The [official list](../src/full-art.json) includes all 22 current Legendaries, including The Dealer, Il Dottore and the seven Mari pairs. All 60 alternate editions share their gameplay ID, master illustration and deck limit with the Standard print. Both active Golden forms keep their original portrait. Smaller player sets can select their own featured cards.

| Set | Legendary | Rare | Uncommon | Common | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| First Message | 6 | 8 | 8 | 8 | 30 |
| Professor Mari | 15 | 5 | 5 | 5 | 30 |

Run `npm run art:gallery` to compare both editions at [full size](../FULL_ART.html). The two sets use the same [pack rules](../COLLECTION.md). The 5% Full Art roll and 5% Legendary roll are independent. When they coincide, the fifth slot is a Full Art Legendary. Use `node sim/full-art-chase.mjs` to measure the active card lists.
