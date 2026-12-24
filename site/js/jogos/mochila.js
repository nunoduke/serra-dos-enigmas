import { ri, sh } from '../acaso.js';
import { J } from '../util.js';

/** Do mais leve para o mais pesado: os pesos sorteados seguem esta ordem, para não haver maçãs mais pesadas do que tendas. */
// prettier-ignore
const OBJ = [
  ['a', 'maçã', '<path d="M50 30C20 14 4 40 14 66q12 30 30 26 6-2 12 0 18 4 30-26C96 40 80 14 50 30z" fill="#d8372f"/><path d="M50 32q-2-16 6-26" fill="none" stroke="#6b3f1c" stroke-width="6" stroke-linecap="round"/><path d="M54 20q10-16 28-10-8 16-28 10z" fill="#4d9a3a"/>'],
  ['o', 'mapa', '<path d="M8 22l28-10 28 10 28-10v66L64 88 36 78 8 88z" fill="#f3e2b0" stroke="#8a6a3a" stroke-width="4" stroke-linejoin="round"/><path d="M36 12v66M64 22v66" stroke="#c9b27a" stroke-width="3"/><path d="M18 66q12-22 26-14t30-20" fill="none" stroke="#c8322b" stroke-width="5" stroke-dasharray="8 7"/>'],
  ['a', 'bússola', '<circle cx="50" cy="54" r="40" fill="#f2b417"/><circle cx="50" cy="54" r="30" fill="#fffbe9"/><path d="M50 30l9 24H41z" fill="#c8322b"/><path d="M50 78l9-24H41z" fill="#4d6473"/><path d="M42 4h16v12H42z" fill="#a87a10"/>'],
  ['a', 'lanterna', '<path d="M6 34l26 8v20L6 70z" fill="#ffe27a"/><path d="M32 30h16v44H32z" fill="#4d6473"/><path d="M48 38h46v28H48z" fill="#2f7fb5"/><path d="M62 34h12v8H62z" fill="#c8322b"/>'],
  ['o', 'livro', '<path d="M16 12h62q8 0 8 8v68H24q-8 0-8-8z" fill="#7a4fa8"/><path d="M24 74h62v14H24q-8 0-8-7t8-7z" fill="#fffbe9" stroke="#7a4fa8" stroke-width="3"/><path d="M34 26h36v18H34z" fill="#f2b417"/>'],
  ['o', 'cantil', '<path d="M38 4h24v14H38z" fill="#4d6473"/><path d="M40 16h20v10q24 6 24 34 0 34-34 34T16 60q0-28 24-34z" fill="#3f8f5a"/><path d="M28 60h44" stroke="#e9f5dd" stroke-width="7" stroke-linecap="round"/>'],
  ['a', 'corda', '<g fill="none" stroke="#b9793a" stroke-width="10"><ellipse cx="50" cy="46" rx="38" ry="32"/><ellipse cx="50" cy="50" rx="24" ry="18"/></g><path d="M74 70q14 10 10 24" fill="none" stroke="#8a5420" stroke-width="10" stroke-linecap="round"/>'],
  ['a', 'manta', '<rect x="8" y="24" width="84" height="54" rx="22" fill="#d9577a"/><path d="M30 24v54M52 24v54" stroke="#fff3dc" stroke-width="7"/><circle cx="74" cy="51" r="17" fill="#b63c5e"/><path d="M74 42a9 9 0 1 1-9 9" fill="none" stroke="#fff3dc" stroke-width="4"/>'],
  ['a', 'panela', '<path d="M14 40h72v32q0 18-18 18H32q-18 0-18-18z" fill="#6b7a86"/><path d="M8 30h84v12H8z" fill="#4d5a64"/><path d="M42 18h16v12H42z" fill="#c8322b"/><path d="M0 48h14v10H0zM86 48h14v10H86z" fill="#4d5a64"/>'],
  ['a', 'tenda', '<path d="M50 10L96 88H4z" fill="#e8742a"/><path d="M50 10L96 88H70z" fill="#b8541a"/><path d="M50 38l20 50H32z" fill="#5a2a12"/>'],
];
/** Por nível: objetos, peso máximo de cada um, peso máximo da mochila e quantos objetos entram. Com pesos mais baixos, os níveis 3 e 4 quase não têm puzzles com uma só solução. */
export const NIV = [0, [4, 8, 10, 2, 2], [5, 9, 15, 2, 3], [6, 12, 20, 2, 3], [7, 15, 30, 3, 4]];
const soma = (a) => a.reduce((x, y) => x + y, 0);
const quilos = (n) => `${n} ${n == 1 ? 'quilo' : 'quilos'}`;

