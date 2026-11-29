// The app as shipped, with its label model, on the demo sample. Downloads
// both models from the model host (about 320 MB), so it allows a long timeout.
import { coldTest as test, expect } from './fixtures.js';
import { LABEL_MODEL } from '../../src/worker/runtime-config.js';

test.describe('theme labels', () => {
  test.skip(!LABEL_MODEL, 'no label model configured');
  test.setTimeout(600_000);

  test('every theme gets a sentence-case name, generated or marked as named from keywords', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Run on the sample' }).click();
    await expect(page.locator('#app')).toHaveAttribute('data-themes', /^[1-9]\d*$/, { timeout: 540_000 });
    const themes = await page.evaluate(() => window.__gtState.themes.map((t) => ({ label: t.label, source: t.labelSource })));
    expect(themes.length).toBeGreaterThan(0);
    for (const t of themes) {
      expect(['generated', 'generated-retry', 'fallback']).toContain(t.source);
      expect(t.label.charAt(0)).toBe(t.label.charAt(0).toUpperCase());
      expect(t.label.split(' ').slice(1).some((w) => /^[A-Z][a-z]/.test(w)), `title case in ${t.label}`).toBe(false);
    }
    const headings = page.locator('.theme h3');
    await expect(headings).toHaveCount(themes.length);
    for (let i = 0; i < themes.length; i += 1) {
      const h = headings.nth(i);
      await expect(h).toContainText(themes[i].label);
      if (themes[i].source === 'fallback') await expect(h).toContainText('named from keywords');
      else await expect(h).not.toContainText('named from keywords');
    }
  });
});
