import test from 'node:test';
import assert from 'node:assert/strict';
import { fila } from '../site/js/fila.js';

const armazem = (inicial) => {
  const m = new Map(inicial === undefined ? [] : [['serra-fila', inicial]]);
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
};
const s = (inicio = 1) => ({ v: 1, modulo: 'jogos', inicio });
const ids = (f) => f.lista().map((x) => x.id);

test('fila: pôr duas vezes o mesmo id fica uma vez', () => {
  const f = fila(armazem()); f.poe('a', s()); f.poe('a', s()); assert.deepEqual(f.lista(), [{ id: 'a', serie: s() }]);
});
test('fila: tira só a que foi enviada', () => {
  const f = fila(armazem()); f.poe('a', s()); f.poe('b', s()); f.tira('a'); assert.deepEqual(ids(f), ['b']);
});
test('fila: dois separadores no mesmo aparelho não se pisam', () => {
  const m = armazem(), f = fila(m), g = fila(m);
  f.poe('a', s()); g.poe('b', s()); f.tira('a'); assert.deepEqual(ids(g), ['b']);
});
test('fila: conteúdo estragado conta como fila vazia', () => {
  for (const x of ['{x', 'null', '{}', '[null,3,{"id":"a"}]']) {
    const f = fila(armazem(x)); assert.deepEqual(f.lista(), [], x); f.poe('a', s()); assert.deepEqual(ids(f), ['a']);
  }
});
test('fila: armazém cheio ou proibido não rebenta', () => {
  const erro = () => { throw new Error('cheio'); };
  const f = fila({ getItem: erro, setItem: erro });
  assert.doesNotThrow(() => { f.poe('a', s()); f.tira('a'); f.limpaAntes(1); }); assert.deepEqual(f.lista(), []);
});
test('fila: limpar tira só o que é anterior', () => {
  const f = fila(armazem()); f.poe('a', s(99)); f.poe('b', s(100)); f.limpaAntes(100); assert.deepEqual(ids(f), ['b']);
});
test('fila: navegador que nem deixa olhar para o localStorage', () => {
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('proibido'); } });
  try { assert.doesNotThrow(() => { const f = fila(); f.poe('a', s()); assert.deepEqual(f.lista(), []); }); }
  finally { if (antes) Object.defineProperty(globalThis, 'localStorage', antes); else delete globalThis.localStorage; }
});
