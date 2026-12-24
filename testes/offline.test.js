import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { VERSAO } from '../site/js/firebase-config.js';
const site = new URL('../site/', import.meta.url);
test('todos os módulos estão na lista offline do sw.js', () => {
  const sw = readFileSync(new URL('sw.js', site), 'utf8');
  for (const f of readdirSync(new URL('js/', site), { recursive: true }).filter(f => f.endsWith('.js'))) assert.ok(sw.includes(`js/${f.replaceAll('\\', '/')}`), `falta js/${f}`);
});

const O = 'https://exemplo.pt/serra/', FB = `https://www.gstatic.com/firebasejs/${VERSAO}/`;
/** Corre o sw.js com uma cache e uma rede em memória. `rede(url)` devolve texto ou `null` se falhar. */
const monta = (rede) => {
  const ouve = {}, caches = new Map(), pedidos = [];
  const url = (x) => new URL(x.url ?? x, O).href, limpo = (u) => u.split('?')[0];
  const busca = async (x, i) => {
    const u = url(x); pedidos.push([u, i?.cache ?? x.cache ?? 'default']);
    const t = rede(u); if (t == null) throw new TypeError('sem rede');
    return { ok: true, texto: t, clone() { return this; } };
  };
  const abre = async (n) => {
    if (!caches.has(n)) caches.set(n, new Map()); const m = caches.get(n);
    return { m, match: async (x) => m.get(url(x)), put: async (x, r) => void m.set(url(x), r), add: async (x) => void m.set(url(x), await busca(x)),
      addAll: async (l) => { const r = await Promise.all(l.map((x) => busca(x))); l.forEach((x, k) => m.set(url(x), r[k])); } };
  };
  const self = { addEventListener: (t, f) => { ouve[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  // como no navegador: um pedido de navegação não aceita opções por cima
  class Request { constructor(x, i = {}) { if (x.mode == 'navigate') throw new TypeError('navigate'); Object.assign(this, { url: url(x), method: 'GET', cache: 'default', ...i }); } }
  vm.runInNewContext(readFileSync(new URL('sw.js', site), 'utf8'), { self, location: new URL(O), URL, Promise, Request, fetch: busca, Response: { error: () => 'erro' },
    caches: { open: abre, keys: async () => [...caches.keys()], delete: async (n) => caches.delete(n), match: async (x) => { for (const m of caches.values()) for (const [k, v] of m) if (limpo(k) == limpo(url(x))) return v; } } });
  const dispara = async (t, e = {}) => { const w = []; let r; ouve[t]({ ...e, waitUntil: (p) => w.push(p), respondWith: (p) => { r = p; } }); const x = await r; await Promise.all(w); return r && x; };
  return { dispara, caches, pedidos, pede: (u, mais = {}) => dispara('fetch', { request: { url: new URL(u, O).href, method: 'GET', mode: 'cors', redirect: 'follow', ...mais } }) };
};
const tudo = (u) => 'rede:' + u;

test('sw: guarda a mesma versão do Firebase que o site usa', () => {
  assert.ok(readFileSync(new URL('sw.js', site), 'utf8').includes(`/firebasejs/${VERSAO}/`));
});
test('sw: instala os ficheiros do site frescos, e também os do Firebase', async () => {
  const s = monta(tudo); await s.dispara('install');
  const [m] = s.caches.values();
  for (const f of ['app', 'auth', 'firestore-lite']) assert.ok(m.has(`${FB}firebase-${f}.js`), f);
  assert.ok(m.has(O + 'js/app.js'));
  assert.deepEqual(s.pedidos.filter(([u, c]) => u.startsWith(O) && c != 'no-cache'), []);
});
test('sw: sem os ficheiros do Firebase instala-se na mesma, sem os do site não', async () => {
  await monta((u) => (u.includes('gstatic') ? null : 'x')).dispara('install');
  await assert.rejects(monta((u) => (u.endsWith('js/app.js') ? null : 'x')).dispara('install'));
});
test('sw: apaga a cache antiga', async () => {
  const s = monta(tudo); s.caches.set('serra-v1', new Map()); s.caches.set('outra', new Map());
  await s.dispara('install'); await s.dispara('activate');
  assert.deepEqual([...s.caches.keys()].filter((k) => k != 'outra'), ['serra-v2']); assert.ok(s.caches.has('outra'));
});
test('sw: os ficheiros do site confirmam-se sempre com o servidor', async () => {
  const s = monta(tudo);
  assert.equal((await s.pede('js/app.js')).texto, `rede:${O}js/app.js`);
  assert.equal((await s.pede('', { mode: 'navigate', redirect: 'manual' })).texto, 'rede:' + O);
  assert.deepEqual(s.pedidos.map((p) => p[1]), ['no-cache', 'no-cache']);
});
test('sw: sem rede serve o que guardou', async () => {
  let ha = true; const s = monta((u) => (ha ? tudo(u) : null));
  await s.dispara('install'); ha = false;
  assert.equal((await s.pede('?x=1', { mode: 'navigate', redirect: 'manual' })).texto, 'rede:' + O);
  assert.equal((await s.pede(`${FB}firebase-auth.js`)).texto, `rede:${FB}firebase-auth.js`);
  assert.equal(await s.pede('nao-existe.js'), 'erro');
});
test('sw: o Firebase vem da cache, e entra nela se faltar', async () => {
  const s = monta(tudo), u = `${FB}firebase-app.js`;
  await s.pede(u); await s.pede(u); assert.equal(s.pedidos.length, 1);
});
test('sw: outros endereços e escritas passam ao lado', async () => {
  const s = monta(tudo);
  for (const u of ['https://firestore.googleapis.com/v1/x', 'https://www.gstatic.com/firebasejs/1.0.0/firebase-app.js', 'https://www.gstatic.com/outra.js', `https://mau.exemplo/firebasejs/${VERSAO}/firebase-app.js`]) assert.equal(await s.pede(u), undefined, u);
  assert.equal(await s.pede('js/app.js', { method: 'POST' }), undefined);
});
