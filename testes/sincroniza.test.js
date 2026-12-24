import test from 'node:test';
import assert from 'node:assert/strict';
import { fila as novaFila } from '../site/js/fila.js';
import { novo } from '../site/js/progresso.js';
import { sincroniza } from '../site/js/sincroniza.js';

const falha = (code) => { throw Object.assign(new Error(code), { code }); };
const s = (inicio = 1) => ({ v: 1, modulo: 'jogos', inicio });
const P = (x) => ({ ...novo(), ...x });
/** Aparelho e nuvem em memória. `erros[id]` é o código com que o envio falha. */
const monta = ({ local = novo(), remoto = null, apagadoEm = 0, series = [], erros = {} } = {}) => {
  const m = new Map(), f = novaFila({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) });
  for (const [id, x] of series) f.poe(id, x);
  const w = { local, remoto, apagadoEm, erros, registos: {}, passos: [], envios: [], fila: f, trocas: 0 };
  w.nuvem = {
    async trocaProgresso(familia, modulo, g) {
      assert.deepEqual([familia, modulo], ['f1', 'jogos']); w.trocas++;
      await null; if (w.erroTroca) falha(w.erroTroca);
      w.remoto = structuredClone(g({ progresso: structuredClone(w.remoto), apagadoEm: w.apagadoEm }));
      await w.durante?.();
      return { progresso: structuredClone(w.remoto), apagadoEm: w.apagadoEm };
    },
    async enviaRegisto(familia, id, x) {
      await null; w.envios.push(id);
      if (w.erros[id] == 'perdida') { w.registos[id] = x; delete w.erros[id]; falha('sem-rede'); }
      if (w.erros[id]) falha(w.erros[id]);
      w.registos[id] = x;
    },
  };
  w.sinc = sincroniza({ nuvem: w.nuvem, fila: f, familia: 'f1', modulo: 'jogos', le: () => w.local,
    grava: (p) => { w.passos.push('grava'); w.local = p; }, copia: (p) => { w.passos.push(['copia', p?.dias ?? null]); } });
  w.ids = () => f.lista().map((i) => i.id);
  return w;
};
const D = '2026-12-24';

