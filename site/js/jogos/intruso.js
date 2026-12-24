import { ri, sh } from '../acaso.js';
import { COR, FOR, fig } from '../desenhos.js';

export const gera = (r, l) => {
  const nm = ['a forma', 'a cor', 'o tamanho', 'a bolinha'],
    K = l == 1 ? ri(r, 0, 1) : l == 2 ? ri(r, 0, 2) : ri(r, 0, 3);
  const others = sh(
      r,
      [0, 1, 2, 3].filter((x) => x != K),
    ).slice(0, l),
    F = sh(r, [0, 1, 2, 3, 5]),
    C = sh(r, [0, 1, 2, 3, 4]);
  const V = [F, C, sh(r, [0, 1]), sh(r, [0, 1])],
    odd = ri(r, 0, 5),
    D = [...Array(6)].map(() => []);
  for (let k = 0; k < 4; k++) {
    const t = k == K ? null : others.includes(k) ? sh(r, k < 2 && r() < 0.5 ? [0, 0, 1, 1, 2, 2] : [0, 0, 0, 1, 1, 1]) : [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < 6; i++) D[i][k] = V[k][t ? t[i] : +(i == odd)];
  }
  const c = D[(odd + 1) % 6],
    w = [
      `Todos os outros são da forma ${FOR[c[0]][0]}.`,
      `Todos os outros têm a cor ${COR[c[1]][1]}.`,
      `Todos os outros são ${c[2] ? 'pequenos' : 'grandes'}.`,
      `Todos os outros ${c[3] ? 'têm' : 'não têm'} uma bolinha branca.`,
    ][K];
  return {
    ask: 'Qual é o intruso? Cinco figuras têm uma coisa em comum e uma não tem.',
    st: '',
    o: D.map((x) => fig(x[0], x[1], { p: x[2], b: x[3] })),
    a: odd,
    h: `Compara uma coisa de cada vez: forma, cor, tamanho, bolinha. Desta vez, repara n${nm[K]}.`,
    why: w,
    D,
    K,
  };
};
export default {
  id: 'int',
  nome: 'O Intruso',
  resumo: 'encontra o que não pertence',
  treina: 'Classificar e comparar atributos',
  cor: '#ffb59e',
  gera,
  icone:
    '<g fill="#7a3fa8"><circle cx="27" cy="27" r="17"/><circle cx="73" cy="27" r="17"/><circle cx="27" cy="73" r="17"/></g><path d="M73 52l20 38H53z" fill="#1f8f5a"/>',
};
