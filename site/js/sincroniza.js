/** Texto igual para o mesmo progresso, seja qual for a ordem em que veio. */
const texto = (p) =>
  JSON.stringify(p, (k, v) =>
    Array.isArray(v) ? [...v].sort() : v && typeof v == 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
/**
 * Põe o aparelho e a conta iguais: primeiro o progresso, depois os registos por enviar.
 * Nunca lança: o que falhar fica no aparelho para a próxima vez.
 * `novo`, `valida` e `junta` são do progresso do módulo.
 */
export const sincroniza = ({ nuvem, fila, familia, modulo, novo, valida, junta, le, grava, copia }) => {
  let aCorrer = null,
    problema = null,
    guardado = null; // o que a conta tem, em texto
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
    // com `r` igual, este aparelho já tratou desta limpeza: o que está na fila é posterior, mesmo que o relógio do pai esteja adiantado
    if (x.apagadoEm && local.r != x.apagadoEm) fila.limpaAntes(Math.min(x.apagadoEm, Date.now()));
    if (texto(junto) != texto(local)) {
      // do que se apagou de propósito não fica cópia
      copia((local.r || 0) < x.apagadoEm ? null : local);
      grava(junto);
    }
    guardado = texto(x.progresso);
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
      // ela pode jogar, ou o pai mudar algo, enquanto isto corre: repete até a conta ter o que está no aparelho
      for (let i = 0; i < 5; i++) {
        await progresso();
        await registos();
        if (texto(le()) == guardado) break;
      }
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
/** Sincroniza vários módulos, um a seguir ao outro. O que falha num não impede o seguinte. */
export const encadeia = (lista) => {
  let aCorrer = null;
  const todos = async () => {
    for (const s of lista) await s.corre();
  };
  return {
    corre: () => (aCorrer ??= todos().finally(() => (aCorrer = null))),
    estado: () => {
      const es = lista.map((s) => s.estado());
      return {
        porEnviar: Math.max(0, ...es.map((e) => e.porEnviar)), // a fila é a mesma para todos
        problema: ['sem-sessao', 'sem-rede', 'outro'].find((p) => es.some((e) => e.problema == p)) ?? null,
      };
    },
  };
};
