import { mais } from './calendario.js';
/** Contas do painel do pai. Tudo aqui é puro: recebe registos e devolve números. */

/**
 * Resume os registos dos últimos `dias` dias, contando com `hoje`; com `dias: null`, resume tudo e não dá barras.
 * O tempo soma todos os módulos, e `modulos` diz o de cada um; `jogos` só tem os do módulo dos jogos.
 */
export const resume = (registos, { hoje, dias }) => {
  const desde = dias && mais(hoje, 1 - dias),
    rs = dias ? registos.filter((r) => r.dia >= desde && r.dia <= hoje) : registos;
  const porDia = Array.from({ length: dias ?? 0 }, (_, i) => ({ dia: mais(desde, i), ativo: 0 })),
    dia = new Map(porDia.map((d) => [d.dia, d])),
    jogos = new Map();
  const modulos = { jogos: 0, ingles: 0 };
  let ativo = 0;
  for (const r of rs) {
    ativo += r.ativo;
    const d = dia.get(r.dia);
    if (d) d.ativo += r.ativo;
    modulos[r.modulo] = (modulos[r.modulo] ?? 0) + r.ativo;
    if (r.modulo != 'jogos') continue;
    const { jogo: id, erros, dicas } = r.dados;
    if (!jogos.has(id)) jogos.set(id, { id, ativo: 0, series: 0, completas: 0, limpas: 0, erros: 0 });
    const j = jogos.get(id);
    j.ativo += r.ativo;
    j.series++;
    j.erros += erros;
    if (r.completa) j.completas++;
    if (r.completa && !erros && !dicas) j.limpas++;
  }
  return {
    ativo,
    modulos,
    porDia,
    jogos: [...jogos.values()]
      .sort((a, b) => b.ativo - a.ativo || b.series - a.series)
      .map(({ limpas, ...j }) => ({
        ...j,
        // das séries começadas: desistir também é sinal de dificuldade
        semAjuda: Math.round((limpas / j.series) * 100),
        erros: Math.round((j.erros / j.series) * 10) / 10,
        desistencias: j.series - j.completas,
        // 5 séries é o mínimo para isto querer dizer alguma coisa
        ajuda: j.series >= 5 && limpas / j.series < 0.3,
      })),
  };
};
export const duracao = (s) => {
  if (s < 60) return `${s} s`;
  const h = Math.floor(s / 3600),
    m = Math.floor((s % 3600) / 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${String(m).padStart(2, '0')} min` : `${h} h`;
};
