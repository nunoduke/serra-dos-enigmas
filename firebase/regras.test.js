import test, { after, before, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';

const CRIANCA = 'crianca@exemplo.pt', PAI = 'pai@exemplo.pt', PAI2 = 'pai2@exemplo.pt';
let amb;
const como = (email, extra = {}) => amb.authenticatedContext(email.toLowerCase().replace(/\W/g, ''), { email, email_verified: true, ...extra }).firestore();
const estado = (db, f = 'f1', m = 'jogos') => doc(db, `familias/${f}/estado/${m}`);
const registo = (db, id = 'novo', f = 'f1') => doc(db, `familias/${f}/registos/${id}`);
const autorizado = (db, e) => doc(db, `autorizados/${e}`);
const R = (troca = {}, dados = {}) => ({
  v: 1, modulo: 'jogos', dia: '2026-12-24', inicio: 1000, fim: 2000, ativo: 1, completa: true,
  dados: { jogo: 'mir', nivel: 1, modo: 'tre', erros: 0, dicas: 0, ...dados }, ...troca,
});
const sem = (o, k) => { const x = structuredClone(o); delete x[k]; return x; };

before(async () => {
  amb = await initializeTestEnvironment({ projectId: 'demo-serra', firestore: { rules: readFileSync(new URL('firestore.rules', import.meta.url), 'utf8') } });
});
after(() => amb.cleanup());
beforeEach(async () => {
  await amb.clearFirestore();
  await amb.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    await setDoc(autorizado(db, CRIANCA), { familia: 'f1', papel: 'crianca' });
    await setDoc(autorizado(db, PAI), { familia: 'f1', papel: 'pai' });
    await setDoc(autorizado(db, PAI2), { familia: 'f2', papel: 'pai' });
    await setDoc(estado(db), { progresso: { v: 1 }, apagadoEm: 0 });
    await setDoc(registo(db, 'velho'), R());
  });
});

test('estranhos não leem nem escrevem nada', async (t) => {
  const quem = {
    'sem login': () => amb.unauthenticatedContext().firestore(),
    'sem autorização': () => como('outro@exemplo.pt'),
    'email por verificar': () => como(CRIANCA, { email_verified: false }),
    'login sem email': () => amb.authenticatedContext('x', {}).firestore(),
    'pai de outra família': () => como(PAI2),
  };
  for (const [nome, f] of Object.entries(quem)) await t.test(nome, async () => {
    const db = f();
    for (const p of [() => getDoc(estado(db)), () => getDoc(registo(db, 'velho')), () => getDocs(collection(db, 'familias/f1/registos')), () => getDoc(autorizado(db, CRIANCA)),
      () => setDoc(estado(db), { progresso: {}, apagadoEm: 0 }), () => setDoc(registo(db), R()), () => deleteDoc(registo(db, 'velho'))]) await assertFails(p());
  });
});

test('autorizados: cada conta só vê a sua e ninguém escreve', async () => {
  const c = como(CRIANCA), p = como(PAI);
  await assertSucceeds(getDoc(autorizado(c, CRIANCA)));
  await assertSucceeds(getDoc(autorizado(como('Crianca@Exemplo.PT'), CRIANCA)));
  await assertSucceeds(getDoc(autorizado(como('outro@exemplo.pt'), 'outro@exemplo.pt')));
  await assertFails(getDoc(autorizado(c, PAI)));
  await assertFails(getDocs(collection(c, 'autorizados')));
  await assertFails(getDocs(collection(p, 'autorizados')));
  await assertFails(updateDoc(autorizado(c, CRIANCA), { papel: 'pai' }));
  await assertFails(setDoc(autorizado(p, 'novo@exemplo.pt'), { familia: 'f1', papel: 'pai' }));
});

