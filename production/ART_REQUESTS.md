# Card art requests

Aces High bundles the approved masters. Its Card art studio can ask a Marinara chat model for art direction, then send a reviewed prompt to a Marinara Image connection. The player starts each step separately. The Engine keeps the provider credentials.

## Try it in the game

- In Free play, open Collection and inspect a card that lacks an illustration. Choose **Card art**. For an imported Character, open their profile and choose **Card art**.
- Select **Plan with AI** and choose a chat model. To plan several cards in one text request, check **Also plan** first. A batch can include up to four subjects. The model proposes a scene, composition, medium, palette and lighting for each one. The game checks that every slot has one proposal and rejects exact repeats of a scene, viewpoint or medium within the batch.
- Switch between planned cards and edit the prompts. The game keeps those edits in the tab until you replace the plan or reset the session. For imported Characters, expand **Character details** before planning to review the appearance and edit or remove the personality for that request.
- **Write my own** skips the chat request. Only this manual editor uses the old examples for **Another angle** and optional four-panel sheets. The planner never picks a medium from a Character’s name.
- Planning four cards together leaves image generation separate. After planning four eligible Utilities or Equipment cards, you can opt into one sheet instead.
- **Choose model** opens the Engine picker. Selecting an Image connection submits a preview check and, if it passes, one generation request. The provider may charge for it. The game does not retry a failed request. Cancelling after submission cannot guarantee a refund.
- Review the Standard and Full Art windows and adjust the Standard crop. Swipe between editions on narrow screens. A guest gets an illustration study until a custom card exists. Download the image to keep it. Session previews use browser memory. They never change a save, replace an approved master or grant a card.

[Art direction](../src/art-director.js) uses the set theme, printed mechanics, available public profiles, [scene ideas](../src/art-scenes.js), up to five examples from existing production briefs and up to five recent plans. The chat model gets an imported Character’s name, appearance, personality and usual venue. A guest’s plans stay separate from all other subjects. The game excludes chats, lore, hidden cards, private history and profile IDs.

[The image planner](../src/illustrations.js) applies the common framing rules. Only the reviewed prompt and technical illustration settings go to the image route. The model’s writing may reflect character details, so review the prompt before submitting it.

Characters, Legendaries and alternate art always get single portrait requests. An alternate requires a different scene. The default for everything else is also a single illustration. When the player explicitly selects a 2 × 2 sheet, the planner assigns four distinct media and omits repeated location descriptions. Check each panel for bleed, alignment and repeated silhouettes. Standard and Full Art share one image.

## Test without provider charges

Run `npm run build`, `node --test tests/illustrations.test.mjs tests/art-director.test.mjs` and `npm run test:studio` with the browser test environment. [The test harness](../tests/art-studio.cjs) loads the built ZIP in isolation, substitutes a local image for each request and asserts the connection choice, prompt, cancellation, crop controls, slicing and previews in Chromium and mobile WebKit.

For an isolated text review, run `node tests/art-studio.cjs --review-plan`. It saves two example game requests to `.playtest/studio/plan-V05.json` and `plan-guest.json`. Put the corresponding JSON replies in `plan-V05-reply.json` and `plan-guest-reply.json` while the browser waits. This path stops before any image request.

For an explicit renderer comparison, start with an empty `.playtest/studio` folder and run `node tests/art-studio.cjs --bridge` from the repository root. This writes the requests from the running game as JSON and waits for corresponding PNGs with the same basenames. Use `--sheet` to run only Equipment. `--replay` verifies the saved prompts still match before returning the files. The test harness has no provider credentials and supplies no renderer to the installed game. Keep private prompts and output outside version control.

## Official illustrations

The [stock illustration briefs](stock-illustrations.json) describe 69 First Message paintings and 90 Professor Mari paintings. Codex generated a separate 1060 × 1484 portrait for each. Keep the ink treatment for S1–S5 and H1–H5. The other artists’ media range from cut paper to clay miniatures. The client uses the same painting in every view. [Framing](../src/illustration-crops.json) controls each Standard window. [Holiday framing](../src/illustration-frames.css) adjusts the two Party editions without changing the Pinstripe template.

The historical Engine request examples below describe the earlier experiment. Their three square sizes and 156 portrait sizes belong to that route. They do not define the dimensions of the packaged illustrations.

## Historical offline production

[Scene briefs](scenes.json) cover 125 sketches, 22 sprites, six icons and six temporary shared portraits. [Request preparation](art-requests.mjs) filters out finished artwork and chooses a consistent art direction for each ID. Use a fresh local folder under the ignored `.playtest` directory. Keep job records and original provider output private.

1. Run `node production/art-requests.mjs <folder>/queue.json` from the repository root. Reuse that queue throughout the batch.
2. In PowerShell, run `production/request-art.ps1 -Engine <https-origin> -Folder <folder> -Model <expected-model> -Only E2,M7,P5A2` for three prompt previews. The default operation is preview only. A successful preview gives a prompt ID and dimensions. It provides no assurance about charges.
3. With the owner's spending decision, add `-Generate` for the approved IDs. Omitting `-Only` selects the entire queue. The producer reads only the default Image connection ID from the Engine list, verifies the expected model, submits one request at a time and refuses an enabled fallback. It uses Engine’s illustration operation with a prompt override. It creates no Character or gallery entry. Provider credentials stay inside Engine.
4. Keep all attempt and completion records with the batch. A completed file is checked and skipped on resume. An unanswered submission stops the batch. Resolve that submission with the provider before considering a new request. Check the returned subject, composition and identity before packaging.
5. Run `node production/import-art.mjs <folder>` with the browser-test environment. The importer checks the source hash and dimensions, removes embedded provider metadata through a local WebP encoding, and rejects missing or duplicate images. During a batch, use `--completed` for interim crop checks on finished images only. Run the full import without this flag before packaging. Run the print checks, tests and isolated package build after import. The importer does not change previous art, the reference ledger, ownership or edition eligibility.

## Who makes the art?

**Grand Opening, First Message and Professor Mari.** Ship complete sets with one default master per illustrated card. Review the illustrations at both print sizes before bundling them.

**Player expansions.** The current studio uses text descriptions. Persistent private storage, reference uploads and unattended generation remain separate decisions.

## How to request variety

Write one short scene per card. Use the mechanic to pick a visible moment. Give each art direction a distinct combination of medium, mark making, viewpoint, palette and lighting. Avoid a common style prefix that makes every card look like the same digital painting.

Mix recurring art directions across all three sets. Each can recur, like several illustrations by a returning contributor. Keep the assigned direction with the card so a retry can fix the pose without reinventing the style.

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

The local [three-set list](../src/full-art.json) tries both editions for all 371 illustrated cards. The four shared basic Aces keep their own print. Eligibility, prices, drops and play limits live outside the art studio. A preview never affects ownership.
