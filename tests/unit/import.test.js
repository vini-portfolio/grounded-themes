import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ImportError, importFile, parseCsv, parseCsvRows } from '../../src/io/import.js';
import { MAX_FILE_BYTES, MAX_NOTES, MIN_NOTES, noteCountProblem } from '../../src/io/limits.js';
import { boardJson, mdText, summaryMarkdown } from '../../src/io/export.js';

const fixture = (name) => ({ name, bytes: new Uint8Array(readFileSync(new URL(`../fixtures/import/${name}`, import.meta.url))) });

describe('importing files', () => {
  it('imports a JSON board with authors', () => {
    const { format, notes } = importFile(fixture('board.json'));
    expect(format).toBe('json');
    expect(notes).toHaveLength(10);
    expect(notes[0]).toEqual({ text: 'Note number 1 about croissants and pricing', author: 'Person 1' });
  });

  it('imports an RFC 4180 CSV with quoted commas, embedded line breaks and doubled quotes', () => {
    const { format, notes } = importFile(fixture('notes.csv'));
    expect(format).toBe('csv');
    expect(notes).toHaveLength(9);
    expect(notes[0]).toEqual({ text: 'Customers love the almond croissant, especially on weekends', author: 'Ana' });
    // A line break inside a note becomes a space: one note per line in the text box.
    expect(notes[1].text).toBe('The sourdough came out flat again, second time this week');
    expect(notes[2].text).toBe('She said "best scone in town"');
    expect(notes[3]).toEqual({ text: 'Plain note without quotes' });
  });

  it('accepts LF line endings, a BOM and a header in any case', () => {
    const bytes = new TextEncoder().encode('﻿Author,TEXT\nAna,first\nBo,second\n');
    expect(importFile({ name: 'x.CSV', bytes }).notes).toEqual([
      { text: 'first', author: 'Ana' },
      { text: 'second', author: 'Bo' },
    ]);
  });

  it.each([
    ['invalid-utf8.csv', /isn’t valid UTF-8/],
    ['invalid.json', /isn’t valid JSON/],
    ['wrong-version.json', /version 2; this app reads version 1/],
    ['malformed.csv', /malformed: a quoted field is never closed/],
    ['mismatch.csv', /row 2 has 3 fields, the header has 2/],
  ])('rejects %s with its own message', (name, message) => {
    expect(() => importFile(fixture(name))).toThrow(ImportError);
    expect(() => importFile(fixture(name))).toThrow(message);
  });

  it('rejects a file over the size limit before reading it', () => {
    const big = { name: 'big.csv', bytes: new Uint8Array(MAX_FILE_BYTES + 1) };
    expect(() => importFile(big)).toThrow(/limit is 2 MB/);
  });

  it('rejects other file types and files without notes', () => {
    expect(() => importFile({ name: 'notes.txt', bytes: new Uint8Array(1) })).toThrow(/\.json board or a \.csv/);
    expect(() => importFile({ name: 'e.csv', bytes: new TextEncoder().encode('text\n\n') })).toThrow(/no notes/);
    expect(() => parseCsv('author\nAna\n')).toThrow(/"text" column/);
    expect(() => parseCsvRows('a,b"c\n')).toThrow(/quote inside an unquoted field/);
    expect(() => parseCsvRows('"a"b\n')).toThrow(/after a closing quote/);
  });
});

describe('note limits', () => {
  it(`accepts ${MIN_NOTES} to ${MAX_NOTES} notes and says which limit is exceeded`, () => {
    expect(noteCountProblem(MIN_NOTES)).toBeNull();
    expect(noteCountProblem(MAX_NOTES)).toBeNull();
    expect(noteCountProblem(MIN_NOTES - 1)).toBe(`Add at least ${MIN_NOTES} notes, one per line (you have ${MIN_NOTES - 1}).`);
    expect(noteCountProblem(MAX_NOTES + 1)).toMatch(new RegExp(`at most ${MAX_NOTES} notes \\(you have ${MAX_NOTES + 1}\\)`));
  });
});

describe('exports', () => {
  const run = {
    notes: [{ text: 'Price of *pies* is high', author: 'Ana' }, { text: 'Cake # sizes' }, { text: 'Scones sell out' }],
    themes: [
      { label: 'Pricing questions', labelSource: 'generated', keyphrases: ['price', 'pies'], noteIndexes: [0, 1] },
      { label: 'Scones and sell', labelSource: 'fallback', keyphrases: ['scones', 'sell'], noteIndexes: [2] },
    ],
    models: { embedding: 'Xenova/bge-small-en-v1.5', label: 'Xenova/flan-t5-base@c6a1b98:q8' },
    createdAt: '2026-11-29T20:00:00.000Z',
  };

  it('the JSON board holds every note and theme and imports again', () => {
    const json = boardJson(run);
    const parsed = JSON.parse(json);
    expect(parsed.themes.map((t) => t.label)).toEqual(['Pricing questions', 'Scones and sell']);
    const back = importFile({ name: 'board.json', bytes: new TextEncoder().encode(json) });
    expect(back.notes).toEqual([{ text: 'Price of *pies* is high', author: 'Ana' }, { text: 'Cake # sizes' }, { text: 'Scones sell out' }]);
  });

  it('the Markdown summary holds every note and label, marks fallbacks and escapes Markdown', () => {
    const md = summaryMarkdown(run);
    expect(md).toContain('## Pricing questions\n');
    expect(md).toContain('## Scones and sell (named from keywords)');
    expect(md).toContain('- Price of \\*pies\\* is high');
    expect(md).toContain('- Cake \\# sizes');
    expect(md).toContain('- Scones sell out');
    expect(md).not.toContain('Ana'); // authors aren't shown
    expect(mdText('a\nb <x>')).toBe('a b \\<x\\>');
    expect(mdText('1. first')).toBe('1\\. first');
    expect(mdText('- dash & ~~strike~~')).toBe('\\- dash \\& \\~\\~strike\\~\\~');
  });
});