test('progresso: criança e pai leem e escrevem', async () => {
  for (const e of [CRIANCA, 'Crianca@Exemplo.PT', PAI]) {
    await assertSucceeds(getDoc(estado(como(e))));
    await assertSucceeds(setDoc(estado(como(e)), { progresso: { v: 1, nome: 'Zé' }, apagadoEm: 0 }));
  }
});
test('progresso: primeira escrita e leitura antes de existir', async () => {
  await amb.withSecurityRulesDisabled((c) => deleteDoc(estado(c.firestore())));
  await assertSucceeds(getDoc(estado(como(CRIANCA))));
  await assertFails(setDoc(estado(como(CRIANCA)), { progresso: {}, apagadoEm: 5 }));
  await assertSucceeds(setDoc(estado(como(CRIANCA)), { progresso: {}, apagadoEm: 0 }));
});
test('progresso: só o pai muda a hora da limpeza; ninguém apaga o documento', async () => {
  await assertFails(setDoc(estado(como(CRIANCA)), { progresso: {}, apagadoEm: 9 }));
  await assertSucceeds(setDoc(estado(como(PAI)), { progresso: {}, apagadoEm: 9 }));
  for (const e of [CRIANCA, PAI]) await assertFails(deleteDoc(estado(como(e))));
});
test('progresso: forma errada ou módulo desconhecido', async () => {
  for (const x of [{ progresso: {} }, { apagadoEm: 0 }, { progresso: 'x', apagadoEm: 0 }, { progresso: {}, apagadoEm: 'x' }, { progresso: {}, apagadoEm: 0, mais: 1 }])
    await assertFails(setDoc(estado(como(PAI)), x));
  for (const e of [CRIANCA, PAI]) await assertFails(setDoc(estado(como(e), 'f1', 'xpto'), { progresso: {}, apagadoEm: 0 }));
});

test('registos: criar, repetir igual e nunca mudar', async () => {
  for (const [e, id] of [[CRIANCA, 'a'], [PAI, 'b']]) {
    const db = como(e);
    await assertSucceeds(setDoc(registo(db, id), R()));
    await assertSucceeds(setDoc(registo(db, id), R()));
    await assertFails(setDoc(registo(db, id), R({ ativo: 2 })));
    await assertFails(setDoc(registo(db, id), R({}, { erros: 3 })));
  }
});
test('registos: só o pai lê e apaga', async () => {
  const c = como(CRIANCA), p = como(PAI);
  await assertFails(getDoc(registo(c, 'velho')));
  await assertFails(getDocs(collection(c, 'familias/f1/registos')));
  await assertFails(deleteDoc(registo(c, 'velho')));
  await assertSucceeds(getDoc(registo(p, 'velho')));
  await assertSucceeds(getDocs(query(collection(p, 'familias/f1/registos'), where('dia', '>=', '2026-12-01'))));
  await assertSucceeds(deleteDoc(registo(p, 'velho')));
});
test('registos: conteúdo inválido', async (t) => {
  const maus = {
    'módulo desconhecido': R({ modulo: 'xpto' }), 'campo a mais': R({ mais: 1 }), 'campo a mais nos dados': R({}, { mais: 1 }),
    'ativo negativo': R({ ativo: -1 }), 'ativo acima de um dia': R({ ativo: 86401 }), 'ativo com vírgula': R({ ativo: 1.5 }),
    'nível 0': R({}, { nivel: 0 }), 'nível 5': R({}, { nivel: 5 }), 'modo errado': R({}, { modo: 'x' }), 'jogo com símbolos': R({}, { jogo: '<b>' }),
    'erros negativos': R({}, { erros: -1 }), 'fim antes do início': R({ fim: 999 }), 'dia errado': R({ dia: '24/12/2026' }),
    'completa em texto': R({ completa: 'sim' }), 'versão 2': R({ v: 2 }), 'dados em texto': R({ dados: 'x' }),
  };
  for (const k of Object.keys(R())) maus[`falta ${k}`] = sem(R(), k);
  for (const k of Object.keys(R().dados)) maus[`falta dados.${k}`] = R({ dados: sem(R().dados, k) });
  for (const [nome, x] of Object.entries(maus)) await t.test(nome, () => assertFails(setDoc(registo(como(CRIANCA)), x)));
});
test('o resto da base de dados está fechado', async () => {
  for (const c of ['familias/f1', 'outra/coisa']) { await assertFails(getDoc(doc(como(PAI), c))); await assertFails(setDoc(doc(como(PAI), c), { a: 1 })); }
});

