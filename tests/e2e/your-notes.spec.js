// Bringing your own notes in and taking results away: import, limits,
// exports, the privacy page and clearing stored data.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, withFiller } from './fixtures.js';

const fixture = (name) => new URL(`../fixtures/import/${name}`, import.meta.url).pathname;
const notesBox = (page) => page.getByLabel('Paste notes');
const fileInput = (page) => page.getByLabel('Or import a file');

async function run(page) {
  await page.getByRole('button', { name: 'Find themes' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 120_000 });
}

test.describe('your notes', () => {
  test('imports a JSON board and a CSV into the text box, one note per line', async ({ page }) => {
    await page.goto('/');
    await fileInput(page).setInputFiles(fixture('board.json'));
    await expect(page.locator('#import-status')).toHaveText(/Imported 10 notes from board\.json/);
    expect((await notesBox(page).inputValue()).split('\n')).toHaveLength(10);

    await fileInput(page).setInputFiles(fixture('notes.csv'));
    await expect(page.locator('#import-status')).toHaveText(/Imported 9 notes from notes\.csv/);
    const lines = (await notesBox(page).inputValue()).split('\n');
    expect(lines).toHaveLength(9);
    expect(lines).toContain('The sourdough came out flat again, second time this week');
  });

  for (const [name, message] of [
    ['malformed.csv', /a quoted field is never closed/],
    ['invalid-utf8.csv', /isn’t valid UTF-8/],
    ['invalid.json', /isn’t valid JSON/],
  ]) {
    test(`rejects ${name} with a specific message and imports nothing`, async ({ page }) => {
      await page.goto('/');
      await notesBox(page).fill('kept text');
      await fileInput(page).setInputFiles(fixture(name));
      await expect(page.getByRole('alert')).toHaveText(message);
      await expect(page.getByRole('alert')).toContainText('Nothing was imported.');
      await expect(notesBox(page)).toHaveValue('kept text');
    });
  }

  test('rejects a file over 2 MB', async ({ page }) => {
    await page.goto('/');
    await fileInput(page).setInputFiles({ name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.alloc(2 * 1024 * 1024 + 1, 'a') });
    await expect(page.getByRole('alert')).toHaveText(/limit is 2 MB/);
  });

  test('shows imported markup as text and runs none of it', async ({ page }) => {
    await page.goto('/');
    await fileInput(page).setInputFiles(fixture('xss.csv'));
    await run(page);
    await expect(page.getByRole('button', { name: '<script>window.__xss=1</script>' })).toBeVisible();
    expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  });

  test('refuses to start a run below 8 or above 500 notes, saying which limit', async ({ page }) => {
    await page.goto('/');
    await notesBox(page).fill(Array.from({ length: 7 }, (_, i) => `note ${i}`).join('\n'));
    await page.getByRole('button', { name: 'Find themes' }).click();
    await expect(page.getByRole('status')).toHaveText('Add at least 8 notes, one per line (you have 7).');
    await notesBox(page).fill(Array.from({ length: 501 }, (_, i) => `note ${i}`).join('\n'));
    await page.getByRole('button', { name: 'Find themes' }).click();
    await expect(page.getByRole('status')).toHaveText(/at most 500 notes \(you have 501\)/);
    await expect(page.locator('#app')).not.toHaveAttribute('data-embedded', /.*/);
  });

  test('exports the board as JSON and a Markdown summary with every note and theme name', async ({ page }) => {
    await page.goto('/');
    await fileInput(page).setInputFiles(fixture('notes.csv'));
    await run(page);
    const themes = await page.evaluate(() => window.__gtState.themes.map((t) => t.label));
    const notes = await page.evaluate(() => window.__gtState.notes.map((n) => n.text));

    const [json] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download board (JSON)' }).click()]);
    const board = JSON.parse(readFileSync(await json.path(), 'utf8'));
    expect(board.version).toBe(1);
    expect(board.notes.map((n) => n.text)).toEqual(notes);
    expect(board.notes[0].author).toBe('Ana'); // authors from the import travel with the board
    expect(board.themes.map((t) => t.label)).toEqual(themes);

    const [md] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download summary (Markdown)' }).click()]);
    const summary = readFileSync(await md.path(), 'utf8');
    for (const label of themes) expect(summary).toContain(label);
    expect((summary.match(/^- /gm) ?? []).length).toBe(notes.length);

    // The exported board imports again.
    await fileInput(page).setInputFiles(await json.path());
    await expect(page.locator('#import-status')).toHaveText(/Imported 9 notes/);
  });

  test('keeps no note text in localStorage, IndexedDB or Cache Storage', async ({ page }) => {
    const marker = 'quetzal-marker-5521';
    await page.goto('/');
    await notesBox(page).fill(withFiller([`${marker} first note`, `${marker} second note`]).join('\n'));
    await run(page);
    await page.reload();
    const found = await page.evaluate(async (m) => {
      const hits = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const k = localStorage.key(i);
        if (`${k}${localStorage.getItem(k)}`.includes(m)) hits.push(`localStorage ${k}`);
      }
      for (const db of (await indexedDB.databases()) ?? []) hits.push(`IndexedDB ${db.name}`);
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        for (const req of await cache.keys()) {
          if (req.url.includes(m)) hits.push(`cache URL ${req.url}`);
          const res = await cache.match(req);
          const len = Number(res.headers.get('content-length') ?? 0);
          if (len && len < 5_000_000 && (await res.text()).includes(m)) hits.push(`cache body ${req.url}`);
        }
      }
      return hits;
    }, marker);
    expect(found).toEqual([]);
  });

  test('"Clear my data and models" asks first, then leaves nothing stored', async ({ page }) => {
    await page.goto('/');
    await notesBox(page).fill(withFiller([]).join('\n'));
    await run(page);
    expect(await page.evaluate(async () => (await caches.keys()).length)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Clear my data and models' }).click();
    const dialog = page.getByRole('dialog', { name: 'Clear your data and models?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await page.getByRole('button', { name: 'Clear my data and models' }).click();
    await dialog.getByRole('button', { name: 'Clear data and models' }).click();
    await expect(page.getByRole('status')).toHaveText(/Cleared\./);
    const stored = await page.evaluate(async () => ({
      caches: (await caches.keys()).length,
      local: localStorage.length,
      session: sessionStorage.length,
      dbs: ((await indexedDB.databases()) ?? []).length,
    }));
    expect(stored).toEqual({ caches: 0, local: 0, session: 0, dbs: 0 });
  });

  test('the privacy page states what is stored and fetched, and passes axe', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Privacy' }).click();
    await expect(page).toHaveTitle('Privacy · Grounded Themes');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
    await expect(page.locator('main')).toContainText('huggingface.co');
    await expect(page.locator('main')).toContainText('No analytics');
    await expect(page.getByRole('button', { name: 'Clear my data and models' })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
});