test('primeira vez: junta o progresso do aparelho ao da conta', async () => {
  const w = monta({ local: P({ t: 5, dias: { [D]: [0] } }), remoto: P({ t: 3, dias: { [D]: [3] } }) });
  await w.sinc.corre();
  for (const p of [w.local, w.remoto]) assert.deepEqual([...p.dias[D]].sort(), [0, 3]);
  assert.deepEqual(w.passos, [['copia', { [D]: [0] }], 'grava']);
});
test('conta vazia recebe o que está no aparelho', async () => {
  const w = monta({ local: P({ t: 5, nome: 'Zé' }) });
  await w.sinc.corre(); assert.equal(w.remoto.nome, 'Zé'); assert.deepEqual(w.passos, []);
});
test('sem rede: nada se perde', async () => {
  const w = monta({ series: [['a', s()]], erros: { a: 'sem-rede' } });
  await w.sinc.corre(); assert.deepEqual(w.sinc.estado(), { porEnviar: 1, problema: 'sem-rede' });
  w.erros = {}; await w.sinc.corre(); assert.deepEqual(w.sinc.estado(), { porEnviar: 0, problema: null });
});
test('sem rede logo no progresso: não tenta as séries', async () => {
  const w = monta({ local: P({ nome: 'Zé' }), series: [['a', s()]] }); w.erroTroca = 'sem-rede';
  await w.sinc.corre(); assert.deepEqual(w.envios, []); assert.equal(w.local.nome, 'Zé');
  assert.deepEqual(w.sinc.estado(), { porEnviar: 1, problema: 'sem-rede' });
});
test('uma série recusada não trava as outras', async () => {
  const w = monta({ series: [['a', s()], ['b', s()]], erros: { a: 'recusada' } });
  await w.sinc.corre(); assert.deepEqual(w.ids(), ['a']); assert.deepEqual(Object.keys(w.registos), ['b']);
});
test('sessão terminada', async () => {
  const w = monta({ series: [['a', s()], ['b', s()]], erros: { a: 'sem-sessao' } });
  await w.sinc.corre(); assert.equal(w.sinc.estado().problema, 'sem-sessao'); assert.deepEqual(w.ids(), ['a', 'b']); assert.deepEqual(w.envios, ['a']);
});
test('resposta perdida', async () => {
  const w = monta({ series: [['a', s()]], erros: { a: 'perdida' } });
  await w.sinc.corre(); assert.deepEqual(w.ids(), ['a']);
  await w.sinc.corre(); assert.deepEqual(w.ids(), []); assert.deepEqual(Object.keys(w.registos), ['a']);
});
test('limpeza total noutro aparelho', async () => {
  const remoto = P({ t: 500, r: 500 });
  const w = monta({ local: P({ t: 400, dias: { [D]: [0] } }), remoto, apagadoEm: 500, series: [['a', s(499)], ['b', s(500)]] });
  await w.sinc.corre(); assert.deepEqual(Object.keys(w.registos), ['b']); assert.deepEqual(w.ids(), []); assert.deepEqual(w.local, remoto);
});
test('duas chamadas seguidas enviam uma vez', async () => {
  const w = monta({ series: [['a', s()]] });
  await Promise.all([w.sinc.corre(), w.sinc.corre()]); assert.deepEqual([w.envios, w.trocas], [['a'], 1]);
});
test('o que ela joga durante a sincronização não se perde', async () => {
  const w = monta({ local: P({ t: 5, dias: { [D]: [0] } }) });
  w.durante = () => { w.durante = null; w.local = P({ t: 9, dias: { [D]: [0, 1] } }); w.fila.poe('novo', s()); };
  await w.sinc.corre();
  for (const p of [w.local, w.remoto]) assert.deepEqual(p.dias[D], [0, 1]);
  assert.deepEqual(Object.keys(w.registos), ['novo']);
});
test('progresso de uma versão mais nova não é escrito por cima', async () => {
  const w = monta({ local: P({ nome: 'Zé' }), remoto: { v: 2, x: 1 }, series: [['a', s()]] });
  await w.sinc.corre(); assert.deepEqual(w.remoto, { v: 2, x: 1 }); assert.deepEqual(w.passos, []); assert.deepEqual(w.ids(), ['a']);
});
test('conta que recusa o progresso não passa por guardada', async () => {
  for (const c of ['recusada', 'outro']) {
    const w = monta({ local: P({ nome: 'Zé' }) }); w.erroTroca = c;
    await w.sinc.corre(); assert.deepEqual(w.sinc.estado(), { porEnviar: 0, problema: 'outro' });
    w.erroTroca = null; await w.sinc.corre(); assert.equal(w.sinc.estado().problema, null);
  }
});
test('o que muda enquanto as séries seguem também fica guardado', async () => {
  const w = monta({ local: P({ t: 5 }), series: [['a', s()]] }), envia = w.nuvem.enviaRegisto;
  w.nuvem.enviaRegisto = async (...x) => { await envia(...x); w.local = P({ t: 9, dias: { [D]: [2] } }); };
  await w.sinc.corre(); assert.deepEqual(w.remoto.dias, { [D]: [2] }); assert.deepEqual(w.sinc.estado(), { porEnviar: 0, problema: null });
});
test('limpeza total: não fica cópia do que se apagou', async () => {
  const w = monta({ local: P({ t: 400, dias: { [D]: [0] } }), remoto: P({ t: 500, r: 500 }), apagadoEm: 500 });
  await w.sinc.corre(); assert.deepEqual(w.passos, [['copia', null], 'grava']);
});
test('limpeza total com o relógio do pai adiantado: as séries feitas depois seguem na mesma', async () => {
  const agora = Date.now(), tarde = agora + 36e5;
  const w = monta({ remoto: P({ t: tarde, r: tarde }), apagadoEm: tarde, series: [['antiga', s(agora - 5000)]] });
  await w.sinc.corre(); assert.deepEqual([w.ids(), Object.keys(w.registos)], [[], []]);
  w.fila.poe('nova', s(Date.now())); await w.sinc.corre(); assert.deepEqual(Object.keys(w.registos), ['nova']);
});
