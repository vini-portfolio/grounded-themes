// Imports notes from a file: the versioned JSON board format or a CSV
// (RFC 4180) with a `text` column and an optional `author` column. Both
// formats are documented in the README. Pure functions: the page reads the
// file and passes its bytes.
import { MAX_FILE_BYTES } from './limits.js';

export const BOARD_VERSION = 1;

export class ImportError extends Error {}

/** Decodes bytes as UTF-8, rejecting invalid sequences. Drops a leading BOM. */
export function decodeUtf8(bytes) {
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch {
    throw new ImportError('This file isn’t valid UTF-8 text. Save it as UTF-8 and import it again.');
  }
}

/** One line of text per note: line breaks inside a note become spaces. */
const flatten = (s) => String(s).replace(/\s+/g, ' ').trim();

/**
 * Parses the JSON board format: { "version": 1, "notes": [{ "text": "…", "author"?: "…" }] }.
 * Extra fields (an exported board's themes, for example) are ignored.
 */
export function parseBoard(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ImportError('This file isn’t valid JSON.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ImportError('This JSON file isn’t a board: expected an object with "version" and "notes".');
  }
  if (data.version !== BOARD_VERSION) {
    throw new ImportError(`This board has version ${JSON.stringify(data.version ?? null)}; this app reads version ${BOARD_VERSION}.`);
  }
  if (!Array.isArray(data.notes)) throw new ImportError('This board has no "notes" list.');
  return data.notes.map((n, i) => {
    if (!n || typeof n.text !== 'string') throw new ImportError(`Note ${i + 1} has no "text".`);
    if (n.author != null && typeof n.author !== 'string') throw new ImportError(`Note ${i + 1} has an "author" that isn’t text.`);
    return { text: flatten(n.text), ...(n.author ? { author: flatten(n.author) } : {}) };
  }).filter((n) => n.text.length > 0);
}

/**
 * Splits CSV text into rows of fields (RFC 4180): fields may be quoted, quoted
 * fields may contain commas, line breaks and doubled quotes; records end with
 * CRLF or LF.
 */
export function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let i = 0;
  const endField = () => {
    row.push(field);
    field = '';
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };
  while (i < text.length) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        quoted = false;
        i += 1;
        if (i < text.length && !',\r\n'.includes(text[i])) {
          throw new ImportError(`This CSV file is malformed: unexpected text after a closing quote (row ${rows.length + 1}).`);
        }
        continue;
      }
      field += c;
      i += 1;
      continue;
    }
    if (c === '"') {
      if (field.length > 0) throw new ImportError(`This CSV file is malformed: a quote inside an unquoted field (row ${rows.length + 1}).`);
      quoted = true;
      i += 1;
    } else if (c === ',') {
      endField();
      i += 1;
    } else if (c === '\r' || c === '\n') {
      endRow();
      i += c === '\r' && text[i + 1] === '\n' ? 2 : 1;
    } else {
      field += c;
      i += 1;
    }
  }
  if (quoted) throw new ImportError('This CSV file is malformed: a quoted field is never closed.');
  if (field.length > 0 || row.length > 0) endRow();
  return rows.filter((r) => !(r.length === 1 && r[0] === ''));
}

/** Parses a CSV with a header row containing `text` and, optionally, `author`. */
export function parseCsv(text) {
  const rows = parseCsvRows(text);
  if (!rows.length) throw new ImportError('This CSV file is empty.');
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const t = header.indexOf('text');
  const a = header.indexOf('author');
  if (t < 0) throw new ImportError('This CSV file needs a header row with a "text" column.');
  return rows
    .slice(1)
    .map((r, i) => {
      if (r.length !== header.length) {
        throw new ImportError(`This CSV file is malformed: row ${i + 2} has ${r.length} fields, the header has ${header.length}.`);
      }
      const author = a >= 0 ? flatten(r[a]) : '';
      return { text: flatten(r[t]), ...(author ? { author } : {}) };
    })
    .filter((n) => n.text.length > 0);
}

/**
 * Imports a file's bytes. The format comes from the file name (.json or .csv).
 * @param {{ name: string, bytes: Uint8Array }} file
 * @returns {{ format: 'json' | 'csv', notes: { text: string, author?: string }[] }}
 */
export function importFile({ name, bytes }) {
  if (bytes.byteLength > MAX_FILE_BYTES) {
    throw new ImportError(`This file is ${(bytes.byteLength / 1048576).toFixed(1)} MB; the limit is ${MAX_FILE_BYTES / 1048576} MB.`);
  }
  const ext = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase();
  if (ext !== 'json' && ext !== 'csv') throw new ImportError('Import a .json board or a .csv file.');
  const text = decodeUtf8(bytes);
  const notes = ext === 'json' ? parseBoard(text) : parseCsv(text);
  if (!notes.length) throw new ImportError('This file has no notes.');
  return { format: ext, notes };
}
