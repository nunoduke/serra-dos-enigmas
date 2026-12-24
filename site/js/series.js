import { iso } from './calendario.js';
/** Registo de uma série de jogo: de entrar num jogo até acabar ou sair. */
export const nova = ({ jogo, nivel, modo }, agora, id) => ({
  id,
  v: 1,
  jogo,
  nivel,
  modo,
  dia: iso(new Date(agora)),
  inicio: agora,
  fim: agora,
  ativo: 0,
  erros: 0,
  dicas: 0,
  mexeu: false,
});
/** Passa o rascunho ao registo que se envia. Entrar e sair sem mexer não é uma série. */
export const fecha = (r, { fim, ativo, completa }) =>
  !completa && !r.mexeu
    ? null
    : {
        id: r.id,
        serie: {
          v: 1,
          modulo: 'jogos',
          dia: r.dia,
          inicio: r.inicio,
          fim: Math.max(r.inicio, fim),
          ativo,
          completa,
          dados: { jogo: r.jogo, nivel: r.nivel, modo: r.modo, erros: r.erros, dicas: r.dicas },
        },
      };
