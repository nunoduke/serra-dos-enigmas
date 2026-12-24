// Cada publicação tem a sua cache, que só entra ao serviço depois de completa. O site abre sempre dela, sem esperar
// pela rede e sem misturar versões; a versão nova instala-se por trás e aparece na abertura seguinte.
// O deploy.yml troca 'dev' pelo commit publicado. Em desenvolvimento, o sw.js não guarda nem serve nada.
const PUBLICACAO = 'dev';
const CACHE = `serra-${PUBLICACAO}`;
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
  'js/ingles/progresso.js',
  'js/ingles/conteudo.js',
  'js/ingles/perguntas.js',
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
  'js/jogos/mochila.js',
  'js/jogos/trilho.js',
  'fontes/andika-400.woff2',
  'fontes/andika-700.woff2',
  'fontes/grandstander-800.woff2',
  'manifest.webmanifest',
  'icones/icone.svg',
];
// Tem de ser a VERSAO de js/firebase-config.js (há um teste que o confirma). Nunca muda: serve-se da cache.
const FIREBASE = ['app', 'auth', 'firestore-lite'].map((x) => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${x}.js`);
// O `?v=` evita cópias antigas guardadas pelo caminho; ao servir, procura-se sem ele.
const fresco = (u) => new Request(`${u}?v=${PUBLICACAO}`, { cache: 'reload' });
const instala = async () => {
  if (PUBLICACAO != 'dev') {
    const c = await caches.open(CACHE);
    // sem o Firebase joga-se na mesma; se faltar um ficheiro do site, esta versão não se instala e fica a anterior
    await Promise.all([c.addAll(BASE.map(fresco)), c.addAll(FIREBASE).catch(() => {})]);
  }
  await self.skipWaiting();
};
self.addEventListener('install', (e) => e.waitUntil(instala()));
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('serra-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
const doSite = async (pedido) => {
  const c = await caches.open(CACHE),
    alvo = /\/index\.html$/.test(new URL(pedido.url).pathname) ? './' : pedido;
  return (await c.match(alvo, { ignoreSearch: true })) ?? fetch(pedido).catch(() => Response.error());
};
const doFirebase = async (e) => {
  const guardado = await caches.match(e.request);
  if (guardado) return guardado;
  const r = await fetch(e.request);
  if (r.ok) {
    const copia = r.clone();
    e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copia)));
  }
  return r;
};
self.addEventListener('fetch', (e) => {
  if (PUBLICACAO == 'dev' || e.request.method !== 'GET') return;
  if (FIREBASE.includes(e.request.url)) e.respondWith(doFirebase(e));
  else if (new URL(e.request.url).origin === location.origin) e.respondWith(doSite(e.request));
});
