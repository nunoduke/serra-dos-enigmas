import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { JOGOS, IDS, G } from '../site/js/jogos/indice.js';
import { conta } from '../site/js/jogos/sudoku.js';
import { perms } from '../site/js/jogos/detetive.js';
import { solve } from '../site/js/jogos/caminho.js';

const N = 300;
const cada = (id, niveis, f) => { for (const l of niveis) for (let i = 0; i < N; i++) f(G[id].gera(rng(`${id}${l}${i}`), l), l); };

test('todos os jogos cumprem o contrato', () => {
  assert.equal(new Set(IDS).size, JOGOS.length);
  for (const j of JOGOS) {
    assert.match(j.id, /^[a-z]{2,12}$/);
    for (const k of ['nome', 'resumo', 'treina', 'cor', 'icone']) assert.ok(j[k], `${j.id}: falta ${k}`);
    for (const l of j.desenha ? [1, 2, 3, 4] : [1, 2, 3]) assert.deepEqual(JSON.stringify(j.gera(rng('x'), l)), JSON.stringify(j.gera(rng('x'), l)), `${j.id}: a mesma semente tem de dar o mesmo puzzle`);
  }
});

test('escolha múltipla: resposta válida e textos completos', () => {
  for (const j of JOGOS.filter(j => !j.desenha)) cada(j.id, [1, 2, 3], p => {
    assert.ok(p.a >= 0 && p.a < p.o.length, j.id);
    assert.doesNotMatch([p.ask, p.st, p.h, p.why, ...p.o].join(), /undefined|NaN/, j.id);
    if (j.id !== 'int') assert.equal(new Set(p.o.map(String)).size, p.o.length, `${j.id}: opções repetidas`);
  });
});

test('intruso: só um atributo isola uma figura', () => cada('int', [1, 2, 3], p => {
  for (let k = 0; k < 4; k++) {
    const f = {}; p.D.forEach(d => (f[d[k]] = (f[d[k]] || 0) + 1));
    assert.equal(Object.values(f).includes(1), k === p.K);
  }
}));

test('sudoku: solução única', () => cada('sud', [1, 2, 3, 4], p => assert.equal(conta([...p.g], p.N), 1)));

test('detetive: as pistas dão uma só solução', () => cada('det', [1, 2, 3, 4], p => {
  const s = perms(p.A).filter(x => p.C.every(c => c.f(x)));
  assert.deepEqual(s, [p.sol]);
}));

test('caminho: tem solução dentro do limite de blocos', () => cada('cam', [1, 2, 3, 4], p => assert.ok(solve(p, p.rep).length <= p.max)));

test('cofre: figuras todas diferentes', () => cada('cof', [1, 2, 3, 4], p => assert.equal(new Set(p.c).size, p.n)));
