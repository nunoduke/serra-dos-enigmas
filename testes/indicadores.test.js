import test from 'node:test';
import assert from 'node:assert/strict';
import { duracao, resume } from '../site/js/indicadores.js';

const H = '2026-12-24';
const s = (jogo, x = {}) => ({ v: 1, modulo: 'jogos', dia: x.dia ?? H, inicio: 1, fim: 2, ativo: x.ativo ?? 60, completa: x.completa ?? true, dados: { jogo, nivel: 1, modo: 'tre', erros: x.erros ?? 0, dicas: x.dicas ?? 0 } });
const n = (q, f) => Array.from({ length: q }, (_, i) => f(i));
const so = (l) => resume(l, { hoje: H, dias: 7 }).jogos[0];

test('sete dias dão sete entradas, com zeros e a mudança de ano certa', () => {
  const r = resume([s('mir', { dia: '2026-12-31', ativo: 30 }), s('mir', { dia: '2027-01-02', ativo: 5 }), s('cof', { dia: '2027-01-02', ativo: 7 })], { hoje: '2027-01-02', dias: 7 });
  assert.deepEqual(r.porDia, [['2026-12-27', 0], ['2026-12-28', 0], ['2026-12-29', 0], ['2026-12-30', 0], ['2026-12-31', 30], ['2027-01-01', 0], ['2027-01-02', 12]].map(([dia, ativo]) => ({ dia, ativo })));
  assert.equal(r.ativo, 42);
});
test('o que está fora do período não conta, para o total bater com as barras', () => {
  const r = resume([s('mir', { dia: '2026-12-17' }), s('mir', { dia: '2026-12-25' }), s('mir', { ativo: 9 })], { hoje: H, dias: 7 });
  assert.equal(r.ativo, 9); assert.equal(r.jogos[0].series, 1);
});
test('«Tudo» conta tudo e não tem barras', () => {
  const r = resume([s('mir', { dia: '2020-01-01' }), s('mir')], { hoje: H, dias: null });
  assert.deepEqual([r.ativo, r.porDia, r.jogos[0].series], [120, [], 2]);
});
test('sem ajuda e a precisar de ajuda', () => {
  const casos = [[6, 1, 17, true], [4, 0, 0, false], [10, 3, 30, false], [5, 0, 0, true]];
  for (const [completas, limpas, semAjuda, ajuda] of casos) {
    const j = so(n(completas, (i) => s('mir', i < limpas ? {} : i % 2 ? { dicas: 1 } : { erros: 2 })));
    assert.deepEqual([j.completas, j.semAjuda, j.ajuda], [completas, semAjuda, ajuda]);
  }
});
test('29,6 % arredonda para 30 mas continua abaixo do limite', () => {
  const j = so(n(27, (i) => s('mir', i < 8 ? {} : { erros: 1 }))); assert.deepEqual([j.semAjuda, j.ajuda], [30, true]);
});
test('desistências contam em tudo, também na percentagem', () => {
  const j = so([s('mir', { completa: false, erros: 3 }), s('mir', { completa: false })]);
  assert.deepEqual(j, { id: 'mir', ativo: 120, series: 2, completas: 0, semAjuda: 0, erros: 1.5, desistencias: 2, ajuda: false });
});
test('um jogo de que se desiste muito precisa de ajuda', () => {
  assert.equal(so(n(5, () => s('mir', { completa: false }))).ajuda, true);
  // o exemplo do desenho: 6 séries, 4 desistências, 1 sem ajuda
  const j = so([...n(4, () => s('mir', { completa: false })), s('mir'), s('mir', { erros: 1 })]);
  assert.deepEqual([j.semAjuda, j.ajuda], [17, true]);
});
test('erros por série com uma casa', () => assert.equal(so([s('mir', { erros: 1 }), s('mir'), s('mir')]).erros, 0.3));
test('mais jogados por tempo e, em empate, por séries', () => {
  const r = resume([s('aa', { ativo: 60 }), s('bb', { ativo: 30 }), s('bb', { ativo: 30 }), s('cc', { ativo: 90 })], { hoje: H, dias: 7 });
  assert.deepEqual(r.jogos.map((j) => j.id), ['cc', 'bb', 'aa']);
});
test('outro módulo soma no tempo mas não aparece nos jogos', () => {
  const r = resume([{ v: 1, modulo: 'lingua', dia: H, ativo: 40, completa: true, dados: { licao: 3 } }, s('mir')], { hoje: H, dias: 7 });
  assert.deepEqual([r.ativo, r.porDia.at(-1).ativo, r.jogos.map((j) => j.id)], [100, 100, ['mir']]);
});
test('o tempo de cada módulo soma o total, e as lições não aparecem nos jogos', () => {
  const l = (x) => ({ v: 1, modulo: 'ingles', dia: H, ativo: 40, completa: true, dados: { licao: 'animais-1', erros: 1, dicas: 0 }, ...x });
  const r = resume([l(), l({ ativo: 5 }), l({ dia: '2026-12-01' }), s('mir'), s('cof', { ativo: 7 })], { hoje: H, dias: 7 });
  assert.deepEqual([r.modulos, r.ativo, r.jogos.map((j) => j.id)], [{ jogos: 67, ingles: 45 }, 112, ['mir', 'cof']]);
  assert.deepEqual(resume([], { hoje: H, dias: 7 }).modulos, { jogos: 0, ingles: 0 });
});
test('lista vazia', () => {
  const r = resume([], { hoje: H, dias: 30 }); assert.deepEqual([r.ativo, r.porDia.length, r.jogos], [0, 30, []]);
});
test('durações', () => {
  for (const [x, t] of [[0, '0 s'], [45, '45 s'], [2400, '40 min'], [3599, '59 min'], [3900, '1 h 05 min'], [10800, '3 h'], [10830, '3 h']]) assert.equal(duracao(x), t);
});
