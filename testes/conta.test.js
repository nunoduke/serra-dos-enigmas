import test from 'node:test';
import assert from 'node:assert/strict';
import { SEM_CONTA, ecra, esqueceConta, guardaConta, leConta, textoEstado } from '../site/js/conta.js';

const crianca = { uid: 'u', familia: 'f1', papel: 'crianca', uso: null };
const pai = { uid: 'p', familia: 'f1', papel: 'pai', uso: null };
const comArmazem = (f, inicial) => {
  const m = new Map(inicial === undefined ? [] : [['serra-conta', inicial]]);
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) } });
  try { return f(m); } finally { if (antes) Object.defineProperty(globalThis, 'localStorage', antes); else delete globalThis.localStorage; }
};

test('ecrã: que ecrã abre com cada conta', () => {
  assert.equal(ecra(null), 'entrada');
  assert.equal(ecra(crianca), 'home');
  assert.equal(ecra(pai), 'escolha');
  assert.equal(ecra({ ...pai, uso: 'xpto' }), 'escolha');
  assert.equal(ecra({ ...pai, uso: 'painel' }), 'painel');
  assert.equal(ecra({ ...pai, uso: 'crianca' }), 'home');
  assert.equal(ecra({ ...crianca, uso: 'painel' }), 'home');
});
test('ecrã: conta estragada pede para entrar', () => {
  for (const x of [undefined, {}, 'x', 3, [], { ...pai, papel: 'xpto' }, { ...pai, familia: '' }, { ...pai, uid: 5 }]) assert.equal(ecra(x), 'entrada', JSON.stringify(x));
});
test('conta: guardar, ler e esquecer, sem mais nada do que o preciso', () => comArmazem((m) => {
  guardaConta({ ...pai, uso: 'painel', email: 'pai@exemplo.pt' });
  assert.deepEqual(leConta(), { ...pai, uso: 'painel' });
  assert.ok(!m.get('serra-conta').includes('@'));
  esqueceConta(); assert.equal(leConta(), null);
}));
test('jogar sem conta abre a serra e lembra-se, sem família', () => comArmazem(() => {
  assert.equal(ecra(SEM_CONTA), 'home');
  guardaConta(SEM_CONTA); assert.deepEqual(leConta(), SEM_CONTA); assert.equal(leConta().familia, null);
  guardaConta({ papel: 'local', familia: 'f1', uid: 'u', uso: 'painel' }); assert.deepEqual(leConta(), SEM_CONTA);
}));
test('conta: texto estragado ou armazém proibido não rebenta', () => {
  for (const x of ['{x', 'null', '[]', '{"uid":1}']) comArmazem(() => assert.equal(leConta(), null), x);
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('proibido'); } });
  try { assert.doesNotThrow(() => { guardaConta(pai); esqueceConta(); assert.equal(leConta(), null); }); }
  finally { if (antes) Object.defineProperty(globalThis, 'localStorage', antes); else delete globalThis.localStorage; }
});
test('estado: só diz «Tudo guardado» quando está mesmo', () => {
  const t = (porEnviar, problema = null) => textoEstado({ porEnviar, problema });
  assert.equal(t(0), 'Tudo guardado');
  assert.equal(t(1), 'Por enviar: 1 registo');
  assert.equal(t(3, 'sem-rede'), 'Por enviar: 3 registos');
  assert.equal(t(2, 'sem-sessao'), 'Entra outra vez para guardar o progresso.');
  assert.match(t(0, 'sem-rede'), /^Sem internet/);
  assert.match(t(0, 'outro'), /^Não foi possível guardar/);
});
