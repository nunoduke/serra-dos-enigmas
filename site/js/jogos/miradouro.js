import { ri, sh } from '../acaso.js';
import { ops } from './comum.js';
import { J } from '../util.js';

/**
 * A[y * 3 + x] é a altura da torre nessa casa (0 a 3).
 * No desenho, x cresce para baixo e para a direita, y para baixo e para a esquerda.
 * Lados: 0 frente esquerda, 1 frente direita, 2 atrás do 0, 3 atrás do 1.
 */
const LX = 26,
  LY = 18,
  I3 = [0, 1, 2];
/** Quanto sobe a linha de visão por cada casa que avança em x e em y. */
export const INCL = (2 * LY) / LX;

/** Parte do topo de uma torre que se vê, sem nada à frente. */
const visivel = (A, x, y) => {
  let n = 0;
  for (let i = 1; i < 10; i += 2)
    for (let j = 1; j < 10; j += 2) {
      const a = x + i / 10,
        b = y + j / 10;
      let X = x,
        Y = y,
        livre = 1;
      while (livre) {
        const tx = X + 1 - a,
          ty = Y + 1 - b,
          t = Math.min(tx, ty);
        if (tx <= ty) X++;
        if (ty <= tx) Y++;
        if (X > 2 || Y > 2) break;
        if (A[Y * 3 + X] > A[y * 3 + x] + t * INCL) livre = 0;
      }
      n += livre;
    }
  return n / 25;
};
/** Nenhuma torre nem casa vazia pode ficar escondida: é isto que torna a resposta única. Nos níveis fáceis vê-se quase tudo. */
const claro = (A, min) => A.every((_, i) => visivel(A, i % 3, (i / 3) | 0) >= min);
/** As torres tocam-se todas pelos lados. */
const ligado = (A) => {
  const v = new Set([A.findIndex(Boolean)]);
  for (const i of v)
    for (const j of [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3]) if (A[j]) v.add(j);
  return v.size == A.filter(Boolean).length;
};
const perfil = (A, v) => {
  const p = I3.map((i) => Math.max(...I3.map((k) => (v % 2 ? A[i * 3 + k] : A[k * 3 + i]))));
  return (v == 1 || v == 2 ? p.reverse() : p).join('');
};
const vira = (s) => [...s].reverse().join('');

const pol = (P, c) =>
  `<polygon points="${J(P, ([x, y, z = 0]) => `${((x - y) * LX).toFixed(1)},${((x + y) * LY - z * LX).toFixed(1)} `)}" fill="${c}" stroke="#4a2c12" stroke-width="1.6" stroke-linejoin="round"/>`;
