/**
 * Que conta está neste aparelho e para que serve ele.
 * uso: 'crianca' joga e guarda na conta, 'painel' mostra indicadores, null ainda por escolher (só o pai escolhe).
 */
const CHAVE = 'serra-conta';
/** Quem joga sem conta: o progresso fica só neste aparelho e nada é registado. */
export const SEM_CONTA = Object.freeze({ uid: null, familia: null, papel: 'local', uso: null });
const texto = (x) => typeof x == 'string' && x != '';
const valida = (c) => {
  if (c?.papel == 'local') return { ...SEM_CONTA };
  return texto(c?.uid) && texto(c.familia) && ['crianca', 'pai'].includes(c.papel)
    ? { uid: c.uid, familia: c.familia, papel: c.papel, uso: ['crianca', 'painel'].includes(c.uso) ? c.uso : null }
    : null;
};
export const leConta = () => {
  try {
    return valida(JSON.parse(localStorage.getItem(CHAVE)));
  } catch {
    return null;
  }
};
export const guardaConta = (c) => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(valida(c)));
  } catch {
    /* sem armazenamento: volta a pedir para entrar da próxima vez */
  }
};
export const esqueceConta = () => {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    /* idem */
  }
};
/** Ecrã com que a aplicação abre. */
export const ecra = (conta) => {
  const c = valida(conta);
  if (!c) return 'entrada';
  if (c.papel != 'pai' || c.uso == 'crianca') return 'home';
  return c.uso ?? 'escolha';
};
/** Frase para a Área dos pais. Só diz «Tudo guardado» quando a conta o confirmou. */
export const textoEstado = ({ porEnviar: n, problema }) => {
  if (problema == 'sem-sessao') return 'Entra outra vez para guardar o progresso.';
  if (n) return `Por enviar: ${n} ${n == 1 ? 'registo' : 'registos'}`;
  if (problema == 'sem-rede') return 'Sem internet. O progresso está guardado neste aparelho.';
  if (problema) return 'Não foi possível guardar na conta. O progresso está neste aparelho.';
  return 'Tudo guardado';
};
