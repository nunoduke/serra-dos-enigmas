// O verdadeiro nuvem.js contra o emulador: só a janela da Google é a fingir.
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const G = (globalThis.__t = { user: null, email: '', novo: false, apagados: 0 });
const modulos = {
  app: `export * from 'firebase/app';`,
  auth: `const G = globalThis.__t;
    export const getAuth = () => ({ get currentUser() { return G.user; }, authStateReady: async () => {} });
    export class GoogleAuthProvider { setCustomParameters() {} }
    export const signInWithPopup = async () => { G.entra(); return { user: G.user }; };
    export const signOut = async () => { G.user = null; };
    export const getAdditionalUserInfo = () => ({ isNewUser: G.novo });`,
  'firestore-lite': `import * as L from 'firebase/firestore/lite'; export * from 'firebase/firestore/lite';
    export const getFirestore = (a) => globalThis.__t.db(L, a);`,
};
registerHooks({
  resolve(s, c, next) {
    const m = s.match(/firebasejs\/[\d.]+\/firebase-([a-z-]+)\.js$/);
    return m ? { url: new URL(`falso-${m[1]}.mjs`, import.meta.url).href, format: 'module', shortCircuit: true } : next(s, c);
  },
  load(u, c, next) {
    const m = u.match(/falso-([a-z-]+)\.mjs$/);
    return m ? { format: 'module', source: modulos[m[1]], shortCircuit: true } : next(u, c);
  },
});
const nuvem = await import('../site/js/nuvem.js');
const [HOST, PORTA] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
let amb;
// o emulador aceita fichas sem assinatura
G.db = (L, a) => {
  const db = L.initializeFirestore(a, {});
  L.connectFirestoreEmulator(db, HOST, +PORTA, { mockUserToken: `${b64({ alg: 'none' })}.${b64({ sub: 'u', user_id: 'u', email: G.email, email_verified: true, aud: 'serra-do-pintas', iss: 'https://securetoken.google.com/serra-do-pintas', iat: 0, exp: 9999999999 })}.` });
  return db;
};
G.entra = () => { G.user = { uid: 'u', email: G.popup ?? G.email, delete: async () => void G.apagados++ }; };
G.email = 'crianca@exemplo.pt';

const R = { v: 1, modulo: 'jogos', dia: '2026-12-24', inicio: 1000, fim: 2000, ativo: 1, completa: true, dados: { jogo: 'mir', nivel: 1, modo: 'tre', erros: 0, dicas: 0 } };
const ve = (c) => { let r; return amb.withSecurityRulesDisabled(async (x) => { r = (await getDoc(doc(x.firestore(), c))).data(); }).then(() => r); };
before(async () => {
  amb = await initializeTestEnvironment({ projectId: 'serra-do-pintas', firestore: { rules: readFileSync(new URL('firestore.rules', import.meta.url), 'utf8') } });
});
after(() => amb.cleanup());
beforeEach(async () => {
  Object.assign(G, { user: null, popup: undefined, novo: false, apagados: 0 });
  await amb.clearFirestore();
  await amb.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'autorizados/crianca@exemplo.pt'), { familia: 'f1', papel: 'crianca' }));
});

