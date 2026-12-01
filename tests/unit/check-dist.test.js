import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ORT_FILES } from '../../src/worker/runtime-config.js';

function fakeDist(appText) {
  const dist = mkdtempSync(join(tmpdir(), 'dist-'));
  mkdirSync(join(dist, 'ort'));
  for (const f of ORT_FILES) writeFileSync(join(dist, 'ort', f), 'iCloud inside a vendored file is ignored');
  writeFileSync(join(dist, 'index.html'), appText);
  return dist;
}
const check = (dist) => {
  try {
    execFileSync('node', ['scripts/check-dist.mjs', dist], { stdio: 'pipe' });
    return '';
  } catch (e) {
    return String(e.stderr);
  }
};

describe('check-dist', () => {
  it('passes a clean build', () => {
    expect(check(fakeDist('<p>Find the themes</p>'))).toBe('');
  });

  it('fails when the app mentions a personal sync workflow', () => {
    expect(check(fakeDist('<p>Export to your iCloud Drive</p>'))).toMatch(/mentions iCloud/);
    expect(check(fakeDist('<p>sync with icloud</p>'))).toMatch(/mentions iCloud/);
  });
});
