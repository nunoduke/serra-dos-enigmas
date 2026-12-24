import { sh } from '../acaso.js';
import { CONFUNDEM, LICAO, PALAVRAS, TEMAS } from './conteudo.js';

const TEMA = Object.fromEntries(TEMAS.flatMap((t) => t.licoes.flatMap((l) => l.palavras.map((w) => [w, t.id]))));
const confunde = (a, b) => CONFUNDEM.some((g) => g.includes(a) && g.includes(b));

/** As palavras que mais precisam de voltar: as mais fracas e, entre iguais, as que não aparecem há mais tempo. */
export const revisao = (p, { fora, n }) =>
  Object.keys(p.palavras)
    .filter((w) => PALAVRAS[w] && !fora.includes(w))
    .sort((a, b) => p.palavras[a].f - p.palavras[b].f || p.palavras[a].t - p.palavras[b].t)
    .slice(0, n);
/** Uma palavra entre três do mesmo tema, tiradas de `outras`, sem desenhos que se confundam. */
export const pergunta = (r, id, outras) => {
  const o = [id];
  for (const w of sh(r, outras)) if (o.length < 3 && TEMA[w] == TEMA[id] && !o.some((x) => x == w || confunde(x, w))) o.push(w);
  const m = sh(r, o);
  return { id, o: m, a: m.indexOf(id) };
};
const lembra = (r, p, fora, n) => {
  const conhece = Object.keys(p.palavras).filter((w) => PALAVRAS[w] && !fora.includes(w));
  return revisao(p, { fora, n })
    .map((w) => ({ tipo: 'lembra', ...pergunta(r, w, conhece) }))
    .filter((q) => q.o.length == 3);
};
/** Os passos de uma lição, pela ordem. */
export const passos = (r, p, licao) => {
  const { palavras, frases } = LICAO[licao],
    conhece = [...new Set([...palavras, ...Object.keys(p.palavras).filter((w) => PALAVRAS[w])])];
  return [
    ...lembra(r, p, palavras, 4),
    ...palavras.map((id) => ({ tipo: 'ouve', id })),
    ...sh(r, palavras).map((id) => ({ tipo: 'descobre', ...pergunta(r, id, conhece) })),
    ...palavras.map((id) => ({ tipo: 'repete', id })),
    ...frases.map(({ id, cena, erradas }) => {
      const o = sh(r, [cena, ...erradas]);
      return { tipo: 'junta', id, o, a: o.indexOf(cena) };
    }),
  ];
};
/** Só revisão: até 8 perguntas. */
export const treino = (r, p) => sh(r, lembra(r, p, [], 8));
