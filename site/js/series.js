import { iso } from './calendario.js';
/**
 * Rascunho de um registo: nos jogos, uma série, de entrar num jogo até acabar ou sair.
 * Os `dados` são os que cada módulo quiser, mais os erros e as dicas.
 */
export const nova = ({ modulo = 'jogos', ...dados }, agora, id) => ({
  id,
  v: 1,
  modulo,
  dados: { ...dados, erros: 0, dicas: 0 },
  dia: iso(new Date(agora)),
  inicio: agora,
  fim: agora,
  ativo: 0,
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
          modulo: r.modulo,
          dia: r.dia,
          inicio: r.inicio,
          fim: Math.max(r.inicio, fim),
          ativo,
          completa,
          dados: r.dados,
        },
      };
