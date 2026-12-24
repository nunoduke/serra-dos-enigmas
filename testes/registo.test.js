import test from 'node:test';
import assert from 'node:assert/strict';
import { registo } from '../site/js/registo.js';
import { fila } from '../site/js/fila.js';

const J = { jogo: 'mir', nivel: 2, modo: 'tre' };
/** Um aparelho com relógio próprio; `separador()` abre mais uma página sobre o mesmo armazém. */
const aparelho = () => {
  const m = new Map(), a = { t: 1_000_000, n: 0, fechos: 0 };
  const armazem = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
  const f = fila(armazem);
  a.passa = (s) => { a.t += s * 1000; };
  a.separador = () => registo({ armazem, fila: f, agora: () => a.t, novoId: () => 'id' + ++a.n, aoFechar: () => a.fechos++ });
  a.series = () => f.lista().map((x) => ({ id: x.id, ativo: x.serie.ativo, completa: x.serie.completa, ...x.serie.dados }));
  a.rascunho = () => m.get('serra-rascunho') ?? null;
  a.poeRascunho = (x) => m.set('serra-rascunho', x);
  a.fila = f;
  return a;
};

test('série completa', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); a.passa(10); r.erro(); r.dica(); a.passa(5); r.acaba(); r.sai();
  assert.deepEqual(a.series(), [{ id: 'id1', ativo: 15, completa: true, ...J, erros: 1, dicas: 1 }]);
  assert.equal(a.fechos, 1);
});
test('sair a meio', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); a.passa(3); r.sai(); assert.deepEqual(a.series().map((s) => [s.completa, s.ativo]), [[false, 3]]);
});
test('abrir e sair sem mexer não se regista nem chama a rede', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); a.passa(3); r.sai(); assert.deepEqual([a.series(), a.fechos], [[], 0]);
});
test('um erro ou uma dica já contam como mexer', () => {
  for (const x of ['erro', 'dica']) { const a = aparelho(), r = a.separador(); r.comeca(J); r[x](); r.sai(); assert.equal(a.series().length, 1, x); }
});
test('começar outra série fecha a que estava aberta', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); r.comeca({ ...J, jogo: 'cof' }); r.acaba();
  assert.deepEqual(a.series().map((s) => [s.jogo, s.completa]), [['mir', false], ['cof', true]]);
});
test('fora de um jogo nada acontece', () => {
  const a = aparelho(), r = a.separador();
  for (const k of ['mexeu', 'erro', 'dica', 'toque', 'esconde', 'mostra', 'acaba', 'sai', 'recupera']) r[k]();
  assert.deepEqual([a.series(), a.rascunho()], [[], null]);
});
test('dois minutos sem toques param a contagem', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); a.passa(600); r.toque(); a.passa(10); r.acaba(); assert.equal(a.series()[0].ativo, 130);
});
test('esconder e voltar é a mesma série', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); a.passa(10); r.esconde(); assert.ok(a.rascunho());
  a.passa(60); r.mostra(); assert.equal(a.rascunho(), null); a.passa(5); r.acaba();
  assert.deepEqual(a.series().map((s) => [s.id, s.ativo, s.completa]), [['id1', 15, true]]);
});
test('telemóvel fecha a aplicação', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.erro(); a.passa(10); r.esconde(); const fim = a.t; a.passa(9999);
  a.separador().recupera();
  assert.deepEqual(a.series().map((s) => [s.id, s.ativo, s.completa, s.erros]), [['id1', 10, false, 1]]);
  assert.equal(a.fila.lista()[0].serie.fim, fim); assert.equal(a.rascunho(), null);
});
test('esconder duas vezes não faz voltar um rascunho já recuperado', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); r.esconde(); a.separador().recupera(); r.esconde();
  assert.equal(a.rascunho(), null); assert.equal(a.series().length, 1);
});
test('segundo separador ficou com o rascunho', () => {
  const a = aparelho(), r = a.separador();
  r.comeca(J); r.mexeu(); a.passa(10); r.esconde();
  a.separador().recupera();
  a.passa(30); r.mostra(); r.mexeu(); a.passa(7); r.acaba();
  assert.deepEqual(a.series().map((s) => [s.id, s.ativo, s.completa]), [['id1', 10, false], ['id2', 7, true]]);
});
test('dois separadores escondidos com séries a meio: nenhuma se perde', () => {
  const a = aparelho(), r = a.separador(), q = a.separador();
  r.comeca(J); r.mexeu(); a.passa(10); r.esconde();
  q.comeca({ ...J, jogo: 'cof' }); q.mexeu(); a.passa(4); q.esconde();
  q.mostra(); q.acaba(); r.mostra(); r.sai();
  assert.deepEqual(a.series().map((s) => [s.jogo, s.ativo, s.completa]), [['mir', 10, false], ['cof', 4, true]]);
});
test('rascunho estragado deita-se fora', () => {
  for (const x of ['{x', 'null', '3', '{}', '{"id":"a","mexeu":true}']) {
    const a = aparelho(); a.poeRascunho(x); a.separador().recupera(); assert.deepEqual([a.series(), a.rascunho()], [[], null], x);
  }
});
test('sem armazenamento joga-se na mesma', () => {
  const r = registo({ armazem: null, fila: fila(null), agora: () => 0, novoId: () => 'a', aoFechar() {} });
  assert.doesNotThrow(() => { r.recupera(); r.comeca(J); r.mexeu(); r.esconde(); r.mostra(); r.acaba(); });
});
test('outro módulo: o registo leva o nome e os dados dele', () => {
  const a = aparelho(), r = a.separador();
  r.comeca({ modulo: 'ingles', licao: 'animais-1' }); r.erro(); r.dica(); a.passa(5); r.acaba();
  const [{ serie }] = a.fila.lista();
  assert.deepEqual([serie.modulo, serie.ativo, serie.completa, serie.dados], ['ingles', 5, true, { licao: 'animais-1', erros: 1, dicas: 1 }]);
});
test('outro módulo: o rascunho recupera-se como desistência', () => {
  const a = aparelho(), r = a.separador();
  r.comeca({ modulo: 'ingles', licao: 'animais-1' }); r.erro(); a.passa(5); r.esconde(); a.separador().recupera();
  const [{ serie }] = a.fila.lista(); assert.deepEqual([serie.modulo, serie.completa, serie.dados], ['ingles', false, { licao: 'animais-1', erros: 1, dicas: 0 }]);
});
test('rascunho deixado pela versão anterior não se perde', () => {
  const a = aparelho();
  a.poeRascunho(JSON.stringify({ id: 'velho', v: 1, jogo: 'cof', nivel: 2, modo: 'dia', dia: '2026-12-24', inicio: 1000, fim: 9000, ativo: 8, erros: 1, dicas: 0, mexeu: true }));
  a.separador().recupera();
  assert.deepEqual(a.fila.lista(), [{ id: 'velho', serie: { v: 1, modulo: 'jogos', dia: '2026-12-24', inicio: 1000, fim: 9000, ativo: 8, completa: false, dados: { jogo: 'cof', nivel: 2, modo: 'dia', erros: 1, dicas: 0 } } }]);
});
test('rascunho sem dados, ou com dados estragados, deita-se fora', () => {
  const bom = { id: 'x', v: 1, modulo: 'ingles', dia: '2026-12-24', inicio: 1, fim: 2, ativo: 1, mexeu: true };
  for (const dados of [undefined, null, 3, {}, { licao: 'animais-1', erros: 'x', dicas: 0 }]) {
    const a = aparelho(); a.poeRascunho(JSON.stringify({ ...bom, dados })); a.separador().recupera(); assert.deepEqual([a.series(), a.rascunho()], [[], null]);
  }
});
