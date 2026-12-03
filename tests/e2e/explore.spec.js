// Landing actions and the Explore views (Insights and the semantic map).
import AxeBuilder from '@axe-core/playwright';
import { embedNotes, expect, SAMPLE_LINES, test } from './fixtures.js';

test.describe('landing', () => {
  for (const [width, height] of [[1280, 800], [375, 812]]) {
    test(`shows the value proposition and both actions without scrolling at ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expect(page.locator('.lede')).toHaveText(/^[^.]+\.$/); // one sentence
      for (const name of ['Run on the sample', 'Paste or import your own']) {
        const box = await page.getByRole('button', { name }).boundingBox();
        expect(box, name).not.toBeNull();
        expect(box.y + box.height, name).toBeLessThanOrEqual(height);
        expect(box.x + box.width, name).toBeLessThanOrEqual(width);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test('shows the measured download size, and keeps it while a model is still missing from the cache', async ({ page }) => {
    // The fixture turns the label model off, so only the embedding model gets saved;
    // the hidden-after-warm-reload case runs with both models in labels.spec.js.
    await page.goto('/');
    const notice = page.locator('.download-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText('about 321 MB');
    await embedNotes(page, SAMPLE_LINES);
    await expect(notice).toBeHidden();
    await page.reload();
    await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
    await page.waitForTimeout(500); // let the cache check finish
    await expect(notice).toBeVisible();
  });

  test('"Paste or import your own" opens the form and moves focus to the paste box', async ({ page }) => {
    await page.goto('/');
    const open = page.getByRole('button', { name: 'Paste or import your own' });
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByLabel('Paste notes')).toBeHidden();
    await open.click();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByLabel('Paste notes')).toBeFocused();
    await open.click();
    await expect(page.getByLabel('Paste notes')).toBeHidden();
  });
});

test.describe('explore results', () => {
  test('opens Insights and the map with the same themes and notes as the run', async ({ page }) => {
    await page.goto('/');
    await embedNotes(page, SAMPLE_LINES);
    const run = await page.evaluate(() => {
      const themes = [...document.querySelectorAll('.theme')].map((t) => ({
        name: t.querySelector('h3').textContent,
        notes: [...t.querySelectorAll('button.note')].map((b) => b.textContent),
      }));
      return { themes, notes: themes.flatMap((t) => t.notes) };
    });
    const explore = page.getByRole('button', { name: 'Explore results' });
    await expect(explore).toHaveAttribute('aria-expanded', 'false');
    await explore.click();
    await expect(explore).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('heading', { name: 'Explore results' })).toBeFocused();

    // Insights: one tile per theme, with the run's counts.
    const tiles = page.locator('.tile');
    await expect(tiles).toHaveCount(run.themes.length);
    for (const t of run.themes) {
      const tile = tiles.filter({ has: page.locator('h4', { hasText: t.name }) });
      await expect(tile).toHaveCount(1);
      await expect(tile.locator('.tile-count')).toHaveText(`${t.notes.length} ${t.notes.length === 1 ? 'note' : 'notes'}`);
    }

    // Map: one dot per note, a key entry per theme, and the table lists every note under its theme.
    await expect(page.getByRole('img', { name: 'Semantic map of the notes' })).toBeVisible();
    await expect(page.locator('svg.map circle.pt')).toHaveCount(run.notes.length);
    await expect(page.locator('.map-legend li')).toHaveText(run.themes.map((t, i) => `${i + 1}${t.name}`));
    await page.getByText('Show the map as a table').click();
    const rows = page.locator('.map-table tbody tr');
    await expect(rows).toHaveCount(run.notes.length);
    const table = await rows.evaluateAll((trs) => trs.map((tr) => [tr.cells[0].textContent, tr.cells[1].textContent]));
    const expected = run.themes.flatMap((t, i) => t.notes.map((n) => [n, `${i + 1}. ${t.name}`]));
    expect(table).toEqual(expected);

    const scan = await new AxeBuilder({ page }).include('#explore').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(scan.violations).toEqual([]);
  });

  test('shows the keyphrase label marker in every view when names come from keyphrases', async ({ page }) => {
    // The fixture turns the label model off, so every name is built from keyphrases.
    await page.goto('/');
    await embedNotes(page, SAMPLE_LINES);
    await page.getByRole('button', { name: 'Explore results' }).click();
    await page.getByText('Show the map as a table').click();
    const count = await page.locator('.theme').count();
    expect(count).toBeGreaterThan(0);
    for (const selector of ['.theme h3', '.tile h4', '.map-legend li', '.map-table tbody tr td:nth-child(2)']) {
      const views = page.locator(selector);
      const n = await views.count();
      expect(n, selector).toBeGreaterThanOrEqual(count);
      for (let i = 0; i < n; i++) await expect(views.nth(i), selector).toContainText('keyphrase label');
    }
  });

  test('a new run closes the Explore views until they are opened again', async ({ page }) => {
    await page.goto('/');
    await embedNotes(page, SAMPLE_LINES);
    await page.getByRole('button', { name: 'Explore results' }).click();
    await expect(page.locator('#explore')).toBeVisible();
    await page.getByRole('button', { name: 'Find themes' }).click();
    await expect(page.locator('#explore')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Explore results' })).toHaveAttribute('aria-expanded', 'false');
  });
});
