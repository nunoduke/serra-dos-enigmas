import { pick, ri, sh } from '../acaso.js';
import { fig } from '../desenhos.js';
import { it, numOps, ops } from './comum.js';
import { J } from '../util.js';

export const gera = (r, l) => {
  const F = sh(r, [0, 1, 2, 3, 4, 5]),
    C = sh(r, [0, 1, 2, 3, 4]);
  if (l == 1 || (l == 2 && r() < 0.45)) {
    let f, n, why, h;
    if (l == 1) {
      const u = pick(r, ['01', '001', '011', '012']);
      n = u.length * 2 + ri(r, 0, u.length - 1);
      if (u == '01') n += 2;
      f = (i) => [F[+u[i % u.length]], C[+u[i % u.length]]];
      why = `O grupo que se repete tem ${u.length} figuras.`;
      h = 'Procura o grupo de figuras que se repete. Onde é que ele recomeça?';
    } else {
      n = 7;
      f = (i) => [F[i % 2], C[i % 3]];
      why = 'A forma muda de 2 em 2 e a cor muda de 3 em 3. Eram dois padrões ao mesmo tempo!';
      h = 'Olha primeiro só para as formas. Depois olha só para as cores.';
    }
    const a = f(n).join(),
      fs = l == 1 ? 2 : 2,
      pool = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) pool.push(F[i] + ',' + C[j]);
    const near = pool.filter((x) => {
      const [p, q] = x.split(',');
      return p == f(n)[0] || q == f(n)[1];
    });
    const { o, a: ai } = ops(r, a, near, 4),
      H = (x) => {
        const [p, q] = x.split(',');
        return fig(+p, +q);
      };
    return {
      ask: 'O que vem a seguir?',
      st: `<div class="seq">${J([...Array(n)], (_, i) => it(fig(...f(i))))}${it('', 1)}</div>`,
      o: o.map(H),
      a: ai,
      h,
      why,
    };
  }
  let S = [],
    q,
    why,
    h = 'Quanto é que se soma ou se tira de um número para o outro?';
  if (l == 2) {
    const st = pick(r, [2, 3, 5, 10]),
      up = r() < 0.7,
      a = up ? ri(r, 1, 9) : st * 5 + ri(r, 1, 9);
    S = [...Array(6)].map((_, i) => a + (up ? 1 : -1) * st * i);
    q = 5;
    why = `Vai sempre ${up ? 'mais' : 'menos'} ${st}.`;
  } else {
    const k = ri(r, 0, 2);
    q = ri(r, 3, 5);
    if (k == 0) {
      const [x, y] = pick(r, [
        [1, 2],
        [2, 1],
        [1, 3],
        [2, 3],
        [3, 1],
        [2, 5],
      ]);
      let v = ri(r, 1, 6);
      for (let i = 0; i < 7; i++) {
        S.push(v);
        v += i % 2 ? y : x;
      }
      why = `Primeiro mais ${x}, depois mais ${y}, e volta ao início.`;
      h = 'O salto não é sempre igual. Escreve os saltos num papel e vê se eles se repetem.';
    } else if (k == 1) {
      let v = ri(r, 1, 5);
      for (let i = 0; i < 7; i++) {
        S.push(v);
        v += i + 1;
      }
      why = 'O salto cresce sempre um: mais 1, mais 2, mais 3...';
      h = 'Repara nos saltos: são sempre do mesmo tamanho?';
    } else {
      let v = ri(r, 1, 3);
      for (let i = 0; i < 6; i++) {
        S.push(v);
        v *= 2;
      }
      q = ri(r, 3, 5);
      why = 'Cada número é o dobro do anterior.';
      h = 'Soma cada número com ele próprio. O que acontece?';
    }
  }
  const { o, a } = numOps(r, S[q], [S[q] + (S[1] - S[0]), S[q] - (S[1] - S[0]), S[q] + 1]);
  return {
    ask: q < S.length - 1 ? 'Que número falta?' : 'Que número vem a seguir?',
    st: `<div class="seq">${J(S, (v, i) => it(v, i == q))}</div>`,
    o,
    a,
    h,
    why,
  };
};
export default {
  id: 'seq',
  nome: 'Sequências',
  resumo: 'descobre o que vem a seguir',
  treina: 'Reconhecer padrões e prever',
  cor: '#ffd66b',
  gera,
  icone:
    '<circle cx="18" cy="50" r="14" fill="#d8372f"/><rect x="38" y="37" width="26" height="26" rx="4" fill="#2468c4"/><circle cx="84" cy="50" r="13" fill="none" stroke="#d8372f" stroke-width="4" stroke-dasharray="7 5"/>',
};
