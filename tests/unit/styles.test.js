import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('styles', () => {
  it('never upper-cases text, so theme names keep their sentence case in every view', () => {
    const css = readFileSync('src/styles.css', 'utf8');
    expect(css).not.toMatch(/text-transform\s*:\s*(uppercase|capitalize)/i);
    expect(css).not.toMatch(/font-variant(-caps)?\s*:\s*[^;]*(small-caps|all-small-caps)/i);
  });
});
