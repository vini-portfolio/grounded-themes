# Benchmark 2026-11-29-labels-smollm2-135m

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T01:32:29.871Z |
| Commit | b4fbe0e (CI run vini-portfolio/grounded-themes/actions/runs/46211611979) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | HuggingFaceTB/SmolLM2-135M-Instruct @ 12fd25f (q8), license Apache-2.0 (HuggingFaceTB/SmolLM2-135M-Instruct) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.7, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 42.5 s | fail |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 78.0 s | pass |
| Total model download | ≤ 300 MB | 188.9 MB | pass |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 1.31 GB (PSS) | pass |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 99.4 s | fail |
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
| Total time (ms) | 42465 (36520–46194) | 20272 (19980–20429) | 94163 (89342–97849) |
| Model load from cache (ms) | 2551 (2503–2582) | 2601 (2536–2658) | 2558 (2497–2618) |
| Stage embed (ms) | 1537 (1385–1685) | 719 (629–800) | 2999 (2912–3072) |
| Stage reduce (ms) | 25 (21–27) | 6 (3–15) | 113 (107–119) |
| Stage cluster (ms) | 64 (52–80) | 4 (3–5) | 424 (390–475) |
| Stage extract (ms) | 399 (330–428) | 187 (162–198) | 837 (803–871) |
| Stage label (ms) | 37810 (31989–41337) | 16699 (16486–16870) | 87084 (82370–90713) |
| Stage project (ms) | 29 (12–43) | 8 (6–12) | 97 (93–103) |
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
| Labels: generated first attempt / after retry / fallback | 0.2 / 0.0 / 4.6 | 0.0 / 0.0 / 2.0 | 0.0 / 0.0 / 11.6 |
| Peak memory (GB) | 1.29 (1.27–1.30) | 1.28 (1.26–1.30) | 1.27 (1.23–1.40) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 78034 (77078–78990) | 56185 (53607–58763) | 129251 (129182–129319) |
| Download and model load (ms) | 35977 (35756–36197) | 39057 (36404–41710) | 35685 (35589–35780) |
| Stage embed (ms) | 1020 (995–1044) | 373 (369–377) | 2723 (2703–2743) |
| Stage reduce (ms) | 33 (20–47) | 4 (3–4) | 122 (109–135) |
| Stage cluster (ms) | 44 (42–46) | 3 (3–4) | 428 (419–437) |
| Stage extract (ms) | 416 (408–425) | 155 (149–161) | 865 (854–876) |
| Stage label (ms) | 40375 (39677–41074) | 16437 (16367–16507) | 89173 (89153–89193) |
| Stage project (ms) | 16 (12–20) | 6 (3–8) | 107 (98–117) |
| Model files downloaded (MB) | 188.9 (188.9–188.9) | 188.9 (188.9–188.9) | 188.9 (188.9–188.9) |
| Peak memory (GB) | 1.23 (1.22–1.23) | 1.20 (1.16–1.23) | 1.22 (1.21–1.22) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 44676 | 20509 | 98088 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 1.31 | 1.24 | 1.34 |

Max notes (500): pipeline 97.0 s (cluster stage 1444 ms); through the interface 99.4 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 374 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (282 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.042 | 0.000 | 0.000 |
| Pass rate, within 2 attempts | 0.042 | 0.000 | 0.000 |
| Uniqueness replacements (all runs) | 0 | 0 | 2 |
| Label stage, mean (ms) | 37810 | 16699 | 87084 |

Labels from the first warm run (seed 42):

- sample: Savory and swirl (fallback); Croissant and overnight (fallback); Croissant and orders (fallback); Summer and cake (fallback); Price and charge extra (fallback)
- test: Muffin and buns (fallback); Cheesecake cracked and bread pudding (fallback)
- stress: Sugar and cookie (fallback); Overproofed and oven (fallback); Lovely and nice (fallback); Cake and dessert table (fallback); Price and cost (fallback); Morning and long (fallback); Drink and order (fallback); Enough outlets and clients building (fallback); App and pay (fallback); Staff and breakfast meeting (fallback); Lunch and gluten free (fallback); Orders and delivery (fallback)

## Method

- cold: fresh browser profile per run; each request delayed by its file size at 50 Mbit/s (size from a HEAD request) before it goes out (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
