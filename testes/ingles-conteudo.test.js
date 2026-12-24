import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../site/js/acaso.js';
import { mais } from '../site/js/calendario.js';
import { CONFUNDEM, LICAO, ORDEM, PALAVRAS, TEMAS } from '../site/js/ingles/conteudo.js';
import { passos, pergunta, revisao, treino } from '../site/js/ingles/perguntas.js';
import { acabou, novo, ouviu, respondeu, sabe } from '../site/js/ingles/progresso.js';

const tema = (id) => TEMAS.find((t) => t.licoes.some((l) => l.palavras.includes(id))).id;
const ate = (licao) => ORDEM.slice(0, ORDEM.indexOf(licao) + 1).flatMap((l) => LICAO[l].palavras);
const NUM = ' one two three four five six seven eight nine ten eleven twelve'.split(' ');
const usa = (c) => [c.que, c.cor, NUM[c.n]].filter(Boolean);
const confunde = (a, b) => a != b && CONFUNDEM.some((g) => g.includes(a) && g.includes(b));
/** Progresso de quem acabou todas as lições antes de `licao`. */
const antesDe = (licao) => { const p = novo(); ORDEM.slice(0, ORDEM.indexOf(licao)).forEach((l, i) => { LICAO[l].palavras.forEach((w) => ouviu(p, w, i + 1)); acabou(p, l, i + 1); }); return p; };

