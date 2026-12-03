// Exports a run as local files, generated in the browser: the board as JSON
// (the import format plus the themes, so it can be imported again) and a
// Markdown summary.
import { BOARD_VERSION } from './import.js';

// Names built from keyphrases: the label model's names failed their checks, or it didn't run.
const FALLBACK_SOURCES = new Set(['fallback', 'keyphrase']);

/**
 * @param {{
 *   notes: { text: string, author?: string }[],
 *   themes: { label: string, labelSource?: string, keyphrases: string[], noteIndexes: number[] }[],
 *   models: { embedding: string, label: string | null },
 *   createdAt: string,
 * }} run
 */
export function boardJson(run) {
  const board = {
    version: BOARD_VERSION,
    createdAt: run.createdAt,
    notes: run.notes.map((n) => ({ text: n.text, ...(n.author ? { author: n.author } : {}) })),
    themes: run.themes.map((t) => ({
      label: t.label,
      labelSource: t.labelSource ?? 'keyphrase',
      keyphrases: t.keyphrases,
      noteIndexes: t.noteIndexes,
    })),
    models: run.models,
  };
  return `${JSON.stringify(board, null, 2)}\n`;
}

/** Escapes characters that would change Markdown structure inside a line. */
export function mdText(s) {
  return String(s)
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/([\\`*_[\]<>#|~&])/g, '\\$1')
    .replace(/^(\d+)([.)])/, '$1\\$2') // "1." would start a numbered list
    .replace(/^([-+])/, '\\$1'); // "-" or "+" would start a nested list
}

export function summaryMarkdown(run) {
  const L = [];
  const n = run.notes.length;
  const k = run.themes.length;
  L.push(`# Grounded Themes: ${n} notes in ${k} ${k === 1 ? 'theme' : 'themes'}`, '');
  L.push(`Created ${run.createdAt} in the browser.`);
  L.push(`Models: ${run.models.embedding} (embeddings)${run.models.label ? `, ${run.models.label} (theme names)` : ''}.`);
  if (run.themes.some((t) => FALLBACK_SOURCES.has(t.labelSource))) {
    L.push('Themes marked "keyphrase label" got their name from keyphrases instead of the label model.');
  }
  for (const t of run.themes) {
    const marker = FALLBACK_SOURCES.has(t.labelSource) ? ' (keyphrase label)' : '';
    L.push('', `## ${mdText(t.label)}${marker}`, '');
    L.push(`${t.noteIndexes.length} ${t.noteIndexes.length === 1 ? 'note' : 'notes'}. Keyphrases: ${t.keyphrases.map(mdText).join(', ')}.`, '');
    for (const i of t.noteIndexes) L.push(`- ${mdText(run.notes[i].text)}`);
  }
  return `${L.join('\n')}\n`;
}

/** Starts a download of text as a file (no network involved). */
export function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
