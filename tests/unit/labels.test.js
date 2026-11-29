import { describe, expect, it } from 'vitest';
import { MAX_LABEL_ATTEMPTS, RELEVANCE_THRESHOLD, UNIQUENESS_THRESHOLD } from '../../src/pipeline/constants.js';
import {
  PROMPT,
  buildPrompt,
  degeneracyGate,
  fallbackLabel,
  labelThemes,
  normalizeLabel,
  relevanceGate,
  toSentenceCase,
  vocabularyGate,
} from '../../src/pipeline/labels.js';
import { tokenize } from '../../src/pipeline/keyphrases.js';
import { mean, unit } from '../../src/pipeline/linalg.js';

// A bag-of-words stand-in for the embedding model: shared words, similar vectors.
const DIMS = 128;
function hashWord(w) {
  let h = 2166136261;
  for (const c of w) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % DIMS;
}
const fakeVector = (text) => {
  const v = new Array(DIMS).fill(0);
  for (const t of tokenize(text)) v[hashWord(t.replace(/s$/, ''))] += 1;
  v[DIMS - 1] += 0.01; // never all zeros
  return unit(v);
};
const fakeEmbed = async (texts) => ({ vectors: texts.map(fakeVector), dims: DIMS });

const TEXTS = [
  'The sourdough loaf collapsed again in the new oven',
  'Croissant layers came out dense, the butter was too warm',
  'Second sourdough attempt was flat and gummy inside',
  'Pumpkin spice muffins for the autumn menu',
  'Apple cider donuts as an autumn special',
  'Pumpkin bread with maple glaze for October',
];
function theme(index, noteIndexes, keyphrases) {
  const centroid = unit(mean(noteIndexes.map((i) => fakeVector(TEXTS[i])), noteIndexes.map((_, j) => j)));
  return {
    index,
    noteIndexes,
    keyphrases,
    scored: keyphrases.map((phrase) => ({ phrase })),
    centroid,
    noteSimilarities: new Map(noteIndexes.map((i) => [i, 1 - i / 10])),
  };
}
const FAILS = theme(0, [0, 1, 2], ['sourdough', 'oven', 'butter']);
const AUTUMN = theme(1, [3, 4, 5], ['pumpkin', 'autumn menu', 'maple glaze']);

describe('prompt template', () => {
  it('is versioned and has decoding settings and one template per attempt', () => {
    expect(PROMPT.version).toBe(2);
    expect(PROMPT.examples.length).toBeGreaterThan(0);
    expect(PROMPT.decoding).toMatchObject({ do_sample: false, max_new_tokens: expect.any(Number) });
    expect(PROMPT.templates.length).toBeGreaterThanOrEqual(MAX_LABEL_ATTEMPTS);
  });

  it('sends a theme its top 3 keyphrases and example notes', async () => {
    const prompts = [];
    await labelThemes({
      themes: [AUTUMN],
      texts: TEXTS,
      embed: fakeEmbed,
      generate: async (prompt) => {
        prompts.push(prompt);
        return 'Autumn pumpkin specials';
      },
    });
    expect(prompts).toHaveLength(1);
    for (const k of AUTUMN.keyphrases) expect(prompts[0]).toContain(k);
    expect(prompts[0]).toContain(`- ${TEXTS[3]}`);
  });
});

describe('normalizing model output', () => {
  it.each([
    ['"Autumn Pumpkin Specials."', 'Autumn pumpkin specials'],
    ['Name: Sourdough failures\nThese notes are about…', 'Sourdough failures'],
    ['1. Seasonal baking ideas!', 'Seasonal baking ideas'],
    ['  ', ''],
    ['FAQ about BBQ menu', 'FAQ about BBQ menu'],
  ])('%j → %j', (raw, label) => {
    expect(normalizeLabel(raw)).toBe(label);
  });

  it('puts labels in sentence case', () => {
    expect(toSentenceCase('CLIENT FAVORITES')).toBe('Client favorites');
    expect(toSentenceCase('iPhone Ordering Issues')).toBe('iPhone ordering issues');
  });
});

