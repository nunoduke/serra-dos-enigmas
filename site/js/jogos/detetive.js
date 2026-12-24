import { sh } from '../acaso.js';
import { AN, O_, an, d_, o_ } from '../desenhos.js';
import { J } from '../util.js';

export const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
export const gera = (r, l) => {
  const n = [0, 3, 4, 4, 5][l],
    A = sh(r, [0, 1, 2, 3, 4, 5]).slice(0, n),
    sol = sh(r, A),
    all = perms(A),
    T = [],
    P = (s, k) => s.indexOf(k);
  const add = (t, f) => f(sol) && T.push({ t, f });
  for (const a of A) {
    if (l < 3) for (let c = 0; c < n; c++) add(`${O_(a)} está na cadeira ${c + 1}.`, (s) => P(s, a) == c);
    const pt = (s) => P(s, a) % (n - 1) == 0;
    add(`${O_(a)} está numa ponta.`, pt);
    add(`${O_(a)} não está numa ponta.`, (s) => !pt(s));
    for (const b of A)
      if (a != b) {
        const ad = (s) => Math.abs(P(s, a) - P(s, b)) == 1;
        if (a < b) {
          add(`${O_(a)} está ao lado ${d_(b)}.`, ad);
          if (n > 3 || r() < 0.5) add(`${O_(a)} não está ao lado ${d_(b)}.`, (s) => !ad(s));
        }
        add(`${O_(a)} está mais à esquerda do que ${o_(b)}.`, (s) => P(s, a) < P(s, b));
        add(`${O_(a)} está logo à direita ${d_(b)}.`, (s) => P(s, a) == P(s, b) + 1);
      }
  }
  let C,
    best = null;
  for (let t = 0; t < 30; t++) {
    C = [];
    let L = all,
      dir = 0;
    for (const c of sh(r, T)) {
      if (L.length == 1) break;
      const isD = /cadeira/.test(c.t);
      if (isD && dir) continue;
      const m = L.filter(c.f);
      if (m.length < L.length) {
        C.push(c);
        L = m;
        dir += isD;
      }
    }
    if (L.length > 1) continue;
    for (const c of [...C])
      if (C.length > 1 && all.filter((s) => C.every((d) => d == c || d.f(s))).length == 1) C = C.filter((d) => d != c);
    const sc = Math.abs(C.length - [0, 2, 3, 4, 4][l]);
    if (!best || sc < best.sc) best = { C, sc };
    if (!sc) break;
  }
  return { n, A, sol, C: best.C };
};
export const desenha = (el, p, api) => {
  const { n, A, sol, C } = p,
    S = Array(n).fill(null),
    tick = C.map(() => 0);
  let hand = null,
    bad = [],
    hk = 0;
  api.say('Quem se senta em cada cadeira? Lê as pistas. Toca num animal e depois numa cadeira.', C.map((c) => c.t).join(' '));
  const draw = () => {
    const ful = S.every((x) => x != null);
    el.innerHTML = `<ul class="pist">${J(C, (c, i) => `<li><button data-t="${i}" aria-pressed="${!!tick[i]}" class="${bad.includes(i) ? 'bad' : ''}">${c.t}</button></li>`)}</ul><div class="lados"><span>esquerda</span><span>direita</span></div><div class="cad" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${J(S, (k, i) => `<button data-c="${i}" aria-label="Cadeira ${i + 1}: ${k == null ? 'vazia' : AN[k][1]}">${k == null ? '' : an(k)}<svg viewBox="0 0 100 34" style="width:100%"><path d="M10 0h80v12H10zM16 12h10v22H16zM74 12h10v22H74z" fill="#a8642c"/></svg>${i + 1}</button>`)}</div><div class="pal">${J(
      A.filter((k) => !S.includes(k)),
      (k) => `<button data-a="${k}" aria-pressed="${hand == k}" aria-label="${AN[k][1]}">${an(k)}</button>`,
    )}${ful && !api.done() ? '<button data-ok class="b p" style="width:auto;height:auto">Confirmar</button>' : ''}</div>`;
  };
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done()) return;
    const D = b.dataset;
    if (D.t) tick[D.t] ^= 1;
    else if (D.a) hand = hand == D.a ? null : +D.a;
    else if (D.c) {
      const o = S[D.c];
      S[D.c] = hand;
      hand = o;
      bad = [];
    } else {
      bad = C.map((c, i) => (c.f(S) ? -1 : i)).filter((i) => i >= 0);
      if (!bad.length) {
        api.win('Todas as pistas batem certo. Belo trabalho de detetive!');
        return draw();
      }
      api.fail(
        bad.length > 1
          ? `Há ${bad.length} pistas que ainda não batem certo. Estão marcadas a vermelho.`
          : 'Há uma pista que ainda não bate certo. Está marcada a vermelho.',
      );
    }
    draw();
  };
  return () => {
    hk++;
    if (hk == 1) return 'Começa pela pista que te dá mais certezas. E lembra-te: saber onde um animal não está também ajuda!';
    const i = sol.findIndex((k, j) => S[j] != k);
    if (i < 0) return 'Está tudo no sítio. Carrega em Confirmar!';
    const k = sol[i],
      j = S.indexOf(k);
    if (j >= 0) S[j] = null;
    if (hand === k) hand = null;
    S[i] = k;
    bad = [];
    draw();
    return `Eu sei uma: ${o_(k)} está na cadeira ${i + 1}. Agora completa tu.`;
  };
};
export default {
  id: 'det',
  nome: 'O Detetive',
  resumo: 'segue as pistas',
  treina: 'Dedução a partir de informação escrita',
  cor: '#d9c8ee',
  gera,
  desenha,
  icone:
    '<circle cx="42" cy="42" r="30" fill="#fff" stroke="#2c2418" stroke-width="8"/><path d="M65 65l26 26" stroke="#c8322b" stroke-width="13" stroke-linecap="round"/><path d="M28 38a16 16 0 0 1 14-12" fill="none" stroke="#8fd8e0" stroke-width="6" stroke-linecap="round"/>',
};
