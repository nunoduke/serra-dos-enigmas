import { rng, sh } from './acaso.js';
import { ESCOLHA, TABULEIRO } from './jogos/indice.js';
export const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const dt = (s) => {
  const [a, b, c] = s.split('-');
  return new Date(+a, b - 1, +c);
};
export const mais = (s, n) => {
  const d = dt(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const hoje = () => iso(new Date());
/** Segunda-feira da semana de uma data. */
export const seg = (s) => mais(s, -(dt(s).getDay() + 6) % 7);
/** Dois jogos por dia de cada lista, sem repetir até a lista rodar toda. */
const doisDe = (lista, n) => {
  const dias = Math.floor(lista.length / 2),
    k = n % dias;
  return sh(rng('bloco' + Math.floor(n / dias)), lista).slice(2 * k, 2 * k + 2);
};
/** Os quatro jogos de um dia (AAAA-MM-DD). */
export const doDia = (s) => {
  const d = dt(s),
    n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const [a, c] = doisDe(ESCOLHA, n),
    [b, e] = doisDe(TABULEIRO, n);
  return [a, b, c, e];
};
/** Os três jogos da arca da semana. */
export const daSemana = (w) => sh(rng('semana' + w), TABULEIRO).slice(0, 3);
