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
const { cartoes } = await import('../site/js/painel.js');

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
