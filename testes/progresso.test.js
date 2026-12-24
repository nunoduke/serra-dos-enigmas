import test from 'node:test';
import assert from 'node:assert/strict';
import { doDia, daSemana, mais, seg } from '../site/js/calendario.js';
import { exporta, junta, le, novo, valida } from '../site/js/progresso.js';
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
