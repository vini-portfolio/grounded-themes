# Benchmark 2026-11-29-labels-qwen2.5-0.5b

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T02:13:24.358Z |
| Commit | b4fbe0e (CI run vini-portfolio/grounded-themes/actions/runs/46211611979) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | onnx-community/Qwen2.5-0.5B-Instruct @ 22942cb (q8), license Apache-2.0 (Qwen/Qwen2.5-0.5B-Instruct) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.7, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 68.1 s | fail |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 165.8 s | fail |
| Total model download | ≤ 300 MB | 546.4 MB | fail |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 3.14 GB (PSS) | fail |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 143.1 s | fail |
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
| Total time (ms) | 68061 (52673–74185) | 32898 (31306–38179) | 149879 (133985–161832) |
| Model load from cache (ms) | 8971 (8757–9294) | 8747 (8557–8858) | 11805 (8594–23723) |
| Stage embed (ms) | 1061 (1022–1095) | 397 (379–410) | 2822 (2759–2937) |
| Stage reduce (ms) | 41 (18–71) | 4 (3–5) | 192 (119–303) |
| Stage cluster (ms) | 140 (98–211) | 3 (3–4) | 572 (491–801) |
| Stage extract (ms) | 435 (366–479) | 189 (147–217) | 888 (869–911) |
| Stage label (ms) | 57343 (41835–63629) | 23501 (22118–28768) | 133402 (120798–146697) |
| Stage project (ms) | 25 (15–48) | 7 (6–8) | 153 (112–174) |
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
| Labels: generated first attempt / after retry / fallback | 1.4 / 0.8 / 2.6 | 0.8 / 0.4 / 0.8 | 3.2 / 1.6 / 6.8 |
| Peak memory (GB) | 3.11 (3.09–3.14) | 3.08 (3.06–3.11) | 3.15 (3.06–3.28) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 165840 (165746–165934) | 134426 (129594–139257) | 231640 (226718–236562) |
| Download and model load (ms) | 101076 (100989–101163) | 105280 (100408–110151) | 105062 (100599–109525) |
| Stage embed (ms) | 1071 (1067–1075) | 395 (380–411) | 2779 (2764–2793) |
| Stage reduce (ms) | 22 (19–25) | 4 (4–4) | 141 (120–162) |
| Stage cluster (ms) | 83 (80–86) | 4 (3–4) | 661 (628–694) |
| Stage extract (ms) | 423 (411–435) | 183 (179–186) | 884 (882–886) |
| Stage label (ms) | 62994 (62796–63191) | 28400 (28381–28418) | 121847 (121406–122288) |
| Stage project (ms) | 21 (19–22) | 6 (6–7) | 121 (107–135) |
| Model files downloaded (MB) | 546.4 (546.4–546.4) | 546.4 (546.4–546.4) | 546.4 (546.4–546.4) |
| Peak memory (GB) | 3.09 (3.05–3.13) | 3.07 (3.00–3.13) | 3.06 (3.03–3.09) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 83568 | 38903 | 137551 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 3.06 | 3.12 | 3.15 |

Max notes (500): pipeline 147.9 s (cluster stage 2507 ms); through the interface 143.1 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 403 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (282 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.292 | 0.400 | 0.276 |
| Pass rate, within 2 attempts | 0.458 | 0.600 | 0.414 |
| Uniqueness replacements (all runs) | 0 | 0 | 0 |
| Label stage, mean (ms) | 57343 | 23501 | 133402 |

Labels from the first warm run (seed 42):

- sample: Savory and swirl (fallback); Croissant and overnight (fallback); Requesting croissants instead of ham and cheese; Cider rolls are perfect for the autumn season; Price and charge extra (fallback)
- test: Cherry popcorn mints; Cracked, puffed pastry, crusty, loaf
- stress: Chia seeds and mint tins for christmas; The glazes are seen through after baking; Lovely and nice (fallback); Graduation cake party; Price and cost (fallback); Morning and long (fallback); Drink and order (fallback); Outlets not enough for laptop users; App and pay (fallback); Staff seems annoyed when we ask questions; No meat or vegetables are listed as ingredients; Orders are not delivered as expected

## Method

- cold: fresh browser profile per run; each request delayed by its file size at 50 Mbit/s (size from a HEAD request) before it goes out (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
