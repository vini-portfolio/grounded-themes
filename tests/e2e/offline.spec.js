// After a first run has saved the models, a full run and both exports work
// with the network off. The app as shipped, label model included.
import { coldTest as test, expect, storedNoteText } from './fixtures.js';

test('after the models are saved, a sample run and both exports work offline', async ({ context, page }) => {
  test.setTimeout(600_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run on the sample' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 540_000 });

  // A fresh page (so no model is in memory), loaded online, then the network goes off.
  const fresh = await context.newPage();
  await fresh.goto('/');
  await context.setOffline(true);
  const failed = [];
  fresh.on('requestfailed', (r) => failed.push(r.url()));
  await fresh.getByRole('button', { name: 'Run on the sample' }).click();
  await expect(fresh.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 180_000 });
  for (const name of ['Download board (JSON)', 'Download summary (Markdown)']) {
    const [download] = await Promise.all([fresh.waitForEvent('download'), fresh.getByRole('button', { name }).click()]);
    expect(await download.failure()).toBeNull();
  }
  expect(failed).toEqual([]);
  await context.setOffline(false);
  // With the shipped label model too, no note text was stored anywhere.
  const sampleNote = await fresh.evaluate(() => window.__gtState.notes[0].text);
  expect(await storedNoteText(fresh, sampleNote)).toEqual([]);
});
