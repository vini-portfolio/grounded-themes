# Architecture — Grounded Themes

Design notes, written as the implementation lands. Each section will state the decision, the alternatives considered and how it was measured.

## Constraints

- All inference runs in the browser tab. Note text is never sent to a server.
- Model files are downloaded once from a public model host and cached by the browser.
- Every published figure comes from the benchmark script in this repository.

## Clustering constants

Defined in [`src/pipeline/constants.js`](../src/pipeline/constants.js). Evidence: CI benchmarks on 2026-11-26 (Linux, headless Chromium, WebAssembly backend; **not** the reference laptop), `bge-small-en-v1.5` embeddings, 10 warm runs per dataset with seeds 42–51, all six reports from one workflow run at commit `023456c`. Main result: [2026-11-26-ci-committed](benchmarks/2026-11-26-ci-committed.md), repeated in [2026-11-26-ci-committed-repeat](benchmarks/2026-11-26-ci-committed-repeat.md): same quality figures (the runs are seeded) and every timing within tolerance except one, the 16-note test set's extract stage (mean 294 ms vs 375 ms; single runs vary between 220 and 550 ms on the shared CI runner).

| Constant | Value | Evidence |
|---|---|---|
| `MIN_NOTES_PER_THEME` | 6 | Tuned; see below. |
| `K_MAX` | 12 | Not tuned. On the stress set (180 notes, 15 ground-truth themes) the cap binds: 8–12 themes, ARI 0.356 ([benchmark](benchmarks/2026-11-26-ci-committed.md)). Raising it is untested. |
| `MIN_CLUSTER_SIZE` | 3 | Not tuned. No theme was merged in any run on any dataset, so it had no effect here ([benchmark](benchmarks/2026-11-26-ci-committed.md), "Small themes merged"). Kept at 3 so keyphrase statistics have at least three notes. |
| `AGGLOMERATIVE_MAX_N` | 150 | Not tuned. The 500-note timing run took 13.1 s through the pipeline (cluster stage 1.4 s) and 15.2 s through the interface until the whole note list was rendered, with no main-thread block over 50 ms after the click, within the 40 s budget ([benchmark](benchmarks/2026-11-26-ci-committed.md)). |
| `KMEANS_RUNS` | 30 | Not tuned. Cluster stage: 59 ms mean on the demo sample, 412 ms on the stress set ([benchmark](benchmarks/2026-11-26-ci-committed.md)). |
| `REDUCED_DIMENSIONS` | 28 | Not tuned in a benchmark; revisit with the label model in place. |

### Why one theme per 6 notes

With one theme allowed per 4 notes, the k range on the 50-note demo sample runs to 12. Spherical k-means scored best at k = 4–6 (silhouette 0.124–0.146), but agglomerative clustering's silhouette rose with k and peaked at the top of the range (k = 12, 0.154), so it was selected in all ten runs and gave 10 themes: ARI 0.474 every run ([min4](benchmarks/2026-11-26-ci-min4.md), rows "k with the best silhouette" and "Selected configuration"). Capping the range at floor(50 / 6) = 8 removes that choice: agglomerative now peaks at k = 8 with 0.116, below k-means, which is selected in every run at k = 4–6 ([committed](benchmarks/2026-11-26-ci-committed.md)). So the fix works by keeping agglomerative clustering out of k values it over-splits, not because 6 notes per theme is itself the right size.

| Setting (demo sample, 10 runs) | Themes | Mean ARI | Worst 3-run window |
|---|---|---|---|
| One per 4 notes ([report](benchmarks/2026-11-26-ci-min4.md)) | 10 every run | 0.474 | 0.474 |
| One per 5 notes ([report](benchmarks/2026-11-26-ci-min5.md)) | 4–9 | 0.580 | 0.467 |
| One per 4 notes, tolerance 0.01 ([report](benchmarks/2026-11-26-ci-min4-tol01.md)) | 5–10 | 0.507 | 0.474 |
| One per 4 notes, tolerance 0.02 ([report](benchmarks/2026-11-26-ci-min4-tol02.md)) | 4–9 | 0.563 | 0.467 |
| **One per 6 notes** ([report](benchmarks/2026-11-26-ci-committed.md)) | **4–6** | **0.632** | 0.561 |

