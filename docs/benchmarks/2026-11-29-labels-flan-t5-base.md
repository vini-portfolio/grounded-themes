# Benchmark 2026-11-29-labels-flan-t5-base

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T02:01:16.966Z |
| Commit | b4fbe0e (CI run vini-portfolio/grounded-themes/actions/runs/46211611979) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | Xenova/flan-t5-base @ c6a1b98 (q8), license Apache-2.0 (google/flan-t5-base) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.7, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 13.3 s | pass |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 54.5 s | pass |
| Total model download | ≤ 300 MB | 320.5 MB | fail |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 1.60 GB (PSS) | pass |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 32.4 s | pass |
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
| Total time (ms) | 13288 (11888–15249) | 8033 (7811–8374) | 25968 (23999–27808) |
| Model load from cache (ms) | 4026 (3949–4112) | 4016 (3889–4138) | 4012 (3959–4145) |
| Stage embed (ms) | 1019 (996–1031) | 358 (338–374) | 2756 (2702–2828) |
| Stage reduce (ms) | 39 (19–58) | 4 (3–5) | 134 (106–147) |
| Stage cluster (ms) | 70 (62–81) | 3 (3–4) | 435 (406–501) |
| Stage extract (ms) | 424 (377–455) | 154 (149–162) | 854 (793–966) |
| Stage label (ms) | 7651 (6188–9753) | 3450 (3322–3898) | 17650 (15741–19458) |
| Stage project (ms) | 9 (7–19) | 3 (2–4) | 76 (64–88) |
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
| Labels: generated first attempt / after retry / fallback | 3.0 / 0.2 / 1.6 | 1.0 / 0.0 / 1.0 | 6.8 / 0.6 / 4.2 |
| Peak memory (GB) | 1.57 (1.54–1.60) | 1.57 (1.56–1.58) | 1.57 (1.50–1.60) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 54494 (52600–56388) | 46453 (45491–47415) | 65011 (63768–66254) |
| Download and model load (ms) | 43168 (41250–45086) | 42061 (41096–43026) | 42813 (41584–44042) |
| Stage embed (ms) | 1036 (1014–1058) | 380 (372–389) | 2724 (2701–2747) |
| Stage reduce (ms) | 24 (22–26) | 4 (3–4) | 132 (118–145) |
| Stage cluster (ms) | 58 (46–70) | 3 (3–3) | 508 (494–523) |
| Stage extract (ms) | 419 (400–438) | 149 (147–150) | 863 (856–869) |
| Stage label (ms) | 9617 (9564–9671) | 3696 (3688–3705) | 17736 (17714–17759) |
| Stage project (ms) | 15 (7–24) | 5 (2–8) | 90 (84–97) |
| Model files downloaded (MB) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) | 320.5 (320.5–320.5) |
| Peak memory (GB) | 1.36 (1.35–1.37) | 1.41 (1.36–1.47) | 1.38 (1.38–1.39) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 16146 | 9108 | 26712 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 1.59 | 1.59 | 1.58 |

Max notes (500): pipeline 30.7 s (cluster stage 1447 ms); through the interface 32.4 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 391 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (283 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.625 | 0.500 | 0.586 |
| Pass rate, within 2 attempts | 0.667 | 0.500 | 0.638 |
| Uniqueness replacements (all runs) | 0 | 0 | 0 |
| Label stage, mean (ms) | 7651 | 3450 | 17650 |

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
