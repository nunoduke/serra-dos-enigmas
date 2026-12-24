import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { G } from '../site/js/jogos/indice.js';

const N = 300;
const cada = (f) => { for (const l of [1, 2, 3, 4]) for (let i = 0; i < N; i++) f(G.tri.gera(rng(`tri${l}${i}`), l), l); };
/** De uma pedra para outra, com x para a direita e y para baixo. */
const passo = (n, a, b) => [(b % n) - (a % n), Math.floor(b / n) - Math.floor(a / n)];
const DIR = { '1,0': 'direita', '-1,0': 'esquerda', '0,1': 'baixo', '0,-1': 'cima' };
/** O que a criança tem de tocar, pela ordem, a começar na pedra onde está o Pintas. */
const certo = (p) => (p.volta ? [...p.c].reverse() : p.c);

const jogo = (p) => {
  const el = {}, d = { falhas: [], diz: [], fim: null };
  d.dica = G.tri.desenha(el, p, { done: () => d.fim, say: (t) => d.diz.push(t), fail: (t) => d.falhas.push(t), win: (t) => { assert.equal(d.fim, null); d.fim = t; } });
  const clica = (dataset) => el.onclick({ target: { closest: () => ({ dataset }) } });
  d.toca = (i) => clica({ i: String(i) }); d.ve = () => clica({ ve: '' }); d.html = () => el.innerHTML;
  return d;
};

test('trilho: pedras sempre ao lado, sem repetir, com curvas e à medida do nível', () => cada((p, l) => {
  assert.equal(p.n, l == 1 ? 3 : 4); assert.equal(p.c.length - 1, [4, 6, 6, 8][l - 1]); assert.equal(p.volta, l > 2);
  assert.equal(new Set(p.c).size, p.c.length); assert.ok(p.c.every((i) => i >= 0 && i < p.n * p.n));
  const d = p.c.slice(1).map((b, i) => DIR[passo(p.n, p.c[i], b)]);
  assert.ok(d.every(Boolean)); assert.ok(d.filter((x, i) => i && x != d[i - 1]).length >= (l == 1 ? 1 : 2));
}));
test('trilho: há trilhos variados em cada nível', () => {
  const v = {}; cada((p, l) => (v[l] ??= new Set()).add(p.c.join()));
  for (const l of [1, 2, 3, 4]) assert.ok(v[l].size > (l == 1 ? 40 : N / 2), `nível ${l}: só ${v[l].size}`);
});
test('trilho: em cada pedra só um passo é aceite, e só o trilho certo ganha', () => cada((p) => {
  const j = jogo(p), q = certo(p); j.ve();
  let maus = 0;
  for (let k = 1; k < q.length; k++) {
    for (let i = 0; i < p.n * p.n; i++) {
      if (i == q[k]) continue;
      const lado = DIR[passo(p.n, q[k - 1], i)] && !q.slice(0, k).includes(i);
      j.toca(i); j.toca(i);
      if (lado) maus++;
      assert.equal(j.falhas.length, maus, 'cada pedra errada conta uma vez, e as que não estão ao lado não contam');
      assert.equal(j.fim, null);
    }
    j.toca(q[k]);
  }
  assert.ok(j.fim); assert.doesNotMatch([j.html(), j.fim, ...j.diz, ...j.falhas].join(), /undefined|NaN|null/);
  const d = q.slice(1).map((b, i) => DIR[passo(p.n, q[i], b)]);
  assert.ok(j.fim.includes(d.join(', ')));
}));
test('trilho: escondido não se vê, e rever não custa nada nem perde passos', () => cada((p) => {
  const j = jogo(p), q = certo(p), nums = () => (j.html().match(/<b>\d+<\/b>/g) ?? []).length;
  assert.equal(nums(), p.c.length);
  j.toca(q[1]); assert.equal(j.falhas.length, 0); assert.equal(nums(), p.c.length, 'com o trilho à vista não se joga');
  j.ve(); assert.equal(nums(), 0);
  j.toca(q[1]); j.ve(); assert.equal(nums(), p.c.length); j.ve(); assert.equal(nums(), 0);
  for (const i of q.slice(2)) j.toca(i);
  assert.ok(j.fim); assert.equal(j.falhas.length, 0);
}));
test('trilho: as dicas começam pelo raciocínio e depois dizem o passo certo', () => cada((p) => {
  const j = jogo(p), q = certo(p), D = /cima|baixo|esquerda|direita/;
  assert.ok(!j.dica(), 'com o trilho à vista, a dica não conta'); j.ve();
  const t = j.dica(); assert.ok(t); assert.doesNotMatch(t, /próximo passo é/);
  for (let k = 1; k < q.length; k++) { assert.equal(j.dica().match(D)[0], DIR[passo(p.n, q[k - 1], q[k])]); j.toca(q[k]); }
  assert.ok(j.fim);
}));
