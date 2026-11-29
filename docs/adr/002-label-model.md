# ADR 002: Label model

**Status:** accepted on 2026-11-28. **flan-t5-base** is the label model (`LABEL_MODEL` in `src/worker/runtime-config.js`). The owner raised the download budget from 300 MB to 330 MB so it fits (see [Decision](#decision)).

## Context

Each theme needs a short name. A small language model running in the browser proposes one from the theme's keyphrases and example notes. Every proposal must pass three gates before it is shown (degeneracy, relevance, vocabulary grounding; see [ARCHITECTURE.md](../ARCHITECTURE.md#theme-labels)). If no attempt passes, the theme gets a keyphrase fallback.

The candidates were fixed in advance: three instruction-tuned models whose upstream licenses allow commercial use. The selection rule is the highest pass rate within the attempt limit, among candidates that meet the budgets in [ADR 001](001-runtime.md).

## Candidates

| Candidate | Repository and pinned revision | Precision | Upstream model card and license |
|---|---|---|---|
| flan-t5-base | [Xenova/flan-t5-base](https://huggingface.co/Xenova/flan-t5-base) @ `c6a1b98` | q8 (encoder and merged decoder) | [google/flan-t5-base](https://huggingface.co/google/flan-t5-base), Apache-2.0 |
| SmolLM2-135M-Instruct | [HuggingFaceTB/SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) @ `12fd25f` | q8 | same repository, Apache-2.0 |
| Qwen2.5-0.5B-Instruct | [onnx-community/Qwen2.5-0.5B-Instruct](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) @ `22942cb` | q8 (the repository's q4 file is larger, 786 MB) | [Qwen/Qwen2.5-0.5B-Instruct](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct), Apache-2.0 |

The revisions, file sizes and licenses come from the Model info workflow (`scripts/model-info.mjs`).

## Results

All candidates ran with prompt version 2, decoding settings from `src/pipeline/label-prompt.json`, `MAX_LABEL_ATTEMPTS = 2` and `RELEVANCE_THRESHOLD = 0.7`. Each ran on the same GitHub runner in one job (CI run 46211611979, commit `b4fbe0e`): 5 warm runs (seeds 42–46) and 2 cold runs per dataset.

These are CI figures, not the reference laptop. On the MacBook the embedding-only warm run was about 1.9 times faster than on CI. Download size doesn't depend on the machine.

**Pass rate** is the share of themes whose generated label passed every gate, pooled over the warm runs. It's shown as first attempt / within 2 attempts.

| Dataset | Measure | flan-t5-base | SmolLM2-135M | Qwen2.5-0.5B |
|---|---|---|---|---|
| sample (50 notes) | pass rate | 0.62 / 0.67 | 0.04 / 0.04 | 0.29 / 0.46 |
| | warm run, mean (label stage) | 13.3 s (7.7 s) | 42.5 s (37.8 s) | 68.1 s (57.3 s) |
| | cold run at 50 Mbit/s, mean | 54.5 s | 78.0 s | 165.8 s |
| | peak memory, warm runs (PSS) | 1.60 GB | 1.30 GB | 3.14 GB |
| test (16 notes) | pass rate | 0.50 / 0.50 | 0.00 / 0.00 | 0.40 / 0.60 |
| | warm run, mean (label stage) | 8.0 s (3.4 s) | 20.3 s (16.7 s) | 32.9 s (23.5 s) |
| | cold run at 50 Mbit/s, mean | 46.5 s | 56.2 s | 134.4 s |
| | peak memory, warm runs (PSS) | 1.58 GB | 1.30 GB | 3.11 GB |
| stress (180 notes) | pass rate | 0.59 / 0.64 | 0.00 / 0.00 | 0.28 / 0.41 |
| | warm run, mean (label stage) | 26.0 s (17.6 s) | 94.2 s (87.1 s) | 149.9 s (133.4 s) |
| | cold run at 50 Mbit/s, mean | 65.0 s | 129.3 s | 231.6 s |
| | peak memory, warm runs (PSS) | 1.60 GB | 1.40 GB | 3.28 GB |
| all | total download (both models) | **320.5 MB** | 188.9 MB | 546.4 MB |
| all | 500 notes through the interface | 32.4 s | 99.4 s | 143.1 s |

Memory is the highest peak over the warm runs. The budget table in each benchmark report also counts the interface run, which can be slightly higher (SmolLM2: 1.31 GB).

The workflow writes its reports as `ci-labels-<candidate>`. They're committed under dated names, with only the `name` field changed.

Sources:
- [flan-t5-base](../benchmarks/2026-11-29-labels-flan-t5-base.md)
- [SmolLM2-135M](../benchmarks/2026-11-29-labels-smollm2-135m.md)
- [Qwen2.5-0.5B](../benchmarks/2026-11-29-labels-qwen2.5-0.5b.md)

A first run with prompt version 1 and a 0.35 relevance threshold ([files `2026-11-29-labels-prompt1-*`](../benchmarks/)) showed the gates were too loose. SmolLM2 mostly described the task ("The note group is named…"). Every on-topic text scored 0.5 to 0.9 for relevance, so a threshold of 0.35 let unrelated sentences through. Prompt version 2 added two few-shot examples, the degeneracy gate became stricter, and the threshold rose to 0.7.

## Against the budgets

| Budget | flan-t5-base | SmolLM2-135M | Qwen2.5-0.5B |
|---|---|---|---|
| Warm ≤ 20 s (demo sample) | pass (13.3 s) | fail (42.5 s on CI; about 22 s expected on the reference laptop) | fail |
| Cold ≤ 90 s | pass | pass | fail |
| Download ≤ 300 MB (330 MB from 2026-11-28) | **fail at 300 MB, pass at 330 MB (320.5 MB)** | pass | fail |
| Memory ≤ 2 GB (laptop) | pass | pass | fail |
| 500 notes ≤ 40 s | pass | fail | fail |
| License allows commercial use | yes | yes | yes |

No candidate meets every budget:
- flan-t5-base misses only the download budget, by 20.5 MB (7%), and has the highest pass rate.
- SmolLM2-135M fits the download, but it's slow on the long few-shot prompt and almost never produces a usable name.
- Qwen2.5-0.5B is over every budget.

## Quality, honestly

Even the best candidate's names are uneven. They often name the products a group mentions ("Chocolate glaze on plain buns") or quote one note ("Waited 15 min for a latte"), rather than the group's purpose ("Service complaints"). The gates catch empty, chatty, off-topic and copied output. They can't judge whether a name captures the purpose. That is why the pass rate is a gate pass rate, not a quality score.

## Decision

When no model met every budget, the plan allowed two ways forward: revise the download budget, or ship v1 with keyphrase names and move generated labels to v1.1.

On 2026-11-28 the owner chose the first. The total model download budget rose from 300 MB to 330 MB, measured as the benchmark reports it (binary megabytes). That leaves about 10 MB of headroom over flan-t5-base's 320.5 MB.

With that budget the selection rule picks **flan-t5-base**. It meets every budget, and it has the highest pass rate within two attempts on all three datasets. Generated names ship in v1, behind the gates and the keyphrase fallback.

The slice's exit gate was a full benchmark rerun with flan-t5-base in the app. It passed every budget, at a 0.68 pass rate within two attempts on the demo sample. Details are in [2026-11-29-labels-exit-committed](../benchmarks/2026-11-29-labels-exit-committed.md) and [ARCHITECTURE.md](../ARCHITECTURE.md#theme-labels).
