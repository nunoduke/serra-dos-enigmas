import test from 'node:test';
import assert from 'node:assert/strict';
import { aberta, acabou, aprender, custa, descobertas, junta, novo, ouviu, respondeu, sabe, seguinte, valida } from '../site/js/ingles/progresso.js';

const ORDEM = ['animais-1', 'animais-2', 'animais-3'], P = (x) => ({ ...novo(), ...x });
const dia = (n) => ({ dia: `2026-12-${String(n).padStart(2, '0')}`, agora: n });
const W = (x) => ({ f: 0, d: '', v: 0, e: 0, t: 0, ...x });

test('inglês: dados colados ou estragados são limpos', () => {
  for (const x of [null, 3, {}, { v: 2 }]) assert.equal(valida(x), null);
  const futuro = Date.now() + 9e8;
  const s = valida({ v: 1, t: 5, mau: 1, licoes: { 'animais-1': { n: 2, t: 3 }, '<b>-1': { n: 1 }, 'cores-2': null }, palavras: { cat: { f: 9, d: '2026-12-24', v: -1, e: '<i>', t: futuro }, dog: { f: 1, d: '<b>' }, 'a b': {} } });
  assert.deepEqual(s, P({ t: 5, licoes: { 'animais-1': { n: 2, t: 3 } }, palavras: { cat: W({ f: 3, d: '2026-12-24' }), dog: W({ f: 1 }) } }));
  assert.deepEqual(valida(JSON.parse(JSON.stringify(s))), s);
});
test('inglês: a força sobe uma vez por dia e vai até 3', () => {
  const p = novo();
  for (const [n, f] of [[1, 1], [1, 1], [2, 2], [3, 3], [4, 3]]) { respondeu(p, 'cat', 'certa', dia(n)); assert.equal(p.palavras.cat.f, f, `dia ${n}`); }
  assert.deepEqual([p.palavras.cat.v, p.palavras.cat.e], [5, 0]);
});
test('inglês: com ajuda não sobe nem desce; errar desce, mas nunca abaixo de zero', () => {
  const p = novo(); respondeu(p, 'cat', 'certa', dia(1)); respondeu(p, 'cat', 'ajudada', dia(2)); assert.deepEqual(p.palavras.cat, W({ f: 1, d: '2026-12-01', v: 2, t: 2 }));
  respondeu(p, 'cat', 'errada', dia(3)); respondeu(p, 'cat', 'errada', dia(3)); assert.deepEqual([p.palavras.cat.f, p.palavras.cat.v, p.palavras.cat.e], [0, 4, 2]);
});
test('inglês: o que já sabe, o que está a aprender e o que custa', () => {
  const p = P({ palavras: { a: W({ f: 2, v: 2 }), b: W({ f: 1, v: 3, e: 3 }), c: W({ v: 4, e: 2 }), d: W({ v: 4, e: 1 }) } });
  assert.deepEqual([sabe(p), aprender(p), custa(p)], [['a'], ['b', 'c', 'd'], ['c']]); assert.equal(descobertas(p), 4);
});
test('inglês: as lições abrem por ordem, e sair a meio não abre a seguinte', () => {
  const p = novo(), abertas = () => ORDEM.filter((l) => aberta(p, ORDEM, l));
  ouviu(p, 'cat', 1); ouviu(p, 'cat', 9); assert.deepEqual(p.palavras.cat, W({ t: 1 })); assert.equal(descobertas(p), 1);
  assert.deepEqual([abertas(), seguinte(p, ORDEM)], [['animais-1'], 'animais-1']);
  acabou(p, 'animais-1', 5); assert.deepEqual([abertas(), seguinte(p, ORDEM)], [['animais-1', 'animais-2'], 'animais-2']);
  acabou(p, 'animais-1', 6); assert.deepEqual(p.licoes['animais-1'], { n: 2, t: 6 });
  acabou(p, 'animais-2', 7); acabou(p, 'animais-3', 8); assert.equal(seguinte(p, ORDEM), null); assert.equal(aberta(p, ORDEM, 'xpto-1'), false);
});
test('inglês: juntar não depende da ordem nem se estraga ao repetir', () => {
  const a = P({ t: 9, licoes: { 'animais-1': { n: 3, t: 2 } }, palavras: { cat: W({ f: 1, t: 5 }), dog: W({ f: 2, v: 2, t: 4 }) } });
  const b = P({ t: 7, licoes: { 'animais-1': { n: 1, t: 7 }, 'animais-2': { n: 1, t: 7 } }, palavras: { cat: W({ f: 3, t: 6 }), dog: W({ f: 0, v: 1, t: 4 }) } });
  const j = junta(a, b), antes = JSON.stringify([a, b]);
  assert.deepEqual(j, junta(b, a)); assert.deepEqual(junta(j, a), j); assert.deepEqual(junta(j, b), j);
  assert.deepEqual([j.t, j.licoes['animais-1'], j.licoes['animais-2'].n, j.palavras.cat.f, j.palavras.dog.f], [9, { n: 3, t: 7 }, 1, 3, 2]);
  assert.equal(JSON.stringify([a, b]), antes, 'não mexe no que recebe');
});
test('inglês: uma limpeza só apaga o que é anterior', () => {
  const a = P({ t: 12, licoes: { 'animais-1': { n: 1, t: 5 }, 'animais-2': { n: 1, t: 12 } }, palavras: { cat: W({ t: 5 }), dog: W({ t: 12 }) } }), limpo = P({ t: 10, r: 10 });
  for (const j of [junta(a, limpo), junta(limpo, a)]) assert.deepEqual([j.r, Object.keys(j.licoes), Object.keys(j.palavras)], [10, ['animais-2'], ['dog']]);
});

