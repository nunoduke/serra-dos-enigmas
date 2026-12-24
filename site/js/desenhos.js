/** Desenhos em SVG: figuras, animais e o Pintas. */
export const COR = [
  ['#d8372f', 'vermelha'],
  ['#2468c4', 'azul'],
  ['#f2b417', 'amarela'],
  ['#7a3fa8', 'roxa'],
  ['#1f8f5a', 'verde'],
  ['#ef7d1a', 'laranja'],
];
export const FOR = [
  ['círculo', '<circle cx="50" cy="50" r="42"/>'],
  ['quadrado', '<rect x="11" y="11" width="78" height="78" rx="8"/>'],
  ['triângulo', '<path d="M50 8L94 88H6z" stroke-linejoin="round"/>'],
  ['estrela', '<path d="M50 5l13 30 33 3-25 22 8 33-29-18-29 18 8-33L4 38l33-3z"/>'],
  ['coração', '<path d="M50 90C-20 45 20-5 50 25C80-5 120 45 50 90z"/>'],
  ['hexágono', '<path d="M27 10h46l23 40-23 40H27L4 50z"/>'],
];
export const fig = (s, c, o = {}) =>
  `<svg viewBox="0 0 100 100" role="img" aria-label="${FOR[s][0]}, cor ${COR[c][1]}"><g fill="${COR[c][0]}" ${o.p ? 'transform="translate(25 25) scale(.5)"' : ''}>${FOR[s][1]}${o.b ? '<circle cx="50" cy="54" r="15" fill="#fff"/>' : ''}</g></svg>`;
