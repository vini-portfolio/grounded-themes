// Theme labels: a small language model proposes a name from the theme's
// keyphrases and example notes; every proposal must pass three gates before
// it is shown (degeneracy, relevance, vocabulary grounding). Rejected
// proposals are retried with the next prompt template, up to
// MAX_LABEL_ATTEMPTS generations; if none passes, the theme gets a keyphrase
// fallback. Near-duplicate labels across themes are then replaced.
// Pure: the model and the embedder are injected.
import PROMPT from './label-prompt.json' with { type: 'json' };
import { MAX_LABEL_ATTEMPTS, RELEVANCE_THRESHOLD, UNIQUENESS_THRESHOLD } from './constants.js';
import { STOPWORDS, sameWord, tokenize, topKeyphrases } from './keyphrases.js';
import { dot, unit } from './linalg.js';

export { PROMPT };

/** Longest label accepted, in words (longer output counts as degenerate). */
export const MAX_LABEL_WORDS = 8;
/** Longest fallback label, in words. */
export const MAX_FALLBACK_WORDS = 5;

const round = (x, p = 4) => Math.round(x * 10 ** p) / 10 ** p;

/** Shortest label accepted, in words (the prompt asks for 2 to 5). */
export const MIN_LABEL_WORDS = 2;

// Words that show the model talking about the task instead of naming the
// group ("This note group is…", "Sure! Here are…"). A label containing one
// counts as degenerate.
const META_WORDS = new Set(['note', 'notes', 'group', 'groups', 'name', 'named', 'title', 'topic', 'topics', 'sure', 'here', 'answer', 'list']);
const CHATTER_START = /^(?:the|this|these|it|i|my|you|your|here|sure|a|an)\s+(?:note|notes|group|is|are|list|name|topic|answer|subject|text)\b/i;

/** The few-shot examples as (prompt, name) pairs, rendered with the first template. */
export function fewShot() {
  return PROMPT.examples.map((e) => ({
    prompt: PROMPT.templates[0].replace('{keyphrases}', e.keyphrases).replace('{notes}', e.notes),
    name: e.name,
  }));
}

/** Builds the prompt for a theme and attempt (1-based). */
export function buildPrompt({ keyphrases, exampleNotes }, attempt) {
  const template = PROMPT.templates[Math.min(attempt, PROMPT.templates.length) - 1];
  const notes = exampleNotes
    .slice(0, PROMPT.exampleNotes)
    .map((n) => {
      const flat = String(n).replace(/\s+/g, ' ').trim();
      return `- ${flat.length > PROMPT.exampleNoteChars ? `${flat.slice(0, PROMPT.exampleNoteChars)}…` : flat}`;
    })
    .join('\n');
  return template.replace('{keyphrases}', keyphrases.join(', ')).replace('{notes}', notes);
}

/**
 * Cleans raw model output into a candidate label: first line only, without a
 * "Name:"-style prefix, quotes, list markers or final punctuation, in
 * sentence case.
 */
