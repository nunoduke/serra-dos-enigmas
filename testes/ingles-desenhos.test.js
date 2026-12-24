import test from 'node:test';
import assert from 'node:assert/strict';
import { LICAO, ORDEM, PALAVRAS } from '../site/js/ingles/conteudo.js';
import { cena, desenho } from '../site/js/ingles/desenhos.js';

const ids = Object.keys(PALAVRAS), cenas = ORDEM.flatMap((l) => LICAO[l].frases.flatMap((f) => [f.cena, ...f.erradas]));
const rotulo = (s) => s.match(/^<svg [^>]*role="img" aria-label="([^"]+)"/)?.[1];
/** Tudo o que se lê: o rótulo e o texto desenhado. */
const lido = (s) => [rotulo(s), ...[...s.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1])];
const pecas = (s) => (s.match(/data-peca/g) ?? []).length;

test('desenhos: as 48 palavras e as 72 cenas têm desenho, sem falhas', () => {
  const todos = [...ids.map(desenho), ...cenas.map(cena)]; assert.equal(todos.length, 120);
  for (const s of todos) {
    assert.ok(rotulo(s), s.slice(0, 90)); assert.doesNotMatch(s, /undefined|NaN|\[object|null/);
    assert.equal((s.match(/<(svg|g|text)\b/g) ?? []).length, (s.match(/<\/(svg|g|text)>/g) ?? []).length, 'etiquetas por fechar');
  }
  assert.throws(() => desenho('xpto'));
});
test('desenhos: nada escrito em inglês', () => {
  const en = ids.filter((id) => id != PALAVRAS[id].pt); // «banana» é igual nas duas línguas
  for (const t of [...ids.map(desenho), ...cenas.map(cena)].flatMap(lido)) assert.deepEqual(t.split(/[^\p{L}-]+/u).filter((p) => en.includes(p.toLowerCase())), [], t);
});
test('desenhos: são todos diferentes, e as cenas de cada frase também', () => {
  assert.equal(new Set(ids.map(desenho)).size, 48); assert.equal(new Set(ids.map((i) => rotulo(desenho(i)))).size, 48);
  for (const l of ORDEM) for (const f of LICAO[l].frases) for (const g of [(x) => x, rotulo]) assert.equal(new Set([f.cena, ...f.erradas].map((c) => g(cena(c)))).size, 3, f.id);
});
test('desenhos: a cor lê-se, não é a única pista', () => {
  for (const id of LICAO['cores-1'].palavras.concat(LICAO['cores-2'].palavras, LICAO['cores-3'].palavras).filter((x) => x != 'rainbow')) assert.ok(lido(desenho(id)).slice(1).includes(PALAVRAS[id].pt), id);
  const [a, b] = ['red', 'blue'].map((cor) => cena({ que: 'fish', cor })); assert.notEqual(a, b);
  assert.deepEqual([lido(a), lido(b)], [['peixe vermelho', 'vermelho'], ['peixe azul', 'azul']]);
});
test('desenhos: os números mostram o algarismo e essa quantidade', () => {
  ORDEM.filter((l) => l.startsWith('numeros')).flatMap((l) => LICAO[l].palavras).forEach((id, i) => { const s = desenho(id); assert.equal(pecas(s), i + 1); assert.ok(lido(s).slice(1).includes(String(i + 1))); });
  const s = cena({ que: 'cat', n: 3 }); assert.equal(pecas(s), 3); assert.deepEqual(lido(s), ['3 gatos', '3']); assert.equal(rotulo(cena({ que: 'cat', n: 1 })), '1 gato');
});
test('desenhos: gostar mostra o Pintas', () => { assert.equal(rotulo(cena({ que: 'milk', gosta: true })), 'O Pintas gosta de leite'); });
