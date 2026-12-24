/** Escreve em JSON o que é preciso dizer: as palavras e as frases do inglês, pela ordem das lições. */
import { PALAVRAS, TEMAS } from '../../site/js/ingles/conteudo.js';

const lista = TEMAS.flatMap((t) =>
  t.licoes.flatMap((l) => [
    ...l.palavras.map((id) => ({ id, en: id, pt: PALAVRAS[id].pt, licao: l.id, tema: t.nome, frase: false })),
    ...l.frases.map(({ id, en, pt }) => ({ id, en, pt, licao: l.id, tema: t.nome, frase: true })),
  ]),
);
process.stdout.write(JSON.stringify(lista));
