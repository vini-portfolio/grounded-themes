# Grounded Themes

[![CI](https://github.com/vini-portfolio/grounded-themes/actions/workflows/ci.yml/badge.svg)](https://github.com/vini-portfolio/grounded-themes/actions/workflows/ci.yml)

On-device NLP that turns raw research notes into themes, and shows its work.

Grounded Themes is a reimplementation, built from scratch, of my earlier prototype Sticky Insights. This version is organized around an explainable pipeline: each stage shows what it did and why it was designed that way.

> **Status:** rebuild in progress. The pipeline and explainer are being added in small pull requests. No performance or quality figures are published until the benchmark script produces them.

## Planned pipeline

| Stage | What it does |
|---|---|
| Embed | Converts each note to a sentence embedding in the browser |
| Reduce | Projects embeddings to a lower-dimensional space before clustering |
| Cluster | Compares clustering algorithms and selects the number of themes by silhouette score |
| Extract | Scores candidate keyphrases per theme |
| Label | Generates a theme label with a small language model, then validates it through quality gates with a fallback |
| Explore | Shows the themes, their notes and a 2-D semantic map |
| Evaluate | Reproducible benchmark of timings and label quality |

Design notes: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Runtime decisions: [docs/adr/001-runtime.md](docs/adr/001-runtime.md).

## What works today

Run the 50-note demo sample in one click, or paste or import your own notes, and Grounded Themes groups them into themes on your device: it embeds each note, reduces the vectors with principal component analysis, compares spherical k-means with agglomerative clustering and picks the number of themes by silhouette score, then names each theme from its most distinctive keyphrases. Open any note in a theme to see its five closest matches right below it. Everything runs in a Web Worker in your browser.

Theme names come from a small language model running in your browser. A name is shown only if it passes three checks (not degenerate, on topic, grounded in the notes' words); otherwise the theme is named from its keywords and marked so. See [Theme labels](docs/ARCHITECTURE.md#theme-labels).

## Your notes

- **Paste** one note per line, or **import** a JSON board or a CSV file (formats below). A run needs 8 to 500 notes, and a file can be up to 2 MB.
- **Export** the results as a JSON board (it imports again) or a Markdown summary. Both are made in your browser and work offline.
- **Nothing is stored** in the browser except the models and the WebAssembly runtime files, which go in Cache Storage. Notes and results stay in the page's memory. "Clear my data and models", in the footer and on the [privacy page](privacy.html), removes everything the site stored.

### Import formats

**JSON board** (`.json`, UTF-8). The `author` field is optional. A board exported by the app also has `themes`, `models` and `createdAt`; import ignores them.

```json
{
  "version": 1,
  "notes": [
    { "text": "Customers love the almond croissant", "author": "Ana" },
    { "text": "The sourdough came out flat again" }
  ]
}
```

**CSV** (`.csv`, UTF-8, [RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)):
- The header row must have a `text` column. An `author` column is optional, and other columns are ignored.
- Every row must have as many fields as the header.
- Fields may be quoted. Quoted fields can contain commas, line breaks and doubled quotes (`""`).
- A line break inside a note becomes a space, so each note is one line in the text box.

```csv
text,author
"Customers love the almond croissant, especially on weekends",Ana
"She said ""best scone in town""",Bo
```

Authors travel with the board export. They're never shown in the interface or in the Markdown summary.

### Prototype features (parity table)

How the earlier prototype's features carry over to this rebuild (decided 2026-11-29):

| Prototype feature | Decision | In this app | Works on production |
|---|---|---|---|
| Canvas with editing (sticky notes you move and edit) | Drop | Themes are shown as cards. | n/a |
| Insights tiles with contributor breakdown | Change | "Explore results" opens Insights: one tile per theme with its note count, share of all notes and keyphrases. No per-contributor breakdown. | Not checked yet |
| Semantic map | Keep | "Explore results" opens the semantic map: each note as a dot colored by theme, numbered theme centers and a key, plus "Show the map as a table" listing every note, its theme and its position. | Not checked yet |
| Import / download | Keep | JSON board and CSV import, and JSON and Markdown export, in a new versioned format. Old prototype boards aren't read. | Not checked yet |
| Screenshot | Drop | The JSON and Markdown exports replace it. | n/a |
| Saving a board in the browser | Export only | "Download board (JSON)" saves a file you can import later. Nothing is kept in the browser. | Not checked yet |

Theme names built from keyphrases (when the label model's names fail their checks, or the model can't run) carry a "keyphrase label" marker on the theme cards, in Insights, in the map's key and table, and in the Markdown summary. The last column is filled in after each release by trying every kept feature on the production site.

## Accessibility

Designed to meet WCAG 2.2 AA. What is verified so far:

- an automated axe scan for WCAG A and AA rules on the landing page, the results and an open note, in light and dark color schemes ([`tests/e2e/a11y.spec.js`](tests/e2e/a11y.spec.js), run in CI)
- a keyboard-only test: run the sample, open and close a note's closest matches
- VoiceOver passes by the owner on 2026-11-28, on macOS and on iOS (Safari): no problems found

Not yet done: a manual audit against each WCAG 2.2 A and AA criterion, using [docs/accessibility-checklist.md](docs/accessibility-checklist.md). Automated scans find only part of the issues, so "designed to meet" stays until those are recorded.

## Network

- All code, including the ONNX Runtime WebAssembly files, is served by this site.
- Model files are downloaded once from the Hugging Face Hub (`huggingface.co` and its file CDN) and then cached by your browser.
- No analytics or tracking: the pages include no analytics script (the privacy test fails on any request for one), and Vercel Web Analytics and Speed Insights aren't enabled for this project. Details are on the [privacy page](privacy.html).
- Note text is never sent anywhere. A browser test checks every request of a cold run for this.

## Models and licenses

| Model | Revision | License | Source |
|---|---|---|---|
| Xenova/bge-small-en-v1.5 (ONNX, q8): note embeddings | `ea104da` | MIT (upstream BAAI/bge-small-en-v1.5) | [Hugging Face](https://huggingface.co/Xenova/bge-small-en-v1.5) |
| Xenova/flan-t5-base (ONNX, q8): theme names | `c6a1b98` | Apache-2.0 (upstream google/flan-t5-base) | [Hugging Face](https://huggingface.co/Xenova/flan-t5-base) |

The label model was chosen by benchmark: [ADR 002](docs/adr/002-label-model.md).

Third-party libraries: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Run locally

Requires Node.js 22 or later.

```bash
npm ci
npm run dev   # copies the ONNX Runtime files into public/ort first
```

## Checks

| Command | What it does |
|---|---|
| `npm run lint` | ESLint |
| `npm run test:unit` | Unit tests (Vitest), no network |
| `npm run test:e2e` | Browser tests (Playwright) against a production build with test-only fault hooks |
| `npm run bench -- --runs 10` | Benchmark: timings, download size, memory, long tasks and clustering quality per dataset, with budget verdicts, to `docs/benchmarks/` |
| `npm run bench:compare -- a.json b.json` | Checks a second benchmark result agrees with the first (timings within ±25% of the first or within 20 ms, label pass rates within ±10 points) |
| `npm run check:data` | Validates the datasets in `data/` |
| `npm run check:dist` | Checks the production build: runtime files present, no test-only hooks |
| `npm run check:weights` | Fails if a model weight file or any file over 10 MB is committed |

## License

To be added.
