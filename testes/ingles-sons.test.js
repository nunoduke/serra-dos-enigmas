import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ORDEM, LICAO } from '../site/js/ingles/conteudo.js';
import { SONS } from '../site/js/ingles/sons.js';

const pasta = new URL('../site/sons/', import.meta.url), ids = ORDEM.flatMap((l) => [...LICAO[l].palavras, ...LICAO[l].frases.map((f) => f.id)]);

test('sons: cada palavra e cada frase tem um som aprovado', () => {
  assert.equal(ids.length, 72); assert.deepEqual(ids.filter((id) => !SONS[id]), [], 'por aprovar em ferramentas/sons');
  assert.deepEqual(Object.keys(SONS).filter((id) => !ids.includes(id)), []);
});
test('sons: não há ficheiros a mais nem a menos', () => {
  assert.deepEqual(existsSync(pasta) ? readdirSync(pasta).sort() : [], Object.values(SONS).sort());
});
test('sons: nenhum mudou depois de aprovado, e cabem na instalação', () => {
  let total = 0;
  for (const [id, f] of Object.entries(SONS)) { const b = readFileSync(new URL(f, pasta)); total += b.length; assert.equal(f, `${id}-${createHash('sha256').update(b).digest('hex').slice(0, 8)}.mp3`); }
  assert.ok(total < 1.5e6, `${total} bytes`);
});
