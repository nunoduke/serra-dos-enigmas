import test from 'node:test';
import assert from 'node:assert/strict';
import { relogio } from '../site/js/relogio.js';
import { nova, fecha } from '../site/js/series.js';

test('relógio: pára após dois minutos sem toques e retoma', () => {
  let t = 0; const r = relogio(() => t);
  t = 30_000; r.toque(); t = 330_000; assert.equal(r.segundos(), 150);
  r.toque(); t = 340_000; assert.equal(r.segundos(), 160);
});
test('relógio: escondido não conta', () => {
  let t = 0; const r = relogio(() => t);
  t = 10_000; r.esconde(); t = 70_000; r.mostra(); t = 75_000; assert.equal(r.segundos(), 15);
});
test('relógio: tocar ou esconder duas vezes enquanto escondido não soma', () => {
  let t = 0; const r = relogio(() => t);
  t = 10_000; r.esconde(); t = 20_000; r.toque(); t = 30_000; r.esconde(); t = 40_000; assert.equal(r.segundos(), 10);
});
test('relógio: a hora a andar para trás nunca dá negativo', () => {
  let t = 100_000; const r = relogio(() => t);
  t = 50_000; assert.equal(r.segundos(), 0); r.toque(); t = 55_000; assert.equal(r.segundos(), 5);
});
test('série: abrir e sair sem mexer não se regista', () => {
  const r = nova({ jogo: 'mir', nivel: 1, modo: 'tre' }, new Date(2026, 11, 24, 23, 59).getTime(), 'a');
  assert.equal(r.dia, '2026-12-24');
  assert.equal(fecha(r, { fim: r.inicio + 5000, ativo: 5, completa: false }), null);
  r.mexeu = true;
  assert.deepEqual(fecha(r, { fim: r.inicio + 5000, ativo: 5, completa: false }), { id: 'a', serie: {
    v: 1, modulo: 'jogos', dia: '2026-12-24', inicio: r.inicio, fim: r.inicio + 5000, ativo: 5, completa: false,
    dados: { jogo: 'mir', nivel: 1, modo: 'tre', erros: 0, dicas: 0 } } });
});
test('série: o fim nunca vem antes do início', () => {
  const r = nova({ jogo: 'mir', nivel: 1, modo: 'tre' }, 1000, 'a');
  assert.equal(fecha(r, { fim: 500, ativo: 0, completa: true }).serie.fim, 1000);
});
