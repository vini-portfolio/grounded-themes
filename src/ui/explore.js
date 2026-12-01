// The Explore views: Insights tiles and the semantic map, with a table as the map's text alternative.
import { FALLBACK_MARKER, insightTiles, insightTotals, mapLayout } from '../explore-model.js';
import { h } from './dom.js';

const SVG = 'http://www.w3.org/2000/svg';
const COLORS = 8; // --theme-0 … --theme-7 in styles.css; numbers on the map tell repeats apart

/** Minimal SVG builder (text set with textContent, like h()). */
function s(tag, attrs = {}, children = []) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, String(v));
  for (const c of children) el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  return el;
}

/** True when a theme's name was built from keyphrases rather than by the label model. */
export const isKeyphraseLabel = (theme) => theme.fallback || theme.labelSource === 'fallback' || theme.labelSource === 'keyphrase';

/** A theme name with the fallback marker when the name came from keyphrases. */
export function themeName(theme, tag = 'span', attrs = {}) {
  return h(tag, attrs, [
    theme.label,
    isKeyphraseLabel(theme)
      ? h('span', { class: 'label-note' }, [h('span', { class: 'visually-hidden' }, [', ']), FALLBACK_MARKER])
      : null,
  ]);
}

function bar(share) {
  const fill = h('span');
  fill.style.width = pct(share); // set through the DOM, so a strict style CSP still allows it
  return fill;
}

const pct = (share) => `${Math.round(share * 100)}%`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function insightsView(themes, notes) {
  const totals = insightTotals(themes, notes.length);
  const tiles = insightTiles(themes, notes.length);
  return h('section', { class: 'explore-view', 'aria-labelledby': 'insights-heading' }, [
    h('h3', { id: 'insights-heading' }, ['Insights']),
    h('p', { class: 'hint' }, [
      `${plural(totals.notes, 'note')} in ${plural(totals.themes, 'theme')}. The largest theme has ${plural(totals.largest, 'note')}, the smallest ${totals.smallest}.`,
    ]),
    h(
      'ol',
      { class: 'tiles' },
      tiles.map((t) =>
        h('li', { class: 'tile', 'data-theme': String(t.index) }, [
          themeName(t, 'h4'),
          h('p', { class: 'tile-figure' }, [
            h('span', { class: 'tile-count' }, [plural(t.count, 'note')]),
            ` · ${pct(t.share)} of all notes`,
          ]),
          // The bar repeats the percentage above it, so screen readers skip it.
          h('div', { class: 'share-bar', 'aria-hidden': 'true' }, [bar(t.share)]),
          t.keyphrases.length
            ? h('ul', { class: 'chips', 'aria-label': 'Keyphrases' }, t.keyphrases.map((k) => h('li', {}, [k])))
            : null,
        ]),
      ),
    ),
  ]);
}

function mapView(themes, notes, coordinates) {
  const { size, points, centroids } = mapLayout(coordinates, themes);
  const svg = s('svg', {
    viewBox: `0 0 ${size} ${size}`,
    class: 'map',
    role: 'img',
    'aria-labelledby': 'map-title map-desc',
  }, [
    s('title', { id: 'map-title' }, ['Semantic map of the notes']),
    s('desc', { id: 'map-desc' }, [
      `${plural(notes.length, 'note')} as dots, colored by theme, with each theme's number at its center. Notes that are close together say similar things. The table below lists every note and its position.`,
    ]),
    s('rect', { x: 0, y: 0, width: size, height: size, class: 'map-bg' }),
    ...points.map((p) =>
      s('circle', { cx: p.x, cy: p.y, r: 5, class: `pt c${p.theme % COLORS}`, 'data-note': p.note, 'data-theme': p.theme }),
    ),
    ...centroids.map((c) =>
      s('g', { class: 'centroid', 'data-theme': c.theme }, [
        s('circle', { cx: c.x, cy: c.y, r: 12, class: `centroid-bg c${c.theme % COLORS}` }),
        s('text', { x: c.x, y: c.y, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, [String(c.theme + 1)]),
      ]),
    ),
  ]);
  const legend = h(
    'ol',
    { class: 'map-legend', 'aria-label': 'Map key' },
    themes.map((t, ti) =>
      h('li', {}, [
        h('span', { class: `swatch c${ti % COLORS}`, 'aria-hidden': 'true' }, [String(ti + 1)]),
        themeName(t),
      ]),
    ),
  );
  const table = h('table', { class: 'map-table' }, [
    h('caption', {}, ['Every note, its theme and its position on the map (x from left, y from top, 0 to 600)']),
    h('thead', {}, [h('tr', {}, [h('th', { scope: 'col' }, ['Note']), h('th', { scope: 'col' }, ['Theme']), h('th', { scope: 'col' }, ['Position'])])]),
    h(
      'tbody',
      {},
      themes.flatMap((t, ti) =>
        t.noteIndexes.map((i) =>
          h('tr', { 'data-note': String(i) }, [
            h('td', {}, [notes[i].text]),
            h('td', {}, [`${ti + 1}. `, themeName(t)]),
            h('td', { class: 'num' }, [`${Math.round(points[i].x)}, ${Math.round(points[i].y)}`]),
          ]),
        ),
      ),
    ),
  ]);
  return h('section', { class: 'explore-view', 'aria-labelledby': 'map-heading' }, [
    h('h3', { id: 'map-heading' }, ['Semantic map']),
    h('div', { class: 'map-wrap' }, [svg, legend]),
    h('details', { class: 'map-details' }, [h('summary', {}, ['Show the map as a table']), h('div', { class: 'table-scroll' }, [table])]),
  ]);
}

/**
 * Builds the Explore views for a finished run.
 * @param {{notes: {text: string}[], themes: object[], coordinates: [number, number][] | null}} run
 */
export function exploreViews({ notes, themes, coordinates }) {
  return [
    insightsView(themes, notes),
    coordinates && coordinates.length === notes.length
      ? mapView(themes, notes, coordinates)
      : h('p', { class: 'hint' }, ['The map is not available for this run.']),
  ];
}
