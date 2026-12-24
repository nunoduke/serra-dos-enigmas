import { LICAO, PALAVRAS } from './conteudo.js';

const FRASES = Object.fromEntries(Object.values(LICAO).flatMap((l) => l.frases.map((f) => [f.id, f])));
/**
 * O andamento de uma lição, sem ecrã. Cada palavra perguntada é entregue uma só vez: 'errada' logo no primeiro
 * erro, para contar mesmo que saia a meio; 'certa' ou 'ajudada' quando acerta. As frases só contam erros e dicas.
 */
export const licao = ({ passos, aoResponder, aoOuvir, aoErrar, aoPedirDica, aoAcabar }) => {
  let n = 0,
    fora,
    resolvido,
    dicas,
    errou;
  const comeca = () => {
    fora = [];
    resolvido = !passos[n]?.o;
    dicas = 0;
    errou = false;
  };
  comeca();
  const entrega = (resultado) => passos[n].tipo != 'junta' && aoResponder(passos[n].id, resultado);
  return {
    total: passos.length,
    feitos: () => n,
    atual: () => (n < passos.length ? { ...passos[n], foraDeJogo: [...fora], resolvido } : null),
    responde: (i) => {
      const p = passos[n];
      if (resolvido || !(i in p.o) || fora.includes(i)) return null;
      if (i != p.a) {
        fora.push(i);
        aoErrar();
        if (!errou) entrega('errada');
        errou = true;
        return 'errada';
      }
      resolvido = true;
      if (!errou) entrega(dicas ? 'ajudada' : 'certa');
      return 'certa';
    },
    dica: () => {
      if (resolvido || dicas > 2) return null;
      const p = passos[n],
        errados = p.o.map((_, i) => i).filter((i) => i != p.a && !fora.includes(i)),
        frase = p.tipo == 'junta';
      aoPedirDica();
      dicas++;
      if (dicas == 1)
        return { devagar: true, texto: frase ? 'Ouve com calma. De que fala a frase?' : 'Repara em como a palavra começa.' };
      if (dicas == 2 && errados.length > 1) {
        fora.push(errados[0]);
        return { tira: errados[0] };
      }
      dicas = 3;
      return { pt: frase ? FRASES[p.id].pt : PALAVRAS[p.id].pt };
    },
    /** Passa ao seguinte, se este já estiver resolvido. */
    segue: () => {
      if (n >= passos.length || !resolvido) return false;
      if (passos[n].tipo == 'ouve') aoOuvir(passos[n].id);
      n++;
      comeca();
      if (n == passos.length) aoAcabar();
      return true;
    },
  };
};
