import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { LICAO } from '../site/js/ingles/conteudo.js';
import { licao } from '../site/js/ingles/licao.js';
import { passos } from '../site/js/ingles/perguntas.js';
import { novo, ouviu } from '../site/js/ingles/progresso.js';

/** Uma lição que aponta tudo o que diz para fora. */
const monta = (ps) => {
  const h = { respostas: [], ouvidas: [], erros: 0, dicas: 0, fins: 0 };
  h.l = licao({ passos: ps, aoResponder: (...x) => h.respostas.push(x), aoOuvir: (id) => h.ouvidas.push(id), aoErrar: () => h.erros++, aoPedirDica: () => h.dicas++, aoAcabar: () => h.fins++ });
  return h;
};
const P = (tipo = 'descobre', id = 'cat', a = 0) => ({ tipo, id, o: ['cat', 'dog', 'fish'], a });
const OUVE = { tipo: 'ouve', id: 'cat' };
const inteira = () => { const p = novo(); LICAO['animais-1'].palavras.forEach((w, i) => ouviu(p, w, i)); return passos(rng('x'), p, 'animais-2'); };

test('lição sem erros: entrega cada palavra uma vez e acaba uma vez', () => {
  const ps = inteira(), h = monta(ps); assert.equal(h.l.total, 18);
  for (let i = 0; h.l.atual(); i++) { assert.equal(h.l.feitos(), i); const { o, a } = h.l.atual(); if (o) assert.equal(h.l.responde(a), 'certa'); assert.equal(h.l.atual().resolvido, true); assert.equal(h.l.segue(), true); }
  assert.deepEqual(h.respostas, ps.filter((x) => ['lembra', 'descobre'].includes(x.tipo)).map((x) => [x.id, 'certa'])); assert.equal(h.respostas.length, 8);
  assert.deepEqual([h.ouvidas, h.erros, h.dicas, h.fins, h.l.feitos()], [LICAO['animais-2'].palavras, 0, 0, 1, 18]);
  assert.deepEqual([h.l.segue(), h.l.responde(0), h.l.dica(), h.fins], [false, null, null, 1]);
});
test('errar entrega logo, e acertar depois não muda nada', () => {
  const h = monta([P(), OUVE]); assert.equal(h.l.responde(1), 'errada'); assert.deepEqual(h.respostas, [['cat', 'errada']]);
  assert.equal(h.l.responde(1), null, 'o mesmo cartão'); h.l.responde(2); h.l.dica(); assert.equal(h.l.responde(0), 'certa');
  assert.deepEqual([h.respostas, h.erros], [[['cat', 'errada']], 2]);
});
test('com dica fica como ajudada', () => { const h = monta([P()]); h.l.dica(); h.l.responde(0); assert.deepEqual([h.respostas, h.dicas], [[['cat', 'ajudada']], 1]); });
test('nas frases contam os erros e as dicas, mas não a palavra', () => {
  const h = monta([P('junta', 'animais-1-a')]); h.l.dica(); h.l.responde(1); h.l.responde(0); assert.deepEqual([h.respostas, h.erros, h.dicas], [[], 1, 1]);
});
test('toques a mais não contam nem saltam passos', () => {
  const h = monta([P(), P('descobre', 'dog', 1), OUVE]); assert.equal(h.l.segue(), false); h.l.responde(0);
  assert.deepEqual([h.l.responde(0), h.l.responde(1), h.l.dica()], [null, null, null]); assert.deepEqual([h.l.segue(), h.l.segue(), h.l.feitos()], [true, false, 1]);
  for (const i of [-1, 3, NaN, undefined]) assert.equal(h.l.responde(i), null);
});
test('dicas: devagar, tira um errado que ainda lá esteja, português', () => {
  const h = monta([P()]), d1 = h.l.dica(); assert.equal(d1.devagar, true); assert.equal(d1.texto, 'Repara em como a palavra começa.');
  const d2 = h.l.dica(); assert.ok([1, 2].includes(d2.tira)); assert.deepEqual(h.l.atual().foraDeJogo, [d2.tira]); assert.equal(h.l.responde(d2.tira), null);
  assert.deepEqual(h.l.dica(), { pt: 'gato' }); assert.equal(h.l.dica(), null); assert.equal(h.dicas, 3);
  for (const i of [1, 2]) { const g = monta([P()]); g.l.responde(i); g.l.dica(); assert.deepEqual(g.l.dica(), { pt: 'gato' }, 'só resta um errado: não o tira'); }
  const f = monta([P('junta', 'numeros-1-a')]); assert.doesNotMatch(f.l.dica().texto, /palavra começa/); f.l.dica(); assert.deepEqual(f.l.dica(), { pt: 'Dois cães.' });
});
test('ouvir e repetir não têm certo, errado nem dicas', () => {
  const h = monta([OUVE, { tipo: 'repete', id: 'cat' }]); assert.deepEqual([h.l.responde(0), h.l.dica(), h.l.atual().resolvido], [null, null, true]);
  h.l.segue(); h.l.segue(); assert.deepEqual([h.ouvidas, h.fins], [['cat'], 1]);
});
test('sair a meio: não acaba, e o que respondeu já está entregue', () => {
  const h = monta([P(), P('descobre', 'dog', 1), OUVE]); h.l.responde(0); h.l.segue(); h.l.responde(0);
  assert.deepEqual([h.respostas, h.fins], [[['cat', 'certa'], ['dog', 'errada']], 0]);
});
test('não mexe nos passos que recebe', () => { const ps = [P()], antes = JSON.stringify(ps), h = monta(ps); h.l.responde(1); h.l.atual().foraDeJogo.push(9); assert.equal(JSON.stringify(ps), antes); assert.deepEqual(h.l.atual().foraDeJogo, [1]); });
