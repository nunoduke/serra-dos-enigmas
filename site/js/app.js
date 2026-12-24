import { $, J } from './util.js';
import { acorda, home } from './casa.js';
import './pais.js';

$('trees').innerHTML = J(
  [
    [90, 425, 1],
    [300, 385, 0.7],
    [1090, 395, 0.95],
    [470, 400, 0.55],
    [1165, 500, 1.15],
  ],
  ([x, y, s]) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 60Q-2 20-12-10L10-14Q4 20 12 60z" fill="#7a4720"/><path d="M-62-6Q-70-44-34-48Q-14-78 18-60Q62-62 60-16Q58 6 0 2T-62-6z" fill="light-dark(#4d7a3a,#2f4d2c)"/><path d="M-50-14Q-52-42-28-42Q-10-68 16-52Q-20-48-26-26T-50-14z" fill="light-dark(#77a04f,#44693b)"/></g>`,
);
$('path').setAttribute('d', 'M-4 88Q4 80 13 79T37 70T61 80T86 68Q96 52 80 48T64 41');
home();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) acorda();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
