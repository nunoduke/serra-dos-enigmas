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
  const leRascunho = () => {
    const x = tenta(() => JSON.parse(armazem.getItem(CHAVE)));
    const ok = x?.id && x.jogo && x.dia && [x.inicio, x.fim, x.ativo, x.nivel, x.erros, x.dicas].every(Number.isInteger);
    return ok ? x : null;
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
  const comeca = ({ jogo, nivel, modo }) => {
    termina(false);
    r = nova({ jogo, nivel, modo }, agora(), novoId());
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
      if (r) r.erros++;
    },
    dica: () => {
      mexeu();
      if (r) r.dicas++;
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
      comeca(x);
    },
  };
};
