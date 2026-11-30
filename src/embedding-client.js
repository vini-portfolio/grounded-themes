// Main-thread wrapper around the inference worker.

/**
 * @typedef {{ vectors: Float32Array[], dims: number, themes: { label: string, keyphrases: string[], noteIndexes: number[] }[],
 *   assignments: number[], coordinates: number[][], truncated: number, backend: string, cacheFailed: boolean }} RunResult
 * @typedef {{ kind: string, hosts: string[], message: string }} EmbedFailure
 */

export class EmbeddingError extends Error {
  /** @param {EmbedFailure} failure */
  constructor(failure) {
    super(failure.message);
    this.name = 'EmbeddingError';
    this.kind = failure.kind;
    this.hosts = failure.hosts ?? [];
  }
}

/**
 * Resolves to 'webgpu' only when a WebGPU adapter is actually available
 * (headless and some locked-down browsers expose navigator.gpu without one).
 * @returns {Promise<'webgpu' | 'wasm'>}
 */
export async function detectBackend() {
  try {
    const adapter = await navigator.gpu?.requestAdapter();
    return adapter ? 'webgpu' : 'wasm';
  } catch {
    return 'wasm';
  }
}

export function createEmbedder({ onProgress = () => {} } = {}) {
  let worker = null;
  let nextId = 1;
  const pending = new Map();

  function start() {
    worker = new Worker(new URL('./worker/inference.worker.js', import.meta.url), { type: 'module' });
    worker.addEventListener('message', (event) => {
      const msg = event.data;
      if (msg.type === 'progress') onProgress(msg);
      const entry = pending.get(msg.id);
      if (!entry) return;
      if (msg.type === 'stage') return entry.onStage?.(msg.stage);
      if (msg.type === 'event') return entry.onEvent?.(msg.event);
      pending.delete(msg.id);
      if (msg.type === 'run-result') {
        const vectors = [];
        for (let i = 0; i < msg.count; i += 1) vectors.push(msg.vectors.subarray(i * msg.dims, (i + 1) * msg.dims));
        const { themes, assignments, coordinates, truncated, backend, cacheFailed, downloadedBytes, loadMs, modelId, labelModelId } = msg;
        entry.resolve({
          vectors,
          dims: msg.dims,
          themes,
          assignments,
          coordinates,
          truncated,
          backend,
          cacheFailed,
          downloadedBytes,
          loadMs,
          modelId,
          labelModelId,
        });
      } else if (msg.type === 'error') {
        entry.reject(new EmbeddingError(msg));
      }
    });
    worker.addEventListener('error', (event) => {
      event.preventDefault();
      const failure = { kind: 'crash', hosts: [], message: event.message || 'worker stopped' };
      for (const entry of pending.values()) entry.reject(new EmbeddingError(failure));
      pending.clear();
      worker.terminate();
      worker = null;
    });
  }

  return {
    /**
     * Runs the pipeline on the worker.
     * @param {string[]} texts
     * @param {{ backend?: 'webgpu' | 'wasm', cache?: boolean, seed?: number,
     *           onStage?: (stage: string) => void, onEvent?: (event: object) => void }} [opts]
     * @returns {Promise<RunResult>}
     */
    run(texts, { backend = 'wasm', cache = true, seed = 42, onStage, onEvent, modelOverride, labelModelOverride, pipelineOptions } = {}) {
      if (!worker) start();
      const id = nextId++;
      return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject, onStage, onEvent });
        worker.postMessage({ type: 'run', id, texts, backend, cache, seed, modelOverride, labelModelOverride, pipelineOptions });
      });
    },
    /** Test builds only: make the worker fail in a given way on the next call. */
    injectFault(kind) {
      if (import.meta.env.VITE_FAULT_HOOKS !== '1') return;
      if (!worker) start();
      worker.postMessage({ type: 'fault', kind });
    },
    terminate() {
      worker?.terminate();
      worker = null;
    },
  };
}
