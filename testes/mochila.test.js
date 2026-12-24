import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { G } from '../site/js/jogos/indice.js';
import { NIV, conta, guloso } from '../site/js/jogos/mochila.js';

const N = 300;
const cada = (f) => { for (const l of [1, 2, 3, 4]) for (let i = 0; i < N; i++) f(G.moc.gera(rng(`moc${l}${i}`), l), l); };
/** Todas as combinações que dão o peso pedido, sem usar o código do jogo. */
const todas = (pesos, alvo, i = 0) => (i == pesos.length ? (alvo ? [] : [[]]) : [...todas(pesos, alvo, i + 1), ...todas(pesos, alvo - pesos[i], i + 1).map((s) => [i, ...s])]);
const soma = (a) => a.reduce((x, y) => x + y, 0);

test('mochila: só uma combinação dá o peso pedido', () => cada((p) => {
  const s = todas(p.o.map((x) => x.kg), p.t);
  assert.equal(s.length, 1); assert.deepEqual(s[0], p.s);
}));
test('mochila: objetos e pesos todos diferentes, e contas à medida do nível', () => cada((p, l) => {
  assert.equal(p.o.length, 3 + l);
  for (const k of ['k', 'kg']) assert.equal(new Set(p.o.map((x) => x[k])).size, p.o.length);
  assert.ok(p.s.length >= 2 && p.s.length < p.o.length); assert.ok(p.t <= [10, 15, 20, 30][l - 1]); assert.ok(p.o.every((x) => x.kg >= 1 && x.kg <= [8, 9, 12, 15][l - 1]));
}));
test('mochila: nos níveis altos, pôr sempre o mais pesado que cabe não resolve', () => cada((p, l) => {
  if (l < 3) return;
  let falta = p.t; for (const kg of p.o.map((x) => x.kg).sort((a, b) => b - a)) if (kg <= falta) falta -= kg;
  assert.ok(falta > 0);
}));
test('mochila: cada nível tem combinações que cheguem para o sorteio acabar depressa', () => {
  for (const l of [1, 2, 3, 4]) {
    const [n, max, cabe, de, ate] = NIV[l], r = rng('sorteio' + l);
    let bons = 0;
    for (let i = 0; i < 20000; i++) {
      const P = [...Array(max).keys()].map((k) => [r(), k + 1]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]), t = soma(P.slice(0, i % 2 ? de : ate));
      bons += t <= cabe && conta(P, t) == 1 && (l < 3 || !guloso(P, t));
    }
    assert.ok(bons >= 40, `nível ${l}: só ${bons} em 20000`);
  }
});
test('mochila: há puzzles variados em cada nível', () => {
  const v = {}; cada((p, l) => (v[l] ??= new Set()).add(p.o.map((x) => x.kg).sort().join() + '=' + p.t));
  for (const l of [1, 2, 3, 4]) assert.ok(v[l].size > (l == 1 ? 60 : N / 2), `nível ${l}: só ${v[l].size}`);
});

/** Joga num elemento a fingir. */
const jogo = (p) => {
  const el = {}, d = { falhas: [], diz: [], fim: null };
  d.dica = G.moc.desenha(el, p, { done: () => d.fim, say: (t) => d.diz.push(t), fail: (t) => d.falhas.push(t), win: (t) => { d.fim = t; } });
  d.toca = (dataset) => el.onclick({ target: { closest: () => ({ dataset }) } });
  d.html = () => el.innerHTML;
  return d;
};
test('mochila: errar diz a diferença, pesar o mesmo não conta duas vezes, e a certa ganha', () => cada((p) => {
  const j = jogo(p), fora = p.o.findIndex((_, i) => !p.s.includes(i));
  j.toca({ i: String(fora) }); j.toca({ pesa: '' }); j.toca({ pesa: '' });
  const dif = Math.abs(p.o[fora].kg - p.t);
  assert.equal(j.falhas.length, 1); assert.match(j.falhas[0], new RegExp(`\\b${dif}\\b`));
  j.toca({ i: String(fora) }); for (const i of p.s) j.toca({ i: String(i) });
  assert.equal(j.fim, null); j.toca({ pesa: '' });
  assert.ok(j.fim.includes(`${p.s.map((i) => p.o[i].kg).sort((a, b) => b - a).join(' + ')} = ${p.t}`)); assert.equal(soma(p.s.map((i) => p.o[i].kg)), p.t);
  assert.doesNotMatch([j.html(), j.fim, ...j.diz, ...j.falhas].join(), /undefined|NaN|null/);
}));
test('mochila: as dicas começam pelo raciocínio, são verdadeiras e acabam por chegar à solução', () => cada((p) => {
  const j = jogo(p), nome = (i) => p.o[i].nome, t = Array.from({ length: p.s.length + 2 }, () => j.dica());
  assert.ok(p.o.every((x) => !t[0].includes(x.nome)));
  assert.ok(p.o.some((x, i) => !p.s.includes(i) && t[1].includes(x.nome)) && !p.s.some((i) => t[1].includes(nome(i))));
  for (const i of p.s) assert.ok(t.slice(2).some((x) => x.includes(nome(i))));
}));