/** Quantas combinações de pesos dão `t`. */
export const conta = (P, t, i = 0) => (i == P.length ? +(t == 0) : t < 0 ? 0 : conta(P, t - P[i], i + 1) + conta(P, t, i + 1));
/** Pôr sempre o mais pesado que ainda cabe chega ao peso certo? Nos níveis altos não pode chegar. */
export const guloso = (P, t) => {
  for (const p of [...P].sort((a, b) => b - a)) if (p <= t) t -= p;
  return !t;
};
export const gera = (r, l) => {
  const [n, max, cabe, de, ate] = NIV[l];
  let P, s, t;
  do {
    P = sh(r, [...Array(max).keys()].map((i) => i + 1)).slice(0, n);
    s = sh(r, [...P.keys()]).slice(0, ri(r, de, ate));
    t = soma(s.map((i) => P[i]));
  } while (t > cabe || conta(P, t) != 1 || (l > 2 && guloso(P, t)));
  const objetos = sh(r, [...OBJ.keys()])
      .slice(0, n)
      .sort((a, b) => a - b),
    ordem = [...P].sort((a, b) => a - b);
  return {
    t,
    s: s.sort((a, b) => a - b),
    o: P.map((kg) => {
      const k = objetos[ordem.indexOf(kg)];
      return { k, kg, nome: OBJ[k][1] };
    }),
  };
};
const des = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true">${OBJ[k][2]}</svg>`;
export const desenha = (el, p, api) => {
  const na = new Set();
  let pesada = '',
    hk = 0;
  const O = (i) => OBJ[p.o[i].k][0].toUpperCase() + ' ' + p.o[i].nome;
  const pesos = () => [...na].map((i) => p.o[i].kg).sort((a, b) => b - a);
  const chave = () => pesos().join();
  api.say(`A mochila do Pintas tem de levar exatamente ${quilos(p.t)}. Escolhe os objetos, faz a conta e carrega em «Pesar».`);
  const draw = () => {
    const fim = api.done();
    el.innerHTML = `<div class="moc"><div class="saco"><p>Tem de pesar <b>${p.t} kg</b></p><div class="dentro">${J([...na], (i) => des(p.o[i].k)) || '<span>Vazia</span>'}</div><p class="soma">${pesos().join(' + ')}${fim ? ` = ${p.t}` : na.size > 1 ? ' = ?' : na.size ? '' : '&nbsp;'}</p></div><div class="objs">${J(
      p.o,
      (o, i) =>
        `<button data-i="${i}" aria-pressed="${na.has(i)}" aria-label="${o.nome}, ${quilos(o.kg)}" ${fim ? 'disabled' : ''}>${des(o.k)}<b>${o.kg} kg</b></button>`,
    )}</div>${fim ? '' : `<button data-pesa class="b p" ${na.size && chave() != pesada ? '' : 'disabled'}>Pesar</button>`}</div>`;
  };
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || api.done()) return;
    if (b.dataset.i != null) {
      const i = +b.dataset.i;
      if (!na.delete(i)) na.add(i);
    } else {
      if (!na.size || chave() == pesada) return;
      pesada = chave();
      const s = soma(pesos()),
        d = Math.abs(s - p.t);
      if (!d) api.win(`${pesos().join(' + ')} = ${p.t}. Depois de escolheres um objeto, basta procurar o que falta.`);
      else if (s < p.t) api.fail(`Pesa ${quilos(s)}. ${d == 1 ? 'Falta' : 'Faltam'} ${d}. O que podes juntar ou trocar?`);
      else api.fail(`Pesa ${quilos(s)}. ${d == 1 ? 'É' : 'São'} ${d} a mais. O que podes tirar ou trocar?`);
    }
    draw();
  };
  return () => {
    const k = hk++;
    if (!k) return `Escolhe um objeto e pensa: quanto falta para ${p.t}? Depois procura objetos que somem o que falta.`;
    if (k == 1) return `${O(p.o.findIndex((_, i) => !p.s.includes(i)))} não vai nesta mochila.`;
    return `${O(p.s[(k - 2) % p.s.length])} vai na mochila. Quanto falta agora?`;
  };
};
export default {
  id: 'moc',
  nome: 'A Mochila',
  resumo: 'escolhe o que dá o peso certo',
  treina: 'Combinar quantidades e planear',
  cor: '#f2cfa0',
  gera,
  desenha,
  icone:
    '<path d="M34 22V14q0-10 16-10t16 10v8" fill="none" stroke="#7a3b12" stroke-width="7"/><path d="M18 44q0-26 32-26t32 26v40q0 12-12 12H30q-12 0-12-12z" fill="#3f8f5a"/><path d="M18 46q32 16 64 0" fill="none" stroke="#235c38" stroke-width="6"/><rect x="30" y="60" width="40" height="26" rx="7" fill="#f2b417" stroke="#7a3b12" stroke-width="4"/><path d="M50 60v11" stroke="#7a3b12" stroke-width="5"/>',
};
