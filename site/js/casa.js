import { $, J } from './util.js';
import { AN, corpo, coroa } from './desenhos.js';
import { G, IDS, icone } from './jogos/indice.js';
import { doDia, dt, hoje, mais, seg } from './calendario.js';
import { S, arca, conquistas } from './progresso.js';
import { joga } from './jogar.js';

let dia = hoje(),
  visto = dia;
const XY = [
    [13, 80],
    [37, 70],
    [61, 81],
    [86, 69],
  ],
  ARCA = [64, 41];
const faltam = (n) => (n == 1 ? 'Falta 1 desafio' : `Faltam ${n} desafios`);
export const ver = (v) => {
  for (const i of ['entrada', 'escolha', 'painel', 'mundo', 'home', 'game', 'caminho', 'licao', 'pais']) $(i).hidden = i != v;
  scrollTo(0, 0);
};
export const home = () => {
  ver('home');
  const h = hoje();
  if (visto != h) {
    if (dia == visto) dia = h;
    visto = h;
  }
  const w = seg(h);
  if (dia < w) dia = h;
  const g = doDia(dia),
    f = S.dias[dia] || [],
    ns = S.sem[w] || 0,
    ar = arca(S, w),
    nx = [0, 1, 2, 3].find((i) => !f.includes(i));
  $('ola').textContent =
    (S.nome ? `Olá, ${S.nome}! ` : 'Olá! ') +
    (nx == null
      ? !ar.aberta
        ? `Desafios do dia feitos. ${faltam(ar.faltam)} para abrir a arca.`
        : ns < 3
          ? 'Desafios do dia feitos. Queres tentar a arca?'
          : 'Fizeste tudo. Que olho de lince!'
      : f.length
        ? `Já fizeste ${f.length} de 4. O Pintas espera por ti.`
        : 'O Pintas tem quatro desafios para ti.');
  $('stops').innerHTML =
    J(
      g,
      (id, i) =>
        `<button class="stop ${f.includes(i) ? 'ok' : ''}" style="left:${XY[i][0]}%;top:${XY[i][1]}%" data-i="${i}"><i>${icone(id)}</i><span>${G[id].nome}</span></button>`,
    ) +
    `<button class="stop ${ns > 2 ? 'ok' : ''} ${ar.aberta ? '' : 'fechada'}" id="arca" style="left:${ARCA[0]}%;top:${ARCA[1]}%"><i><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M8 46Q8 16 34 16H66Q92 16 92 46z" fill="#b5651d"/><path d="M8 46h84v40H8z" fill="#8a4b12"/><path d="M8 42h84v9H8zM22 17h9v69h-9zM69 17h9v69h-9z" fill="#f2b417"/><rect x="41" y="38" width="18" height="22" rx="4" fill="#ffe27a" stroke="#7a4a00" stroke-width="3"/><circle cx="50" cy="48" r="3.5" fill="#7a4a00"/></svg></i><span>Arca da semana ${ar.aberta ? `${ns}/3` : `<b role="img" aria-label="fechada, ${ar.feitos} de 20 desafios">🔒 ${ar.feitos}/20</b>`}</span></button>`;
  // só vai para junto da arca quando ela já abre
  const naArca = nx == null && ar.aberta,
    lugar = nx ?? 3,
    pos = naArca ? ARCA : XY[lugar];
  $('pintas').innerHTML = corpo;
  $('pintas').style.cssText = `left:${naArca ? pos[0] - 19 : pos[0] + (lugar == 3 ? -14 : 12)}%;top:${pos[1] + (naArca ? 6 : 2)}%`;
  $('dias').innerHTML = J(['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], (n, i) => {
    const d = mais(w, i),
      k = (S.dias[d] || []).length;
    return `<button data-d="${d}" aria-pressed="${d == dia}" ${d > h ? 'disabled' : ''}>${d == h ? 'Hoje' : n}<b>${d > h ? dt(d).getDate() : k + '/4'}</b></button>`;
  });
  $('jogos').innerHTML = J(
    IDS,
    (id) => `<button data-g="${id}" style="background:${G[id].cor}">${icone(id)}${G[id].nome}<small>${G[id].resumo}</small></button>`,
  );
  const tot = Object.values(S.sem).filter((x) => x > 2).length;
  $('crom').innerHTML = J([...Array(Math.max(12, tot))], (_, i) =>
    i < tot
      ? `<div style="background:${['#fff', '#ffe08a'][((i / 6) | 0) % 2]}">${`<svg viewBox="0 -8 100 106" role="img" aria-label="Cromo: ${AN[i % 6][1]}">${AN[i % 6][2]}${((i / 6) | 0) % 2 ? coroa : ''}</svg>`}</div>`
      : `<div class="no" aria-label="Cromo por descobrir">?</div>`,
  );
  const cs = conquistas(S);
  $('recordes').hidden = !cs.length;
  $('rec').innerHTML = J(
    cs,
    ({ id, nivel, rec }) =>
      `<li style="background:${G[id].cor}">${icone(id)}<div><b>${G[id].nome}</b><span>Nível ${nivel}</span>${rec ? `<span>Recorde: ${rec == 1 ? '1 série' : `${rec} séries seguidas`} sem ajuda</span>` : ''}</div></li>`,
  );
};
$('stops').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id == 'arca') {
    const ar = arca(S, seg(hoje()));
    if (!ar.aberta) {
      $('ola').textContent = `A arca abre com 20 desafios feitos esta semana. Já tens ${ar.feitos}. ${faltam(ar.faltam)}!`;
      return;
    }
    const w = seg(hoje()),
      k = S.sem[w] || 0,
      m = Math.round(IDS.reduce((s, i) => s + (S.jogos[i]?.l || 1), 0) / IDS.length);
    joga({ m: 'sem', w, k: k > 2 ? 0 : k, l: Math.min(4, m + 1) });
  } else joga({ m: 'dia', d: dia, i: +b.dataset.i, id: doDia(dia)[b.dataset.i] });
};
$('dias').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    dia = b.dataset.d;
    const y = scrollY;
    home();
    scrollTo(0, y);
  }
};
$('jogos').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) joga({ m: 'tre', id: b.dataset.g });
};
/** Ao voltar à aplicação noutro dia, mostra os desafios novos. */
export const acorda = () => {
  if (!$('home').hidden && visto != hoje()) home();
};
