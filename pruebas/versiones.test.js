import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { paginas } from '../versiones.mjs';

test('las páginas llevan la versión actual de cada archivo', async () => {
  for (const [p, t] of Object.entries(await paginas())) assert.ok(t === await readFile(new URL('../docs/' + p, import.meta.url), 'utf8'), p + ' no está al día: ejecuta npm run construir');
});
