import { AN, eye, face } from '../desenhos.js';
import { PALAVRAS } from './conteudo.js';

/** Desenhos das palavras e das cenas do inglês. O fundo claro é igual nos dois temas, para o preto e o branco se verem sempre. */
const FUNDO = '#c9e6e6',
  TINTA = '#2c2418';
const CORES = {
  red: '#d8372f',
  blue: '#2468c4',
  yellow: '#ffd21f',
  green: '#1f8f4a',
  orange: '#f58a1f',
  black: '#2b2a30',
  white: '#ffffff',
  pink: '#f58fb8',
  brown: '#87502c',
  purple: '#7a3fa8',
  grey: '#8c9097',
};
const NUMEROS = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
const PLURAL = {
  cat: 'gatos',
  dog: 'cães',
  bird: 'pássaros',
  fish: 'peixes',
  rabbit: 'coelhos',
  frog: 'rãs',
  bear: 'ursos',
  horse: 'cavalos',
  fox: 'raposas',
  owl: 'mochos',
  duck: 'patos',
  cow: 'vacas',
};
const olho = (x, y, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>` + eye(x, y + 0.5, r * 0.62);
const risco = (d, cor, w) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SOMBRA = '#00000033';
/** Os animais dos jogos, com outra cor no corpo se for preciso. */
const velho = (k, corpo) => (c) => (c ? AN[k][2].replaceAll(corpo, c) : AN[k][2]);
const copo = (cor, topo) =>
  `<path d="M22 12h56l-7 74q-1 6-7 6H36q-6 0-7-6z" fill="#f4fbff" stroke="#6f8fa3" stroke-width="3.5" stroke-linejoin="round"/><path d="M26.5 34h47l-5 50q-.5 4-5 4H36.5q-4.5 0-5-4z" fill="${cor}"/><ellipse cx="50" cy="34" rx="23.5" ry="5" fill="${topo}"/>`;

const FIGURAS = {
  cat: (c = '#8792ab') =>
    `<path d="M14 8l24 16h24L86 8l3 44q0 38-39 40Q11 90 11 52z" fill="${c}" stroke="${SOMBRA}" stroke-width="2" stroke-linejoin="round"/><path d="M21 20l12 9-13 11zM79 20l-12 9 13 11z" fill="#f3b7bf"/>` +
    olho(33, 50, 10) +
    olho(67, 50, 10) +
    '<path d="M44 63h12l-6 7z" fill="#e8708a"/>' +
    risco('M39 75q6 6 11-3q5 9 11 3', c == CORES.black ? '#fff' : TINTA, 3) +
    risco('M27 66L3 61M27 72L3 75M73 66l24-5M73 72l24 3', c == CORES.black ? '#77747f' : TINTA, 2.5),
  dog: (c = '#d39a5c') =>
    `<path d="M50 10q32 0 34 36 2 46-34 46T16 46q2-36 34-36z" fill="${c}" stroke="${SOMBRA}" stroke-width="2"/><path d="M26 14Q2 12 3 44q1 26 13 26 10-2 10-26zM74 14q24-2 23 30-1 26-13 26-10-2-10-26z" fill="${c}"/><path d="M26 14Q2 12 3 44q1 26 13 26 10-2 10-26zM74 14q24-2 23 30-1 26-13 26-10-2-10-26z" fill="#00000055"/>` +
    olho(38, 42) +
    olho(62, 42) +
    `<ellipse cx="50" cy="70" rx="20" ry="17" fill="#fff3dc"/><path d="M43 74h14v9a7 8 0 0 1-14 0z" fill="#ee6f85"/><ellipse cx="50" cy="60" rx="9" ry="6.5" fill="${TINTA}"/>` +
    risco('M50 66v8M38 72q6 6 12 1q6 5 12-1', TINTA, 3),
  bird: (c = '#4aa3d8') =>
    risco('M42 80v14M56 80v14M36 95h12M50 95h12', '#c96f12', 4) +
    `<path d="M22 58L2 48l3 24z" fill="${c}"/><path d="M22 58L2 48l3 24z" fill="${SOMBRA}"/><path d="M14 58q4 26 34 26 36 0 36-40 0-30-26-32-22 0-26 24-6 14-18 22z" fill="${c}" stroke="${SOMBRA}" stroke-width="2"/><path d="M80 28l19 8-17 9z" fill="#f29a17"/><path d="M26 56q20-14 34 0-8 20-26 16-8-4-8-16z" fill="#0000002e"/><path d="M52 81q26-4 31-30-14 2-22 12-6 8-9 18z" fill="#ffffff70"/>` +
    olho(65, 32, 8),
  fish: (c = '#f29a52') =>
    `<path d="M72 50l25-24q-6 24 0 48z" fill="${c}"/><path d="M72 50l25-24q-6 24 0 48z" fill="${SOMBRA}"/><path d="M36 26q12-18 30-14l-4 18zM40 74q8 16 22 14l-4-18z" fill="${c}"/><path d="M36 26q12-18 30-14l-4 18zM40 74q8 16 22 14l-4-18z" fill="${SOMBRA}"/><path d="M3 50q14-29 42-29 24 0 35 29-11 29-35 29Q17 79 3 50z" fill="${c}" stroke="${SOMBRA}" stroke-width="2"/>` +
    risco('M42 36q8 14 0 28M54 40q6 10 0 20M65 44q4 6 0 12', c == CORES.white ? '#8b9aa0' : '#ffffff99', 3.5) +
    olho(24, 43, 8) +
    risco('M7 57q7 3 12 0', TINTA, 3),
  rabbit: velho(1, '#a9a5b5'),
  frog: velho(3, '#4fa83d'),
  bear: velho(4, '#5f3a22'),
  horse: (c = '#b0713c') =>
    `<path d="M46 8q34 0 42 34 6 28 6 52H50q4-18-4-30z" fill="${c}"/><path d="M36 14l4-13 12 12z" fill="${c}"/><path d="M52 14L54 0l12 14z" fill="${c}"/><path d="M34 14q22-8 32 14 6 20-10 32L36 86q-6 8-18 6Q4 88 8 72z" fill="${c}" stroke="${SOMBRA}" stroke-width="2"/><path d="M12 62q12 0 28 18l-4 6q-6 8-18 6Q4 88 8 72z" fill="#ffffff80"/><path d="M52 4q34-2 44 34 6 26 2 56-14-2-16-20-2-32-14-46-6-10-20-12z" fill="#4a2a18"/><path d="M52 6q-14 2-16 18 10 0 16-8z" fill="#4a2a18"/><ellipse cx="16" cy="76" rx="3" ry="4" fill="${TINTA}"/>` +
    olho(43, 36, 7) +
    risco('M18 86q8 0 12-6', TINTA, 3),
  fox: velho(0, '#e8742a'),
  owl: velho(2, '#8a5a33'),
  duck: velho(5, '#ffd23c'),
  cow: () =>
    `<path d="M26 20Q10 18 12 2q12 2 22 14zM74 20Q90 18 88 2 76 4 66 16z" fill="#f0dcae" stroke="#a98a4c" stroke-width="2"/><path d="M24 26Q2 20 1 36q8 14 24 6zM76 26q22-6 23 10-8 14-24 6z" fill="#3a3335"/><path d="M50 12q30 0 30 34 0 46-30 46T20 46q0-34 30-34z" fill="#fff" stroke="#8b8488" stroke-width="2"/><path d="M50 12q-30 0-30 34 0 10 2 16 20-2 22-20 0-18 8-30z" fill="#3a3335"/><path d="M79 38q-12 2-10 14 4 8 10 8 2-10 0-22z" fill="#3a3335"/>` +
    olho(36, 44) +
    olho(64, 44) +
    `<ellipse cx="50" cy="76" rx="27" ry="17" fill="#f5aebb"/><ellipse cx="40" cy="72" rx="4" ry="5" fill="#9c5562"/><ellipse cx="60" cy="72" rx="4" ry="5" fill="#9c5562"/>` +
    risco('M40 84q10 6 20 0', '#9c5562', 3),
  rainbow: () =>
    ['red', 'orange', 'yellow', 'green', 'blue', 'purple']
      .map((c, i) => `<path d="M${9 + i * 6} 78V66a${41 - i * 6} ${41 - i * 6} 0 0 1 ${82 - i * 12} 0v12" fill="none" stroke="${CORES[c]}" stroke-width="6.5"/>`)
      .join('') +
    '<g fill="#fff"><circle cx="12" cy="80" r="10"/><circle cx="26" cy="76" r="13"/><circle cx="40" cy="82" r="9"/><path d="M12 80h28v10H12z"/><circle cx="60" cy="82" r="9"/><circle cx="74" cy="76" r="13"/><circle cx="88" cy="80" r="10"/><path d="M60 80h28v10H60z"/></g>',
  apple: () =>
    '<path d="M50 30C20 14 4 40 14 66q12 30 30 26 6-2 12 0 18 4 30-26C96 40 80 14 50 30z" fill="#d8372f"/><path d="M24 44q-4 12 2 24" fill="none" stroke="#ffffff90" stroke-width="6" stroke-linecap="round"/><path d="M50 32q-2-16 6-26" fill="none" stroke="#6b3f1c" stroke-width="6" stroke-linecap="round"/><path d="M54 20q10-16 28-10-8 16-28 10z" fill="#4d9a3a"/>',
  banana: () =>
    '<path d="M76 6l10 4-2 14Q92 62 62 82 36 96 10 84q-5-5 0-10 30 4 46-16 14-18 16-38z" fill="#ffd21f" stroke="#a87a10" stroke-width="3" stroke-linejoin="round"/><path d="M80 26Q82 56 56 74 36 86 14 80" fill="none" stroke="#d29d12" stroke-width="4" stroke-linecap="round"/><path d="M75 4l12 4-1 9-13-3zM7 74l7-1-1 11-7-2z" fill="#6b4a16"/>',
  bread: () =>
    '<path d="M14 88V50Q0 46 4 30 10 12 50 12t46 18q4 16-10 20v38q0 4-4 4H18q-4 0-4-4z" fill="#b8712e"/><path d="M22 84V46Q10 42 13 32q6-12 37-12t37 12q3 10-9 14v38z" fill="#f6d9a2"/><g fill="#e3b873"><circle cx="36" cy="40" r="3.5"/><circle cx="60" cy="34" r="3"/><circle cx="64" cy="58" r="3.5"/><circle cx="40" cy="66" r="3"/><circle cx="50" cy="50" r="2.5"/></g>',
  milk: () =>
    `<path d="M20 36L32 16h36l12 20v52q0 5-5 5H25q-5 0-5-5z" fill="#fff" stroke="#5d7fa6" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 6h36v11H32z" fill="#2f6fb5"/><path d="M20 36h60" stroke="#5d7fa6" stroke-width="3"/><path d="M20 76q10-8 20 0t20 0 20 0v12q0 5-5 5H25q-5 0-5-5z" fill="#2f6fb5"/><svg x="31" y="37" width="38" height="38" viewBox="0 0 100 100">@vaca</svg>`,
  water: () => copo('#5fb8ea', '#9ad6f5') + '<path d="M50 44q14 17 14 25a14 14 0 0 1-28 0q0-8 14-25z" fill="#fff"/><path d="M50 52q9 11 9 17a9 9 0 0 1-18 0q0-6 9-17z" fill="#2b8fd0"/>',
  egg: () =>
    '<path d="M50 4q26 14 28 48 0 14-6 20H28q-6-6-6-20Q24 18 50 4z" fill="#f7d9b5" stroke="#c08f5c" stroke-width="3"/><path d="M36 24q-6 10-6 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M18 58h64q0 22-20 27l6 9H32l6-9Q18 80 18 58z" fill="#2f7fb5"/><path d="M20 66q30 10 60 0" fill="none" stroke="#fff" stroke-width="4"/>',
  cheese: () =>
    '<path d="M4 48L70 14q26 6 26 34z" fill="#ffe487"/><path d="M4 48h92v38H4z" fill="#ffc933"/><path d="M4 48L70 14q26 6 26 34v38H4z" fill="none" stroke="#b98410" stroke-width="3" stroke-linejoin="round"/><g fill="#d99c17"><circle cx="24" cy="66" r="8"/><circle cx="52" cy="60" r="6"/><circle cx="74" cy="72" r="9"/><circle cx="46" cy="79" r="5"/><ellipse cx="66" cy="33" rx="8" ry="5"/></g>',
  cake: () =>
    '<path d="M10 48h80v38q0 6-6 6H16q-6 0-6-6z" fill="#c98148"/><path d="M10 66h80v9H10z" fill="#fff3dc"/><path d="M10 40q0-8 8-8h64q8 0 8 8v14q-5 8-11 0-5 10-12 0-5 8-11 0-6 12-12 0-6 8-11 0-6 10-12 0-6 8-11 0z" fill="#f58fb8"/><path d="M46 12h8v21h-8z" fill="#fff" stroke="#2468c4" stroke-width="2"/><path d="M50-3q8 9 0 14-8-5 0-14z" fill="#f58a1f"/><circle cx="24" cy="29" r="6" fill="#d8372f"/><circle cx="76" cy="29" r="6" fill="#d8372f"/>',
  soup: () =>
    risco('M34 30q-7-7 0-14t0-14M52 30q-7-7 0-14t0-14M70 30q-7-7 0-14t0-14', '#7e98a3', 4) +
    '<ellipse cx="50" cy="48" rx="46" ry="13" fill="#e9eef2" stroke="#4d6473" stroke-width="3"/><path d="M4 48q2 44 46 44t46-44q-12 13-46 13T4 48z" fill="#4f86b8" stroke="#4d6473" stroke-width="3" stroke-linejoin="round"/><ellipse cx="50" cy="48" rx="38" ry="9" fill="#e8792b"/><g fill="#4d9a3a"><circle cx="34" cy="47" r="3.5"/><circle cx="54" cy="51" r="3.5"/><circle cx="66" cy="45" r="3.5"/></g><circle cx="45" cy="44" r="3.5" fill="#ffd21f"/>',
  rice: () =>
    '<path d="M10 52Q14 14 50 12t40 40z" fill="#fff" stroke="#9aa7ae" stroke-width="2.5"/>' +
    [[30, 38, 30], [42, 24, -20], [56, 32, 50], [68, 24, 10], [74, 42, -40], [48, 44, 0], [22, 47, -30], [62, 46, 30], [36, 48, 60], [54, 19, 0]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="2.4" transform="rotate(${a} ${x} ${y})" fill="#fffdf4" stroke="#a9a08a" stroke-width="1.5"/>`).join('') +
    '<path d="M4 52h92q-2 40-34 40H38Q6 92 4 52z" fill="#c8453b"/><path d="M12 64q38 10 76 0" fill="none" stroke="#fff3dc" stroke-width="4"/>',
  carrot: () =>
    '<path d="M62 34Q52 12 62 2q8 8 6 24Q74 8 88 8q2 14-14 24 14-6 24 4-10 12-30 4z" fill="#3f9a3f"/><path d="M50 32q12-6 19 1t1 19Q48 82 8 96q-4 0-4-4Q18 52 50 32z" fill="#f58a1f"/>' +
    risco('M42 40l9 8M56 60l-8-7M29 53l8 7M36 76l-6-5', '#b85c0c', 3.5),
  strawberry: () =>
    '<path d="M50 96Q12 76 9 44 8 22 32 24q18 0 18 4 0-4 18-4 24-2 23 20-3 32-41 52z" fill="#dc2f3c"/><path d="M50 26L26 36q0-12 10-17L24 10q14-4 22 6l4-14 4 14q8-10 22-6l-12 9q10 5 10 17z" fill="#3f9a3f"/><g fill="#ffe487">' +
    [[24, 48], [40, 46], [58, 46], [76, 48], [32, 62], [50, 60], [68, 62], [42, 76], [58, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="3.4"/>`).join('') +
    '</g>',
};
const corpo = (id, cor) => {
  const f = FIGURAS[id];
  if (!f) throw new Error(`sem desenho: ${id}`);
  return f(cor && CORES[cor]).replace('@vaca', () => FIGURAS.cow());
};
/** Põe um desenho de 100 por 100 num quadrado de lado `l`. */
const em = (x, y, l, d, extra = '') => `<svg x="${x}" y="${y}" width="${l}" height="${l}" viewBox="0 -4 100 104"${extra}>${d}</svg>`;
const texto = (x, y, tamanho, t) =>
  `<text x="${x}" y="${y}" font-size="${tamanho}" font-weight="700" text-anchor="middle" fill="${TINTA}" font-family="Andika, sans-serif">${t}</text>`;
