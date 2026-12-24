import { $, J } from './util.js';
import { pick, rng } from './acaso.js';
import { lince } from './desenhos.js';
import { G } from './jogos/indice.js';
import { daSemana, seg } from './calendario.js';
import { S, ajusta, anota, arca, guarda, jogo } from './progresso.js';
import { home, ver } from './casa.js';

export let X = null;
/** Quem regista as séries. Sem conta da criança neste aparelho, ninguém regista. */
const NINGUEM = { comeca() {}, mexeu() {}, erro() {}, dica() {}, acaba() {}, sai() {} };
let reg = NINGUEM;
export const liga = (registo) => (reg = registo ?? NINGUEM);
let voz = null,
  lido = '';
const fala = (t, c = '') => {
  $('bal').className = c;
  $('bal').textContent = t;
  lido = t;
};
export const joga = (x) => {
  X = { ...x, n: 0, er: 0, di: 0, dif: 0, seed: x.m == 'dia' ? x.d : x.m == 'sem' ? x.w : 't' + Math.random() };
  if (x.m == 'sem') X.id = daSemana(x.w)[x.k];
  else X.l = jogo(X.id).l;
  X.tot = G[X.id].desenha ? 1 : 3;
  ver('game');
  $('fl').innerHTML = lince;
  reg.comeca({ jogo: X.id, nivel: X.l, modo: X.m });
  ronda();
};
const ronda = () => {
  const g = G[X.id],
    me = X;
  X.fim = 0;
  X.vista = false;
  X.p = g.gera(rng(`${X.seed}|${X.id}|${X.l}|${X.n}`), X.l);
  $('gn').textContent = X.m == 'sem' ? `Arca da semana: ${g.nome}` : g.nome;
  $('pts').innerHTML =
    X.m == 'sem'
      ? J([0, 1, 2], (i) => `<i class="${i < X.k ? 'on' : ''}"></i>`)
      : X.tot > 1
        ? J([0, 1, 2], (i) => `<i class="${i < X.n ? 'on' : ''}"></i>`)
        : '';
  $('cont').hidden = true;
  $('dica').hidden = false;
  const el = document.createElement('div');
  $('tab').replaceChildren(el);
  const api = {
    done: () => me.fim,
    say: (t, ex) => {
      fala(t);
      if (ex) lido += ' ' + ex;
    },
    fail: (t) => {
      if (X !== me) return;
      me.er++;
      reg.erro();
      fala(t, 'no');
    },
    win: (t) => {
      if (X !== me || me.fim) return;
      me.fim = 1;
      fala(pick(Math.random, ['Boa! ', 'Isso mesmo! ', 'Muito bem pensado! ']) + t, 'ok');
      const f = $('fl');
      f.className = '';
      void f.offsetWidth;
      f.className = 'pula';
      $('dica').hidden = true;
      $('cont').hidden = false;
      $('cont').textContent = 'Continuar';
      $('cont').focus({ preventScroll: true });
      $('fala').scrollIntoView({ block: 'nearest' });
      if (X.n + 1 >= X.tot) fecha();
    },
  };
  X.dica = g.desenha ? g.desenha(el, X.p, api) : esc(el, X.p, api);
};
const esc = (el, p, api) => {
  api.say(p.ask);
  el.innerHTML = p.st + `<div class="ops">${J(p.o, (h, i) => `<button data-i="${i}">${h}</button>`)}</div>`;
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done() || b.disabled) return;
    if (+b.dataset.i == p.a) {
      b.classList.add('ok');
      api.win(p.why);
    } else {
      b.disabled = true;
      api.fail('Ainda não é essa. Olha outra vez com calma e tenta de novo.');
    }
  };
  return () => p.h;
};
const fecha = () => {
  // a dica pedida agora completou o jogo: conta antes de fechar
  if (X.pede) contaDica();
  const j = jogo(X.id),
    limpo = !X.er && !X.di;
  let ex = '';
  j.ok++;
  j.t = Date.now();
  if (limpo) j.lim++;
  anota(j, limpo);
  if (X.m != 'sem' && ajusta(j, { erros: X.er, dicas: X.dif })) ex = ` Passaste ao nível ${j.l} neste jogo!`;
  if (X.m == 'dia') {
    const a = (S.dias[X.d] ??= []),
      w = seg(X.d),
      fechada = !arca(S, w).aberta;
    if (!a.includes(X.i)) a.push(X.i);
    if (a.length == 4 && a.at(-1) == X.i) ex += ' E completaste os quatro desafios do dia!';
    if (fechada && arca(S, w).aberta) ex += ' Já podes ir à arca da semana!';
  }
  if (X.m == 'sem') {
    const a = S.sem[X.w] || 0;
    S.sem[X.w] = Math.max(a, X.k + 1);
    if (X.k == 2) ex += a < 3 ? ' A arca abriu! Ganhaste um cromo novo.' : ' A arca abriu outra vez!';
    else ex += ` Falta${X.k ? '' : 'm'} ${2 - X.k} fechadura${X.k ? '' : 's'} para abrir a arca.`;
  }
  if (ex) {
    $('bal').textContent += ex;
    lido += ex;
  }
  if (X.m != 'sem') $('cont').textContent = X.m == 'tre' ? 'Jogar outra vez' : 'Voltar à serra';
  else if (X.k == 2) $('cont').textContent = 'Ver a caderneta';
  guarda();
  reg.acaba();
};
$('cont').onclick = () => {
  calar();
  if (++X.n < X.tot) return ronda();
  if (X.m == 'tre') return joga({ m: 'tre', id: X.id });
  if (X.m == 'sem' && X.k < 2) return joga({ m: 'sem', w: X.w, k: X.k + 1, l: X.l });
  const s = X.m == 'sem';
  X = null;
  home();
  if (s) $('cad').scrollIntoView();
};
const contaDica = () => {
  X.di++;
  // na escolha múltipla a dica é sempre a mesma: voltar a lê-la não é mais uma ajuda
  if (G[X.id].desenha || !X.vista) X.dif++;
  X.vista = true;
  reg.dica();
};
$('dica').onclick = () => {
  X.pede = true;
  const t = X.dica();
  X.pede = false;
  if (!t) return;
  contaDica();
  fala(t);
};
// antes do próprio jogo, para o toque que acaba a série ainda contar
$('tab').addEventListener('click', (e) => e.target.closest('button') && reg.mexeu(), true);
$('sair').onclick = () => {
  calar();
  reg.sai();
  X = null;
  home();
};
/* voz: só se o aparelho tiver uma voz de português de Portugal */
const calar = () => {
    try {
      speechSynthesis.cancel();
    } catch {}
  },
  vozes = () => {
    try {
      voz = speechSynthesis.getVoices().find((v) => /^pt[-_]PT/i.test(v.lang));
      $('ouvir').hidden = !voz;
    } catch {}
  };
try {
  vozes();
  speechSynthesis.addEventListener('voiceschanged', vozes);
} catch {}
$('ouvir').onclick = () => {
  calar();
  const u = new SpeechSynthesisUtterance(lido);
  u.voice = voz;
  u.lang = 'pt-PT';
  u.rate = 0.9;
  speechSynthesis.speak(u);
};
