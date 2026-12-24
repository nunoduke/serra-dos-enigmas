import { $ } from './util.js';
import { corpo } from './desenhos.js';
import { ver } from './casa.js';
import * as nuvem from './nuvem.js';

const MSG = {
  'sem-rede': 'Precisas de internet só desta vez.',
  'sem-autorizacao': 'Esta conta ainda não tem entrada na serra. Pede ajuda a um adulto.',
  bloqueado: 'A janela da Google não abriu. Toca outra vez.',
  cancelado: '',
};
/** O que dizer quando não se conseguiu entrar. */
export const mensagem = (e) => MSG[e?.code] ?? 'Não deu para entrar. Toca outra vez.';

let falhou = false;
/** Pede a conta Google e chama `aoEntrar` com ela, ou `semConta` se a pessoa preferir jogar sem uma. */
export const mostraEntrada = async (aoEntrar, semConta) => {
  const b = $('entrar'),
    m = $('em');
  $('epintas').innerHTML = corpo;
  $('esem').onclick = semConta; // não depende do Firebase nem da rede
  m.textContent = '';
  b.disabled = true;
  b.textContent = 'A preparar…';
  ver('entrada');
  try {
    // a janela da Google só abre se for logo no toque: tudo o resto tem de estar pronto antes
    await nuvem.prepara();
  } catch (e) {
    falhou = true;
    m.textContent = mensagem(e);
    b.textContent = 'Tentar outra vez';
    b.disabled = false;
    // recarregar é a única forma de todos os navegadores voltarem a pedir um módulo que falhou
    b.onclick = () => location.reload();
    return;
  }
  b.textContent = 'Entrar com a Google';
  b.disabled = false;
  let vez = 0;
  b.onclick = async () => {
    const esta = ++vez;
    m.textContent = '';
    try {
      const c = await nuvem.entra();
      if (esta == vez) aoEntrar(c);
    } catch (e) {
      if (esta == vez) m.textContent = mensagem(e);
    }
  };
};
addEventListener('online', () => {
  if (falhou && !$('entrada').hidden) location.reload();
});

/** Pergunta ao pai para que é o aparelho. `aoEscolher` recebe 'painel' ou 'crianca'. */
export const mostraEscolha = (aoEscolher) => {
  ver('escolha');
  $('uPainel').onclick = () => aoEscolher('painel');
  $('uCrianca').onclick = () => aoEscolher('crianca');
};