const I = (troca = {}, dados = {}) => ({ ...R(), modulo: 'ingles', dados: { licao: 'animais-1', erros: 0, dicas: 0, ...dados }, ...troca });
test('inglês: progresso e registos da família', async () => {
  for (const [e, id] of [[CRIANCA, 'a'], [PAI, 'b']]) {
    const db = como(e);
    await assertSucceeds(getDoc(estado(db, 'f1', 'ingles')));
    await assertSucceeds(setDoc(estado(db, 'f1', 'ingles'), { progresso: { v: 1 }, apagadoEm: 0 }));
    await assertSucceeds(setDoc(registo(db, id), I()));
    await assertSucceeds(setDoc(registo(db, id + '2'), I({}, { licao: 'rever-1', erros: 9999 })));
    await assertFails(setDoc(registo(db, id), I({}, { erros: 1 })));
  }
  await assertFails(setDoc(estado(como(CRIANCA), 'f1', 'ingles'), { progresso: { v: 1 }, apagadoEm: 9 }));
  await assertSucceeds(setDoc(estado(como(PAI), 'f1', 'ingles'), { progresso: { v: 1 }, apagadoEm: 9 }));
});
test('inglês: estranhos ficam de fora', async () => {
  for (const db of [amb.unauthenticatedContext().firestore(), como('outro@exemplo.pt'), como(PAI2)]) {
    await assertFails(getDoc(estado(db, 'f1', 'ingles'))); await assertFails(setDoc(estado(db, 'f1', 'ingles'), { progresso: {}, apagadoEm: 0 })); await assertFails(setDoc(registo(db), I()));
  }
});
test('inglês: conteúdo inválido', async (t) => {
  const maus = {
    'lição com espaço': I({}, { licao: 'Animais 1' }), 'lição sem número': I({}, { licao: 'animais' }), 'erros negativos': I({}, { erros: -1 }), 'dicas a mais': I({}, { dicas: 10000 }),
    'campo a mais': I({}, { mais: 1 }), 'dados de jogo': I({ dados: R().dados }), 'jogo com dados de inglês': R({ dados: I().dados }),
  };
  for (const k of Object.keys(I().dados)) maus[`falta dados.${k}`] = I({ dados: sem(I().dados, k) });
  for (const [nome, x] of Object.entries(maus)) await t.test(nome, () => assertFails(setDoc(registo(como(CRIANCA)), x)));
});

test('dois pais na mesma família: os dois veem tudo, limpam e apagam, e só nessa família', async () => {
  const OUTRO = 'outropai@exemplo.pt';
  await amb.withSecurityRulesDisabled((c) => setDoc(autorizado(c.firestore(), OUTRO), { familia: 'f1', papel: 'pai' }));
  const pais = [PAI, OUTRO].map((e) => como(e));
  for (const [i, db] of pais.entries()) {
    await assertSucceeds(setDoc(registo(como(CRIANCA), `serie${i}`), R()));
    for (const m of ['jogos', 'ingles']) {
      await assertSucceeds(getDoc(estado(db, 'f1', m)));
      await assertSucceeds(setDoc(estado(db, 'f1', m), { progresso: { v: 1 }, apagadoEm: 9 + i }));
    }
    await assertSucceeds(getDocs(collection(db, 'familias/f1/registos')));
    await assertSucceeds(deleteDoc(registo(db, `serie${i}`)));
    await assertFails(getDoc(estado(db, 'f2')));
    await assertFails(getDocs(collection(db, 'familias/f2/registos')));
  }
  await assertFails(getDoc(autorizado(pais[0], OUTRO)));
  await assertFails(getDoc(autorizado(pais[1], PAI)));
});
