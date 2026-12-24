import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { VERSAO } from '../site/js/firebase-config.js';
const site = new URL('../site/', import.meta.url);
test('todos os ficheiros do site estão na lista offline do sw.js', () => {
  const sw = readFileSync(new URL('sw.js', site), 'utf8');
  // o index.html entra como './'; os PNG são ícones que só o sistema pede
  for (const f of readdirSync(site, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => /\.\w+$/.test(f) && !/^(sw\.js|index\.html|.*\.(txt|png))$/.test(f))) assert.ok(sw.includes(`'${f}'`), `falta ${f}`);
});

const O = 'https://exemplo.pt/serra/', FB = `https://www.gstatic.com/firebasejs/${VERSAO}/`;
/** Põe a versão no sw.js com o mesmo comando do deploy.yml. */
const carimba = (versao) => {
  const t = readFileSync(new URL('sw.js', site), 'utf8'), n = t.replace(/^const PUBLICACAO = 'dev';\r?$/m, `const PUBLICACAO = '${versao}';`);
  return versao == 'dev' ? t : (assert.notEqual(n, t, 'falta a linha da versão'), n);
};
/** Corre o sw.js com uma cache e uma rede em memória. `rede(url)` devolve texto, `null` se falhar ou um número para um erro do servidor. */
const monta = (rede, { versao = 'v1', caches = new Map() } = {}) => {
  const ouve = {}, pedidos = [];
  const url = (x) => new URL(x.url ?? x, O).href, limpo = (u) => u.split('?')[0];
  const busca = async (x, i) => {
    const u = url(x); pedidos.push([u, i?.cache ?? x.cache ?? 'default']);
    const t = await rede(u); if (t == null) throw new TypeError('sem rede');
    return { ok: typeof t != 'number', texto: t, clone() { return this; } };
  };
  // como no navegador: sem `ignoreSearch`, o endereço tem de ser igual
  const procura = (m, x, o) => { for (const [k, v] of m) if (o?.ignoreSearch ? limpo(k) == limpo(url(x)) : k == url(x)) return v; };
  const abre = async (n) => {
    if (!caches.has(n)) caches.set(n, new Map()); const m = caches.get(n);
    return { m, match: async (x, o) => procura(m, x, o), put: async (x, r) => void m.set(url(x), r), add: async (x) => void m.set(url(x), await busca(x)),
      addAll: async (l) => { const r = await Promise.all(l.map((x) => busca(x))); if (r.some((x) => !x.ok)) throw new TypeError('erro do servidor'); l.forEach((x, k) => m.set(url(x), r[k])); } };
  };
  const self = { addEventListener: (t, f) => { ouve[t] = f; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  // como no navegador: um pedido de navegação não aceita opções por cima
  class Request { constructor(x, i = {}) { if (x.mode == 'navigate') throw new TypeError('navigate'); Object.assign(this, { url: url(x), method: 'GET', cache: 'default', ...i }); } }
  vm.runInNewContext(carimba(versao), { self, location: new URL(O), URL, Promise, Request, fetch: busca, Response: { error: () => 'erro' },
    caches: { open: abre, keys: async () => [...caches.keys()], delete: async (n) => caches.delete(n), match: async (x, o) => { for (const m of caches.values()) { const v = procura(m, x, o); if (v) return v; } } } });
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
  assert.ok(m.has(O + 'js/app.js?v=v1'));
  assert.deepEqual(s.pedidos.filter(([u, c]) => u.startsWith(O) && !(c == 'reload' && u.endsWith('?v=v1'))), []);
});
test('sw: sem os ficheiros do Firebase instala-se na mesma, sem os do site não', async () => {
  await monta((u) => (u.includes('gstatic') ? null : 'x')).dispara('install');
  await assert.rejects(monta((u) => (u.includes('js/app.js') ? null : 'x')).dispara('install'));
});
test('sw: apaga a cache antiga', async () => {
  const s = monta(tudo); s.caches.set('serra-v0', new Map()); s.caches.set('serra-v2', new Map()); s.caches.set('outra', new Map());
  await s.dispara('install'); await s.dispara('activate');
  assert.deepEqual([...s.caches.keys()].filter((k) => k != 'outra'), ['serra-v1']); assert.ok(s.caches.has('outra'));
});
test('sw: com a rede pendurada ou o servidor com erros, abre logo com o que guardou', async () => {
  for (const depois of [() => new Promise(() => {}), () => 503]) {
    let r = tudo; const s = monta((u) => r(u)); await s.dispara('install'); r = depois; s.pedidos.length = 0;
    assert.equal((await s.pede('', { mode: 'navigate', redirect: 'manual' })).texto, `rede:${O}?v=v1`);
    assert.equal((await s.pede('index.html', { mode: 'navigate', redirect: 'manual' })).texto, `rede:${O}?v=v1`);
    assert.equal((await s.pede('js/app.js')).texto, `rede:${O}js/app.js?v=v1`);
    assert.deepEqual(s.pedidos, []);
  }
});
test('sw: uma atualização que cai a meio deixa a versão antiga inteira; completa, troca tudo', async () => {
  const a = monta(() => 'antiga'); await a.dispara('install');
  for (const falha of [null, 503]) {
    const b = monta((u) => (u.includes('js/progresso.js') ? falha : 'nova'), { versao: 'v2', caches: a.caches });
    await assert.rejects(b.dispara('install'));
    for (const f of ['', 'js/casa.js', 'js/progresso.js']) assert.equal((await a.pede(f)).texto, 'antiga', f);
  }
  const c = monta(() => 'nova', { versao: 'v2', caches: a.caches }); await c.dispara('install'); await c.dispara('activate');
  for (const f of ['', 'js/casa.js', 'js/progresso.js']) assert.equal((await c.pede(f)).texto, 'nova', f);
  assert.deepEqual([...a.caches.keys()], ['serra-v2']);
});
test('sw: em desenvolvimento não guarda nem serve nada do site', async () => {
  const s = monta(tudo, { versao: 'dev' }); await s.dispara('install'); assert.equal(await s.pede('js/app.js'), undefined);
});
test('sw: o deploy.yml carimba a versão', () => {
  const y = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  assert.ok(y.includes("s/^const PUBLICACAO = 'dev';$/")); assert.ok(y.indexOf('PUBLICACAO') < y.indexOf('upload-pages-artifact'));
});
test('sw: sem rede serve o que guardou', async () => {
  let ha = true; const s = monta((u) => (ha ? tudo(u) : null));
  await s.dispara('install'); ha = false;
  assert.equal((await s.pede('?x=1', { mode: 'navigate', redirect: 'manual' })).texto, `rede:${O}?v=v1`);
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
/** Os pedidos de sons feitos à rede. */
const deSons = (s) => s.pedidos.filter(([u]) => u.includes('/sons/')).length;
test('sw: uma versão nova reaproveita os sons e só vai buscar os que faltam', async () => {
  const a = monta(() => 'antiga'); await a.dispara('install'); assert.equal(deSons(a), 72);
  const b = monta(() => 'nova', { versao: 'v2', caches: a.caches }); await b.dispara('install'); assert.equal(deSons(b), 0); await b.dispara('activate');
  assert.deepEqual([...a.caches.keys()], ['serra-v2']);
  const m = a.caches.get('serra-v2'), sons = [...m.keys()].filter((k) => k.includes('/sons/')); assert.equal(sons.length, 72);
  b.pedidos.length = 0; assert.equal((await b.pede(sons[0].split('?')[0])).texto, 'antiga'); assert.deepEqual(b.pedidos, []);
  m.delete(sons[5]); const c = monta(() => 'nova', { versao: 'v3', caches: a.caches }); await c.dispara('install'); assert.equal(deSons(c), 1);
});
test('sw: se faltar um som novo, a versão não se instala e a anterior fica inteira', async () => {
  const a = monta(() => 'antiga'); await a.dispara('install');
  const m = a.caches.get('serra-v1'), um = [...m.keys()].find((k) => k.includes('/sons/')), antes = m.size - 1; m.delete(um);
  for (const falha of [null, 503]) await assert.rejects(monta((u) => (u.includes('/sons/') ? falha : 'nova'), { versao: 'v2', caches: a.caches }).dispara('install'));
  assert.equal(m.size, antes); assert.equal((await a.pede('js/app.js')).texto, 'antiga');
});
test('sw: não copia sons de caches que não são do jogo', async () => {
  const a = monta(() => 'x'); await a.dispara('install'); const caches = new Map([['outra', a.caches.get('serra-v1')]]);
  const b = monta(() => 'y', { caches }); await b.dispara('install'); assert.equal(deSons(b), 72);
});
