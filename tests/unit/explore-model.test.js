import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  MODEL_DOWNLOAD_BYTES,
  downloadSizeText,
  insightTiles,
  insightTotals,
  mapLayout,
} from '../../src/explore-model.js';

const themes = [
  { label: 'Opening hours', labelSource: 'model', noteIndexes: [0, 1], keyphrases: ['hours', 'weekend', 'a', 'b', 'c', 'd'] },
  { label: 'Card payments and fees', labelSource: 'fallback', noteIndexes: [2, 3, 4], keyphrases: ['card', 'fees'] },
];

describe('download size notice', () => {
  it('matches the cold download the latest exit-gate benchmark measured', () => {
    const dir = 'docs/benchmarks';
    const exit = readdirSync(dir).filter((f) => /labels-exit-committed\.json$/.test(f)).sort().at(-1);
    const bench = JSON.parse(readFileSync(`${dir}/${exit}`, 'utf8'));
    expect(MODEL_DOWNLOAD_BYTES).toBe(bench.datasets.sample.cold.summary.downloadedBytes.mean);
    expect(downloadSizeText()).toBe('about 321 MB');
  });
});

describe('insight tiles', () => {
  it('lists every theme largest first with count, share and at most five keyphrases', () => {
    const tiles = insightTiles(themes, 5);
    expect(tiles.map((t) => t.label)).toEqual(['Card payments and fees', 'Opening hours']);
    expect(tiles[0]).toMatchObject({ index: 1, count: 3, share: 0.6, fallback: true });
    expect(tiles[1]).toMatchObject({ index: 0, count: 2, share: 0.4, fallback: false });
    expect(tiles[1].keyphrases).toHaveLength(5);
  });

  it('flags names built from keyphrases, whether the label model failed or did not run', () => {
    const tiles = insightTiles([{ ...themes[0], labelSource: 'keyphrase' }], 2);
    expect(tiles[0].fallback).toBe(true);
  });

  it('keeps theme order for ties and totals the run', () => {
    const tied = [themes[0], { ...themes[1], noteIndexes: [2, 3] }];
    expect(insightTiles(tied, 4).map((t) => t.index)).toEqual([0, 1]);
    expect(insightTotals(themes, 5)).toEqual({ notes: 5, themes: 2, largest: 3, smallest: 2 });
  });
});

describe('map layout', () => {
  const coords = [[0, 0], [1, 0], [10, 5], [11, 6], [12, 4]];

  it('keeps every point inside the padded square and tags it with its theme', () => {
    const { points, size } = mapLayout(coords, themes, 600, 24);
    expect(points).toHaveLength(5);
    for (const p of points) {
      expect(p.x).toBeGreaterThanOrEqual(24);
      expect(p.x).toBeLessThanOrEqual(576);
      expect(p.y).toBeGreaterThanOrEqual(24);
      expect(p.y).toBeLessThanOrEqual(576);
    }
    expect(points.map((p) => p.theme)).toEqual([0, 0, 1, 1, 1]);
    expect(size).toBe(600);
  });

  it('uses one scale for both axes and puts larger y higher on the map', () => {
    const { points } = mapLayout(coords, themes, 600, 24);
    // x spans 12 units and y 6, so y uses half the height.
    expect(points[4].x - points[0].x).toBeCloseTo(552, 0);
    expect(points[3].y).toBeLessThan(points[4].y);
  });

  it('places each centroid at the mean of its theme points', () => {
    const { points, centroids } = mapLayout(coords, themes);
    const own = points.filter((p) => p.theme === 1);
    expect(centroids[1].x).toBeCloseTo(own.reduce((s, p) => s + p.x, 0) / 3, 0);
  });

  it('handles all notes at one point', () => {
    const { points } = mapLayout([[1, 1], [1, 1]], [{ noteIndexes: [0, 1] }]);
    expect(points.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
  });
});
