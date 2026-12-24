import { ri, sh } from '../acaso.js';
import { lince } from '../desenhos.js';
import { J } from '../util.js';

/** Por nível: lado do quadrado de pedras, número de passos, curvas no mínimo, e se é para voltar para trás. */
const NIV = [0, [3, 4, 1, false], [4, 6, 2, false], [4, 6, 2, true], [4, 8, 2, true]];
const DIR = [
  ['direita', 1, 0],
  ['esquerda', -1, 0],
  ['baixo', 0, 1],
  ['cima', 0, -1],
];
/** Que direção leva de `a` a `b`, ou undefined se não estão lado a lado. */
const rumo = (n, a, b) => DIR.find(([, x, y]) => (b % n) - (a % n) == x && ((b / n) | 0) - ((a / n) | 0) == y)?.[0];
const rumos = (n, c) => c.slice(1).map((b, i) => rumo(n, c[i], b));

export const gera = (r, l) => {
  const [n, passos, curvas, volta] = NIV[l],
    pedras = [...Array(n * n).keys()];
  let c, d;
  do {
    c = [ri(r, 0, n * n - 1)];
    while (c.length <= passos) {
      const prox = sh(r, pedras).find((i) => rumo(n, c.at(-1), i) && !c.includes(i));
      if (prox == null) break;
      c.push(prox);
    }
    d = rumos(n, c);
  } while (c.length <= passos || d.filter((x, i) => i && x != d[i - 1]).length < curvas);
  return { n, c, volta };
};
export const desenha = (el, p, api) => {
  const q = p.volta ? [...p.c].reverse() : p.c,
    total = q.length - 1;
  let k = 0, // passos já dados
    aVer = true,
    visto = false,
    hk = 0;
  const maus = new Set();
  const linha = (c) =>
    `<svg viewBox="0 0 ${p.n} ${p.n}" aria-hidden="true"><polyline points="${J(c, (i) => `${(i % p.n) + 0.5},${((i / p.n) | 0) + 0.5} `)}"/></svg>`;
  const draw = () => {
    el.innerHTML = `<div class="tri"><div class="chao" style="--n:${p.n}">${J([...Array(p.n * p.n).keys()], (i) => {
      const ordem = p.c.indexOf(i),
        aqui = i == q[k],
        ja = q.indexOf(i) >= 0 && q.indexOf(i) < k,
        diz = [aVer && ordem >= 0 && `número ${ordem + 1}`, aqui && 'o Pintas está aqui', !aVer && ja && 'já passaste', !aVer && maus.has(i) && 'não é por aqui'];
      return `<button data-i="${i}" class="${(aVer ? ordem >= 0 : ja || aqui) ? 'on' : ''}" aria-label="Fila ${((i / p.n) | 0) + 1}, coluna ${(i % p.n) + 1}${J(diz.filter(Boolean), (t) => ', ' + t)}" ${aVer || api.done() ? 'disabled' : ''}>${aqui ? lince : ''}${aVer && ordem >= 0 ? `<b>${ordem + 1}</b>` : ''}${!aVer && maus.has(i) ? '<em>✕</em>' : ''}</button>`;
    })}${linha(aVer ? p.c : q.slice(0, k + 1))}</div>${
      api.done() ? '' : `<p>${aVer ? `${total} passos` : `${k} de ${total} passos`}</p><button data-ve class="b ${aVer ? 'p' : ''}">${aVer ? 'Já sei, esconder' : 'Rever o trilho'}</button>`
    }</div>`;
  };
  api.say(
    p.volta
      ? 'O Pintas andou do 1 até ao fim. Decora o trilho, porque depois vais levá-lo de volta para trás.'
      : 'Este é o trilho do Pintas. Decora-o com calma. Quando o souberes, esconde-o.',
  );
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done()) return;
    if (b.dataset.ve != null) {
      aVer = !aVer;
      if (aVer) api.say('Vê outra vez, com calma. Os passos que já deste ficam guardados.');
      else if (visto) api.say('Continua a partir da pedra onde está o Pintas.');
      else api.say(p.volta ? 'Agora leva o Pintas de volta até à pedra 1. Toca nas pedras, uma a uma.' : 'Agora leva tu o Pintas pelo mesmo trilho. Toca nas pedras, uma a uma.');
      visto = true;
    } else {
      const i = +b.dataset.i;
      if (aVer || i == q[k] || maus.has(i)) return;
      if (i == q[k + 1]) {
        k++;
        maus.clear();
        if (k == total)
          api.win(
            `O caminho foi: ${rumos(p.n, q).join(', ')}. ${p.volta ? 'Para voltar, cada passo faz-se ao contrário.' : 'Dizer as direções em voz alta ajuda a decorar.'}`,
          );
        else api.say(`Isso! ${k == total - 1 ? 'Falta 1 passo.' : `Faltam ${total - k} passos.`}`);
      } else if (!rumo(p.n, q[k], i) || q.slice(0, k).includes(i)) api.say('O Pintas só anda para uma pedra nova, mesmo ao lado.');
      else {
        maus.add(i);
        api.fail('Não foi por aí. Lembra-te do desenho do trilho. Também o podes rever.');
      }
    }
    draw();
  };
  return () => {
    const truque = 'Divide o trilho em bocadinhos de dois ou três passos e diz as direções em voz alta.';
    if (aVer) {
      api.say(truque);
      return '';
    }
    if (!hk++) return `Fecha os olhos e imagina o trilho. ${p.volta ? 'De que lado chegou o Pintas a esta pedra?' : 'Para que lado virava a seguir?'}`;
    return `O próximo passo é para ${{ cima: 'cima', baixo: 'baixo', direita: 'a direita', esquerda: 'a esquerda' }[rumo(p.n, q[k], q[k + 1])]}.`;
  };
};
export default {
  id: 'tri',
  nome: 'Trilho da Memória',
  resumo: 'decora o caminho do Pintas',
  treina: 'Memória de trabalho: guardar uma sequência e usá-la',
  cor: '#b9c2f2',
  gera,
  desenha,
  icone:
    '<path d="M20 82h30V50h30V18" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-dasharray="1 13" stroke-linecap="round"/><g stroke="#3a4270" stroke-width="4"><circle cx="20" cy="82" r="14" fill="#f2b417"/><circle cx="50" cy="82" r="10" fill="#8b93a8"/><circle cx="50" cy="50" r="10" fill="#8b93a8"/><circle cx="80" cy="50" r="10" fill="#8b93a8"/><circle cx="80" cy="18" r="14" fill="#c8322b"/></g>',
};
