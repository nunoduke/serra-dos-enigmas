// Rede primeiro, cache se não houver rede: as atualizações chegam logo e joga-se offline.
const CACHE = 'serra-v2';
const BASE = [
  './',
  'css/fontes.css',
  'css/estilo.css',
  'js/app.js',
  'js/util.js',
  'js/acaso.js',
  'js/desenhos.js',
  'js/calendario.js',
  'js/progresso.js',
  'js/casa.js',
  'js/jogar.js',
  'js/pais.js',
  'js/firebase-config.js',
  'js/relogio.js',
  'js/series.js',
  'js/fila.js',
  'js/nuvem.js',
  'js/sincroniza.js',
  'js/conta.js',
  'js/entrada.js',
  'js/registo.js',
  'js/indicadores.js',
  'js/painel.js',
  'js/jogos/indice.js',
  'js/jogos/comum.js',
  'js/jogos/sequencias.js',
  'js/jogos/intruso.js',
  'js/jogos/quadro.js',
  'js/jogos/balanca.js',
  'js/jogos/sudoku.js',
  'js/jogos/caminho.js',
  'js/jogos/detetive.js',
  'js/jogos/cofre.js',
  'js/jogos/miradouro.js',
  'fontes/andika-400.woff2',
  'fontes/andika-700.woff2',
  'fontes/grandstander-800.woff2',
  'manifest.webmanifest',
  'icones/icone.svg',
];
// Tem de ser a VERSAO de js/firebase-config.js (há um teste que o confirma). Nunca muda: serve-se da cache.
const FIREBASE = ['app', 'auth', 'firestore-lite'].map((x) => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${x}.js`);
// O GitHub Pages deixa o navegador reutilizar ficheiros durante 10 minutos, o que mistura versões depois de publicar.
// Com `no-cache`, cada ficheiro é confirmado com o servidor (e não volta a ser descarregado se não mudou).
const fresco = (url, mais) => new Request(url, { cache: 'no-cache', ...mais });
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => Promise.all([c.addAll(BASE.map((u) => fresco(u))), c.addAll(FIREBASE).catch(() => {})]))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('serra-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
const guarda = (e, r) => {
  if (r.ok) {
    const copia = r.clone();
    e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia)));
  }
  return r;
};
const daRede = (e) =>
  fetch(fresco(e.request.url, { redirect: e.request.redirect }))
    .then((r) => guarda(e, r))
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error());
const daCache = async (e) => (await caches.match(e.request)) ?? guarda(e, await fetch(e.request));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (FIREBASE.includes(e.request.url)) e.respondWith(daCache(e));
  else if (new URL(e.request.url).origin === location.origin) e.respondWith(daRede(e));
});
