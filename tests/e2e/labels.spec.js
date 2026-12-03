// The app as shipped, with its label model, on the demo sample. Downloads
// both models from the model host (about 321 MB), so it allows a long timeout.
import AxeBuilder from '@axe-core/playwright';
import Ajv2020 from 'ajv/dist/2020.js';
import { readFileSync } from 'node:fs';
import { coldTest as test, expect } from './fixtures.js';
import { LABEL_MODEL } from '../../src/worker/runtime-config.js';

const schema = JSON.parse(readFileSync(new URL('../../src/pipeline/events.schema.json', import.meta.url), 'utf8'));

test.describe('theme labels', () => {
  test.skip(!LABEL_MODEL, 'no label model configured');
  test.setTimeout(600_000);

  test('every theme gets a sentence-case name, generated or marked as keyphrase label', async ({ page }) => {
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
    // The real label event matches the schema, and the named themes pass axe.
    const event = await page.evaluate(() => window.__gtState.events.find((e) => e.stage === 'label'));
    expect(event).toBeTruthy();
    {
      const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
      expect(validate(event), JSON.stringify(validate.errors)).toBe(true);
    }
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    const headings = page.locator('.theme h3');
    await expect(headings).toHaveCount(themes.length);
    for (let i = 0; i < themes.length; i += 1) {
      const h = headings.nth(i);
      await expect(h).toContainText(themes[i].label);
      if (themes[i].source === 'fallback') await expect(h).toContainText('keyphrase label');
      else await expect(h).not.toContainText('keyphrase label');
    }
    // Both models are now saved, so a reload no longer shows the download notice.
    await page.reload();
    await expect(page.locator('#app')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('.download-notice')).toBeHidden();
  });
});
