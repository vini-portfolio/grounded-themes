// Data for the Explore views, kept separate from the DOM so it can be unit tested.

/** The download size the benchmark measured for both models (cold demo run), in bytes. */
export const MODEL_DOWNLOAD_BYTES = 336119389;

/** "about 321 MB" (binary megabytes, as the benchmark reports them). */
export function downloadSizeText(bytes = MODEL_DOWNLOAD_BYTES) {
  return `about ${Math.round(bytes / 1048576)} MB`;
}

/**
 * True when the browser cache holds every model the app needs: at least one
 * ONNX file for each model at its pinned revision (encoder and decoder for a
 * sequence-to-sequence model). A partly saved set still means a big download.
 * @param {string[]} urls cached request URLs
 * @param {{id: string, revision: string, kind?: string}[]} models
 */
export function modelsCached(urls, models) {
  return models.every((m) => {
    // The hub may serve /resolve/<rev>/ from /api/resolve-cache/models/<id>/<rev>/.
    const paths = [`/${m.id}/resolve/${m.revision}/`, `/api/resolve-cache/models/${m.id}/${m.revision}/`];
    const onnx = urls.filter((u) => paths.some((p) => u.includes(p)) && /\.onnx(_data)?$/.test(u.split('?')[0]));
    if (m.kind === 'seq2seq') return ['encoder', 'decoder'].every((part) => onnx.some((u) => u.includes(part)));
    return onnx.length > 0;
  });
}

/** True when a theme's name was built from keyphrases rather than by the label model. */
export const isKeyphraseLabel = (theme) =>
  theme.fallback === true || theme.labelSource === 'fallback' || theme.labelSource === 'keyphrase';

/** The marker shown next to a theme name that came from keyphrases instead of the label model. */
export const FALLBACK_MARKER = 'keyphrase label';

/**
 * One tile per theme, largest first: note count, share of all notes, keyphrases.
 * @param {{label: string, labelSource?: string, noteIndexes: number[], keyphrases: string[]}[]} themes
 * @param {number} noteCount
 */
export function insightTiles(themes, noteCount) {
  return themes
    .map((theme, index) => ({
      index,
      label: theme.label,
      fallback: isKeyphraseLabel(theme),
      count: theme.noteIndexes.length,
      share: noteCount ? theme.noteIndexes.length / noteCount : 0,
      keyphrases: theme.keyphrases.slice(0, 5),
    }))
    .sort((a, b) => b.count - a.count || a.index - b.index);
}

/** Whole-run figures for the top of the Insights view. */
export function insightTotals(themes, noteCount) {
  const counts = themes.map((t) => t.noteIndexes.length);
  return {
    notes: noteCount,
    themes: themes.length,
    largest: counts.length ? Math.max(...counts) : 0,
    smallest: counts.length ? Math.min(...counts) : 0,
  };
}

/**
 * Places every note on a square map from its 2-D projection.
 * Returns points in [pad, size - pad] on both axes (y grows downward, as in SVG),
 * each with its note index and theme index, plus one centroid per theme.
 * @param {[number, number][]} coordinates one [x, y] per note
 * @param {{noteIndexes: number[]}[]} themes
 */
export function mapLayout(coordinates, themes, size = 600, pad = 24) {
  const themeOf = new Array(coordinates.length).fill(-1);
  themes.forEach((t, ti) => t.noteIndexes.forEach((i) => (themeOf[i] = ti)));
  const xs = coordinates.map((c) => c[0]);
  const ys = coordinates.map((c) => c[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // One scale for both axes keeps distances honest; a flat axis is centered.
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  const k = (size - 2 * pad) / span;
  const offX = pad + (size - 2 * pad - (maxX - minX) * k) / 2;
  const offY = pad + (size - 2 * pad - (maxY - minY) * k) / 2;
  const points = coordinates.map(([x, y], i) => ({
    note: i,
    theme: themeOf[i],
    x: round(offX + (x - minX) * k),
    y: round(offY + (maxY - y) * k),
  }));
  const centroids = themes.map((t, ti) => {
    const own = points.filter((p) => p.theme === ti);
    return {
      theme: ti,
      x: round(own.reduce((s, p) => s + p.x, 0) / (own.length || 1)),
      y: round(own.reduce((s, p) => s + p.y, 0) / (own.length || 1)),
    };
  });
  return { size, points, centroids };
}

const round = (v) => Math.round(v * 10) / 10;
