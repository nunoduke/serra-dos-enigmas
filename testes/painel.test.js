import test from 'node:test';
import assert from 'node:assert/strict';

// o suficiente de uma página para os módulos carregarem e o painel escrever nela
const els = new Map();
const el = (id) => {
  if (!els.has(id)) els.set(id, { id, hidden: true, innerHTML: '', textContent: '', style: {}, dataset: {}, children: [], classList: { toggle() {} }, setAttribute() {}, addEventListener() {}, querySelector: () => el(id + '>'), querySelectorAll: () => [] });
  return els.get(id);
};
globalThis.document = { getElementById: el, querySelector: el, querySelectorAll: () => [], addEventListener() {}, createElement: () => el('novo'), documentElement: el('html'), body: el('body') };
globalThis.scrollTo = () => {};
const { cartoes, ingles, vazios } = await import('../site/js/painel.js');

const j = { id: 'mir', ativo: 60, series: 1, completas: 1, semAjuda: 100, erros: 0, desistencias: 0, ajuda: false };
test('painel: o que vem da conta nunca entra como HTML', () => {
  const mau = '<img src=x onerror=alert(1)>';
  const h = cartoes([{ ...j }, { ...j, id: mau, series: mau, erros: mau }], { v: 1, jogos: { mir: { l: mau } } });
  assert.ok(!h.includes('<img')); assert.ok(h.includes('O Miradouro'));
});
test('painel: mostra o nível da conta, e aguenta não haver progresso', () => {
  assert.match(cartoes([j], { v: 1, jogos: { mir: { l: 2 } } }), /Nível<\/dt><dd>2</);
  for (const p of [null, { v: 9 }]) assert.match(cartoes([j], p), /Nível<\/dt><dd>–</);
});

const W = (x) => ({ f: 0, d: '', v: 0, e: 0, t: 1, ...x }), texto = (h) => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
test('painel: lições feitas, o que já sabe e o que está a custar', () => {
  const licoes = Object.fromEntries(['animais-1', 'animais-2', 'animais-3', 'cores-1', 'cores-2', 'xpto-1'].map((l) => [l, { n: 1, t: 1 }]));
  const t = texto(ingles({ v: 1, licoes, palavras: { cat: W({ f: 2 }), dog: W({ f: 3 }), bird: W(), owl: W({ v: 4, e: 2 }), three: W({ v: 5, e: 5 }), xpto: W({ v: 9, e: 9 }) } }, 2880));
  for (const x of ['48 min', 'Lições feitas 5 de 12', 'Já sabe 2 palavras', 'A aprender 3 palavras', 'A custar: owl (mocho), three (três)']) assert.ok(t.includes(x), `${x} em ${t}`);
  assert.ok(!t.includes('xpto'));
});
test('painel: inglês com uma só palavra, sem nada a custar e por começar', () => {
  const t = texto(ingles({ v: 1, palavras: { cat: W({ f: 2 }) } }, 0)); assert.ok(t.includes('Já sabe 1 palavra ')); assert.ok(!t.includes('A custar'));
  for (const p of [null, undefined, { v: 9 }, { v: 1 }]) assert.ok(ingles(p, 0).includes('Ainda não começou.'));
});
test('painel: inglês estragado ou com HTML não entra na página', () => {
  const mau = '<img src=x onerror=alert(1)>';
  assert.ok(!ingles({ v: 1, licoes: { [mau]: { n: mau } }, palavras: { [mau]: W({ v: 9, e: 9 }), cat: { f: mau, v: mau, e: mau } } }, 60).includes('<img'));
});
test('painel: apagar tudo limpa os dois módulos com a mesma hora', () => {
  const x = vazios(77); assert.deepEqual(Object.keys(x), ['jogos', 'ingles']);
  for (const p of Object.values(x)) assert.deepEqual([p.v, p.t, p.r], [1, 77, 77]);
});
