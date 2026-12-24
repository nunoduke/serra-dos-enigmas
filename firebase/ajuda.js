// Põe o verdadeiro nuvem.js a falar com o emulador: só a janela da Google é a fingir.
// Cada ficheiro de testes corre no seu processo e escolhe a conta em G.email antes do primeiro pedido.
import { registerHooks } from 'node:module';

export const G = (globalThis.__t = { user: null, email: '', novo: false, apagados: 0 });
const modulos = {
  app: `export * from 'firebase/app';`,
  auth: `const G = globalThis.__t;
    export const getAuth = () => ({ get currentUser() { return G.user; }, authStateReady: async () => {} });
    export class GoogleAuthProvider { setCustomParameters() {} }
    export const signInWithPopup = async () => { G.entra(); return { user: G.user }; };
    export const signOut = async () => { G.user = null; };
    export const getAdditionalUserInfo = () => ({ isNewUser: G.novo });`,
  'firestore-lite': `import * as L from 'firebase/firestore/lite'; export * from 'firebase/firestore/lite';
    export const getFirestore = (a) => globalThis.__t.db(L, a);
    export const getDocs = async (q) => { const r = await L.getDocs(q); await globalThis.__t.aoLer?.(r); return r; };`,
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
export const nuvem = await import('../site/js/nuvem.js');
const [HOST, PORTA] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
// o emulador aceita fichas sem assinatura
G.db = (L, a) => {
  const db = L.initializeFirestore(a, {});
  L.connectFirestoreEmulator(db, HOST, +PORTA, { mockUserToken: `${b64({ alg: 'none' })}.${b64({ sub: 'u', user_id: 'u', email: G.email, email_verified: true, aud: 'serra-do-pintas', iss: 'https://securetoken.google.com/serra-do-pintas', iat: 0, exp: 9999999999 })}.` });
  return db;
};
G.entra = () => { G.user = { uid: 'u', email: G.popup ?? G.email, delete: async () => void G.apagados++ }; };
G.email = 'crianca@exemplo.pt';