let copia = 0;
const janela = () => import(`../site/js/ingles/progresso.js?c=${copia++}`);
const comArmazem = async (guardado) => {
  const m = new Map(guardado ? [['serra-ingles', JSON.stringify(guardado)]] : []);
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: (k) => void m.delete(k) };
  return { m, p: await janela(), le: () => JSON.parse(m.get('serra-ingles') ?? 'null') };
};
test('inglês: duas janelas não apagam o que a outra gravou', async () => {
  const { p: a, le, m } = await comArmazem(), b = await janela();
  a.ouviu(a.I, 'cat', Date.now()); a.guarda(); b.ouviu(b.I, 'dog', Date.now()); b.guarda();
  assert.deepEqual(Object.keys(le().palavras).sort(), ['cat', 'dog']); assert.deepEqual([...m.keys()], ['serra-ingles'], 'não toca no progresso dos jogos');
});
test('inglês: apagar limpa tudo, e entrar numa conta não leva essa limpeza', async () => {
  const { p, le } = await comArmazem(P({ t: 5, palavras: { cat: W({ t: 5 }) } }));
  p.apaga(); assert.deepEqual(le().palavras, {}); assert.ok(le().r > 5);
  p.esqueceLimpeza(); assert.deepEqual([le().r, p.I.r], [0, 0]);
});
test('inglês: a experimentar nada fica gravado', async () => {
  const antes = P({ t: 5, palavras: { cat: W({ t: 5 }) } }), { p, le } = await comArmazem(antes);
  p.experimenta(); assert.deepEqual(p.I, novo()); p.ouviu(p.I, 'dog', 9); p.guarda(); p.esqueceLimpeza(); assert.deepEqual(le(), antes);
});
test('inglês: o que vem da conta só entra se for válido', async () => {
  const { p, le } = await comArmazem(); p.substitui(null); assert.equal(le(), null);
  p.substitui(P({ t: 5, palavras: { cat: W({ f: 2, t: 5 }) } })); assert.deepEqual([p.I.palavras.cat.f, le().palavras.cat.f, le().t], [2, 2, 5]);
});
test('inglês: o que vem num código acrescenta e nunca apaga; em falta ou estragado, fica tudo como estava', async () => {
  for (const [meu, dele] of [[0, 900], [900, 0]]) {
    const { p, le } = await comArmazem(P({ t: 5, r: meu, palavras: { cat: W({ f: 1, t: 5 }) } }));
    p.acrescenta(P({ t: 9, r: dele, licoes: { 'animais-1': { n: 1, t: 9 } }, palavras: { dog: W({ t: 9 }) } }));
    assert.deepEqual([Object.keys(le().palavras).sort(), le().licoes['animais-1'].n, le().r], [['cat', 'dog'], 1, meu]);
  }
  const antes = P({ t: 5, palavras: { cat: W({ t: 5 }) } }), { p, le } = await comArmazem(antes);
  for (const x of [undefined, null, 'lixo', { v: 2 }]) p.acrescenta(x);
  assert.deepEqual(le(), antes);
});
test('inglês: sem armazenamento aprende-se na mesma', async () => {
  globalThis.localStorage = { getItem() { throw new Error('x'); }, setItem() { throw new Error('x'); } };
  const p = await janela(); p.ouviu(p.I, 'cat', 1); assert.doesNotThrow(() => { p.guarda(); p.apaga(); p.esqueceLimpeza(); }); delete globalThis.localStorage;
});
