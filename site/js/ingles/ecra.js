import { $, J } from '../util.js';
import { pick, rng } from '../acaso.js';
import { hoje } from '../calendario.js';
import { home, ver } from '../casa.js';
import { lince } from '../desenhos.js';
import { LICAO, PALAVRAS, TEMAS } from './conteudo.js';
import { cena, desenho } from './desenhos.js';
import { licao } from './licao.js';
import { passos, treino } from './perguntas.js';
import { I, acabou, guarda, ouviu, respondeu } from './progresso.js';
import { leitor } from './som.js';
import { SONS } from './sons.js';

/** Quem regista as lições. Sem conta da criança neste aparelho, ninguém regista. */
const NINGUEM = { comeca() {}, mexeu() {}, erro() {}, dica() {}, acaba() {}, sai() {} };
let reg = NINGUEM;
export const ligaIngles = (registo) => (reg = registo ?? NINGUEM);
const som = leitor({ audio: new Audio(), busca: (u) => fetch(u), ficheiros: SONS });

const PEDE = {
  lembra: 'Lembras-te? Ouve e toca no desenho certo.',
  ouve: 'Ouve com atenção.',
  descobre: 'Ouve e descobre o desenho certo.',
  repete: 'Agora tu! Ouve e diz em voz alta.',
  junta: 'Ouve a frase e escolhe a cena certa.',
};
const FALHOU = 'Toca para ouvir outra vez.';
/** `L` é a lição em jogo; `vez` muda sempre que se toca outro som, para se saber se o que acabou ainda interessa. */
let L = null,
  vez = 0;
/** `html` é sempre texto nosso. */
const fala = (html, c = '') => {
  $('lbal').className = c;
  $('lbal').innerHTML = html;
};
/** Toca os sons de seguida. Diz se chegaram ao fim, ou `null` se entretanto se tocou noutra coisa. */
const toca = async (ids, o) => {
  const minha = ++vez;
  $('louvir').classList.add('toca');
  let bem = true;
  for (const id of ids) {
    bem = await som.toca(id, o);
    if (minha != vez) return null;
    if (!bem) break;
  }
  $('louvir').classList.remove('toca');
  return bem;
};
const cala = () => {
  vez++;
  $('louvir').classList.remove('toca');
  som.para();
};
/** Toca a palavra ou a frase deste passo. Se falhar, pede outro toque e a lição segue na mesma. */
const ouve = async (antes = [], o) => {
  const bem = await toca([...antes, L.som], o);
  if (bem == null) return;
  L.depois?.();
  // o aviso não tapa a explicação de um erro, e sai quando o som voltar
  if (!bem && !$('lbal').className) fala(FALHOU);
  else if (bem && $('lbal').textContent == FALHOU) fala(L.pede);
};
const quem = (id) => `${PALAVRAS[id].o || 'o'} ${PALAVRAS[id].pt}`;
const escrita = (id) => `<p class="palavra"><b lang="en">${id}</b>${PALAVRAS[id].pt}</p>`;
const botoes = ({ dica = false, segue = '' }) => {
  $('ldica').hidden = !dica;
  $('lcont').hidden = !segue;
  $('lcont').textContent = segue;
  if (segue) $('lcont').focus({ preventScroll: true });
};

