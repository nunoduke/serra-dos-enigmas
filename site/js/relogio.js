/**
 * Conta o tempo ativo. Entre dois toques soma no máximo `limite`: quem pousa o aparelho deixa de contar.
 * `agora` devolve milissegundos, para se poder testar sem esperar.
 */
export const relogio = (agora, limite = 120000) => {
  let soma = 0,
    ultimo = agora(),
    visivel = true;
  // a hora do aparelho pode andar para trás: nunca soma negativo
  const desde = () => (visivel ? Math.min(limite, Math.max(0, agora() - ultimo)) : 0);
  const marca = () => {
    soma += desde();
    ultimo = agora();
  };
  return {
    toque: marca,
    esconde: () => {
      marca();
      visivel = false;
    },
    mostra: () => {
      marca();
      visivel = true;
    },
    segundos: () => Math.round((soma + desde()) / 1000),
  };
};
