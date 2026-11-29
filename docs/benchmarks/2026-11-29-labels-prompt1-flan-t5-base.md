# Benchmark 2026-11-29-labels-prompt1-flan-t5-base

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T00:45:01.355Z |
| Commit | cb4c678 (CI run vini-portfolio/grounded-themes/actions/runs/46206605426) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | Xenova/flan-t5-base @ c6a1b98 (q8), license Apache-2.0 (google/flan-t5-base) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.35, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 10.8 s | pass |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 48.8 s | pass |
| Total model download | ≤ 300 MB | 320.5 MB | fail |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 1.60 GB (PSS) | pass |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 29.7 s | pass |
| Main-thread tasks over 200 ms (every run, including the interface runs) | 0 | 0 | pass |

## Clustering quality checks

| Check | Measured | Verdict |
|---|---|---|
| Demo sample: 4–8 themes in every warm run | 5, 5, 5, 4, 5 | pass |
| Demo sample: mean ARI over all 5 warm runs ≥ 0.6 | 0.681 | pass |
| Demo sample: worst mean ARI over 3 consecutive runs (for information) | 0.659 | pass |

## Warm runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Notes / true themes | 50 / 5 | 16 / 4 | 180 / 15 |
| Total time (ms) | 10765 (9536–11584) | 7669 (6650–8163) | 19362 (17837–21298) |
| Model load from cache (ms) | 3907 (3789–4101) | 4085 (3877–4317) | 3923 (3869–4081) |
| Stage embed (ms) | 1022 (999–1050) | 373 (352–402) | 2666 (2659–2675) |
| Stage reduce (ms) | 31 (19–68) | 8 (3–27) | 132 (121–154) |
| Stage cluster (ms) | 75 (49–97) | 5 (3–10) | 411 (399–434) |
| Stage extract (ms) | 423 (345–485) | 157 (147–170) | 847 (827–877) |
| Stage label (ms) | 5252 (4149–6051) | 2989 (1980–3345) | 11248 (9763–13056) |
| Stage project (ms) | 8 (5–18) | 9 (3–30) | 87 (56–113) |
| Themes | 4.8 (4.0–5.0) | 2.0 (2.0–2.0) | 11.6 (11.0–12.0) |
| Small themes merged | 0.0 (0.0–0.0) | 0.0 (0.0–0.0) | 0.0 (0.0–0.0) |
| Best silhouette, k-means | 0.135 (0.124–0.146) | 0.136 (0.112–0.142) | 0.189 (0.184–0.197) |
| Best silhouette, agglomerative | 0.116 (0.116–0.116) | 0.141 (0.141–0.141) | n/a |
| k with the best silhouette, k-means | 4.8 (4.0–5.0) | 2.0 (2.0–2.0) | 11.6 (11.0–12.0) |
| k with the best silhouette, agglomerative | 8.0 (8.0–8.0) | 2.0 (2.0–2.0) | n/a |
| Selected configuration (algorithm × k: runs) | kmeans 5: 4; kmeans 4: 1 | agglomerative 2: 1; kmeans 2: 4 | kmeans 12: 3; kmeans 11: 2 |
| Same best k for both algorithms (share of runs) | 0.000 (0.000–0.000) | 1.000 (1.000–1.000) | n/a |
| ARI vs ground truth | 0.681 (0.589–0.805) | 0.260 (0.254–0.286) | 0.358 (0.323–0.394) |
| Worst mean ARI over 3 consecutive runs | 0.659 | 0.254 | 0.348 |
| NMI vs ground truth | 0.762 (0.671–0.838) | 0.498 (0.479–0.577) | 0.594 (0.563–0.621) |
| Labels: generated first attempt / after retry / fallback | 1.8 / 1.0 / 2.0 | 0.2 / 0.2 / 1.6 | 4.6 / 4.0 / 3.0 |
| Peak memory (GB) | 1.57 (1.50–1.60) | 1.59 (1.57–1.60) | 1.60 (1.57–1.67) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 48811 (48497–49125) | 44346 (44233–44458) | 60601 (59266–61935) |
| Download and model load (ms) | 42023 (41753–42292) | 41741 (41611–41870) | 43016 (41671–44361) |
| Stage embed (ms) | 1032 (1018–1046) | 382 (378–385) | 2673 (2664–2681) |
| Stage reduce (ms) | 27 (25–29) | 4 (4–4) | 154 (146–162) |
| Stage cluster (ms) | 58 (51–66) | 3 (3–3) | 529 (468–590) |
| Stage extract (ms) | 434 (432–436) | 155 (150–160) | 884 (871–897) |
| Stage label (ms) | 5083 (5018–5148) | 1913 (1894–1932) | 13126 (13040–13213) |
| Stage project (ms) | 9 (8–10) | 5 (4–6) | 76 (60–92) |
| Model files downloaded (MB) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) |
| Peak memory (GB) | 1.43 (1.40–1.46) | 1.41 (1.35–1.46) | 1.36 (1.36–1.36) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 11143 | 6946 | 21778 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 1.59 | 1.59 | 1.60 |

Max notes (500): pipeline 27.9 s (cluster stage 1394 ms); through the interface 29.7 s, longest main-thread block 54 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 419 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (282 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.375 | 0.100 | 0.397 |
| Pass rate, within 2 attempts | 0.583 | 0.200 | 0.741 |
| Uniqueness replacements (all runs) | 0 | 0 | 2 |
| Label stage, mean (ms) | 5252 | 2989 | 11248 |

Labels from the first warm run (seed 42):

- sample: Chocolate; Croissant and overnight (fallback); Croissant and orders (fallback); Cake; Price of pies
- test: Chocolate; Cheesecake
- stress: Sugar; Overproofed and oven (fallback); Nice; Cake; Sourdough; Waited for a latte; Drink and order (fallback); Enough outlets and clients building (fallback); I need to pay for my phone; Staff and breakfast meeting (fallback); Lunch; A list of notes

## Method

- cold: fresh browser profile per run; each response delayed by its size at 50 Mbit/s after fetching (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
