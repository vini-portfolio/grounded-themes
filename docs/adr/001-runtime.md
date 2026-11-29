# ADR 001: Runtime, models and budgets

Status: accepted · 2026-11-26

## Context

Grounded Themes runs every model in the visitor's browser. Note text must never leave the device, and the page should load code only from its own site. The runtime choices below decide what the browser downloads, from where, and how fast a run can be.

## Decisions

| Item | Decision |
|---|---|
| ML library | `@huggingface/transformers` 4.3.2, exact version in the lockfile |
| ONNX Runtime | `onnxruntime-web` 1.31.0-dev.20260914-8d85527a0 (the library's pinned dependency), resolved to its external-WASM build |
| Runtime files | Served by this site from `/ort/`: `ort-wasm-simd-threaded.asyncify.{mjs,wasm}` (default) and `ort-wasm-simd-threaded.{mjs,wasm}` (Safari below 26 without WebGPU). Copied from `node_modules` at build time, not committed. The library's default points these at a third-party CDN; `src/worker/runtime-config.js` overrides it before any model loads. Re-check this override on every library upgrade. |
| Backend | WebGPU when `navigator.gpu.requestAdapter()` returns an adapter, otherwise WebAssembly. After a GPU device loss, an out-of-memory error or a worker crash, Retry uses WebAssembly (in a fresh worker after a crash or out-of-memory error). Device loss is detected from the error raised by the failing call; the app does not yet listen to `GPUDevice.lost`. |
| Cross-origin isolation | Not enabled (no COOP/COEP headers) in v1: single-threaded WebAssembly, simpler hosting. Revisit if threads are needed to meet the budgets. |
| Worker | All inference runs in a module Web Worker (`src/worker/inference.worker.js`), the only module that imports the ML library. |
| Model host | `https://huggingface.co/` (files may redirect to its CDN hosts under `hf.co` / `huggingface.co`). No fallback host in v1: if the host is blocked, the app names it and offers Retry. |
| Caching | Model files, tokenizer files and runtime binaries are cached with the browser Cache API after the first download. Writes go through a wrapper that records a refused write (storage full); the run still completes, and the app says the model couldn't be kept and offers to stop trying to save it. |
| Model loading | The tokenizer and model are loaded directly rather than through `pipeline()`: in 4.3.2, `pipeline()` and the tokenizer loader look up some files on the `main` branch even when a revision is given. The worker fetches `tokenizer.json` and `tokenizer_config.json` at the pinned commit itself; a browser test fails on any hub request that doesn't name the pinned commit. Download progress is counted in the worker's fetch wrapper. |
| Embedding model | `Xenova/bge-small-en-v1.5` at revision `ea104dacec62c0de699686887e3f920caeb4f3e3`, quantized (`q8`), 384 dimensions, [CLS] pooling, L2-normalized, no prefix. ONNX conversion of `BAAI/bge-small-en-v1.5` (MIT, upstream revision `5c38ec7c405ec4b44b94cc5a9bb96e735b38267a`). Replaced `Xenova/all-MiniLM-L6-v2` on 2026-11-26: in a comparison of six commercially licensed models on the three datasets, it agreed best with the ground-truth themes (demo sample ARI 0.47 vs 0.09, test set 0.82 vs 0.13, stress set 0.38 vs 0.29) for about 10 MB more download. MiniLM and most others grouped notes by the product they mention rather than their purpose. |
| Input length | 256 tokens (the model accepts 512; notes are far shorter, and the cap keeps batches small); longer notes are truncated and counted in the run summary. |
| Label model | Chosen in ADR 002 from a measured comparison. |

## Performance budgets

Measured by `npm run bench` (results in `docs/benchmarks/`); a run on the reference setup is marked with `--reference`. Every result records the backend used.

| Budget | Value |
|---|---|
| Warm run, demo sample, labels included | ≤ 20 s |
| Cold run (including downloads) at 50 Mbit/s | ≤ 90 s |
| Total model download | ≤ 330 MB (raised from 300 MB on 2026-11-28 so the label model fits; see [ADR 002](002-label-model.md)) |
| Peak memory | ≤ 2 GB on the reference laptop, ≤ 1 GB on the reference iPhone |
| Main-thread tasks during a run | none over 200 ms |
| Notes per run | 8 to 500 |
| Import file size | ≤ 2 MB |

Reference setup:

| Item | Setup |
|---|---|
| Laptop | MacBook Pro, Apple M2 Pro (10 cores), 16 GB RAM |
| Phone | iPhone 15 Pro Max |
| Connection | 1 Gbit/s; cold-run budgets are measured with the connection throttled to 50 Mbit/s, so the result reflects a typical visitor rather than the reference line |

Latest reference result ([2026-11-28-macbook-m2](../benchmarks/2026-11-28-macbook-m2.md), commit `ee986d8`, before the label model exists, WebAssembly backend in headless Chromium):

| Budget | Measured | Verdict |
|---|---|---|
| Warm run, demo sample (mean of 10) | 2.0 s | pass |
| Cold run at 50 Mbit/s, demo sample (mean of 3) | 17.8 s | pass |
| Total model download | 58.8 MB | pass |
| Peak memory, laptop, demo sample | 1.03 GB (resident set size, which overstates; the 500-note interface run peaked at 1.19 GB) | pass |
| Peak memory, iPhone | not measured yet (by hand with Safari Web Inspector) | — |
| 500 notes through the interface | 12.2 s | pass |
| Main-thread blocks over 200 ms | 0 | pass |

Clustering results match the CI runs exactly (the runs are seeded): demo sample mean ARI 0.632, 4–6 themes per run.

Measurement methods (`scripts/bench.mjs`): peak memory of the browser and all its processes, sampled every 100 ms, as proportional set size on Linux and resident set size elsewhere (which overstates, because shared pages count once per process); cross-origin isolation is off, so `performance.measureUserAgentSpecificMemory` is unavailable. The iPhone is measured by hand with Safari Web Inspector. Cold runs use a fresh browser profile and delay each request by its file size at 50 Mbit/s (size from a HEAD request) before it goes out; parallel downloads overlap, so this approximates a shared link rather than shaping traffic. Main-thread blocking is measured with a 20 ms heartbeat on the page (the Long Tasks API reports nothing in headless Chromium): a tick arriving more than 50 ms late is recorded as a block of that length, so blocks under 50 ms are not recorded, checked against a deliberate 300 ms task before each benchmark, including one run per dataset through the real interface. In those interface runs blocking counts from the click on "Find themes" until the themes and the whole note list are in the page; the time Chromium takes to fill the text box with the test's notes is the browser's own work and is reported separately.

## Pipeline constants

Defined once in `src/pipeline/constants.js`; documentation and tests read them from there.

| Constant | Value | Meaning |
|---|---|---|
| `REDUCED_DIMENSIONS` | 28 | dimensions kept by PCA before clustering |
| `K_MAX` | 12 | largest number of themes considered |
| `MIN_NOTES_PER_THEME` | 6 | k range ends at floor(n / 6); was 4, changed after the 2026-11-26 benchmarks (see docs/ARCHITECTURE.md) |
| `MIN_CLUSTER_SIZE` | 3 | smaller themes are merged into the nearest one |
| `AGGLOMERATIVE_MAX_N` | 150 | agglomerative clustering is skipped above this many notes |
| `KMEANS_RUNS` | 30 | k-means initializations per k; the best is kept |

Values and the benchmark results behind them: [docs/ARCHITECTURE.md § Clustering constants](../ARCHITECTURE.md#clustering-constants).

## Hosting

The runtime WebAssembly files are 14–27 MB each, under the static host's per-file limits; model weights are never committed or self-hosted.

## Consequences

- The browser fetches code only from this site; the network-log test in `tests/e2e/privacy.spec.js` fails if that changes.
- A blocked model host stops the app with a clear message rather than silently falling back.
