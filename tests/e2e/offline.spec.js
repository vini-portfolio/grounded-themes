// After a first run has saved the models, a fresh page runs the sample and
// both exports without reaching the model host, so the models come from the
// browser's cache. The app as shipped, label model included.
import { coldTest as test, expect, storedNoteText } from './fixtures.js';

const MODEL_HOST = /(^|\.)(huggingface\.co|hf\.co)$/;

test('after the models are saved, a fresh page runs the sample and exports without the model host', async ({ context, page }) => {
  test.setTimeout(600_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run on the sample' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 540_000 });
  await page.close();

  // A fresh page has no model in memory. Every request to the model host is
  // refused, so the run can only use the saved copies. (The page's own scripts
  // still load from this site, as they would for any visitor.)
  const blocked = [];
  await context.route(
    (url) => MODEL_HOST.test(url.hostname),
    (route) => {
      blocked.push(route.request().url());
      return route.abort('internetdisconnected');
    },
  );
  const fresh = await context.newPage();
  await fresh.goto('/');
  await fresh.getByRole('button', { name: 'Run on the sample' }).click();
  await expect(fresh.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 180_000 });
  expect(await fresh.evaluate(() => window.__gtState.themes.some((t) => t.labelSource !== 'keyphrase'))).toBe(true);

  // Exports need no network at all.
  await context.setOffline(true);
  for (const name of ['Download board (JSON)', 'Download summary (Markdown)']) {
    const [download] = await Promise.all([fresh.waitForEvent('download'), fresh.getByRole('button', { name }).click()]);
    expect(await download.failure()).toBeNull();
  }
  await context.setOffline(false);
  expect(blocked).toEqual([]);

  // With the shipped label model too, no note text was stored anywhere.
  const sampleNote = await fresh.evaluate(() => window.__gtState.notes[0].text);
  expect(await storedNoteText(fresh, sampleNote)).toEqual([]);
});
