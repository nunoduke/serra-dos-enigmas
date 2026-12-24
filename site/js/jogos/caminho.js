import { sh } from '../acaso.js';
import { FOR, lince } from '../desenhos.js';
import { $, J } from '../util.js';

const seta = (d) =>
  `<svg viewBox="0 0 40 40" aria-hidden="true"><path transform="rotate(${d * 90} 20 20)" d="M20 4L35 20H26V36H14V20H5z" fill="#fff"/></svg>`;
const DN = ['cima', 'direita', 'baixo', 'esquerda'],
  DX = [0, 1, 0, -1],
  DY = [-1, 0, 1, 0];
const CAM = [
  0,
  { n: 4, k: 3, rep: 1, max: 8, st: 0, lo: 3, hi: 6 },
  { n: 5, k: 6, rep: 1, max: 12, st: 1, lo: 6, hi: 10 },
  { n: 6, k: 8, rep: 5, ex: 1, st: 1, lo: 3, hi: 5 },
  { n: 6, k: 9, rep: 5, ex: 0, st: 1, lo: 5, hi: 7 },
];
export const solve = (p, rep) => {
  const s0 = [p.s, p.st == null ? 1 : 0],
    K = (c, f) => c * 2 + f,
    seen = new Map([[K(...s0), null]]);
  let Q = [s0];
  while (Q.length) {
    const nx = [];
    for (const [c, f] of Q)
      for (let d = 0; d < 4; d++) {
        let x = c % p.n,
          y = (c / p.n) | 0,
          F = f;
        for (let k = 1; k <= rep; k++) {
          x += DX[d];
          y += DY[d];
          if (x < 0 || y < 0 || x >= p.n || y >= p.n) break;
          const q = y * p.n + x;
          if (p.R.includes(q)) break;
          if (q === p.st) F = 1;
          const key = K(q, F);
          if (!seen.has(key)) {
            seen.set(key, [K(c, f), d, k]);
            nx.push([q, F]);
          }
          if (q == p.g && F) {
            const out = [];
            let z = key;
            while (seen.get(z)) {
              const [a, b, m] = seen.get(z);
              out.unshift([b, m]);
              z = a;
            }
            return out;
          }
        }
      }
    Q = nx;
  }
  return null;
};
export const gera = (r, l) => {
  const c = CAM[l];
  for (;;) {
    const o = sh(r, [...Array(c.n * c.n).keys()]),
      p = { n: c.n, s: o[0], g: o[1], st: c.st ? o[2] : null, R: o.slice(3, 3 + c.k), rep: c.rep },
      b = solve(p, c.rep);
    if (!b || b.length < c.lo || b.length > c.hi) continue;
    if (c.rep > 1) {
      const m = solve(p, 1);
      if (m.length < b.length + 3) continue;
    }
    p.sol = b;
    p.max = c.max || b.length + c.ex;
    return p;
  }
};
export const desenha = (el, p, api) => {
  let P = [],
    run = 0,
    hk = 0,
    at = p.s,
    on = -1,
    gone = 0;
  api.say(
    `Escolhe as setas para levar o Pintas até à toca${p.st != null ? ', e apanha a estrela pelo caminho' : ''}. Depois carrega em Andar.${p.rep > 1 ? ` Só tens ${p.max} blocos! Toca em ×1 para repetir um passo.` : ''}`,
  );
  const pc = 100 / p.n,
    draw = () => {
      el.innerHTML = `<div class="cam"><div class="map" style="grid-template-columns:repeat(${p.n},minmax(0,1fr))">${J([...Array(p.n * p.n)], (_, i) => `<div>${p.R.includes(i) ? '<svg viewBox="0 0 100 100" role="img" aria-label="pedra"><path d="M8 84Q2 44 34 26Q62 8 84 40Q100 66 92 84z" fill="#7d7a78"/><path d="M34 26Q62 8 84 40Q60 34 46 50Q30 48 20 62Q14 40 34 26z" fill="#aaa6a2"/></svg>' : i == p.g ? '<svg viewBox="0 0 100 100" role="img" aria-label="toca"><path d="M4 92Q4 14 50 12T96 92z" fill="#8a5a33"/><path d="M24 92Q24 42 50 40T76 92z" fill="#2c1a0c"/><path d="M4 92Q4 14 50 12Q22 30 18 92z" fill="#b37c4b"/></svg>' : i === p.st && !gone ? `<svg viewBox="0 0 100 100" role="img" aria-label="estrela"><g fill="#d8372f" stroke="#fff" stroke-width="5">${FOR[3][1]}</g></svg>` : ''}</div>`)}<div id="lin" style="width:${pc}%;left:${(at % p.n) * pc}%;top:${((at / p.n) | 0) * pc}%">${lince}</div></div>
 <div><div class="pal">${J([0, 1, 2, 3], (d) => `<button class="ar" data-d="${d}" aria-label="${DN[d]}" ${P.length >= p.max || run ? 'disabled style="opacity:.4"' : ''}>${seta(d)}</button>`)}</div><div id="prog">${P.length ? J(P, ([d, k], i) => `<div class="blk ${i == on ? 'on' : ''}"><button data-x="${i}" aria-label="Tirar ${DN[d]}">${seta(d)}</button>${p.rep > 1 ? `<button class="n" data-n="${i}" aria-label="Repetir ${k} vezes">×${k}</button>` : ''}</div>`) : '<span style="color:var(--soft)">As tuas setas aparecem aqui. Toca numa para a tirar.</span>'}</div>
 <p style="color:var(--soft);margin-bottom:10px">${P.length} de ${p.max} blocos</p><div class="row"><button class="b p" data-go ${!P.length || run ? 'disabled' : ''}>Andar</button><button class="b" data-cl ${run ? 'disabled' : ''}>Limpar</button></div></div></div>`;
    };
  const mv = () => {
      const e = $('lin');
      if (e) {
        e.style.left = (at % p.n) * pc + '%';
        e.style.top = ((at / p.n) | 0) * pc + '%';
      }
    },
    wait = (t) => new Promise((f) => setTimeout(f, t));
  const go = async () => {
    run = 1;
    at = p.s;
    gone = 0;
    on = -1;
    draw();
    const me = el.firstChild;
    await wait(200);
    let F = p.st == null;
    for (let i = 0; i < P.length; i++) {
      document.querySelectorAll('.blk').forEach((b, j) => b.classList.toggle('on', j == i));
      for (let k = 0; k < P[i][1]; k++) {
        if (!el.isConnected || el.firstChild !== me) return;
        const x = (at % p.n) + DX[P[i][0]],
          y = ((at / p.n) | 0) + DY[P[i][0]],
          q = y * p.n + x,
          out = x < 0 || y < 0 || x >= p.n || y >= p.n;
        if (out || p.R.includes(q)) {
          run = 0;
          on = i;
          draw();
          return api.fail(`${out ? 'O Pintas ia sair do mapa' : 'O Pintas bateu numa pedra'} no bloco ${i + 1}. O que podes mudar aí?`);
        }
        at = q;
        mv();
        await wait(360);
        if (el.firstChild !== me) return;
        if (q === p.st && !F) {
          F = true;
          gone = 1;
          me.querySelector('[aria-label=estrela]')?.remove();
        }
        if (q == p.g && F) {
          run = 0;
          draw();
          return api.win(
            p.rep > 1
              ? `Conseguiste com ${P.length} blocos. Repetir blocos chama-se fazer um ciclo, como nos programas de computador.`
              : 'Deste as ordens certas, pela ordem certa. Isso é programar!',
          );
        }
      }
    }
    run = 0;
    on = -1;
    const g = at == p.g;
    draw();
    api.fail(g ? 'Chegaste à toca, mas falta apanhar a estrela.' : 'O Pintas ainda não chegou à toca. Que passos faltam?');
  };
  draw();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b || run || api.done()) return;
    const D = b.dataset;
    on = -1;
    if ('go' in D) return go();
    at = p.s;
    gone = 0;
    if ('cl' in D) P = [];
    else if (D.d) P.length < p.max && P.push([+D.d, 1]);
    else if (D.x) P.splice(+D.x, 1);
    else if (D.n) P[D.n][1] = (P[D.n][1] % 5) + 1;
    draw();
  };
  return () => {
    if (run) return;
    hk = Math.min(hk + 1, p.sol.length);
    return (
      'Uma boa maneira de começar: ' +
      p.sol
        .slice(0, hk)
        .map(([d, k]) => DN[d] + (k > 1 ? ' ×' + k : ''))
        .join(', ') +
      '.'
    );
  };
};
export default {
  id: 'cam',
  nome: 'Caminho do Lince',
  resumo: 'dá as ordens certas',
  treina: 'Pensamento algorítmico: sequência, ciclo e depuração',
  cor: '#ffe9a8',
  gera,
  desenha,
  icone:
    '<path d="M14 88V50h40V20" fill="none" stroke="#1f7a8c" stroke-width="13" stroke-linejoin="round"/><path d="M32 26L54 2l22 24z" fill="#1f7a8c"/><circle cx="14" cy="86" r="11" fill="#d99a4e"/>',
};
