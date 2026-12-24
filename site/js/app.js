import { $, J } from './util.js';
import { acorda, home } from './casa.js';
import { SEM_CONTA, ecra, esqueceConta, guardaConta, leConta } from './conta.js';
import { mostraEntrada, mostraEscolha } from './entrada.js';
import { fila, local } from './fila.js';
import { caminho, ligaIngles } from './ingles/ecra.js';
import * as ingles from './ingles/progresso.js';
import { liga } from './jogar.js';
import { mundo } from './mundo.js';
import * as nuvem from './nuvem.js';
import * as jogos from './progresso.js';
import { registo } from './registo.js';
import { mostraPainel } from './painel.js';
import { encadeia, sincroniza } from './sincroniza.js';
import './pais.js';

$('trees').innerHTML = J(
  [
    [90, 425, 1],
    [300, 385, 0.7],
    [1090, 395, 0.95],
    [470, 400, 0.55],
    [1165, 500, 1.15],
  ],
  ([x, y, s]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 60Q-2 20-12-10L10-14Q4 20 12 60z" fill="#7a4720"/><path d="M-62-6Q-70-44-34-48Q-14-78 18-60Q62-62 60-16Q58 6 0 2T-62-6z" fill="light-dark(#4d7a3a,#2f4d2c)"/><path d="M-50-14Q-52-42-28-42Q-10-68 16-52Q-20-48-26-26T-50-14z" fill="light-dark(#77a04f,#44693b)"/></g>`,
);
$('path').setAttribute('d', 'M-4 88Q4 80 13 79T37 70T61 80T86 68Q96 52 80 48T64 41');
/** Sincronização deste aparelho, ou `null` se aqui nada se guarda na conta. */
export let sinc = null;
let mudou = false;
/** Guarda na conta o que falta. Nunca lança: sem rede, fica para a próxima. */
export const agoraSincroniza = async () => {
  await sinc?.corre();
  if (!mudou) return;
  // com um jogo ou uma lição a meio não se mexe em nada: esses ecrãs voltam a desenhar-se ao sair
  const ecras = { mundo, home, caminho },
    a = Object.keys(ecras).find((x) => !$(x).hidden);
  if (!a) return;
  mudou = false;
  const y = scrollY;
  ecras[a]();
  scrollTo(0, y);
};
const ligaModulo = (familia, modulo, { novo, valida, junta, substitui }, le, copia) =>
  sincroniza({
    nuvem,
    fila: fila(),
    familia,
    modulo,
    novo,
    valida,
    junta,
    le,
    grava: (p) => {
      substitui(p);
      mudou = true;
    },
    copia,
  });
const ligaConta = (familia) =>
  encadeia([
    // `null` deita fora a cópia
    ligaModulo(familia, 'jogos', jogos, () => jogos.S, (p) => {
      try {
        // só a primeira vez: é a salvaguarda do que havia antes de existir conta
        if (!p) localStorage.removeItem('serra-copia');
        else if (!localStorage.getItem('serra-copia')) localStorage.setItem('serra-copia', JSON.stringify(p));
      } catch {
        /* sem espaço: segue sem cópia */
      }
    }),
    // o inglês nasceu já com conta: não há nada anterior para salvaguardar
    ligaModulo(familia, 'ingles', ingles, () => ingles.I, () => {}),
  ]);
const esqueceLimpeza = () => {
  jogos.esqueceLimpeza();
  ingles.esqueceLimpeza();
};
/** Regista as séries jogadas neste aparelho, ou `null` se aqui nada se regista. */
let reg = null;
const ligaRegisto = () =>
  registo({
    armazem: local(),
    fila: fila(),
    agora: Date.now,
    // sem https não há randomUUID
    novoId: () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    aoFechar: agoraSincroniza,
  });
/** Abre o ecrã certo para a conta. */
const abre = (conta) => {
  const e = ecra(conta),
    guardaNaConta = e == 'home' && conta.familia;
  document.body.classList.toggle('sem-conta', conta?.papel == 'local');
  sinc = guardaNaConta ? ligaConta(conta.familia) : null;
  reg = guardaNaConta ? ligaRegisto() : null;
  liga(reg);
  ligaIngles(reg);
  if (e == 'entrada') mostraEntrada((c) => entrou({ ...c, uso: null }), () => aceita(SEM_CONTA));
  else if (e == 'escolha') mostraEscolha((uso) => aceita({ ...conta, uso }));
  else if (e == 'painel') {
    jogos.experimenta();
    ingles.experimenta();
    // tudo o que sai do painel recomeça numa página nova: esta está em modo de experimentar
    mostraPainel({
      familia: conta.familia,
      semSessao: () =>
        mostraEntrada(
          (c) => {
            esqueceLimpeza();
            recomeca({ ...c, uso: c.papel == 'pai' ? 'painel' : null });
          },
          () => recomeca(SEM_CONTA),
        ),
      mudaUso: () => recomeca({ ...conta, uso: null }),
    });
  } else {
    reg?.recupera();
    mundo();
    agoraSincroniza();
  }
};
const aceita = (conta) => {
  guardaConta(conta);
  abre(conta);
};
const entrou = (conta) => {
  esqueceLimpeza();
  aceita(conta);
};
const recomeca = (conta) => {
  guardaConta(conta);
  location.reload();
};
/** De quem joga sem conta para o ecrã de entrada. O progresso fica no aparelho e junta-se à conta. */
export const passaAConta = () => {
  esqueceConta();
  location.reload();
};
/** Volta a entrar num aparelho que já é da criança, seja qual for a conta usada. */
export const entraOutraVez = async () => {
  const c = await nuvem.entra();
  if (c.familia != leConta()?.familia) esqueceLimpeza();
  guardaConta({ ...c, uso: c.papel == 'pai' ? 'crianca' : null });
  sinc = ligaConta(c.familia);
  await agoraSincroniza();
};
/** Termina a sessão. O progresso e a fila ficam no aparelho. */
export const saiDaConta = async () => {
  await nuvem.sai();
  esqueceConta();
  // recomeça do zero, para nada desta conta ficar em memória
  location.reload();
};

abre(leConta());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return reg?.esconde();
  reg?.mostra();
  acorda();
  agoraSincroniza();
});
addEventListener('pagehide', () => reg?.esconde());
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => reg?.toque(), { passive: true });
addEventListener('online', agoraSincroniza);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
