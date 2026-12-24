import { ri, sh } from '../acaso.js';
import { fig } from '../desenhos.js';
import { it, ops } from './comum.js';
import { J } from '../util.js';

export const gera = (r, l) => {
  const F = sh(r, [0, 1, 2, 3, 4, 5]),
    C = sh(r, [0, 1, 2, 3, 4]),
    f = (y, x) => (l == 1 ? [F[y], C[x], 0] : l == 2 ? [F[(x + y) % 3], C[y], 0] : [F[(x + y) % 3], C[(x - y + 3) % 3], +(y == 1)]);
  const y = l == 1 ? 2 : ri(r, 0, 2),
    x = l == 1 ? 2 : ri(r, 0, 2),
    A = f(y, x),
    H = (c) => {
      c = c.split(',').map(Number);
      return fig(c[0], c[1], { b: c[2] });
    },
    pool = [];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < (l == 3 ? 2 : 1); k++)
        if ((F[i] == A[0]) + (C[j] == A[1]) + (k == A[2]) >= (l == 1 ? 1 : 2)) pool.push([F[i], C[j], k].join());
  const { o, a } = ops(r, A.join(), pool, l == 1 ? 4 : 5);
  return {
    ask: 'Que figura falta no quadro?',
    st: `<div class="mat">${J([...Array(9)], (_, i) => {
      const Y = (i / 3) | 0,
        X = i % 3;
      return Y == y && X == x ? it('', 1) : `<div>${H(f(Y, X).join())}</div>`;
    })}</div>`,
    o: o.map(H),
    a,
    h: 'Vê o que muda ao longo de uma linha. Depois vê o que muda ao longo de uma coluna.',
    why:
      l == 1
        ? 'Em cada linha a forma é a mesma, e em cada coluna a cor é a mesma.'
        : l == 2
          ? 'Em cada linha a cor é a mesma, e nenhuma forma se repete na linha nem na coluna.'
          : 'Nenhuma forma e nenhuma cor se repete na linha nem na coluna. Só a linha do meio tem bolinhas.',
  };
};
export default {
  id: 'mat',
  nome: 'Quadro Mágico',
  resumo: 'completa linhas e colunas',
  treina: 'Cruzar duas regras ao mesmo tempo',
  cor: '#bfe3f2',
  gera,
  icone:
    '<g fill="#2468c4"><rect x="8" y="8" width="24" height="24" rx="5"/><rect x="38" y="8" width="24" height="24" rx="5"/><rect x="68" y="8" width="24" height="24" rx="5"/></g><g fill="#ef7d1a"><rect x="8" y="38" width="24" height="24" rx="5"/><rect x="38" y="38" width="24" height="24" rx="5"/><rect x="68" y="38" width="24" height="24" rx="5"/></g><g fill="#1f8f5a"><rect x="8" y="68" width="24" height="24" rx="5"/><rect x="38" y="68" width="24" height="24" rx="5"/></g><rect x="70" y="70" width="20" height="20" rx="5" fill="none" stroke="#1f8f5a" stroke-width="4" stroke-dasharray="6 4"/>',
};
