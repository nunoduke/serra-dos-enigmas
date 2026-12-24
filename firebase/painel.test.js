// As leituras e a limpeza do painel, com a conta do pai e as regras verdadeiras.
import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, writeBatch } from 'firebase/firestore';
import { G, nuvem } from './ajuda.js';
import { resume } from '../site/js/indicadores.js';
import { junta, novo, valida } from '../site/js/progresso.js';
import { novo as novoIngles } from '../site/js/ingles/progresso.js';
import { fila } from '../site/js/fila.js';
import { sincroniza } from '../site/js/sincroniza.js';

G.email = 'pai@exemplo.pt';
let amb;
const R = (i, dia) => ({ v: 1, modulo: 'jogos', dia, inicio: 1000 + i, fim: 2000 + i, ativo: 10 + i, completa: i % 3 > 0, dados: { jogo: ['mir', 'cof', 'sud'][i % 3], nivel: 1, modo: 'tre', erros: i % 4, dicas: i % 2 } });
const trinta = Array.from({ length: 30 }, (_, i) => R(i, `2026-12-${String(24 - (i % 10)).padStart(2, '0')}`));
const poe = (lista, f = 'f1') => amb.withSecurityRulesDisabled(async (c) => {
  for (let i = 0; i < lista.length; i += 400) { const b = writeBatch(c.firestore()); lista.slice(i, i + 400).forEach((r, k) => b.set(doc(c.firestore(), `familias/${f}/registos/r${i + k}`), r)); await b.commit(); }
});
before(async () => {
  amb = await initializeTestEnvironment({ projectId: 'serra-do-pintas', firestore: { rules: readFileSync(new URL('firestore.rules', import.meta.url), 'utf8') } });
});
after(() => amb.cleanup());
beforeEach(async () => {
  await amb.clearFirestore();
  await amb.withSecurityRulesDisabled(async (c) => {
    await setDoc(doc(c.firestore(), 'autorizados/pai@exemplo.pt'), { familia: 'f1', papel: 'pai' });
    await setDoc(doc(c.firestore(), 'familias/f1/estado/jogos'), { progresso: { ...novo(), t: 5, nome: 'Zé' }, apagadoEm: 0 });
  });
  G.entra();
});

test('os indicadores da nuvem batem certo com os mesmos registos', async () => {
  await poe(trinta);
  assert.deepEqual(resume(await nuvem.leRegistos('f1'), { hoje: '2026-12-24', dias: null }), resume(trinta, { hoje: '2026-12-24', dias: null }));
  const l = await nuvem.leRegistos('f1', '2026-12-18');
  assert.equal(l.length, 21); assert.ok(l.every((r) => r.dia >= '2026-12-18'));
  assert.equal(await nuvem.primeiroDia('f1'), '2026-12-15');
  assert.equal((await nuvem.leProgresso('f1', 'jogos')).nome, 'Zé');
});
test('conta ainda sem nada', async () => {
  assert.deepEqual([await nuvem.leRegistos('f1'), await nuvem.primeiroDia('f1'), await nuvem.leProgresso('f1', 'lingua')], [[], null, null]);
});
test('outra família é recusada', async () => {
  for (const f of ['leRegistos', 'primeiroDia', 'leTudo']) await assert.rejects(nuvem[f]('f2'), { code: 'recusada' }, f);
  await assert.rejects(nuvem.apagaTudo('f2', { jogos: novo() }, 5), { code: 'recusada' });
});
test('descarregar traz tudo', async () => {
  await poe(trinta); const x = await nuvem.leTudo('f1');
  assert.deepEqual([Object.keys(x.estado), x.estado.jogos.progresso.nome, x.registos.length, typeof x.registos[0].id], [['jogos'], 'Zé', 30, 'string']);
});
test('apagar tudo, em vários lotes, e nada volta de um aparelho antigo', async () => {
  await poe(Array.from({ length: 850 }, (_, i) => R(i, '2026-12-24')));
  await nuvem.apagaTudo('f1', { jogos: { ...novo(), t: 5000, r: 5000 } }, 5000);
  const x = await nuvem.leTudo('f1');
  assert.deepEqual([x.registos.length, x.estado.jogos.apagadoEm, x.estado.jogos.progresso.nome], [0, 5000, '']);
  const m = new Map(), f = fila({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) });
  f.poe('antigo', R(1, '2026-12-24')); f.poe('novo', { ...R(2, '2026-12-24'), inicio: 6000, fim: 6001 });
  let local = { ...novo(), t: 4000, nome: 'Zé', dias: { '2026-12-24': [0] } };
  await sincroniza({ nuvem, fila: f, familia: 'f1', modulo: 'jogos', novo, valida, junta, le: () => local, grava: (p) => { local = p; }, copia() {} }).corre();
  assert.deepEqual([local.nome, local.dias], ['', {}]);
  assert.deepEqual((await nuvem.leTudo('f1')).registos.map((r) => r.id), ['novo']);
});
test('descarregar e apagar tudo tratam dos jogos e do inglês', async () => {
  const licao = { v: 1, modulo: 'ingles', dia: '2026-12-24', inicio: 1000, fim: 2000, ativo: 50, completa: true, dados: { licao: 'animais-1', erros: 0, dicas: 0 } };
  await poe([R(0, '2026-12-24'), licao]);
  await amb.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), 'familias/f1/estado/ingles'), { progresso: { ...novoIngles(), t: 5, licoes: { 'animais-1': { n: 1, t: 5 } } }, apagadoEm: 0 }));
  const antes = await nuvem.leTudo('f1');
  assert.deepEqual([Object.keys(antes.estado).sort(), antes.estado.ingles.progresso.licoes['animais-1'].n, antes.registos.length], [['ingles', 'jogos'], 1, 2]);
  assert.equal(resume(antes.registos, { hoje: '2026-12-24', dias: null }).modulos.ingles, 50);
  const vazio = { jogos: { ...novo(), t: 5000, r: 5000 }, ingles: { ...novoIngles(), t: 5000, r: 5000 } };
  await nuvem.apagaTudo('f1', vazio, 5000);
  assert.deepEqual(await nuvem.leTudo('f1'), { estado: { jogos: { progresso: vazio.jogos, apagadoEm: 5000 }, ingles: { progresso: vazio.ingles, apagadoEm: 5000 } }, registos: [] });
});
test('apagar tudo leva também a série antiga que chega a meio, e deixa a nova', async () => {
  await poe([R(0, '2026-12-24')]);
  G.aoLer = async () => {
    G.aoLer = null;
    await amb.withSecurityRulesDisabled(async (c) => {
      await setDoc(doc(c.firestore(), 'familias/f1/registos/atrasada'), R(1, '2026-12-24'));
      await setDoc(doc(c.firestore(), 'familias/f1/registos/nova'), { ...R(2, '2026-12-24'), inicio: 6000, fim: 6001 });
    });
  };
  await nuvem.apagaTudo('f1', { jogos: { ...novo(), t: 5000, r: 5000 } }, 5000);
  assert.deepEqual((await nuvem.leRegistos('f1')).map((r) => r.inicio), [6000]);
});
