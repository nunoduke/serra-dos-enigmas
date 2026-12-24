// Rede primeiro, cache se não houver rede: as atualizações chegam logo e joga-se offline.
const CACHE = 'serra-v1';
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
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(BASE))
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
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copia = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()),
  );
});
