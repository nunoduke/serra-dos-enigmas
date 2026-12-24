import { sh } from '../acaso.js';
import { AN, an, o_ } from '../desenhos.js';
import { J } from '../util.js';

const SUD = [0, [4, 5], [4, 9], [6, 12], [6, 19]];
export const sudOK = (g, N, i, v) => {
  const y = (i / N) | 0,
    x = i % N,
    bw = N / 2,
    by = y - (y % 2),
    bx = x - (x % bw);
  for (let k = 0; k < N; k++) if ((k != x && g[y * N + k] === v) || (k != y && g[k * N + x] === v)) return 0;
  for (let a = 0; a < 2; a++)
    for (let b = 0; b < bw; b++) {
      const j = (by + a) * N + bx + b;
      if (j != i && g[j] === v) return 0;
    }
  return 1;
};
export const cand = (g, N, i) => [...Array(N).keys()].filter((v) => sudOK(g, N, i, v));
export const conta = (g, N, lim = 2) => {
  let bi = -1,
    bc;
  for (let i = 0; i < g.length; i++)
    if (g[i] == null) {
      const c = cand(g, N, i);
      if (!bc || c.length < bc.length) {
        bc = c;
        bi = i;
      }
    }
  if (bi < 0) return 1;
  let t = 0;
  for (const v of bc) {
    g[bi] = v;
    t += conta(g, N, lim - t);
    if (t >= lim) break;
  }
  g[bi] = null;
  return t;
};
export const gera = (r, l) => {
  const [N, H] = SUD[l],
    s = Array(N * N).fill(null),
    fill = (i) => {
      if (i == N * N) return 1;
      for (const v of sh(r, [...Array(N).keys()]))
        if (sudOK(s, N, i, v)) {
          s[i] = v;
          if (fill(i + 1)) return 1;
        }
      s[i] = null;
      return 0;
    };
  fill(0);
  const g = [...s];
  let h = 0;
  for (const i of sh(r, [...g.keys()])) {
    if (h == H) break;
    const v = g[i];
    g[i] = null;
    if (conta(g, N) > 1) g[i] = v;
    else h++;
  }
  return { N, s, g, A: sh(r, [0, 1, 2, 3, 4, 5]).slice(0, N) };
};
export const desenha = (el, p, api) => {
  const { N, s, A } = p,
    g = [...p.g];
  let sel = g.indexOf(null),
    hs = -1;
  api.say(`Cada animal só aparece uma vez em cada linha, em cada coluna e em cada caixa. Toca numa casa vazia e escolhe o animal.`);
  const draw = () => {
    el.innerHTML = `<div class="sud" style="grid-template-columns:repeat(${N},minmax(0,1fr));max-width:${N * 82}px">${J(g, (v, i) => `<button data-i="${i}" ${p.g[i] != null ? 'disabled' : ''} aria-label="Linha ${((i / N) | 0) + 1}, coluna ${(i % N) + 1}: ${v == null ? 'vazia' : AN[A[v]][1]}" class="${p.g[i] != null ? 'fx' : ''} ${i == sel ? 'sel' : ''} ${v != null && !sudOK(g, N, i, v) ? 'bad' : ''} ${((i % N) + 1) % (N / 2) == 0 && i % N < N - 1 ? 'r' : ''} ${((i / N) | 0) % 2 && ((i / N) | 0) < N - 1 ? 'd' : ''}">${v == null ? '' : an(A[v])}</button>`)}</div><div class="pal">${J(A, (k, v) => `<button data-v="${v}" aria-label="${AN[k][1]}">${an(k)}</button>`)}<button data-v="x" style="width:auto;padding-inline:14px">Apagar</button></div>`;
  };
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done()) return;
    if (b.dataset.i) sel = +b.dataset.i;
    else if (sel >= 0) {
      const x = b.dataset.v;
      g[sel] = x == 'x' ? null : +x;
      if (x != 'x' && !sudOK(g, N, sel, +x))
        api.fail(
          `Já há ${AN[A[x]][0] == 'a' ? 'uma' : 'um'} ${AN[A[x]][1]} na mesma linha, coluna ou caixa. As casas a vermelho mostram onde.`,
        );
      else if (g.every((v, i) => v != null && sudOK(g, N, i, v))) {
        sel = -1;
        draw();
        return api.win('Todas as linhas, colunas e caixas têm os animais todos, sem repetir.');
      }
    }
    draw();
  };
  return () => {
    const bad = g.findIndex((v, i) => v != null && v != s[i]);
    if (bad >= 0) {
      sel = bad;
      draw();
      return 'Volta a olhar para esta casa. Este animal não pode ficar aqui.';
    }
    if (sel == hs && g[sel] == null) {
      g[sel] = s[sel];
      const k = A[s[sel]];
      draw();
      if (g.every((v) => v != null)) {
        api.win('Quadro completo!');
        return;
      }
      return `Aqui fica ${o_(k)}. Continua tu!`;
    }
    let b = -1,
      c = 9;
    g.forEach((v, i) => {
      if (v == null) {
        const n = cand(g, N, i).length;
        if (n < c) ((c = n), (b = i));
      }
    });
    sel = hs = b;
    draw();
    return 'Olha para esta casa. Que animais já estão na linha, na coluna e na caixa dela? Qual falta?';
  };
};
export default {
  id: 'sud',
  nome: 'Sudoku dos Animais',
  resumo: 'sem repetir nenhum',
  treina: 'Eliminar hipóteses com várias restrições',
  cor: '#cfe8a0',
  gera,
  desenha,
  icone: `<rect x="4" y="4" width="92" height="92" rx="8" fill="#fff" stroke="#2c2418" stroke-width="4"/><path d="M50 4v92M4 50h92" stroke="#2c2418" stroke-width="4"/><svg x="10" y="10" width="34" height="34" viewBox="0 0 100 100">${AN[0][2]}</svg><svg x="56" y="56" width="34" height="34" viewBox="0 0 100 100">${AN[3][2]}</svg>`,
};
