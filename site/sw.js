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
  'js/mundo.js',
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
  'js/ingles/sons.js',
  'js/ingles/desenhos.js',
  'js/ingles/som.js',
  'js/ingles/licao.js',
  'js/ingles/ecra.js',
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
// Escrita por ferramentas/sons/aprova.py, com os sons aprovados
const SONS = [
  // início dos sons
  'sons/cat-59fb26f1.mp3',
  'sons/dog-0aae9ec4.mp3',
  'sons/bird-19dea179.mp3',
  'sons/fish-31c75cad.mp3',
  'sons/animais-1-a-e43eb1ba.mp3',
  'sons/animais-1-b-77ffb521.mp3',
  'sons/rabbit-76150abf.mp3',
  'sons/frog-3a8d75fb.mp3',
  'sons/bear-b61bc572.mp3',
  'sons/horse-ed8a5ec9.mp3',
  'sons/animais-2-a-824248f9.mp3',
  'sons/animais-2-b-5482c43d.mp3',
  'sons/fox-b864ea19.mp3',
  'sons/owl-bf658a06.mp3',
  'sons/duck-d6e7ea7b.mp3',
  'sons/cow-6da431a3.mp3',
  'sons/animais-3-a-115a2e45.mp3',
  'sons/animais-3-b-57a835cf.mp3',
  'sons/red-25aeef60.mp3',
  'sons/blue-bc0da605.mp3',
  'sons/yellow-399235ad.mp3',
  'sons/green-fb0c2a72.mp3',
  'sons/cores-1-a-b76c2ca2.mp3',
  'sons/cores-1-b-ac4d7c19.mp3',
  'sons/orange-9a49b765.mp3',
  'sons/black-f2b997a6.mp3',
  'sons/white-97273aeb.mp3',
  'sons/pink-dee39e68.mp3',
  'sons/cores-2-a-50abda8e.mp3',
  'sons/cores-2-b-23a7ade5.mp3',
  'sons/brown-c8d5fa1d.mp3',
  'sons/purple-cbe07edd.mp3',
  'sons/grey-3ce122e0.mp3',
  'sons/rainbow-557fc0eb.mp3',
  'sons/cores-3-a-a179f013.mp3',
  'sons/cores-3-b-51f0d9f9.mp3',
  'sons/one-5107c31d.mp3',
  'sons/two-8de1e56f.mp3',
  'sons/three-485e7a37.mp3',
  'sons/four-0c55f5d7.mp3',
  'sons/numeros-1-a-44a30eb0.mp3',
  'sons/numeros-1-b-2bc5f7eb.mp3',
  'sons/five-d48fa017.mp3',
  'sons/six-5a1e740b.mp3',
  'sons/seven-037dcf04.mp3',
  'sons/eight-dd053914.mp3',
  'sons/numeros-2-a-7ca4d293.mp3',
  'sons/numeros-2-b-aaf48da0.mp3',
  'sons/nine-0f6f71ab.mp3',
  'sons/ten-90ccccc6.mp3',
  'sons/eleven-06803a70.mp3',
  'sons/twelve-b80dde4b.mp3',
  'sons/numeros-3-a-0a30588c.mp3',
  'sons/numeros-3-b-b6c27796.mp3',
  'sons/apple-a59bbf7f.mp3',
  'sons/banana-8d832002.mp3',
  'sons/bread-e8e98b4f.mp3',
  'sons/milk-27193baa.mp3',
  'sons/comida-1-a-beb3a40b.mp3',
  'sons/comida-1-b-d09ea4ba.mp3',
  'sons/water-9e6c2a14.mp3',
  'sons/egg-13f6cca1.mp3',
  'sons/cheese-19ca458e.mp3',
  'sons/cake-8fd2576a.mp3',
  'sons/comida-2-a-e8173d91.mp3',
  'sons/comida-2-b-49bd5a52.mp3',
  'sons/soup-3c142f11.mp3',
  'sons/rice-373dff39.mp3',
  'sons/carrot-868e6676.mp3',
  'sons/strawberry-95cc6a6c.mp3',
  'sons/comida-3-a-da5ee5fa.mp3',
  'sons/comida-3-b-31c19eb5.mp3',
  // fim dos sons
];
// Tem de ser a VERSAO de js/firebase-config.js (há um teste que o confirma). Nunca muda: serve-se da cache.
const FIREBASE = ['app', 'auth', 'firestore-lite'].map((x) => `https://www.gstatic.com/firebasejs/13.5.1/firebase-${x}.js`);
// O `?v=` evita cópias antigas guardadas pelo caminho; ao servir, procura-se sem ele.
const fresco = (u) => new Request(`${u}?v=${PUBLICACAO}`, { cache: 'reload' });
// O nome de um som muda se o som mudar: os que já estão numa versão anterior copiam-se, sem os descarregar outra vez.
const guardaSons = async (c) => {
  const nomes = (await caches.keys()).filter((k) => k.startsWith('serra-')),
    antigas = await Promise.all(nomes.map((k) => caches.open(k))),
    faltam = [];
  for (const u of SONS) {
    let r;
    for (const a of antigas) r ??= await a.match(u, { ignoreSearch: true });
    if (r) await c.put(fresco(u), r);
    else faltam.push(fresco(u));
  }
  await c.addAll(faltam);
};
const instala = async () => {
  if (PUBLICACAO != 'dev') {
    const c = await caches.open(CACHE);
    // sem o Firebase joga-se na mesma; se faltar um ficheiro do site, esta versão não se instala e fica a anterior
    await Promise.all([c.addAll(BASE.map(fresco)), guardaSons(c), c.addAll(FIREBASE).catch(() => {})]);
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