// Stored outputs of the kind small models produce, one failure case per gate.
describe('gates on stored model outputs', () => {
  const prompt = buildPrompt({ keyphrases: FAILS.keyphrases, exampleNotes: [TEXTS[0], TEXTS[1], TEXTS[2]] }, 1);

  it('degeneracy rejects empty, repeated, overlong and copied output and accepts a valid label', () => {
    expect(degeneracyGate('', prompt)).toMatchObject({ pass: false, reason: 'empty' });
    expect(degeneracyGate('Bread bread bread bread', prompt)).toMatchObject({ pass: false, reason: 'repeated word' });
    expect(degeneracyGate('A very long answer that keeps going on and on about bread', prompt)).toMatchObject({
      pass: false,
      reason: 'too long',
    });
    expect(degeneracyGate('Sourdough, oven, butter', prompt)).toMatchObject({ pass: false, reason: 'copies the prompt' });
    expect(degeneracyGate(normalizeLabel(TEXTS[0]), prompt).pass).toBe(false);
    expect(degeneracyGate('Sourdough and croissant failures', prompt)).toEqual({ pass: true });
  });

  // Outputs recorded from the label-model comparison (docs/benchmarks/2026-11-29-labels-prompt1-*.json).
  it.each([
    ['Cake', 'too short'],
    ['The note group is named "cranberry orange scon', 'talks about the task'],
    ['Sure! here are some possible names', 'talks about the task'],
    ['A list of notes', 'talks about the task'],
    ['Notes: - low sugar desserts for a', 'talks about the task'],
    ['The note is "muffins and chocolate." it has', 'talks about the task'],
    ['Requests for longer opening hours', 'copies the prompt'],
  ])('degeneracy rejects the recorded output %j (%s)', (label, reason) => {
    expect(degeneracyGate(normalizeLabel(label), prompt)).toMatchObject({ pass: false, reason });
  });

  it.each(['Holiday party orders', 'Price of pies', 'Savory summer barbecue toppings'])('degeneracy accepts the recorded output %j', (label) => {
    expect(degeneracyGate(normalizeLabel(label), prompt)).toEqual({ pass: true });
  });

  it('relevance rejects an off-topic label and accepts an on-topic one', () => {
    // The bag-of-words stand-in scores lower than the real model, so the test uses its own threshold.
    const threshold = 0.2;
    const off = relevanceGate(fakeVector('Quarterly tax filing'), FAILS.centroid, threshold);
    const on = relevanceGate(fakeVector('Sourdough and croissant failures'), FAILS.centroid, threshold);
    expect(off).toMatchObject({ pass: false });
    expect(off.score).toBeLessThan(threshold);
    expect(on).toMatchObject({ pass: true });
    expect(on.score).toBeGreaterThanOrEqual(threshold);
    // The default threshold is the constant.
    expect(relevanceGate(fakeVector('x'), FAILS.centroid).pass).toBe(relevanceGate(fakeVector('x'), FAILS.centroid, RELEVANCE_THRESHOLD).pass);
  });

  it('vocabulary rejects a label with no word from the notes and accepts one with a plural match', () => {
    const words = new Set(FAILS.noteIndexes.flatMap((i) => tokenize(TEXTS[i])));
    expect(vocabularyGate('Kitchen mishaps', words)).toMatchObject({ pass: false });
    expect(vocabularyGate('Croissants gone wrong', words)).toMatchObject({ pass: true, word: 'croissants' });
  });
});

describe('retries and fallback', () => {
  it(`stops after MAX_LABEL_ATTEMPTS (${MAX_LABEL_ATTEMPTS}) when every attempt fails, and falls back`, async () => {
    let calls = 0;
    const { labels } = await labelThemes({
      themes: [FAILS],
      texts: TEXTS,
      embed: fakeEmbed,
      generate: async () => {
        calls += 1;
        return 'Bread bread bread bread';
      },
    });
    expect(calls).toBe(MAX_LABEL_ATTEMPTS);
    expect(labels[0]).toMatchObject({ label: 'Sourdough and oven', source: 'fallback', fallback: true });
    expect(labels[0].label.split(' ').length).toBeLessThanOrEqual(5);
    expect(labels[0].attempts.map((a) => a.attempt)).toEqual([1, 2]);
  });

  it('uses the next prompt template on a retry and records which attempt passed', async () => {
    const seen = [];
    const { labels } = await labelThemes({
      themes: [FAILS],
      texts: TEXTS,
      embed: fakeEmbed,
      generate: async (prompt, attempt) => {
        seen.push(prompt.split('\n')[0]);
        return attempt === 1 ? '' : 'Sourdough and croissant failures';
      },
      relevanceThreshold: 0.2,
    });
    expect(seen[0]).not.toBe(seen[1]);
    expect(labels[0]).toMatchObject({ label: 'Sourdough and croissant failures', source: 'generated-retry', fallback: false });
  });

  it('treats a generation error as a failed attempt', async () => {
    const { labels } = await labelThemes({
      themes: [FAILS],
      texts: TEXTS,
      embed: fakeEmbed,
      generate: async () => {
        throw new Error('out of memory');
      },
    });
    expect(labels[0].fallback).toBe(true);
    expect(labels[0].attempts[0]).toMatchObject({ error: 'out of memory', pass: false });
  });

  it('keeps the fallback within 5 words', () => {
    expect(fallbackLabel(['almond croissant', 'sea salt'])).toBe('Almond croissant and sea salt');
    expect(fallbackLabel(['almond croissant', 'sea salt cookie'])).toBe('Almond croissant');
    expect(fallbackLabel(['pumpkin'])).toBe('Pumpkin');
  });
});

