import { ri, sh } from '../acaso.js';
import { AN, O_, an, o_ } from '../desenhos.js';
import { numOps } from './comum.js';
import { J } from '../util.js';

const balanca = (L, R, t) => {
  const a = t * 11,
    rad = (a * Math.PI) / 180,
    y = (s) => 70 + s * Math.sin(rad) * 110,
    pan = (x, yy, A) => {
      const w = A.length > 4 ? 25 : A.length > 3 ? 30 : 36,
        cols = Math.min(4, A.length);
      return (
        `<path d="M${x} ${yy}l-52 50h104z" fill="none" stroke="#8a6a3a" stroke-width="2.5"/><path d="M${x - 62} ${yy + 50}h124q-8 18-62 18t-62-18z" fill="#c8322b"/>` +
        J(
          A,
          (k, i) =>
            `<svg x="${x - (cols * w) / 2 + (i % 4) * w}" y="${yy + 50 - w - Math.floor(i / 4) * w}" width="${w}" height="${w}" viewBox="0 0 100 100">${AN[k][2]}</svg>`,
        )
      );
    };
  return `<svg viewBox="0 0 340 205" role="img" aria-label="Balança: ${L.map((k) => AN[k][1]).join(', ')} de um lado; ${R.map((k) => AN[k][1]).join(', ')} do outro; ${t ? (t < 0 ? 'o lado esquerdo desce' : 'o lado direito desce') : 'está equilibrada'}"><path d="M164 64h12l6 126h-24z" fill="#8a6a3a"/><path d="M120 190h100v11H120z" fill="#6b4f28"/><path d="M60 ${y(-1)}L280 ${y(1)}" stroke="#8a6a3a" stroke-width="9" stroke-linecap="round"/><circle cx="170" cy="70" r="11" fill="#f2b417"/>${pan(60, y(-1), L)}${pan(280, y(1), R)}</svg>`;
};
export const gera = (r, l) => {
  const A = sh(r, [0, 1, 2, 3, 4, 5]);
  if (l == 1 || (l == 2 && r() < 0.4)) {
    const n = l == 1 ? 3 : 4,
      mx = r() < 0.5,
      B = A.slice(0, n),
      P = sh(r, [...Array(n - 1).keys()]);
    const st = J(P, (i) => (r() < 0.5 ? balanca([B[i]], [B[i + 1]], -1) : balanca([B[i + 1]], [B[i]], 1))),
      o = sh(r, B),
      w = mx ? B[0] : B[n - 1];
    return {
      ask: `São bonecos: só a balança sabe quanto pesam. Qual é o mais ${mx ? 'pesado' : 'leve'} de todos?`,
      st: `<div class="bals">${st}</div>`,
      o: o.map((k) => an(k)),
      a: o.indexOf(w),
      h: 'O lado que desce é o mais pesado. Tenta pô-los em fila, do mais pesado para o mais leve.',
      why: 'Do mais pesado para o mais leve: ' + B.map(o_).join(', ') + '.',
    };
  }
  const [a, b, c] = A,
    n = ri(r, 2, 3),
    m = ri(r, 2, l == 2 ? 2 : 3),
    x = l == 3,
    v = x ? n * m + m : n * m,
    R = (k, t) => Array(t).fill(k),
    { o, a: ai } = numOps(r, v, [n + m, n * m, v + 1, v - 1]);
  const pl = (k, q) =>
    q + ' ' + (k == 0 ? 'raposas' : k == 1 ? 'coelhos' : k == 2 ? 'mochos' : k == 3 ? 'rãs' : k == 4 ? 'ursos' : 'patos');
  return {
    ask: x
      ? `Quantos bonecos iguais a este último pesam o mesmo que ${o_(a)} e ${o_(b)} juntos?`.replace(
          'iguais a este último',
          `iguais ${AN[c][0] == 'a' ? 'à' : 'ao'} ${AN[c][1]}`,
        )
      : `Quantos bonecos iguais ${AN[c][0] == 'a' ? 'à' : 'ao'} ${AN[c][1]} pesam o mesmo que ${o_(a)}?`,
    st: `<div class="bals">${balanca([a], R(b, n), 0)}${balanca([b], R(c, m), 0)}</div>`,
    o,
    a: ai,
    h: `Troca cada boneco igual ${AN[b][0] == 'a' ? 'à' : 'ao'} ${AN[b][1]} por ${pl(c, m)}. Podes desenhar num papel.`,
    why: `${O_(a)} vale ${pl(b, n)}, e cada boneco desses vale ${pl(c, m)}. ${x ? `São ${n * m}, mais ${m} d${AN[b][0]} ${AN[b][1]}: ${v}.` : `Ao todo, ${v}.`}`,
  };
};
export default {
  id: 'bal',
  nome: 'A Balança',
  resumo: 'descobre quem pesa mais',
  treina: 'Dedução em cadeia e equivalências (pré-álgebra)',
  cor: '#f7c6d4',
  gera,
  icone:
    '<path d="M46 24h8l5 62H41z" fill="#8a6a3a"/><path d="M12 34L88 18" stroke="#8a6a3a" stroke-width="6" stroke-linecap="round"/><path d="M0 60h28q-3 13-14 13T0 60zM72 44h28q-3 13-14 13T72 44z" fill="#c8322b"/><path d="M14 34L2 60M14 34l12 26M86 18L74 44M86 18l12 26" stroke="#8a6a3a" stroke-width="2.5"/>',
};
