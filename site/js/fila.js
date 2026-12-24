const CHAVE = 'serra-fila';
// há navegadores em que só ler `localStorage` já dá erro
export const local = () => {
  try {
    return localStorage;
  } catch {
    return null;
  }
};
/**
 * Registos por enviar, guardados no aparelho até a nuvem os confirmar.
 * Lê sempre do armazém, para dois separadores não se pisarem.
 */
export const fila = (armazem = local()) => {
  const lista = () => {
    try {
      const x = JSON.parse(armazem.getItem(CHAVE));
      return Array.isArray(x) ? x.filter((i) => i?.id && i.serie) : [];
    } catch {
      return [];
    }
  };
  const grava = (x) => {
    try {
      armazem.setItem(CHAVE, JSON.stringify(x));
    } catch {
      /* sem espaço ou sem armazenamento: joga-se na mesma */
    }
  };
  const fica = (f) => {
    const x = lista(),
      y = x.filter(f);
    if (y.length != x.length) grava(y);
  };
  return {
    lista,
    poe: (id, serie) => grava([...lista().filter((i) => i.id != id), { id, serie }]),
    tira: (id) => fica((i) => i.id != id),
    limpaAntes: (ms) => fica((i) => i.serie.inicio >= ms),
  };
};