describe('unique labels', () => {
  it('replaces the smaller theme’s near-identical label once and records it', async () => {
    const big = theme(0, [0, 1, 2], ['sourdough', 'oven', 'butter']);
    const small = { ...theme(1, [3, 4], ['pumpkin', 'autumn']), scored: [{ phrase: 'pumpkin' }, { phrase: 'autumn' }] };
    const { labels, replacements } = await labelThemes({
      themes: [big, small],
      texts: TEXTS,
      // The generated label embeds identically for both themes; anything else embeds normally.
      embed: async (texts) => ({ vectors: texts.map((x) => (x === 'Oven and autumn ideas' ? unit([1, ...new Array(DIMS - 1).fill(0)]) : fakeVector(x))) }),
      // Both themes' notes contain a word of this label, so it passes for both.
      generate: async () => 'Oven and autumn ideas',
      relevanceThreshold: -1,
    });
    expect(replacements).toHaveLength(1);
    // The replacement skips keyphrases that share a word with the kept label ("autumn").
    expect(replacements[0]).toMatchObject({ theme: 1, keptTheme: 0, replaced: 'Oven and autumn ideas', label: 'Pumpkin' });
    expect(replacements[0].similarity).toBeGreaterThanOrEqual(UNIQUENESS_THRESHOLD);
    expect(labels[0]).toMatchObject({ label: 'Oven and autumn ideas', fallback: false });
    expect(labels[1]).toMatchObject({ label: 'Pumpkin', fallback: true, source: 'fallback' });
  });

  it('without a model, a colliding keyphrase name is replaced but stays a keyphrase name (not a fallback)', async () => {
    const big = theme(0, [0, 1, 2], ['sourdough', 'oven', 'butter']);
    const small = { ...theme(1, [3, 4], ['sourdough', 'oven']), scored: [{ phrase: 'sourdough' }, { phrase: 'pumpkin' }, { phrase: 'autumn' }] };
    const { labels, replacements } = await labelThemes({ themes: [big, small], texts: TEXTS, embed: fakeEmbed });
    expect(replacements).toHaveLength(1);
    expect(labels[1]).toMatchObject({ label: 'Pumpkin and autumn', source: 'keyphrase', fallback: false });
  });

  it('checks a replacement against every other label, not only later ones', async () => {
    const t = (i, idx, k) => ({ ...theme(i, idx, k), scored: k.map((phrase) => ({ phrase })) });
    const themes = [t(0, [0, 1, 2], ['sourdough', 'oven']), t(1, [3], ['pumpkin', 'autumn', 'sourdough', 'oven']), t(2, [4, 5], ['pumpkin', 'autumn'])];
    const { labels } = await labelThemes({ themes, texts: TEXTS, embed: fakeEmbed });
    const names = labels.map((l) => l.label.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('treats an embedding failure during the gates as a failed attempt', async () => {
    let calls = 0;
    const { labels } = await labelThemes({
      themes: [FAILS],
      texts: TEXTS,
      embed: async (texts) => {
        calls += 1;
        if (calls <= 2) throw new Error('embedder down');
        return fakeEmbed(texts);
      },
      generate: async () => 'Sourdough and croissant failures',
    });
    expect(labels[0].fallback).toBe(true);
    expect(labels[0].attempts[0].gates.relevance).toMatchObject({ pass: false, reason: 'embedding failed: embedder down' });
  });

  it('without a model, names themes from keyphrases', async () => {
    const { labels } = await labelThemes({ themes: [FAILS, AUTUMN], texts: TEXTS, embed: fakeEmbed });
    expect(labels.map((l) => [l.label, l.source])).toEqual([
      ['Sourdough and oven', 'keyphrase'],
      ['Pumpkin and autumn menu', 'keyphrase'],
    ]);
  });
});
