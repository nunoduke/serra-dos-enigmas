import test from 'node:test';
import assert from 'node:assert/strict';
import { doDia, daSemana, mais, seg } from '../site/js/calendario.js';
import { anota, conquistas, exporta, junta, le, novo, valida } from '../site/js/progresso.js';
import { IDS } from '../site/js/jogos/indice.js';

test('quatro jogos diferentes por dia, e todos aparecem numa semana', () => {
  let d = '2026-12-21'; const vistos = new Set();
  for (let i = 0; i < 400; i++, d = mais(d, 1)) { const j = doDia(d); assert.equal(new Set(j).size, 4); if (i < 7) j.forEach(x => vistos.add(x)); }
  assert.equal(vistos.size, IDS.length);
});
test('a semana começa à segunda', () => { assert.equal(seg('2026-12-27'), '2026-12-21'); assert.equal(seg('2026-12-21'), '2026-12-21'); assert.equal(new Set(daSemana('2026-12-21')).size, 3); });
test('exportar e ler devolve o mesmo, com acentos', () => {
  const s = { ...novo(), t: 5, nome: 'Zé', dias: { '2026-12-24': [0, 2] }, sem: { '2026-12-21': 2 } };
  assert.deepEqual(le(exporta(s)), s); assert.equal(le('lixo'), null);
});
test('juntar não perde desafios e apagar ganha ao antigo', () => {
  const a = { ...novo(), t: 1, dias: { '2026-12-24': [0] } }, b = { ...novo(), t: 2, dias: { '2026-12-24': [3] } };
  assert.deepEqual(junta(a, b).dias['2026-12-24'].sort(), [0, 3]);
  assert.deepEqual(junta(a, { ...novo(), t: 3, r: 3 }).dias, {});
});
test('dados colados são limpos', () => {
  const s = valida({ v: 1, sem: { '2026-12-21': '<img>', x: 1 }, jogos: { seq: { l: 99, ok: '<b>' }, 'a"b': {} }, dias: { '2026-12-24': [9] } });
  assert.deepEqual([s.sem, s.jogos.seq.l, s.jogos.seq.ok, Object.keys(s.jogos), s.dias['2026-12-24']], [{ '2026-12-21': 0 }, 3, 0, ['seq'], [3]]);
});
test('códigos antigos continuam a servir', () => {
  const s = valida({ v: 1, jogos: { seq: { l: 2, ok: 3 } } });
  assert.deepEqual([s.jogos.seq.l, s.jogos.seq.seg, s.jogos.seq.rec], [2, 0, 0]);
});
test('o recorde só sobe', () => {
  const j = { seg: 0, rec: 0 };
  for (const limpo of [true, true, false, true]) anota(j, limpo);
  assert.deepEqual([j.seg, j.rec], [1, 2]);
});
test('juntar fica com o maior recorde e não perde o nome', () => {
  const velho = { ...novo(), t: 1, nome: 'Zé', jogos: { seq: { l: 1, ok: 1, lim: 1, up: 0, dn: 0, t: 1, seg: 0, rec: 7 } } };
  const recente = { ...novo(), t: 9, jogos: { seq: { l: 2, ok: 1, lim: 0, up: 0, dn: 0, t: 9, seg: 1, rec: 2 } } };
  for (const m of [junta(velho, recente), junta(recente, velho)]) assert.deepEqual([m.nome, m.jogos.seq.l, m.jogos.seq.rec], ['Zé', 2, 7]);
  assert.equal(velho.jogos.seq.rec, 7); assert.equal(recente.jogos.seq.rec, 2);
});

/** Carrega uma cópia nova do módulo com um localStorage falso. */
let copia = 0;
const comArmazem = async (guardado) => {
  const m = new Map(guardado ? [['serra', JSON.stringify(guardado)]] : []);
  globalThis.localStorage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
  return { p: await import(`../site/js/progresso.js?c=${copia++}`), le: () => JSON.parse(m.get('serra') ?? 'null') };
};
test('substituir grava sem mexer na hora', async () => {
  const { p, le } = await comArmazem({ ...novo(), t: 5 });
  p.substitui({ ...novo(), t: 7, nome: 'Zé' });
  assert.deepEqual([p.S.t, p.S.nome, le().t, le().nome], [7, 'Zé', 7, 'Zé']);
});
test('experimentar não toca no progresso guardado', async () => {
  const { p, le } = await comArmazem({ ...novo(), t: 5, nome: 'Zé' });
  p.experimenta(); p.jogo('seq').ok = 9; p.guarda();
  assert.deepEqual([p.S.nome, le().t, le().nome, le().jogos], ['', 5, 'Zé', {}]);
});

const J = (x) => ({ l: 1, ok: 1, lim: 0, up: 0, dn: 0, t: 1, seg: 0, rec: 0, max: 1, ...x });
test('conquistas: só jogos já feitos, pela ordem da lista, sem a sequência atual', () => {
  const [a, b, c] = IDS, p = { ...novo(), jogos: { zz: J({ ok: 9 }), [c]: J({ l: 2, max: 2, seg: 3, rec: 4 }), [b]: J({ ok: 0 }), [a]: J({}) } };
  assert.deepEqual(conquistas(p), [{ id: a, nivel: 1, rec: 0 }, { id: c, nivel: 2, rec: 4 }]);
  assert.deepEqual(conquistas(novo()), []);
});
test('conquistas: o nível mostrado nunca desce', () => {
  const [a] = IDS, p = { ...novo(), jogos: { [a]: J({ l: 3 }) } };
  anota(p.jogos[a], false); p.jogos[a].l = 1;
  assert.equal(conquistas(p)[0].nivel, 3); assert.equal(conquistas(valida(p))[0].nivel, 3);
});
test('nível mais alto: progresso antigo parte do nível atual e juntar fica com o maior', () => {
  const [a] = IDS, { max, ...antigo } = J({ l: 2, t: 1 });
  assert.equal(valida({ ...novo(), jogos: { [a]: antigo } }).jogos[a].max, 2);
  const x = { ...novo(), t: 1, jogos: { [a]: J({ l: 3, max: 1, t: 1 }) } }, y = { ...novo(), t: 2, jogos: { [a]: J({ l: 1, t: 2 }) } };
  for (const m of [junta(x, y), junta(y, x)]) { assert.equal(m.jogos[a].l, 1); assert.equal(m.jogos[a].max, 3); }
});
