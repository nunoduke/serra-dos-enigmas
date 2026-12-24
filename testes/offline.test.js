import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const site = new URL('../site/', import.meta.url);
test('todos os módulos estão na lista offline do sw.js', () => {
  const sw = readFileSync(new URL('sw.js', site), 'utf8');
  for (const f of readdirSync(new URL('js/', site), { recursive: true }).filter(f => f.endsWith('.js'))) assert.ok(sw.includes(`js/${f.replaceAll('\\', '/')}`), `falta js/${f}`);
});