const cartao = (rotulo, d) =>
  `<svg viewBox="0 0 120 120" role="img" aria-label="${rotulo}"><rect width="120" height="120" rx="12" fill="${FUNDO}"/>${d}</svg>`;
const mancha = (cor) =>
  `<path d="M60 10q14-6 20 8 18-6 22 10 4 12-6 18 14 12 2 24-12 10-24 0-6 16-20 12-12-4-10-14-16 8-26-4-8-14 8-22Q12 32 24 20q12-8 20 2 4-10 16-12z" fill="${CORES[cor]}" stroke="${cor == 'white' ? '#8b9aa0' : SOMBRA}" stroke-width="2.5"/>`;
const pedras = (n) => {
  const fila = n > 5 ? Math.ceil(n / 2) : n;
  return Array.from({ length: n }, (_, i) => {
    const naFila = i < fila ? fila : n - fila,
      x = 60 + ((i % fila) - (naFila - 1) / 2) * 18,
      y = n > 5 ? 82 + (i < fila ? 0 : 20) : 92;
    return `<ellipse data-peca cx="${x}" cy="${y}" rx="7.5" ry="6.5" fill="#8a6a4a" stroke="#4d3722" stroke-width="2"/>`;
  }).join('');
};

export const desenho = (id) => {
  const n = NUMEROS.indexOf(id) + 1,
    { pt } = PALAVRAS[id] ?? {};
  if (n) return cartao(`${n}, ${pt}`, texto(60, 62, 62, n) + pedras(n));
  if (CORES[id]) return cartao(pt, mancha(id) + texto(60, 112, 15, pt));
  return cartao(pt, em(12, 12, 96, corpo(id)));
};
const grupo = (id, n) => {
  const colunas = n <= 2 ? n : n <= 4 ? 2 : n <= 9 ? 3 : 4,
    linhas = Math.ceil(n / colunas),
    l = Math.min(108 / colunas, 88 / linhas, 60),
    d = corpo(id);
  return Array.from({ length: n }, (_, i) => {
    const linha = Math.floor(i / colunas),
      nesta = Math.min(colunas, n - linha * colunas);
    return em(60 + ((i % colunas) - nesta / 2) * l + 1, 50 + (linha - linhas / 2) * l + 1, l - 2, d, ' data-peca');
  }).join('');
};
/** Uma cena de uma frase: `{ que, cor?, n?, gosta? }`. */
export const cena = ({ que, cor, n, gosta }) => {
  const { pt } = PALAVRAS[que];
  if (n) return cartao(`${n} ${n == 1 ? pt : PLURAL[que]}`, grupo(que, n) + texto(60, 115, 22, n));
  if (cor) return cartao(`${pt} ${PALAVRAS[cor].pt}`, em(18, 8, 84, corpo(que, cor)) + texto(60, 112, 15, PALAVRAS[cor].pt));
  if (gosta)
    return cartao(
      `O Pintas gosta de ${pt}`,
      `<svg x="4" y="50" width="62" height="66" viewBox="0 -12 100 110">${face}</svg><path d="M60 42C30 23 45 4 60 17 75 4 90 23 60 42z" fill="#d8372f"/>` + em(57, 46, 60, corpo(que)),
    );
  return desenho(que);
};
