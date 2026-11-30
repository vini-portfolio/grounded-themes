// After a first run has saved the models, a full run and both exports work
// with the network off, on the same page.
// The app as shipped, label model included.
import { coldTest as test, expect, storedNoteText } from './fixtures.js';

test('after a first run, a sample run and both exports work with the network off', async ({ context, page }) => {
  test.setTimeout(600_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Run on the sample' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 540_000 });

  await context.setOffline(true);
  const failed = [];
  page.on('requestfailed', (r) => failed.push(r.url()));
  await page.getByRole('button', { name: 'Run on the sample' }).click();
  // The run restarts (attributes cleared), then finishes without the network.
  await expect(page.locator('#app')).not.toHaveAttribute('data-themes', /.*/);
  await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 180_000 });
  for (const name of ['Download board (JSON)', 'Download summary (Markdown)']) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]);
    expect(await download.failure()).toBeNull();
  }
  expect(failed).toEqual([]);
  await context.setOffline(false);
  // With the shipped label model too, no note text was stored anywhere.
  const sampleNote = await page.evaluate(() => window.__gtState.notes[0].text);
  expect(await storedNoteText(page, sampleNote)).toEqual([]);
});