export function normalizeLabel(raw) {
  let s = String(raw ?? '')
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l.length > 0) ?? '';
  s = s.replace(/^(?:[-*•\d.)\s]+)/, '');
  s = s.replace(/^(?:name|title|topic|theme|label|answer)\s*[:\-–]\s*/i, '');
  s = s.replace(/^["'“‘`]+|["'”’`]+$/g, '').trim();
  s = s.replace(/[.!?:;,]+$/, '').trim();
  return toSentenceCase(s);
}

/**
 * Sentence case: first word capitalized, other words lowercased unless they
 * are short acronyms (all caps, up to 4 letters) or contain inner capitals.
 */
export function toSentenceCase(s) {
  const words = s.split(/\s+/).filter(Boolean);
  return words
    .map((w, i) => {
      const acronym = /^[A-Z0-9]{2,4}$/.test(w);
      const mixed = /[a-z][A-Z]/.test(w);
      if (acronym || mixed) return w;
      const lower = w.toLowerCase();
      return i === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(' ');
}

/**
 * Degeneracy gate: non-empty, MIN_LABEL_WORDS to MAX_LABEL_WORDS words, no
 * token repeated more than twice, not talking about the task (meta words such
 * as "note" or "name", or chatter like "Sure! Here are…"), and not a copy of
 * (a line of) the prompt or of a few-shot example's name.
 * @returns {{ pass: boolean, reason?: string }}
 */
export function degeneracyGate(label, prompt) {
  const tokens = tokenize(label);
  if (!tokens.length) return { pass: false, reason: 'empty' };
  if (tokens.length > MAX_LABEL_WORDS) return { pass: false, reason: 'too long' };
  if (tokens.length < MIN_LABEL_WORDS) return { pass: false, reason: 'too short' };
  if (CHATTER_START.test(label) || tokens.some((t) => META_WORDS.has(t)) || /[!?":]/.test(label)) {
    return { pass: false, reason: 'talks about the task' };
  }
  const counts = new Map();
  for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
  if ([...counts.values()].some((c) => c > 2)) return { pass: false, reason: 'repeated word' };
  const norm = (x) => tokenize(x).join(' ');
  const l = norm(label);
  const promptLines = String(prompt)
    .split('\n')
    .map((x) => norm(x.replace(/^-\s*/, '')))
    .filter(Boolean);
  // A copy of a whole prompt line (an example note, the instruction, the key-word list).
  const exampleNames = PROMPT.examples.map((e) => norm(e.name));
  if (exampleNames.includes(l) || promptLines.some((p) => p === l || (l.length > 20 && p.includes(l)))) {
    return { pass: false, reason: 'copies the prompt' };
  }
  return { pass: true };
}

/** Relevance gate: cosine similarity of the label's embedding with the theme centroid. */
export function relevanceGate(labelVector, centroid, threshold = RELEVANCE_THRESHOLD) {
  const score = dot(unit(labelVector), centroid);
  return { pass: score >= threshold, score: round(score) };
}

/** Vocabulary grounding gate: at least one content word of the label appears in the theme's notes or keyphrases. */
export function vocabularyGate(label, themeWords) {
  const content = tokenize(label).filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  const hit = content.find((w) => [...themeWords].some((v) => sameWord(w, v)));
  return hit ? { pass: true, word: hit } : { pass: false, reason: 'no word from the notes' };
}

/** Keyphrase fallback: "Keyphrase 1 and keyphrase 2", sentence case, at most 5 words. */
export function fallbackLabel(keyphrases) {
  const ps = keyphrases.filter(Boolean);
  if (!ps.length) return 'Untitled theme';
  const both = ps.length >= 2 ? `${ps[0]} and ${ps[1]}` : ps[0];
  const text = both.split(/\s+/).length <= MAX_FALLBACK_WORDS ? both : ps[0].split(/\s+/).slice(0, MAX_FALLBACK_WORDS).join(' ');
  return toSentenceCase(text);
}

/**
 * Labels every theme.
 * @param {{
 *   themes: { index: number, noteIndexes: number[], keyphrases: string[], scored: { phrase: string }[], centroid: number[] }[],
 *   texts: string[],
 *   generate?: (prompt: string, attempt: number) => Promise<string>,
 *   embed: (texts: string[]) => Promise<{ vectors: ArrayLike<number>[] }>,
 *   maxAttempts?: number, relevanceThreshold?: number, uniquenessThreshold?: number,
 * }} opts
 * @returns {Promise<{ labels: { label: string, source: string, attempts: object[], fallback: boolean }[], replacements: object[] }>}
 */
export async function labelThemes({
  themes,
  texts,
  generate,
  embed,
  maxAttempts = MAX_LABEL_ATTEMPTS,
  relevanceThreshold = RELEVANCE_THRESHOLD,
  uniquenessThreshold = UNIQUENESS_THRESHOLD,
}) {
  const results = [];
  for (const th of themes) {
    if (!generate) {
      results.push({ label: fallbackLabel(th.keyphrases), source: 'keyphrase', attempts: [], fallback: false });
      continue;
    }
    // Example notes: those closest to the centroid.
    const examples = [...th.noteIndexes]
      .map((i) => ({ i, s: th.noteSimilarities?.get(i) ?? 0 }))
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((x) => texts[x.i]);
    const themeWords = new Set([...th.noteIndexes.flatMap((i) => tokenize(texts[i])), ...th.keyphrases.flatMap(tokenize)]);
    const attempts = [];
    let accepted = null;
    for (let attempt = 1; attempt <= maxAttempts && !accepted; attempt += 1) {
      const prompt = buildPrompt({ keyphrases: th.keyphrases, exampleNotes: examples }, attempt);
      let raw = '';
      let error = null;
      try {
        raw = await generate(prompt, attempt);
      } catch (err) {
        error = String(err?.message ?? err);
      }
      const label = normalizeLabel(raw);
      const gates = {};
      gates.degeneracy = error ? { pass: false, reason: 'generation failed' } : degeneracyGate(label, prompt);
      if (gates.degeneracy.pass) {
        try {
          const [v] = (await embed([label])).vectors;
          gates.relevance = relevanceGate(v, th.centroid, relevanceThreshold);
        } catch (err) {
          gates.relevance = { pass: false, reason: `embedding failed: ${String(err?.message ?? err).slice(0, 80)}` };
        }
        gates.vocabulary = vocabularyGate(label, themeWords);
      }
      const pass = Boolean(gates.degeneracy.pass && gates.relevance?.pass && gates.vocabulary?.pass);
      attempts.push({ attempt, raw: String(raw).slice(0, 200), label, gates, pass, ...(error ? { error } : {}) });
      if (pass) accepted = { label, attempt };
    }
    if (accepted) {
      results.push({
        label: accepted.label,
        source: accepted.attempt === 1 ? 'generated' : 'generated-retry',
        attempts,
        fallback: false,
      });
    } else {
      results.push({ label: fallbackLabel(th.keyphrases), source: 'fallback', attempts, fallback: true });
    }
  }

  // Uniqueness: replace the smaller theme's label when two are near-identical.
  // Each replacement is checked again against every other label, so a new
  // name can't duplicate an earlier one. Without a model the names are all
  // keyphrase names: a replaced one stays a keyphrase name, not a fallback.
  const replacements = [];
  if (themes.length > 1) {
    const vecs = (await embed(results.map((r) => r.label))).vectors.map(unit);
    // A theme's label is replaced at most once; a pair still similar after
    // that (the embedding ignores a "(n)" suffix) is left as it is.
    const replaced = new Set();
    const collision = () => {
      for (let a = 0; a < themes.length; a += 1) {
        for (let b = a + 1; b < themes.length; b += 1) {
          if (replaced.has(a) || replaced.has(b)) continue;
          const sim = dot(vecs[a], vecs[b]);
          if (results[a].label.toLowerCase() === results[b].label.toLowerCase() || sim >= uniquenessThreshold) return [a, b, sim];
        }
      }
      return null;
    };
    for (let guard = 0; guard < themes.length * 2; guard += 1) {
      const hit = collision();
      if (!hit) break;
      const [a, b, sim] = hit;
      const [keep, drop] = themes[a].noteIndexes.length >= themes[b].noteIndexes.length ? [a, b] : [b, a];
      const used = new Set(results.filter((_, i) => i !== drop).flatMap((r) => tokenize(r.label)));
      const unused = themes[drop].scored.filter((sc) => !tokenize(sc.phrase).some((w) => [...used].some((k) => sameWord(k, w))));
      const previous = results[drop].label;
      let label = fallbackLabel(unused.length ? topKeyphrases(unused, 2).map((x) => x.phrase) : themes[drop].keyphrases);
      if (results.some((r, i) => i !== drop && r.label.toLowerCase() === label.toLowerCase())) label = `${label} (${drop + 1})`;
      const fromModel = Boolean(generate);
      results[drop] = {
        ...results[drop],
        label,
        source: fromModel ? 'fallback' : 'keyphrase',
        fallback: fromModel,
        replacedLabel: previous,
      };
      replaced.add(drop);
      vecs[drop] = unit((await embed([label])).vectors[0]);
      replacements.push({ theme: themes[drop].index, keptTheme: themes[keep].index, similarity: round(sim), replaced: previous, label });
    }
  }
  return { labels: results, replacements };
}
