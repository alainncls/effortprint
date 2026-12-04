import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const skipped =
  /(^|\/)(node_modules|dist|build|coverage|artifacts|cache|typechain-types|\.netlify)\//;

void test('every GitHub Action is pinned to a full commit SHA', () => {
  for (const file of globSync('.github/workflows/*.{yml,yaml}')) {
    for (const [, ref] of readFileSync(file, 'utf8').matchAll(
      /^\s*(?:-\s*)?uses:\s*['"]?([^\s'"#]+)/gm,
    )) {
      if (ref?.startsWith('./')) continue;
      assert.match(ref ?? '', /@[0-9a-f]{40}$/, `${file}: ${String(ref)}`);
    }
  }
});

void test('every shortcut: marker has a row in docs/shortcut-ledger.md', () => {
  const markers = globSync('packages/**/*.{ts,tsx,js,mjs,cjs,sol}')
    .filter((file) => !skipped.test(file))
    .flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .flatMap((line, i) => (/\bshortcut:/.test(line) ? [`${file}:${String(i + 1)}`] : [])),
    );
  const rows = readFileSync('docs/shortcut-ledger.md', 'utf8')
    .split('\n')
    .filter((line) => line.startsWith('| `'));
  assert.equal(rows.length, markers.length, `markers: ${markers.join(', ')}`);
});
