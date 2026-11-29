# Benchmark 2026-11-29-labels-exit-committed-repeat

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T04:02:42.410Z |
| Commit | 7d8166f (CI run vini-portfolio/grounded-themes/actions/runs/46221655971) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | Xenova/flan-t5-base @ c6a1b98 (q8), license Apache-2.0 (google/flan-t5-base) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.7, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 3 cold and 10 warm runs per dataset (warm seeds 42, 43, 44, 45, 46, 47, 48, 49, 50, 51), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 12.9 s | pass |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 53.3 s | pass |
| Total model download | ≤ 330 MB | 320.5 MB | pass |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 1.65 GB (PSS) | pass |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 31.9 s | pass |
| Main-thread tasks over 200 ms (every run, including the interface runs) | 0 | 0 | pass |

## Clustering quality checks

| Check | Measured | Verdict |
|---|---|---|
| Demo sample: 4–8 themes in every warm run | 5, 5, 5, 4, 5, 6, 4, 5, 4, 4 | pass |
| Demo sample: mean ARI over all 10 warm runs ≥ 0.6 | 0.632 | pass |
| Demo sample: worst mean ARI over 3 consecutive runs (for information) | 0.561 | below 0.6 |

## Warm runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Notes / true themes | 50 / 5 | 16 / 4 | 180 / 15 |
| Total time (ms) | 12893 (10940–16570) | 7951 (7703–8627) | 24058 (16808–27200) |
| Model load from cache (ms) | 3914 (3752–4170) | 3934 (3807–4111) | 3928 (3833–4233) |
| Stage embed (ms) | 1022 (1003–1059) | 370 (347–444) | 2727 (2619–2946) |
| Stage reduce (ms) | 28 (19–53) | 4 (3–14) | 129 (108–144) |
| Stage cluster (ms) | 77 (49–104) | 4 (3–6) | 418 (383–467) |
| Stage extract (ms) | 398 (326–511) | 164 (147–190) | 812 (607–884) |
| Stage label (ms) | 7396 (5509–10940) | 3425 (3218–3836) | 15916 (8779–19113) |
| Stage project (ms) | 9 (5–19) | 4 (2–8) | 78 (55–107) |
| Themes | 4.7 (4.0–6.0) | 2.0 (2.0–2.0) | 11.3 (8.0–12.0) |
| Small themes merged | 0.0 (0.0–0.0) | 0.0 (0.0–0.0) | 0.0 (0.0–0.0) |
| Best silhouette, k-means | 0.133 (0.124–0.146) | 0.133 (0.112–0.142) | 0.188 (0.182–0.197) |
| Best silhouette, agglomerative | 0.116 (0.116–0.116) | 0.141 (0.141–0.141) | n/a |
| k with the best silhouette, k-means | 4.7 (4.0–6.0) | 2.0 (2.0–2.0) | 11.3 (8.0–12.0) |
| k with the best silhouette, agglomerative | 8.0 (8.0–8.0) | 2.0 (2.0–2.0) | n/a |
| Selected configuration (algorithm × k: runs) | kmeans 5: 5; kmeans 4: 4; kmeans 6: 1 | agglomerative 2: 3; kmeans 2: 7 | kmeans 12: 6; kmeans 11: 3; kmeans 8: 1 |
| Same best k for both algorithms (share of runs) | 0.000 (0.000–0.000) | 1.000 (1.000–1.000) | n/a |
| ARI vs ground truth | 0.632 (0.522–0.805) | 0.263 (0.254–0.286) | 0.356 (0.323–0.413) |
| Worst mean ARI over 3 consecutive runs | 0.561 | 0.254 | 0.332 |
| NMI vs ground truth | 0.722 (0.642–0.838) | 0.508 (0.479–0.577) | 0.597 (0.563–0.644) |
| Labels: generated first attempt / after retry / fallback | 2.9 / 0.3 / 1.5 | 1.0 / 0.0 / 1.0 | 7.5 / 0.4 / 3.4 |
| Peak memory (GB) | 1.58 (1.57–1.65) | 1.58 (1.53–1.67) | 1.59 (1.57–1.66) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 53263 (52941–53645) | 46133 (46100–46156) | 63667 (63573–63775) |
| Download and model load (ms) | 41992 (41696–42494) | 41733 (41643–41781) | 41696 (41616–41825) |
| Stage embed (ms) | 1024 (1011–1035) | 381 (363–394) | 2702 (2656–2742) |
| Stage reduce (ms) | 26 (20–37) | 6 (4–9) | 106 (98–116) |
| Stage cluster (ms) | 64 (52–71) | 3 (3–4) | 481 (455–509) |
| Stage extract (ms) | 449 (402–526) | 157 (149–166) | 860 (838–877) |
| Stage label (ms) | 9544 (9475–9611) | 3705 (3681–3746) | 17594 (17533–17650) |
| Stage project (ms) | 19 (10–28) | 5 (3–6) | 84 (62–98) |
| Model files downloaded (MB) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) |
| Peak memory (GB) | 1.43 (1.36–1.48) | 1.42 (1.36–1.48) | 1.39 (1.37–1.40) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 15497 | 8466 | 26823 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 1.59 | 1.58 | 1.59 |

Max notes (500): pipeline 30.4 s (cluster stage 1379 ms); through the interface 31.9 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 392 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (281 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 47 | 20 | 113 |
| Pass rate, first attempt | 0.617 | 0.500 | 0.664 |
| Pass rate, within 2 attempts | 0.681 | 0.500 | 0.699 |
| Uniqueness replacements (all runs) | 0 | 0 | 1 |
| Label stage, mean (ms) | 7396 | 3425 | 15916 |

Labels from the first warm run (seed 42):

- sample: Chocolate glaze on plain buns; Croissant and overnight (fallback); People who like to order; Summer and cake (fallback); Price and charge extra (fallback)
- test: Muffin and buns (fallback); Bread pudding, lye bath
- stress: Berry tarts, sugar, cookies; Cake, donuts, oven; Lovely and nice (fallback); Cake, dessert, request; Sourdough, cost, specialty; Waited 15 min for a latte; Iced drink got a bad order; Enough outlets and clients building (fallback); Apk, pay, balance; Breakfast meeting; Lunch boxes, sandwiches, gluten free; Orders and delivery (fallback)

## Method

- cold: fresh browser profile per run; each request delayed by its file size at 50 Mbit/s (size from a HEAD request) before it goes out (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
