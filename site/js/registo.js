import { relogio } from './relogio.js';
import { fecha, nova } from './series.js';

const CHAVE = 'serra-rascunho';
/**
 * Acompanha a série que está a ser jogada e põe-na na fila quando acaba ou é abandonada.
 * Com a página escondida, a série fica num rascunho no aparelho: se a aplicação for fechada, a abertura
 * seguinte recupera-a como desistência. O rascunho só existe enquanto a página está escondida.
 */
export const registo = ({ armazem, fila, agora, novoId, aoFechar }) => {
  let r = null,
    rel = null,
    escondido = false;
  const tenta = (f) => {
    try {
      return f();
    } catch {
      return null; // sem armazenamento: joga-se na mesma
    }
  };
  const completo = (x) =>
    x?.id && x.modulo && x.dia && [x.inicio, x.fim, x.ativo, x.dados?.erros, x.dados?.dicas].every(Number.isInteger) ? x : null;
  const leRascunho = () => {
    const x = tenta(() => JSON.parse(armazem.getItem(CHAVE)));
    // até haver outros módulos, os dados do jogo estavam soltos no rascunho
    if (x?.jogo) {
      const { jogo, nivel, modo, erros, dicas, ...resto } = x;
      return completo({ ...resto, modulo: 'jogos', dados: { jogo, nivel, modo, erros, dicas } });
    }
    return completo(x);
  };
  const tiraRascunho = () => tenta(() => armazem.removeItem(CHAVE));
  const poe = (x, fim, ativo, completa) => {
    const y = fecha(x, { fim, ativo, completa });
    if (!y) return;
    fila.poe(y.id, y.serie);
    aoFechar();
  };
  const termina = (completa) => {
    if (!r) return;
    const x = r;
    r = null;
    if (leRascunho()?.id == x.id) tiraRascunho();
    poe(x, agora(), rel.segundos(), completa);
  };
  const recupera = () => {
    const x = leRascunho();
    tiraRascunho();
    if (x) poe(x, x.fim, x.ativo, false);
  };
  /** `modulo` e o que o identifica: `{ jogo, nivel, modo }` nos jogos, que são o módulo por omissão. */
  const comeca = (oque) => {
    termina(false);
    r = nova(oque, agora(), novoId());
    rel = relogio(agora);
    escondido = false;
  };
  const mexeu = () => {
    if (r) r.mexeu = true;
  };
  return {
    comeca,
    mexeu,
    recupera,
    erro: () => {
      mexeu();
      if (r) r.dados.erros++;
    },
    dica: () => {
      mexeu();
      if (r) r.dados.dicas++;
    },
    toque: () => rel?.toque(),
    acaba: () => termina(true),
    sai: () => termina(false),
    esconde: () => {
      if (!r || escondido) return;
      escondido = true;
      rel.esconde();
      recupera(); // outro separador pode ter lá o seu: não se escreve por cima
      r.fim = agora();
      r.ativo = rel.segundos();
      tenta(() => armazem.setItem(CHAVE, JSON.stringify(r)));
    },
    mostra: () => {
      if (!r || !escondido) return;
      escondido = false;
      // sem armazenamento ninguém pode ter ficado com o rascunho
      const semArmazem = tenta(() => (armazem.getItem(CHAVE), true)) == null;
      if (semArmazem || leRascunho()?.id == r.id) {
        tiraRascunho();
        rel.mostra();
        return;
      }
      // outro separador já a registou: daqui em diante é outra série
      const x = r;
      r = null;
      const { erros, dicas, ...dados } = x.dados;
      comeca({ modulo: x.modulo, ...dados });
    },
  };
};