/** Abre uma lição, ou uma ronda de «Treinar» com o id `rever-1`. */
export const joga = (id) => {
  const r = rng('i' + Math.random()),
    ps = LICAO[id] ? passos(r, I, id) : treino(r, I);
  if (!ps.length) return;
  const agora = () => ({ dia: hoje(), agora: Date.now() });
  L = {
    id,
    ps,
    l: licao({
      passos: ps,
      aoResponder: (w, como) => {
        respondeu(I, w, como, agora());
        guarda();
      },
      aoOuvir: (w) => {
        ouviu(I, w, Date.now());
        guarda();
      },
      aoErrar: () => reg.erro(),
      aoPedirDica: () => reg.dica(),
      aoAcabar: acaba,
    }),
  };
  const tema = TEMAS.find((t) => t.licoes.some((l) => l.id == id));
  $('ln').textContent = tema ? `${tema.nome} ${id.split('-')[1]}` : 'Treinar';
  $('lfl').innerHTML = lince;
  ver('licao');
  reg.comeca({ modulo: 'ingles', licao: id });
  som.prepara(ps.map((p) => p.id));
  if (id == 'animais-1' && !I.licoes[id]) experimentaSom();
  else passo();
};
const barra = () => {
  $('lbarra').max = L.l.total;
  $('lbarra').value = L.l.feitos();
};
/** Antes da primeira lição: sem som, nada disto funciona. */
const experimentaSom = () => {
  barra();
  L.som = L.ps[0].id;
  L.depois = () => botoes({ segue: 'Já ouço' });
  L.segue = passo;
  L.pede = 'Ouves o Pintas? Se não, aumenta o som.';
  fala(L.pede);
  $('louvir').hidden = false;
  $('lou').textContent = 'Experimentar o som';
  $('ltab').innerHTML = '';
  botoes({});
};
const passo = () => {
  const p = L.l.atual(),
    { tipo, id } = p;
  barra();
  L.som = id;
  L.depois = null;
  L.segue = segue;
  L.pede = PEDE[tipo];
  fala(L.pede);
  $('louvir').hidden = false;
  $('lou').textContent = 'Ouvir outra vez';
  botoes({ dica: !!p.o });
  if (p.o) {
    const des = tipo == 'junta' ? cena : desenho;
    $('ltab').innerHTML = `<div class="cartoes">${J(p.o, (x, i) => `<button data-i="${i}">${des(x)}</button>`)}</div>`;
  } else {
    $('ltab').innerHTML = `<div class="cartao">${desenho(id)}</div>`;
    // só depois de ouvir, para um toque a mais não saltar o passo
    L.depois = () => {
      L.depois = null;
      if (tipo == 'ouve') $('ltab').innerHTML += escrita(id);
      botoes({ segue: tipo == 'ouve' ? 'Continuar' : 'Já disse' });
    };
  }
  ouve();
};
const segue = () => {
  if (L.l.segue() && L.l.atual()) passo();
};
const tiraCartao = (i, classe) => {
  const b = $('ltab').querySelector(`[data-i="${i}"]`);
  b.disabled = true;
  b.classList.add(classe);
  if (classe == 'errado') b.insertAdjacentHTML('beforeend', '<em role="img" aria-label="Não é esta">✕</em>');
};
const responde = (i) => {
  const p = L.l.atual(),
    r = L.l.responde(i),
    frase = p.tipo == 'junta';
  if (r == 'errada') {
    tiraCartao(i, 'errado');
    const w = p.o[i];
    fala(
      frase
        ? 'Ainda não é essa. Ouve outra vez.'
        : `${PALAVRAS[w].o == 'a' ? 'Essa' : 'Esse'} é ${quem(w)}: <b lang="en">${w}</b>. Ouve outra vez.`,
      'no',
    );
    ouve(frase ? [] : [w]);
  } else if (r == 'certa') {
    cala();
    const b = $('ltab').querySelector(`[data-i="${i}"]`);
    b.classList.add('certo');
    b.insertAdjacentHTML('beforeend', '<em role="img" aria-label="Certo">✓</em>');
    const f = frase && Object.values(LICAO).flatMap((l) => l.frases).find((x) => x.id == p.id);
    fala(`${pick(Math.random, ['Boa!', 'Isso mesmo!', 'Bom ouvido!'])} ${f ? f.pt : `É ${quem(p.id)}.`}`, 'ok');
    const pintas = $('lfl');
    pintas.className = '';
    void pintas.offsetWidth;
    pintas.className = 'pula';
    botoes({ segue: 'Continuar' });
  }
};
/** O fim: as palavras desta lição, para tocar e ouvir. */
function acaba() {
  cala();
  const ids = LICAO[L.id]?.palavras ?? L.ps.map((p) => p.id);
  if (LICAO[L.id]) {
    acabou(I, L.id, Date.now());
    guarda();
  }
  barra();
  L.segue = sai;
  fala(`${LICAO[L.id] ? 'Aprendeste' : 'Treinaste'} ${ids.length} palavra${ids.length == 1 ? '' : 's'}! Toca nos desenhos para as ouvires.`, 'ok');
  $('louvir').hidden = true;
  $('ltab').innerHTML = `<div class="cartoes fim">${J(ids, (w) => `<button data-w="${w}">${desenho(w)}${escrita(w)}</button>`)}</div>`;
  botoes({ segue: 'Acabar' });
  scrollTo(0, 0);
  reg.acaba();
}
const sai = () => {
  cala();
  reg.sai();
  L = null;
  home();
};

$('louvir').onclick = () => {
  reg.mexeu();
  ouve();
};
$('ltab').onclick = async (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  if (b.dataset.w) {
    if ((await toca([b.dataset.w])) === false) fala(FALHOU);
    return;
  }
  reg.mexeu();
  responde(+b.dataset.i);
};
$('ldica').onclick = () => {
  const d = L.l.dica();
  if (!d) return;
  if (d.devagar) {
    fala(d.texto);
    ouve([], { devagar: true });
  } else if (d.pt) {
    fala(`Em português é «${d.pt.replace(/\.$/, '')}».`);
    $('ldica').hidden = true; // era a última
  } else {
    tiraCartao(d.tira, 'fora');
    fala('Este já não precisas de ver. Qual dos outros é?');
    ouve();
  }
};
$('lcont').onclick = () => {
  reg.mexeu();
  L.segue();
};
$('lsair').onclick = sai;