export const eye = (x, y, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#2c2418"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
export const AN = [
  [
    'a',
    'raposa',
    '<path d="M14 6l26 24H60L86 6l4 46Q78 88 50 94Q22 88 10 52z" fill="#e8742a"/><path d="M20 17l14 14-16 10zM80 17L66 31l16 10z" fill="#5a2a12"/><path d="M10 54Q36 48 50 72Q64 48 90 54Q78 88 50 94Q22 88 10 54z" fill="#fff"/>' +
      eye(34, 50) +
      eye(66, 50) +
      '<ellipse cx="50" cy="76" rx="7" ry="5" fill="#2c2418"/>',
  ],
  [
    'o',
    'coelho',
    '<ellipse cx="34" cy="26" rx="11" ry="25" fill="#a9a5b5"/><ellipse cx="66" cy="26" rx="11" ry="25" fill="#a9a5b5"/><ellipse cx="34" cy="27" rx="5" ry="17" fill="#f3b7bf"/><ellipse cx="66" cy="27" rx="5" ry="17" fill="#f3b7bf"/><ellipse cx="50" cy="66" rx="33" ry="29" fill="#a9a5b5"/><ellipse cx="50" cy="78" rx="17" ry="13" fill="#fff"/>' +
      eye(37, 60) +
      eye(63, 60) +
      '<path d="M45 71h10l-5 6z" fill="#d86478"/><path d="M46 82h8v9h-8z" fill="#fff" stroke="#8a8696" stroke-width="1.5"/>',
  ],
  [
    'o',
    'mocho',
    '<path d="M16 10l18 12h32L84 10v52a34 32 0 0 1-68 0z" fill="#8a5a33"/><path d="M28 66a22 24 0 0 0 44 0z" fill="#e2bd8c"/><circle cx="34" cy="46" r="18" fill="#fff3cf"/><circle cx="66" cy="46" r="18" fill="#fff3cf"/>' +
      eye(35, 46, 9) +
      eye(65, 46, 9) +
      '<path d="M43 56h14l-7 15z" fill="#f2a417"/>',
  ],
  [
    'a',
    'rã',
    '<circle cx="27" cy="28" r="18" fill="#4fa83d"/><circle cx="73" cy="28" r="18" fill="#4fa83d"/><ellipse cx="50" cy="60" rx="43" ry="33" fill="#4fa83d"/><path d="M12 70Q50 90 88 70Q76 93 50 93T12 70z" fill="#cfe8a0"/><circle cx="27" cy="27" r="11" fill="#fff"/><circle cx="73" cy="27" r="11" fill="#fff"/>' +
      eye(28, 28, 6) +
      eye(72, 28, 6) +
      '<path d="M22 64Q50 84 78 64" fill="none" stroke="#1d4d18" stroke-width="4" stroke-linecap="round"/>',
  ],
  [
    'o',
    'urso',
    '<circle cx="22" cy="25" r="16" fill="#5f3a22"/><circle cx="78" cy="25" r="16" fill="#5f3a22"/><circle cx="22" cy="25" r="8" fill="#b9835a"/><circle cx="78" cy="25" r="8" fill="#b9835a"/><circle cx="50" cy="54" r="40" fill="#5f3a22"/><ellipse cx="50" cy="70" rx="20" ry="16" fill="#d9a97c"/><circle cx="35" cy="47" r="8" fill="#fff"/><circle cx="65" cy="47" r="8" fill="#fff"/>' +
      eye(35, 47) +
      eye(65, 47) +
      '<ellipse cx="50" cy="63" rx="8" ry="6" fill="#2c2418"/><path d="M42 75q8 7 16 0" fill="none" stroke="#2c2418" stroke-width="3" stroke-linecap="round"/>',
  ],
  [
    'o',
    'pato',
    '<path d="M46 14q-4-14 10-12q-4 6 4 12z" fill="#e0a800"/><circle cx="50" cy="50" r="39" fill="#ffd23c"/><path d="M50 89a39 39 0 0 0 39-39q-10 26-39 39z" fill="#e0a800"/>' +
      eye(34, 42, 6) +
      eye(66, 42, 6) +
      '<path d="M20 62Q50 44 80 62Q70 84 50 82T20 62z" fill="#ef7d1a"/><path d="M22 63Q50 72 78 63" fill="none" stroke="#a84c05" stroke-width="3"/>',
  ],
];
export const an = (k, x = '') => `<svg viewBox="0 0 100 100" role="img" aria-label="${AN[k][1]}">${AN[k][2]}${x}</svg>`;
export const o_ = (k) => AN[k][0] + ' ' + AN[k][1];
export const O_ = (k) => AN[k][0].toUpperCase() + ' ' + AN[k][1];
export const d_ = (k) => 'd' + AN[k][0] + ' ' + AN[k][1];
export const coroa = '<path d="M24 26L18 0l18 12L50-4l14 16L82 0l-6 26z" fill="#f2b417" stroke="#8a5a00" stroke-width="2.5"/>';
export const face =
  '<path d="M12 48L16 4l24 20H60L84 4l4 44Q98 66 80 76Q66 92 50 92T20 76Q2 66 12 48z" fill="#d99a4e"/><path d="M16 4l-4-10 10 9zM84 4l4-10-10 9z" fill="#2c2418" stroke="#2c2418" stroke-width="4" stroke-linejoin="round"/><path d="M20 14l13 13-14 12zM80 14L67 27l14 12z" fill="#7a4720"/><path d="M4 66l16 10 8 16-18-8zM96 66L80 76l-8 16 18-8z" fill="#fff3dc"/><path d="M50 60Q24 60 26 78Q36 92 50 92T74 78Q76 60 50 60z" fill="#fff3dc"/><g fill="#6b3f1c"><circle cx="43" cy="27" r="3.4"/><circle cx="57" cy="27" r="3.4"/><circle cx="50" cy="35" r="3.4"/><circle cx="17" cy="58" r="3"/><circle cx="83" cy="58" r="3"/><circle cx="23" cy="66" r="2.6"/><circle cx="77" cy="66" r="2.6"/></g><ellipse cx="33" cy="49" rx="10" ry="11" fill="#e9f27a"/><ellipse cx="67" cy="49" rx="10" ry="11" fill="#e9f27a"/>' +
  eye(34, 50, 6) +
  eye(66, 50, 6) +
  '<path d="M43 64h14l-7 8z" fill="#c8564a"/><path d="M38 76q6 7 12 0q6 7 12 0" fill="none" stroke="#2c2418" stroke-width="3" stroke-linecap="round"/>';
export const lince = `<svg viewBox="0 -12 100 110" role="img" aria-label="Pintas, o lince">${face}</svg>`;
export const corpo = `<svg viewBox="-6 -12 112 172" aria-hidden="true"><path d="M78 138q24 4 22-18" fill="none" stroke="#b97a33" stroke-width="13" stroke-linecap="round"/><circle cx="100" cy="117" r="7" fill="#2c2418"/><path d="M24 84h52q18 46 8 70H16q-10-24 8-70z" fill="#d99a4e"/><path d="M38 90h24q8 40 0 62H38q-8-22 0-62z" fill="#fff3dc"/><g fill="#6b3f1c"><circle cx="24" cy="112" r="4"/><circle cx="77" cy="108" r="4"/><circle cx="22" cy="130" r="4"/><circle cx="79" cy="126" r="4"/></g><path d="M12 158a13 11 0 0 1 32-3v3zM56 158a13 11 0 0 1 32 0z" fill="#fff3dc" stroke="#b97a33" stroke-width="2"/>${face}</svg>`;
