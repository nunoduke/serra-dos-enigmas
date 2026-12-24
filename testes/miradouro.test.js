import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { G } from '../site/js/jogos/indice.js';
import { INCL } from '../site/js/jogos/miradouro.js';

// A[y * 3 + x] é a altura da torre; x cresce para a direita do desenho e y para a esquerda, ambos na direção de quem vê.
const N = 300;
const cada = (f) => { for (const l of [1, 2, 3]) for (let i = 0; i < N; i++) f(G.mir.gera(rng(`mir${l}${i}`), l), l); };

/** Vista calculada cubo a cubo, sem usar o código do jogo: roda a construção até a seta ficar à frente. */
const vista = (A, v) => {
  if (v === 'cima') return [...A].map((h) => +(h > 0)).join('');
  let q = []; A.forEach((h, i) => { for (let z = 0; z < h; z++) q.push([i % 3, (i / 3) | 0, z]); });
  for (let k = 0; k < v; k++) q = q.map(([x, y, z]) => [2 - y, x, z]);
  return [0, 1, 2].map((x) => new Set(q.filter((c) => c[0] === x).map((c) => c[2])).size).join('');
};

/** O que o desenho mostra: em cada ponto, o tipo de face e a posição dentro dela. */
const RAIOS = []; for (let a = -2; a < 3; a += 0.5) for (let b = -2; b < 3; b += 0.5) RAIOS.push([a + 0.2, b + 0.3]);
const desenho = (A) => {
  let s = '';
  for (const [a, b] of RAIOS) {
    let c = '.', t = 3 - Math.max(a, b), x = 2, y = 2, face = a > b ? 'D' : 'E';
    x = Math.ceil(a + t) - 1; y = Math.ceil(b + t) - 1;
    while (x >= 0 && y >= 0 && t > 0) {
      const h = A[y * 3 + x], z = t * INCL;
      if (z < h) { c = face + ((z % 1) * 9 | 0); break; }
      const tx = x - a, ty = y - b, sai = Math.max(tx, ty, 0);
      if (sai * INCL < h) { c = 'T' + (((a + h / INCL) % 1) * 9 | 0) + (((b + h / INCL) % 1) * 9 | 0); break; }
      if (tx <= 0 && ty <= 0) { c = 'c'; break; }
      t = sai; if (tx > ty) { x--; face = 'D'; } else { y--; face = 'E'; }
    }
    s += c;
  }
  return s;
};

test('miradouro: tudo o que dá o mesmo desenho dá a mesma resposta', () => {
  const alvo = new Map();
  cada((p) => { const d = desenho(p.A); if (!alvo.has(d)) alvo.set(d, []); alvo.get(d).push(p); });
  const A = Array(9).fill(0);
  let vistas = 0;
  for (let n = 0; n < 4 ** 9; n++) {
    for (let i = 0, m = n; i < 9; i++, m >>= 2) A[i] = m & 3;
    const ps = alvo.get(desenho(A));
    if (ps) for (const p of ps) { vistas++; assert.equal(vista(A, p.v), vista(p.A, p.v), `${p.A} e ${A} têm o mesmo desenho`); }
  }
  assert.ok(vistas >= 3 * N);
});

test('miradouro: a opção certa é a vista verdadeira, e é a única', () => cada((p, l) => {
  assert.equal(p.K[p.a], vista(p.A, p.v));
  assert.equal(new Set(p.K).size, p.K.length);
  assert.equal(p.K.length, l === 1 ? 3 : 4);
  assert.ok(Math.max(...p.A) <= 3 && p.A.some(Boolean));
}));

test('miradouro: há puzzles variados em cada nível', () => {
  const s = { 1: new Set(), 2: new Set(), 3: new Set() }, v = { 1: new Set(), 2: new Set(), 3: new Set() };
  cada((p, l) => { s[l].add(p.A.join('') + p.v); v[l].add(p.v); });
  for (const l of [1, 2, 3]) assert.ok(s[l].size > N / 2, `nível ${l}: só ${s[l].size}`);
  assert.deepEqual([[...v[1]].sort(), [...v[2]].sort(), [...v[3]].sort()], [[0, 1], [0, 1, 'cima'], [2, 3, 'cima']]);
});
