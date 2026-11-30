# Benchmark 2026-11-29-labels-prompt1-smollm2-135m

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T00:29:47.766Z |
| Commit | cb4c678 (CI run vini-portfolio/grounded-themes/actions/runs/46206605426) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | HuggingFaceTB/SmolLM2-135M-Instruct @ 12fd25f (q8), license Apache-2.0 (HuggingFaceTB/SmolLM2-135M-Instruct) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.35, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 19.8 s | pass |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 53.9 s | pass |
| Total model download | ≤ 300 MB | 188.9 MB | pass |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 1.30 GB (PSS) | pass |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 47.0 s | fail |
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
| Total time (ms) | 19798 (17670–21476) | 10272 (8773–10770) | 40705 (36759–43940) |
| Model load from cache (ms) | 2718 (2582–2900) | 2594 (2510–2674) | 2598 (2525–2668) |
| Stage embed (ms) | 1441 (1342–1667) | 724 (584–822) | 3118 (3036–3256) |
| Stage reduce (ms) | 32 (21–46) | 4 (3–4) | 124 (104–138) |
| Stage cluster (ms) | 53 (49–63) | 4 (4–4) | 423 (402–458) |
| Stage extract (ms) | 414 (334–452) | 185 (166–196) | 848 (826–897) |
| Stage label (ms) | 15076 (13278–16689) | 6712 (5362–7172) | 33431 (29553–36753) |
| Stage project (ms) | 12 (7–19) | 3 (2–4) | 116 (105–125) |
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
| Labels: generated first attempt / after retry / fallback | 0.6 / 0.0 / 4.2 | 0.2 / 0.0 / 1.8 | 1.6 / 0.6 / 9.4 |
| Peak memory (GB) | 1.26 (1.22–1.30) | 1.29 (1.24–1.31) | 1.30 (1.28–1.31) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 53926 (53329–54522) | 42543 (42448–42638) | 79408 (78857–79959) |
| Download and model load (ms) | 37034 (36394–37673) | 36496 (36441–36550) | 38262 (37786–38738) |
| Stage embed (ms) | 1023 (1015–1031) | 379 (366–392) | 2722 (2700–2744) |
| Stage reduce (ms) | 24 (22–25) | 4 (4–4) | 135 (133–137) |
| Stage cluster (ms) | 67 (67–67) | 4 (3–4) | 450 (439–461) |
| Stage extract (ms) | 416 (415–418) | 156 (151–161) | 856 (853–860) |
| Stage label (ms) | 15187 (15134–15241) | 5336 (5290–5383) | 36729 (36655–36804) |
| Stage project (ms) | 17 (13–21) | 15 (9–21) | 111 (100–123) |
| Model files downloaded (MB) | 188.9 (188.9–188.9) | 188.9 (188.9–188.9) | 188.9 (188.9–188.9) |
| Peak memory (GB) | 1.16 (1.15–1.16) | 1.11 (1.11–1.12) | 1.13 (1.13–1.13) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 20124 | 9005 | 44741 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 1.21 | 1.28 | 1.22 |

Max notes (500): pipeline 45.4 s (cluster stage 1532 ms); through the interface 47.0 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 402 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (281 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.125 | 0.100 | 0.138 |
| Pass rate, within 2 attempts | 0.125 | 0.100 | 0.190 |
| Uniqueness replacements (all runs) | 0 | 0 | 1 |
| Label stage, mean (ms) | 15076 | 6712 | 33431 |

Labels from the first warm run (seed 42):

- sample: Savory and swirl (fallback); Croissant and overnight (fallback); Croissant and orders (fallback); The note group is named "cranberry orange scon; Price and charge extra (fallback)
- test: The note is "muffins and chocolate." it has; Cheesecake cracked and bread pudding (fallback)
- stress: Sugar and cookie (fallback); Overproofed and oven (fallback); Lovely and nice (fallback); Cake and dessert table (fallback); Price and cost (fallback); Morning and long (fallback); Drink and order (fallback); Enough outlets and clients building (fallback); App and pay (fallback); Staff and breakfast meeting (fallback); Lunch and gluten free (fallback); Orders and delivery (fallback)

## Method

- cold: fresh browser profile per run; each response delayed by its size at 50 Mbit/s after fetching (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