test('sem sessão falha antes de ir à base de dados', async () => {
  await assert.rejects(nuvem.enviaRegisto('f1', 'a', R), { code: 'sem-sessao' });
  await assert.rejects(nuvem.trocaProgresso('f1', 'jogos', () => ({})), { code: 'sem-sessao' });
});
test('entrar devolve a família, mesmo com maiúsculas no email', async () => {
  G.popup = 'Crianca@Exemplo.PT';
  assert.deepEqual(await nuvem.entra(), { uid: 'u', familia: 'f1', papel: 'crianca' });
  assert.equal(nuvem.sessao(), 'u');
  await nuvem.sai(); assert.equal(nuvem.sessao(), null);
});
test('conta sem autorização sai, e só se apaga se acabou de ser criada', async () => {
  G.popup = 'outro@exemplo.pt';
  for (const [novo, apagados] of [[false, 0], [true, 1]]) {
    G.novo = novo;
    await assert.rejects(nuvem.entra(), { code: 'sem-autorizacao' });
    assert.deepEqual([nuvem.sessao(), G.apagados], [null, apagados]);
  }
});
test('progresso: cria, junta e só escreve se mudou', async () => {
  G.entra();
  assert.deepEqual(await nuvem.trocaProgresso('f1', 'jogos', (x) => { assert.deepEqual(x, { progresso: null, apagadoEm: 0 }); return { v: 1, b: 2, a: [3, 1] }; }), { progresso: { v: 1, b: 2, a: [3, 1] }, apagadoEm: 0 });
  await amb.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'familias/f1/estado/jogos'), { progresso: { v: 1, b: 2, a: [3, 1] }, apagadoEm: 7 }));
  await nuvem.trocaProgresso('f1', 'jogos', () => ({ a: [3, 1], b: 2, v: 1 }));
  await nuvem.trocaProgresso('f1', 'jogos', (x) => ({ ...x.progresso, b: 3 }));
  assert.deepEqual(await ve('familias/f1/estado/jogos'), { progresso: { v: 1, b: 3, a: [3, 1] }, apagadoEm: 7 });
});
test('registo: aceite, repetido e recusado', async () => {
  G.entra();
  await nuvem.enviaRegisto('f1', 'a', R); await nuvem.enviaRegisto('f1', 'a', R);
  assert.deepEqual(await ve('familias/f1/registos/a'), R);
  await assert.rejects(nuvem.enviaRegisto('f1', 'a', { ...R, ativo: 9 }), { code: 'recusada' });
  await assert.rejects(nuvem.enviaRegisto('f2', 'b', R), { code: 'recusada' });
});
test('sem rede dá erro em vez de ficar à espera', async () => {
  G.entra();
  const antes = globalThis.fetch; let idas = 0; globalThis.fetch = async () => { idas++; throw new TypeError('fetch failed'); };
  try { await assert.rejects(nuvem.enviaRegisto('f1', 'z', R), { code: 'sem-rede' }); await assert.rejects(nuvem.trocaProgresso('f1', 'jogos', () => ({ v: 1 })), { code: 'sem-rede' }); assert.equal(idas, 2); }
  finally { globalThis.fetch = antes; }
});
test('aparelho, fila, sincronização e regras verdadeiras, de ponta a ponta', async () => {
  const { fila } = await import('../site/js/fila.js'), { nova, fecha } = await import('../site/js/series.js');
  const { novo, anota } = await import('../site/js/progresso.js'), { sincroniza } = await import('../site/js/sincroniza.js');
  const m = new Map(), f = fila({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) });
  const j = { l: 1, ok: 1, lim: 1, up: 0, dn: 0, t: 5, seg: 0, rec: 0 }; anota(j, true);
  let local = { ...novo(), t: 5, nome: 'Zé', jogos: { mir: j }, dias: { '2026-12-24': [0] } };
  for (const id of ['a', 'b']) { const x = fecha(nova({ jogo: 'mir', nivel: 1, modo: 'dia' }, 1000, id), { fim: 9000, ativo: 8, completa: true }); f.poe(x.id, x.serie); }
  G.entra();
  const sinc = sincroniza({ nuvem, fila: f, familia: 'f1', modulo: 'jogos', le: () => local, grava: (p) => { local = p; }, copia() {} });
  await sinc.corre();
  assert.deepEqual(sinc.estado(), { porEnviar: 0, problema: null });
  assert.deepEqual((await ve('familias/f1/estado/jogos')).progresso, local);
  assert.equal((await ve('familias/f1/registos/b')).ativo, 8);
  local = novo(); await sinc.corre(); // aparelho novo recebe tudo
  assert.deepEqual([local.nome, local.jogos.mir.rec, local.dias], ['Zé', 1, { '2026-12-24': [0] }]);
});
