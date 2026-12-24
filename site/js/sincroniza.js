import { junta, novo, valida } from './progresso.js';

/** Texto igual para o mesmo progresso, seja qual for a ordem em que veio. */
const texto = (p) =>
  JSON.stringify(p, (k, v) =>
    Array.isArray(v) ? [...v].sort() : v && typeof v == 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
/**
 * Põe o aparelho e a conta iguais: primeiro o progresso, depois os registos por enviar.
 * Nunca lança: o que falhar fica no aparelho para a próxima vez.
 */
export const sincroniza = ({ nuvem, fila, familia, modulo, le, grava, copia }) => {
  let aCorrer = null,
    problema = null;
  const progresso = async () => {
    const x = await nuvem.trocaProgresso(familia, modulo, ({ progresso: p }) => {
      const remoto = p === null ? novo() : valida(p);
      // feito por uma versão mais nova da aplicação: não se escreve por cima
      if (!remoto) throw Object.assign(new Error('versão desconhecida'), { code: 'outro' });
      return junta(le(), remoto);
    });
    // relê o aparelho: ela pode ter acabado uma série entretanto
    const local = le(),
      junto = junta(local, valida(x.progresso));
    if (texto(junto) != texto(local)) {
      copia(local);
      grava(junto);
    }
    if (x.apagadoEm) fila.limpaAntes(x.apagadoEm);
    return texto(junto) == texto(x.progresso);
  };
  const registos = async () => {
    const tentados = new Set();
    // lê a fila a cada volta: podem entrar registos novos durante o envio
    for (let i; (i = fila.lista().find((y) => !tentados.has(y.id))); ) {
      tentados.add(i.id);
      try {
        await nuvem.enviaRegisto(familia, i.id, i.serie);
        fila.tira(i.id);
      } catch (e) {
        if (e.code == 'sem-rede' || e.code == 'sem-sessao') throw e;
      }
    }
  };
  const passagem = async () => {
    try {
      const iguais = await progresso();
      await registos();
      if (!iguais) await progresso();
      problema = null;
    } catch (e) {
      problema = e.code == 'sem-rede' || e.code == 'sem-sessao' ? e.code : 'outro';
    }
  };
  return {
    corre: () => (aCorrer ??= passagem().finally(() => (aCorrer = null))),
    estado: () => ({ porEnviar: fila.lista().length, problema }),
  };
};