const seta = (v) => {
  // perto à frente; mais longe atrás, para as torres não a taparem
  const d = v > 1 ? 1.6 : 0.4,
    f = [
      (a, b) => [a, 3 + b],
      (a, b) => [3 + b, a],
      (a, b) => [a, -b],
      (a, b) => [-b, a],
    ][v];
  return pol(
    [
      [1.5, d],
      [2, d + 0.5],
      [1.7, d + 0.5],
      [1.7, d + 1],
      [1.3, d + 1],
      [1.3, d + 0.5],
      [1, d + 0.5],
    ].map(([a, b]) => f(a, b)),
    '#c8322b',
  );
};
const obra = (A, v) => {
  let s = '';
  const casas = [...A.keys()];
  for (const i of casas) {
    const x = i % 3,
      y = (i / 3) | 0;
    s += pol([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], '#dcebc0'); // prettier-ignore
  }
  for (const i of casas) {
    const x = i % 3,
      y = (i / 3) | 0;
    for (let z = 0; z < A[i]; z++)
      s +=
        pol([[x, y + 1, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#e9962c') + // prettier-ignore
        pol([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], '#a85a14') + // prettier-ignore
        pol([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], '#ffdf8a'); // prettier-ignore
  }
  const filas = I3.map((y) => A.slice(y * 3, y * 3 + 3).join(', ')).join('; ');
  return `<svg class="mir" viewBox="-114 -84 228 196" role="img" aria-label="Construção de cubos. Altura das torres, fila a fila, de trás para a frente esquerda: ${filas}. A seta está ${['na frente esquerda', 'na frente direita', 'atrás, à direita', 'atrás, à esquerda'][v]}.">${s}${seta(v)}</svg>`;
};
const quad = (x, y, cheio) =>
  `<rect x="${x}" y="${y}" width="28" height="28" rx="3" ${cheio ? 'fill="#e9962c" stroke="#4a2c12" stroke-width="3"' : 'fill="none" stroke="#8d8068" stroke-width="2" stroke-dasharray="3 5"'}/>`;
const deLado = (k) =>
  `<svg viewBox="0 0 100 100" role="img" aria-label="Torres da esquerda para a direita: ${[...k].join(', ')}">${J([...k], (h, x) => J(I3.slice(0, +h), (z) => quad(6 + x * 30, 62 - z * 30, 1)))}<path d="M2 94h96" stroke="#8d8068" stroke-width="5" stroke-linecap="round"/></svg>`;
const deCima = (k) =>
  `<svg viewBox="0 0 100 116" role="img" aria-label="Quadrados ocupados, com a seta em baixo: ${I3.map((y) => [...k.slice(y * 3, y * 3 + 3)].map((c) => (+c ? 'cheio' : 'vazio')).join(', ')).join('; ')}">${J([...k], (c, i) => quad(6 + (i % 3) * 30, 4 + ((i / 3) | 0) * 30, +c))}<path d="M50 97l12 12h-7v6H45v-6h-7z" fill="#c8322b"/></svg>`;

export const gera = (r, l) => {
  const cima = r() < [0, 0.35, 0.25][l - 1],
    v = cima ? 'cima' : l == 3 ? ri(r, 2, 3) : ri(r, 0, 1),
    alt = l == 1 ? [0, 0, 1, 1, 1, 2, 2] : [0, 0, 1, 1, 2, 2, 3];
  let A, c;
  do {
    A = [...Array(9)].map(() => alt[ri(r, 0, 6)]);
    c = cima ? A.map((h) => +!!h).join('') : perfil(A, v);
  } while (
    !claro(A, [0.6, 0.5, 0.3][l - 1]) ||
    A.filter(Boolean).length < 4 ||
    A.filter(Boolean).length > 7 ||
    !ligado(A) ||
    (cima ? !A.some((h) => h > 1) : new Set(c).size < 2 || (l == 3 && c == vira(c)))
  );
  // erros prováveis primeiro (trocar a esquerda com a direita, ver do outro lado), depois diferenças de um cubo
  const perto = [];
  if (cima) for (let i = 0; i < 9; i++) perto.push(c.slice(0, i) + (1 - c[i]) + c.slice(i + 1));
  else
    for (const i of I3)
      for (const d of [-1, 1]) {
        const h = +c[i] + d;
        if (h >= 0 && h <= 3) perto.push(c.slice(0, i) + h + c.slice(i + 1));
      }
  const troca = cima ? [J(I3, (y) => vira(c.slice(y * 3, y * 3 + 3))), J(I3, (y) => J(I3, (x) => c[x * 3 + y]))] : [vira(c), perfil(A, 1 - (v % 2))],
    n = l == 1 ? 3 : 4,
    prov = l == 1 ? [] : sh(r, [...new Set(troca)].filter((k) => k != c)).slice(0, 2),
    pool = [...prov, ...sh(r, perto.filter((k) => !prov.includes(k) && +k))].slice(0, n - 1),
    { o, a } = ops(r, c, pool, n),
    torres = `${c[0]}, ${c[1]} e ${c[2]}`;
  return {
    ask: cima
      ? 'O que vê o Pintas lá de cima? Repara no lado da seta.'
      : 'O Pintas foi para o sítio da seta. O que vê ele dali?',
    st: obra(A, cima ? 0 : v),
    o: o.map(cima ? deCima : deLado),
    a,
    h: cima
      ? 'De cima não se vê a altura. Começa pela fila junto à seta: que quadrados do chão têm cubos?'
      : 'Imagina que estás na seta, a olhar para os cubos. ' +
        (l == 3 ? 'O que fica à tua esquerda? ' : '') +
        'Em cada fila à tua frente, procura só a torre mais alta.',
    why: cima
      ? 'De cima não se vê a altura. Só conta onde há cubos.'
      : l == 3
        ? `Só se vê a torre mais alta: ${torres}. Por trás, os lados trocam.`
        : `De cada fila só se vê a torre mais alta. Da esquerda para a direita: ${torres}.`,
    A,
    v,
    K: o,
  };
};
export default {
  id: 'mir',
  nome: 'O Miradouro',
  resumo: 'vê os cubos de outro lado',
  treina: 'Raciocínio espacial: imaginar outro ponto de vista',
  cor: '#a9dcc3',
  gera,
  icone:
    '<g stroke="#4a2c12" stroke-width="3" stroke-linejoin="round"><path d="M50 6l22 13-22 13-22-13zM28 45l22 13-22 13L6 58zM72 45l22 13-22 13-22-13z" fill="#ffdf8a"/><path d="M28 19l22 13v26L28 45zM6 58l22 13v24L6 82zM50 58l22 13v24L50 82z" fill="#e9962c"/><path d="M72 19L50 32v26l22-13zM50 58L28 71v24l22-13zM94 58L72 71v24l22-13z" fill="#a85a14"/></g>',
};
