import { sh } from '../acaso.js';
import { FOR, fig } from '../desenhos.js';
import { J } from '../util.js';

const COF = [0, [3, 4], [3, 5], [4, 5], [4, 6]];
export const gera = (r, l) => {
  const [n, m] = COF[l];
  return { n, m, c: sh(r, [...Array(m).keys()]).slice(0, n) };
};
export const desenha = (el, p, api) => {
  const H = [];
  let cur = Array(p.n).fill(null),
    hk = 0;
  const s = (k) => fig(k, k);
  api.say(`Descobre o código do cofre: ${p.n} figuras, todas diferentes. Faz uma tentativa e usa as respostas para pensar na próxima.`);
  const draw = () => {
    const f = cur.every((x) => x != null);
    el.innerHTML = `<div class="cof">${J(
      H,
      (h) =>
        `<div>${J(h, (k, i) => {
          const t = p.c[i] == k ? 2 : p.c.includes(k) ? 1 : 0;
          return `<div class="s">${s(k)}<em class="e${t}" role="img" aria-label="${['não entra', 'noutro sítio', 'certo'][t]}">${'✕↔✓'[t]}</em></div>`;
        })}</div>`,
    )}${api.done() ? '' : `<div class="now">${J(cur, (k, i) => `<button class="s" data-c="${i}" aria-label="Lugar ${i + 1}: ${k == null ? 'vazio' : FOR[k][0]}">${k == null ? '' : s(k)}</button>`)}</div>`}</div><div class="leg"><span><em class="e2">✓</em>está certo</span><span><em class="e1">↔</em>entra, mas noutro sítio</span><span><em class="e0">✕</em>não entra</span></div>${api.done() ? '' : `<div class="pal">${J([...Array(p.m).keys()], (k) => `<button data-k="${k}" aria-label="${FOR[k][0]}" ${cur.includes(k) ? 'disabled style="opacity:.3"' : ''}>${s(k)}</button>`)}<button data-ok class="b p" style="width:auto" ${f ? '' : 'disabled'}>Testar</button></div>`}`;
  };
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done()) return;
    const D = b.dataset;
    if (D.c) cur[D.c] = null;
    else if (D.k) {
      const i = cur.indexOf(null);
      if (i >= 0) cur[i] = +D.k;
    } else {
      H.push(cur);
      const w = cur.every((k, i) => k == p.c[i]);
      cur = Array(p.n).fill(null);
      if (w) {
        api.win(`O cofre abriu à ${H.length}.ª tentativa. Usaste cada resposta como pista!`);
      } else if (H.length > 5) api.fail('Quase! Relê as respostas: o que já sabes de certeza?');
      else api.say('Boa tentativa. O que é que esta resposta te ensina?');
    }
    draw();
  };
  return () => {
    const i = hk++ % p.n;
    return hk <= 1 && p.m > p.n
      ? `A figura «${FOR[[...Array(p.m).keys()].find((k) => !p.c.includes(k))][0]}» não entra no código.`
      : `No lugar ${i + 1} está a figura «${FOR[p.c[i]][0]}».`;
  };
};
export default {
  id: 'cof',
  nome: 'O Cofre',
  resumo: 'descobre o código secreto',
  treina: 'Formular hipóteses e aprender com cada teste',
  cor: '#c9d3dc',
  gera,
  desenha,
  icone:
    '<rect x="6" y="10" width="88" height="76" rx="9" fill="#4d6473"/><rect x="16" y="20" width="68" height="56" rx="5" fill="#7f98a8"/><circle cx="50" cy="48" r="18" fill="#f2b417"/><path d="M50 34v28M36 48h28" stroke="#7a4a00" stroke-width="5"/><path d="M16 86h14v10H16zM70 86h14v10H70z" fill="#4d6473"/>',
};