test('conteúdo: 4 temas, 12 lições, 48 palavras e 24 frases', () => {
  assert.deepEqual(TEMAS.map((t) => t.id), ['animais', 'cores', 'numeros', 'comida']);
  assert.deepEqual(ORDEM, TEMAS.flatMap((t) => [1, 2, 3].map((n) => `${t.id}-${n}`)));
  const ps = ORDEM.flatMap((l) => LICAO[l].palavras); assert.equal(new Set(ps).size, 48); assert.deepEqual([...ps].sort(), Object.keys(PALAVRAS).sort());
  for (const l of ORDEM) { assert.match(l, /^[a-z]{2,12}-\d{1,2}$/); assert.equal(LICAO[l].palavras.length, 4); assert.deepEqual(LICAO[l].frases.map((f) => f.id), [`${l}-a`, `${l}-b`]); }
  for (const [id, x] of Object.entries(PALAVRAS)) { assert.match(id, /^[a-z]{2,12}$/); assert.ok(x.pt && ['o', 'a', ''].includes(x.o), id); }
  assert.equal(new Set(Object.values(PALAVRAS).map((x) => x.pt)).size, 48); assert.ok(CONFUNDEM.flat().every((w) => PALAVRAS[w]));
});
test('frases: só palavras já dadas, e cada cena errada muda uma coisa só', () => {
  for (const l of ORDEM) for (const f of LICAO[l].frases) {
    assert.ok(f.en && f.pt); assert.equal(f.erradas.length, 2);
    const k = JSON.stringify; assert.equal(new Set([f.cena, ...f.erradas].map(k)).size, 3, f.id);
    for (const c of [f.cena, ...f.erradas]) for (const w of usa(c)) assert.ok(ate(l).includes(w), `${f.id}: ${w} ainda não foi dada`);
    assert.ok(usa(f.cena).some((w) => LICAO[l].palavras.includes(w)), `${f.id} não usa nada da lição`);
    for (const c of f.erradas) {
      const muda = ['que', 'cor', 'n', 'gosta'].filter((x) => c[x] !== f.cena[x]); assert.equal(muda.length, 1, `${f.id}: ${k(c)}`);
      if (muda[0] == 'n') assert.ok(Math.abs(c.n - f.cena.n) >= 2, f.id); else assert.ok(!confunde(c[muda[0]], f.cena[muda[0]]), f.id);
    }
  }
});
test('frases: o texto diz o que a cena mostra', () => {
  const plural = { apple: 'apples', strawberry: 'strawberries' };
  for (const l of ORDEM) for (const { en, cena: c, id } of LICAO[l].frases) {
    const [q] = [c.que], art = /^[aeiou]/.test(c.cor ?? q) ? 'an' : 'a';
    const deve = c.gosta ? `I like ${plural[q] ?? q}.` : c.n ? `${NUM[c.n][0].toUpperCase()}${NUM[c.n].slice(1)} ${q}s.` : `It's ${art} ${c.cor ? c.cor + ' ' : ''}${q}.`;
    assert.equal(en, deve, id);
  }
});
test('perguntas: três opções claras, uma só certa, e a mesma semente dá o mesmo', () => {
  for (const l of ORDEM) {
    const p = antesDe(l), sabidas = ate(l);
    for (let i = 0; i < 200; i++) {
      const ps = passos(rng(l + i), p, l); assert.deepEqual(ps, passos(rng(l + i), p, l));
      for (const q of ps.filter((x) => ['lembra', 'descobre'].includes(x.tipo))) {
        assert.equal(q.o[q.a], q.id); assert.equal(new Set(q.o).size, 3);
        for (const x of q.o) { assert.equal(tema(x), tema(q.id)); assert.ok(sabidas.includes(x)); assert.ok(!q.o.some((y) => confunde(x, y)), q.o.join()); }
      }
      for (const q of ps.filter((x) => x.tipo == 'junta')) { const f = LICAO[l].frases.find((x) => x.id == q.id); assert.equal(q.o.length, 3); assert.deepEqual(q.o[q.a], f.cena); }
    }
  }
});
test('perguntas: a certa não está sempre no mesmo sítio', () => {
  const n = [0, 0, 0]; for (let i = 0; i < 300; i++) n[pergunta(rng('s' + i), 'cat', ['dog', 'bird', 'fish']).a]++;
  assert.ok(n.every((x) => x > 60), n.join());
});
test('lição: os passos, pela ordem', () => {
  const tipos = (l) => passos(rng('x'), antesDe(l), l).map((x) => x.tipo), r = (t, n) => Array(n).fill(t), resto = [...r('ouve', 4), ...r('descobre', 4), ...r('repete', 4), ...r('junta', 2)];
  assert.deepEqual(tipos('animais-1'), resto); for (const l of ORDEM.slice(1)) assert.deepEqual(tipos(l), [...r('lembra', 4), ...resto]);
  const ps = passos(rng('x'), antesDe('cores-1'), 'cores-1'); for (const t of ['ouve', 'descobre', 'repete']) assert.deepEqual(ps.filter((x) => x.tipo == t).map((x) => x.id).sort(), [...LICAO['cores-1'].palavras].sort());
});
test('revisão: as mais fracas primeiro, depois as mais antigas, e nunca as da própria lição', () => {
  const p = novo(); [['cat', 2, 1], ['dog', 0, 9], ['bird', 0, 3], ['fish', 1, 2]].forEach(([w, f, t]) => { ouviu(p, w, t).f = f; });
  assert.deepEqual(revisao(p, { fora: [], n: 3 }), ['bird', 'dog', 'fish']); assert.deepEqual(revisao(p, { fora: ['bird', 'dog'], n: 4 }), ['fish', 'cat']);
  ouviu(p, 'zzz', 0); assert.ok(!revisao(p, { fora: [], n: 9 }).includes('zzz'), 'palavra que já não existe');
});
test('treino: até 8 perguntas de palavras já ouvidas', () => {
  const t = treino(rng('x'), antesDe('cores-1')); assert.equal(t.length, 8); assert.equal(new Set(t.map((x) => x.id)).size, 8); assert.ok(t.every((x) => x.tipo == 'lembra' && x.o[x.a] == x.id));
});
test('sair a meio da primeira lição e voltar não estraga as perguntas', () => {
  const p = novo(); ouviu(p, 'cat', 1); ouviu(p, 'dog', 2);
  for (let i = 0; i < 50; i++) assert.equal(passos(rng('m' + i), p, 'animais-1').filter((x) => x.tipo == 'lembra').length, 0);
});
/** Uma lição por dia, pela ordem. `acerta(r)` diz se acertou à primeira. */
const percurso = (acerta, semente = 'p') => {
  const p = novo(), r = rng(semente); let dia = '2027-01-04', t = 0;
  for (const l of ORDEM) {
    for (const x of passos(r, p, l)) { t++; if (x.tipo == 'ouve') ouviu(p, x.id, t); if (['lembra', 'descobre'].includes(x.tipo)) respondeu(p, x.id, acerta(r) ? 'certa' : 'errada', { dia, agora: t }); }
    acabou(p, l, ++t); dia = mais(dia, 1);
  }
  return p;
};
test('objetivo: ao fim das 12 lições, sempre certa, sabe pelo menos 32 palavras', () => {
  const n = sabe(percurso(() => true)).length; assert.ok(n >= 32, `só ${n}`);
});
