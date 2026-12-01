// Test fixtures. `test` turns the label model off (theme names come from
// keyphrases), so most tests download only the small embedding model, and
// serves model files from a local cache when MODEL_CACHE_DIR is set (CI
// restores it with actions/cache), fetching and saving them on a miss.
// Privacy, cache and label tests import `coldTest` instead: the app as
// shipped, label model included, talking to the real model host. (Serving
// the label model's large files through a route crashes the browser.)
import { test as base, expect } from '@playwright/test';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const CACHE = process.env.MODEL_CACHE_DIR;

const withConsole = base.extend({
  page: async ({ page }, use, testInfo) => {
    const lines = [];
    page.on('console', (m) => lines.push(`[${m.type()}] ${m.text()}`));
    page.on('pageerror', (e) => lines.push(`[pageerror] ${e.message}`));
    page.on('requestfailed', (r) => lines.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
    await use(page);
    if (testInfo.status !== testInfo.expectedStatus) {
      const status = await page.getByRole('status').textContent().catch(() => '');
      const alert = await page.getByRole('alert').allTextContents().catch(() => []);
      console.log(`--- ${testInfo.title}\nstatus: ${status}\nalert: ${alert.join(' | ')}\n${lines.slice(-40).join('\n')}`);
    }
  },
});

export const test = withConsole.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      window.__gtLabelModel = 'none';
    });
    if (CACHE) {
      mkdirSync(CACHE, { recursive: true });
      await context.route('https://huggingface.co/**', async (route) => {
        const key = createHash('sha256').update(route.request().url()).digest('hex');
        const body = join(CACHE, `${key}.body`);
        const meta = join(CACHE, `${key}.json`);
        if (existsSync(body) && existsSync(meta)) {
          const { status, headers } = JSON.parse(readFileSync(meta, 'utf8'));
          return route.fulfill({ status, headers, body: readFileSync(body) });
        }
        const response = await route.fetch();
        const buffer = await response.body();
        const headers = response.headers();
        delete headers['content-encoding'];
        delete headers['content-length'];
        if (response.status() === 200) {
          writeFileSync(body, buffer);
          writeFileSync(meta, JSON.stringify({ status: 200, headers }));
        }
        return route.fulfill({ status: response.status(), headers, body: buffer });
      });
    }
    await use(context);
  },
});

export const coldTest = withConsole;
export { expect };

// A run needs at least 8 notes; tests that need fewer of their own add these.
export const FILLER = [
  'Filler note about opening hours',
  'Filler note about parking near the shop',
  'Filler note about the loyalty card',
  'Filler note about gift wrapping',
  'Filler note about the website menu',
  'Filler note about card payments',
  'Filler note about the seating area',
  'Filler note about holiday closures',
];

/** Lines padded with filler notes to the 8-note minimum. */
export function withFiller(lines) {
  const count = lines.filter((l) => l.trim()).length;
  return count >= 8 ? lines : [...lines, ...FILLER.slice(0, 8 - count)];
}

/** Opens the "Paste or import your own" form if it is closed; returns the paste box. */
export async function ownNotes(page) {
  const open = page.getByRole('button', { name: 'Paste or import your own' });
  if ((await open.getAttribute('aria-expanded')) !== 'true') await open.click();
  return page.getByLabel('Paste notes');
}

/** Pastes notes (padded to the minimum), runs, and waits for the embedding result. */
export async function embedNotes(page, lines) {
  await (await ownNotes(page)).fill(withFiller(lines).join('\n'));
  await page.getByRole('button', { name: 'Find themes' }).click();
  await expect(page.locator('#app')).toHaveAttribute('data-embedded', /\d+/, { timeout: 120_000 });
}

export const SAMPLE_LINES = [
  'The checkout page asks for my address twice',
  'Shipping costs only appear at the very last step',
  '',
  'I could not find where to change my delivery address',
  'Search results ignore the filters I set',
  'Filtering by size resets when I go back',
  '',
  'Support replied quickly and solved my refund',
  'The chat agent was friendly and fixed the billing error',
];

/**
 * Lists where `marker` appears in this site's browser storage: localStorage
 * keys and values, any IndexedDB database (the app should create none), and
 * Cache Storage URLs and bodies (bodies under 5 MB are read as text; the
 * model files are larger and are binary).
 */
export async function storedNoteText(page, marker) {
  return page.evaluate(async (m) => {
    const hits = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (`${k}${localStorage.getItem(k)}`.includes(m)) hits.push(`localStorage ${k}`);
    }
    for (const db of (await indexedDB.databases()) ?? []) hits.push(`IndexedDB ${db.name}`);
    let scanned = 0;
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) {
        if (req.url.includes(m)) hits.push(`cache URL ${req.url}`);
        const blob = await (await cache.match(req)).blob();
        if (blob.size < 5_000_000) {
          scanned += 1;
          if ((await blob.text()).includes(m)) hits.push(`cache body ${req.url}`);
        }
      }
    }
    // The tokenizer and config files are small, so a real scan reads some bodies.
    if (scanned === 0) hits.push('no cache body was scanned');
    return hits;
  }, marker);
}