The demo-sample checks pass: every run has 4–8 themes, and the mean ARI over all ten runs is 0.632. The pass is marginal: three of the eight windows of three consecutive runs average below 0.6 (worst 0.561). Trade-off: the 16-note test set can now get at most 2 themes (ARI 0.821 in the model comparison → 0.263 here); it is used for fast tests, not quality. Silhouette is low throughout (best per run 0.11–0.20), so the choice of k stays sensitive to the range.

## Theme labels

A label model, when one is configured, proposes each theme's name. The model is flan-t5-base, chosen by benchmark in [ADR 002](adr/002-label-model.md). Each proposal is normalized: first line only, no "Name:" prefix, no quotes, no final punctuation, sentence case. It is shown only if it passes all three gates (`src/pipeline/labels.js`):

| Gate | Rule | Setting |
|---|---|---|
| Degeneracy | Not empty. Between `MIN_LABEL_WORDS` and `MAX_LABEL_WORDS` words. No word more than twice. No words about the task ("note", "group", "name", …) and no chatter ("Sure! Here are…"). Not a copy of a prompt line or of a few-shot example's name. | 2 to 8 words |
| Relevance | Cosine similarity between the label's embedding and the theme centroid is at least `RELEVANCE_THRESHOLD` | 0.7 |
| Vocabulary grounding | At least one content word of the label appears in the theme's notes or keyphrases (plurals match) | — |

A rejected proposal is retried with the next prompt template, up to `MAX_LABEL_ATTEMPTS` generations in total (2). If none passes, the theme gets the fallback "Keyphrase 1 and keyphrase 2" (at most 5 words), flagged as a fallback. The interface marks it "keyphrase label" in every view.

If two labels' embeddings reach `UNIQUENESS_THRESHOLD` (0.85), the smaller theme's label is replaced. The replacement is a fallback built from that theme's top keyphrases that share no word with the other label, and it is recorded in the label stage event.

Prompt templates, the two few-shot examples and the decoding settings are in the versioned file `src/pipeline/label-prompt.json` (version 2: greedy decoding, at most 12 new tokens, repetition penalty 1.2).

Why these settings:
- The relevance threshold was planned at 0.35. With bge-small, any on-topic text scores 0.5 to 0.9 against a theme, so 0.35 let unrelated sentences through.
- Raising it to 0.7, adding few-shot examples (prompt version 2) and making the degeneracy gate stricter took flan-t5-base from 0.58 to 0.67 within two attempts on the demo sample. The earlier figure counted labels that the stricter gates now reject.
- The evidence is in [2026-11-29-labels-prompt1-flan-t5-base](benchmarks/2026-11-29-labels-prompt1-flan-t5-base.md) (prompt 1, threshold 0.35) and [2026-11-29-labels-flan-t5-base](benchmarks/2026-11-29-labels-flan-t5-base.md) (prompt 2, threshold 0.7). The other candidates are in ADR 002.

With flan-t5-base in the app, the exit-gate benchmark ([2026-11-29-labels-exit-committed](benchmarks/2026-11-29-labels-exit-committed.md), repeated in [-repeat](benchmarks/2026-11-29-labels-exit-committed-repeat.md)) measured, over 10 warm runs:

| Dataset | Themes labelled | Pass rate, first attempt | Pass rate within 2 attempts | Uniqueness replacements |
|---|---|---|---|---|
| sample | 47 | 0.617 | 0.681 | 0 |
| test | 20 | 0.500 | 0.500 | 0 |
| stress | 113 | 0.664 | 0.699 | 1 |

All budgets pass in that run: warm demo run 13.0 s, cold 53.2 s, download 320.5 MB, peak memory 1.62 GB, 500 notes through the interface 31.9 s, and no main-thread block over 200 ms. These are CI figures; the reference laptop rerun comes before v1.

The second attempt adds 6 points on the demo sample (0.617 to 0.681) for about one extra generation per failing theme. That is why `MAX_LABEL_ATTEMPTS` stays at 2. Uniqueness replaced one label in 180 themes, so 0.85 stays too. Neither has been tuned further.

## Stages

1. Embed — _to be written_
2. Reduce — _to be written_
3. Cluster — _to be written_
4. Extract — _to be written_
5. Label — _to be written_
6. Explore — _to be written_
7. Evaluate — _to be written_
