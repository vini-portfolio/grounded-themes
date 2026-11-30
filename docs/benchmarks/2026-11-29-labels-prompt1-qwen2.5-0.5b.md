# Benchmark 2026-11-29-labels-prompt1-qwen2.5-0.5b

**Not the reference setup**: indicative only; published figures come from reference runs.

| | |
|---|---|
| Date | 2026-11-29T00:55:39.009Z |
| Commit | cb4c678 (CI run vini-portfolio/grounded-themes/actions/runs/46206605426) |
| Machine | AMD EPYC 7763 64-Core Processor, 4 cores, 16 GB, linux/x64 |
| Browser | chromium 159.0.8154.6 (headless) |
| Model | Xenova/bge-small-en-v1.5 @ ea104da (q8) |
| Label model | onnx-community/Qwen2.5-0.5B-Instruct @ 22942cb (q8), license Apache-2.0 (Qwen/Qwen2.5-0.5B-Instruct) |
| Constants | REDUCED_DIMENSIONS=28, K_MAX=12, MIN_NOTES_PER_THEME=6, MAX_LABEL_ATTEMPTS=2, RELEVANCE_THRESHOLD=0.35, UNIQUENESS_THRESHOLD=0.85, MIN_CLUSTER_SIZE=3, AGGLOMERATIVE_MAX_N=150, KMEANS_RUNS=30 |
| Runs | 2 cold and 5 warm runs per dataset (warm seeds 42, 43, 44, 45, 46), one run through the interface per dataset |

## Budgets

| Budget | Threshold | Measured | Verdict |
|---|---|---|---|
| Warm run, demo sample (mean) | ≤ 20 s | 42.8 s | fail |
| Cold run, demo sample, 50 Mbit/s (mean) | ≤ 90 s | 135.4 s | fail |
| Total model download | ≤ 300 MB | 546.4 MB | fail |
| Peak memory, demo sample (laptop) | ≤ 2 GB | 3.17 GB (PSS) | fail |
| Peak memory (iPhone) | ≤ 1 GB | measured by hand with Safari Web Inspector | not measured |
| Warm run, 500 notes (through the interface) | ≤ 40 s | 99.6 s | fail |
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
| Total time (ms) | 42804 (35539–47930) | 19580 (18631–22677) | 88684 (84519–93297) |
| Model load from cache (ms) | 9512 (9304–9995) | 9850 (9805–9895) | 10197 (9594–10669) |
| Stage embed (ms) | 1080 (1029–1131) | 378 (349–399) | 2805 (2703–2868) |
| Stage reduce (ms) | 30 (18–70) | 3 (3–4) | 185 (147–277) |
| Stage cluster (ms) | 119 (53–212) | 11 (3–43) | 575 (526–652) |
| Stage extract (ms) | 454 (373–533) | 170 (149–188) | 891 (848–938) |
| Stage label (ms) | 31540 (24493–36818) | 9113 (8129–12254) | 73843 (69845–78198) |
| Stage project (ms) | 23 (12–45) | 8 (2–30) | 142 (112–164) |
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
| Labels: generated first attempt / after retry / fallback | 1.8 / 1.4 / 1.6 | 1.8 / 0.2 / 0.0 | 3.4 / 3.0 / 5.2 |
| Peak memory (GB) | 3.13 (3.10–3.14) | 3.01 (3.00–3.04) | 3.21 (3.12–3.29) |
| Main-thread tasks over 200 ms | 0 (0–0) | 0 (0–0) | 0 (0–0) |

## Cold runs per dataset (mean, range)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time (ms) | 135381 (135345–135416) | 114586 (113813–115359) | 176372 (176260–176484) |
| Download and model load (ms) | 102244 (102016–102471) | 102486 (101659–103313) | 102265 (102059–102470) |
| Stage embed (ms) | 1089 (1080–1098) | 383 (377–388) | 2725 (2709–2741) |
| Stage reduce (ms) | 22 (20–25) | 4 (4–4) | 145 (134–155) |
| Stage cluster (ms) | 86 (81–92) | 3 (3–4) | 604 (602–606) |
| Stage extract (ms) | 434 (434–435) | 180 (178–182) | 894 (886–902) |
| Stage label (ms) | 31340 (31084–31597) | 11343 (11311–11375) | 69476 (69369–69584) |
| Stage project (ms) | 16 (14–18) | 39 (29–48) | 115 (105–125) |
| Model files downloaded (MB) | 546.4 (546.4–546.4) | 546.4 (546.4–546.4) | 546.4 (546.4–546.4) |
| Peak memory (GB) | 3.08 (3.07–3.09) | 3.04 (3.03–3.04) | 3.09 (3.09–3.09) |

## Through the interface (one run per dataset)

| Metric | sample | test | stress |
|---|---|---|---|
| Total time, paste to rendered themes (ms) | 43642 | 22777 | 91266 |
| Main-thread tasks over 200 ms | 0 | 0 | 0 |
| Longest main-thread block (ms; blocks under 50 ms are not recorded) | < 50 | < 50 | < 50 |
| Peak memory (GB) | 3.17 | 3.06 | 3.12 |

Max notes (500): pipeline 97.3 s (cluster stage 1586 ms); through the interface 99.6 s, longest main-thread block under 50 ms (measured from the click; the browser's own work filling the text box with 500 lines took up to 425 ms and is not counted).

Long-task observer self-test: a deliberate 300 ms task was detected (282 ms).

## Labels

Pass rate: share of themes whose generated label passed every gate, pooled over all warm runs, before uniqueness replacements.

| Metric | sample | test | stress |
|---|---|---|---|
| Themes labelled (all runs) | 24 | 10 | 58 |
| Pass rate, first attempt | 0.375 | 0.900 | 0.293 |
| Pass rate, within 2 attempts | 0.667 | 1.000 | 0.552 |
| Uniqueness replacements (all runs) | 0 | 0 | 3 |
| Label stage, mean (ms) | 31540 | 9113 | 73843 |

Labels from the first warm run (seed 42):

- sample: Savory dish featuring cheddar, garlic, onion; Croissant and overnight (fallback); Croissant requestions; Summer and cake (fallback); The term "pistachio" is derived from italian
- test: Muffins and cheddar; Cheesecake crack
- stress: Sure! here are some possible names; Overproofed and oven (fallback); Warm welcome; Graduation cake party! strawberries and rehearsal; Cookies and cream; Morning and long (fallback); Drink and wrong (fallback); Enough outlets and clients building (fallback); App and pay (fallback); Staffing update - frugal meal on friday; Lunch, gluten-free, food, item, company; Order

## Method

- cold: fresh browser profile per run; each response delayed by its size at 50 Mbit/s after fetching (parallel downloads overlap, so this approximates a shared link rather than shaping traffic)
- warm: model files cached; a new page per run (as on a repeat visit), so the model is loaded from cache each time; pipeline driven through a test hook
- ui: one run per dataset through the real interface (paste, click, wait until the themes and the whole note list are in the page) to include rendering; time counts from the paste, main-thread blocking from the click (filling the text box is the browser's own work and is reported separately)
- memory: peak proportional set size (PSS, shared pages split) of the browser and all its processes, sampled every 100 ms
- longTasks: main-thread blocking measured by a 20 ms heartbeat on the page: a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded (the Long Tasks API reports nothing in headless Chromium); validated by a deliberate 300 ms task before the runs
- backend: WebAssembly (headless browsers have no GPU adapter)
- maxNotes: 500 notes: the 246 unique dataset notes repeated; timing only
