# Flows: design note (#44)

Flows chains image operations into a reusable recipe and runs it over many files, on the device.
This note records the decisions behind the MVP (#45–#49). Phase 2 (#50) and community recipes
(#51) are out of scope here.

## Where it lives

Flows have their own section, **/flows/**, and are not tools: they aren't in the tool count, the
categories or the tool search. Like a tool, each flow has its own page (`/flows/image-flows/`);
the side panel, header and footer link to the section. The index page lists what's live (Image
Flows) and what's coming: PDF Flows (#54) and making your own flow from any offline tools (#53).

In the library a flow is described in `src/flows/registry.js` (exported as `@pshetye/tools/flows`)
and its component lives in `src/flows/impl/<slug>.tsx`. `<Tool slug>` renders flows as well as tools,
so sites mount them the same way. The logic (`lib/flow.ts`, `lib/flow-run.ts`) doesn't depend on
the page.

## Steps (#45)

A step is `{ id, kind, options }`. All MVP steps work on one decoded image (a canvas) plus a few
output settings, so any order is valid and there is no type mismatch to check yet. The step
contract has an input/output `kind` field so that phase 2 can add text and table steps, and the
builder can then refuse steps that don't fit.

| Step | What it does | Options |
| --- | --- | --- |
| `resize` | Fit inside a box, never enlarge | max width, max height (0 = no limit) |
| `convert` | Output format | JPEG, PNG or WebP |
| `compress` | Output quality (JPEG and WebP) | quality 10–100 |
| `watermark` | Draw a text mark (shared `drawMark` from Add Text & Watermark) | text, place, size, opacity, colour |
| `strip` | Remove photo details | everything, or location only |

**Photo details.** The browser drops all metadata when it re-encodes from a canvas. So without a
`strip` step, a flow copies the original EXIF block back into JPEG outputs (the shared
`copyExif`: orientation reset, thumbnail dropped), the same way Fit This Upload does. With
`strip: everything` nothing is copied back. With `strip: location` the GPS block is removed from
the copied EXIF. PNG and WebP outputs never carry EXIF. The page says all of this.

Pixel work reuses `lib/image.ts` (`scaleToCanvas`, `encodeCanvas`) and `lib/watermark.ts`,
which the existing tools already use.

## Runner (#46)

- Runs on the main thread with two files at a time. Moving steps into a worker (OffscreenCanvas)
  was considered and deferred: the watermark step needs the page's registered fonts, and the
  canvas work is short compared with decoding, which `createImageBitmap` already does off the
  main thread. The runner sits behind one `runFile()` function, so a worker can replace it later.
- Memory: each file's bitmap and canvases are released as soon as that file is encoded. Results
  are kept as Blobs (compressed), never as canvases.
- Cancel: an `AbortSignal` is checked between steps and between files.
- Errors: a failing file is marked with its message and the rest continue. The summary counts
  the failures.

## Builder (#47)

A list, not a node graph: every MVP flow is linear. Adding a step appends it, and each step card
has its own options. Reordering uses `SortableList` (drag and drop, plus ↑/↓ buttons that work by
keyboard). After each move a polite live region announces the new position ("Resize moved to
step 2 of 4").

## Recipes (#48)

```json
{ "v": 1, "name": "Web-ready photos", "steps": [{ "kind": "resize", "options": { "w": 2048, "h": 2048 } }],
  "output": { "pattern": "{name}-web" } }
```

- Saved in `localStorage` (`tb-flows-recipes`). Recipes are small, so IndexedDB is not needed.
- Export and import as `.json`. `parseRecipe` checks the version, drops unknown steps and
  options, and clamps values, so an edited or old file cannot break the page.
- Share link: the recipe is base64url JSON in the URL **fragment** (`#r=…`). The fragment is
  never sent to a server. Opening the link loads the recipe into the builder; nothing runs until
  the user drops files and presses Run.
- Starter recipes: "Web-ready photos" and "Share safely".

## Output (#49)

- One result downloads as a file, several as a ZIP (fflate, stored, not recompressed: the images
  are already compressed).
- Name pattern with `{name}` (original name without its extension) and `{n}` (1-based index).
  The extension follows the output format. Clashing names get " (2)" (the shared `uniqueNames`).

## Other checks

- **Self-hosted and offline:** no network use and no new runtime files. The fonts used by the
  watermark step are the ones Add Text & Watermark already caches.
- **Accessibility:** every control has a label, progress is a `<progress>` with text, and moves
  and run results are announced.
- **Naming and SEO:** "Image Flows: batch resize, convert, compress and watermark photos". Keywords
  cover batch image processing and photo workflows, with no brand names.
- **Out of scope:** the macOS app (cancelled), community recipes (#51) and text/table steps (#50).
