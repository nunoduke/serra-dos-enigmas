import test from 'node:test';
import assert from 'node:assert/strict';
import { doDia, daSemana, mais, seg } from '../site/js/calendario.js';
import { ajusta, anota, arca, conquistas, exporta, junta, le, novo, valida } from '../site/js/progresso.js';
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

/** Hora local de um dia, para as limpezas. */
const h = (dia, hora) => new Date(`${dia}T${hora}:00`).getTime();
const R = h('2026-12-23', '12:00');
const nosDois = (a, b, ve) => [junta(a, b), junta(b, a)].forEach(ve);
test('limpeza: o que se jogou depois dela noutro aparelho fica, o anterior não volta', () => {
  const limpo = { ...novo(), t: R, r: R, jogos: { mir: J({ t: R + 5 }) } };
  const outro = { ...novo(), t: R + 9, nome: 'Zé', jogos: { seq: J({ l: 3, t: R - 1 }), cof: J({ l: 2, max: 2, t: R + 9 }) }, dias: { '2026-12-22': [0], '2026-12-23': [1], '2026-12-24': [2] }, sem: { '2026-12-14': 3, '2026-12-21': 2 } };
  nosDois(limpo, outro, (m) => {
    assert.deepEqual([Object.keys(m.jogos).sort(), m.dias, m.sem, m.r, m.nome], [['cof', 'mir'], { '2026-12-24': [2] }, {}, R, '']);
    assert.deepEqual(junta(m, outro), junta(outro, m)); assert.deepEqual(junta(m, outro).jogos, m.jogos);
  });
});
test('limpeza: um aparelho que só começou depois dela não perde nada, nem no mesmo dia', () => {
  const limpo = { ...novo(), t: R, r: R };
  const outro = { ...novo(), t: R + 9, nome: 'Zé', jogos: { cof: J({ l: 2, t: R + 9 }), seq: J({ ok: 0, t: 0 }) }, dias: { '2026-12-23': [1] }, sem: { '2026-12-21': 1 } };
  nosDois(limpo, outro, (m) => assert.deepEqual([m.jogos.cof.l, m.dias, m.sem, m.nome], [2, outro.dias, outro.sem, 'Zé']));
});
const cheia = { ...novo(), t: 50, nome: 'Zé', jogos: { mir: J({ l: 3, t: 50 }) }, dias: { '2026-12-20': [0, 1] }, sem: { '2026-12-14': 3 } };
test('apagar sem conta e depois entrar não apaga o que está na conta', async () => {
  const { p, le } = await comArmazem({ ...novo(), t: 5, jogos: { seq: J({}) } });
  p.apaga(); assert.ok(le().r > 0); assert.deepEqual(le().jogos, {});
  p.esqueceLimpeza(); assert.deepEqual([p.S.r, le().r], [0, 0]);
  const m = p.junta(p.S, cheia); assert.deepEqual([m.jogos.mir.l, m.dias, m.sem], [3, cheia.dias, cheia.sem]);
});
test('esquecer a limpeza também serve quando se está a experimentar', async () => {
  const { p, le } = await comArmazem({ ...novo(), t: 5, r: 5, nome: 'Zé' });
  p.experimenta(); p.esqueceLimpeza(); assert.deepEqual([le().r, le().nome], [0, 'Zé']);
});
test('juntar um código nunca apaga nada, venha de que limpeza vier', async () => {
  for (const [meu, dele] of [[0, 900], [900, 0]]) {
    const { p } = await comArmazem({ ...cheia, r: meu });
    assert.ok(p.importa(exporta({ ...novo(), t: 9, r: dele, jogos: { cof: J({ l: 2, t: 9 }) }, dias: { '2026-12-01': [2] } })));
    assert.deepEqual([p.S.jogos.mir.l, p.S.jogos.cof.l, Object.keys(p.S.dias).sort(), p.S.r], [3, 2, ['2026-12-01', '2026-12-20'], meu]);
  }
});
test('o código leva o inglês num campo à parte, e a versão antiga da aplicação ignora-o', async () => {
  const jogos = { ...cheia, jogos: { mir: J({ l: 3, max: 3, t: 50 }) } }, ingles = { v: 1, t: 7, r: 0, licoes: { 'animais-1': { n: 1, t: 7 } }, palavras: {} }, codigo = exporta(jogos, ingles);
  assert.deepEqual(le(codigo), jogos);
  const { p } = await comArmazem(novo());
  assert.deepEqual(p.importa(codigo), { ingles }); assert.equal(p.S.jogos.mir.l, 3);
});
test('um código antigo ou com o inglês estragado traz os jogos na mesma', async () => {
  for (const [codigo, ingles] of [[exporta(cheia), undefined], [exporta(cheia, 'lixo'), 'lixo'], [exporta(cheia, null), null]]) {
    const { p } = await comArmazem(novo());
    assert.deepEqual(p.importa(codigo), { ingles }); assert.equal(p.S.jogos.mir.l, 3);
  }
  const { p } = await comArmazem(cheia); assert.equal(p.importa('lixo'), null); assert.equal(p.S.jogos.mir.l, 3);
});

/** Outra janela com o mesmo localStorage. */
const outraJanela = () => import(`../site/js/progresso.js?c=${copia++}`);
test('duas janelas: nenhuma grava por cima da outra', async () => {
  const { p: a, le } = await comArmazem({ ...novo(), t: 5, nome: 'Zé' }), b = await outraJanela();
  a.jogo('mir').ok = 1; a.S.jogos.mir.t = 10; a.S.dias['2026-12-24'] = [0]; a.guarda(); a.mudaNome('Ana');
  b.jogo('cof').ok = 1; b.S.jogos.cof.t = 11; b.S.dias['2026-12-24'] = [1]; b.guarda();
  assert.deepEqual([Object.keys(le().jogos).sort(), le().dias['2026-12-24'].sort(), le().nome], [['cof', 'mir'], [0, 1], 'Ana']);
  assert.deepEqual(b.S, le());
  a.mudaNome(''); assert.equal(le().nome, ''); b.guarda(); assert.equal(le().nome, '');
});
test('duas janelas: apagar numa não é desfeito pela outra', async () => {
  const { p: a, le } = await comArmazem({ ...cheia, t: 5 }), b = await outraJanela();
  a.apaga(); assert.deepEqual([le().jogos, le().dias], [{}, {}]);
  b.guarda(); assert.deepEqual([le().jogos, le().dias, le().sem, le().nome], [{}, {}, {}, 'Zé']);
});
test('nome: ganha a última mudança, e apagá-lo também conta', () => {
  const velho = { ...novo(), t: 90, nome: 'Zé' }, apagado = { ...novo(), t: 50, nt: 50 }, outro = { ...novo(), t: 10, nt: 60, nome: 'Ana' };
  nosDois(velho, apagado, (m) => assert.deepEqual([m.nome, m.nt], ['', 50]));
  nosDois(apagado, outro, (m) => assert.deepEqual([m.nome, m.nt], ['Ana', 60]));
});
test('nome: uma limpeza leva o anterior e deixa o que se escreveu depois', () => {
  const limpo = { ...novo(), t: R, r: R };
  for (const [nt, nome] of [[R - 5, ''], [R + 5, 'Zé']]) nosDois(limpo, { ...novo(), t: R + 9, nt, nome: 'Zé', dias: { '2026-12-22': [0] } }, (m) => assert.deepEqual([m.nome, m.dias], [nome, {}]));
});
test('relógio adiantado: um jogo gravado no futuro não ganha para sempre', () => {
  const agora = Date.now(), futuro = { ...novo(), t: agora, jogos: { mir: J({ l: 1, ok: 1, t: agora + 30 * 864e5 }) } };
  const certo = { ...novo(), t: agora, jogos: { mir: J({ l: 2, ok: 4, t: agora }) } };
  nosDois(valida(futuro), valida(certo), (m) => assert.deepEqual([m.jogos.mir.l, m.jogos.mir.ok], [2, 4]));
  // poucas horas de diferença são normais entre aparelhos
  assert.equal(valida({ ...novo(), jogos: { mir: J({ t: agora + 36e5 }) } }).jogos.mir.t, agora + 36e5);
});
test('nome: a mudança nova ganha mesmo no mesmo instante ou com o relógio atrasado', async () => {
  const { p, le } = await comArmazem({ ...novo(), t: 5, nome: 'Zé', nt: Date.now() + 36e5 });
  for (const nome of ['Ana', '', 'Rui', '']) { p.mudaNome(nome); assert.equal(le().nome, nome); }
});
test('arca: abre com 20 desafios da própria semana, em quaisquer dias', () => {
  const w = '2026-12-28', com = (dias, sem = {}) => arca({ ...novo(), dias, sem }, w), q = [0, 1, 2, 3];
  assert.deepEqual(com({}), { aberta: false, feitos: 0, faltam: 20 });
  // passa o ano; a semana antes e a seguinte não contam
  const quase = { '2026-12-27': q, '2026-12-28': q, '2026-12-30': q, '2026-12-31': q, '2027-01-01': q, '2027-01-03': [0, 1, 2], '2027-01-04': q };
  assert.deepEqual(com(quase), { aberta: false, feitos: 19, faltam: 1 });
  assert.deepEqual(com({ ...quase, '2027-01-03': q }), { aberta: true, feitos: 20, faltam: 0 });
  assert.deepEqual(com(Object.fromEntries(['28', '29', '30', '31'].map((d) => [`2026-12-${d}`, q]).concat([['2027-01-01', q], ['2027-01-02', q]]))), { aberta: true, feitos: 24, faltam: 0 });
});
test('arca: a que já estava começada continua aberta', () => {
  assert.equal(arca({ ...novo(), sem: { '2026-12-28': 1 } }, '2026-12-28').aberta, true);
  assert.equal(arca({ ...novo(), sem: { '2026-12-21': 3 } }, '2026-12-28').aberta, false);
});

const serie = (j, ...xs) => xs.map(([erros, dicas]) => ajusta(j, { erros, dicas }));
test('nível: sobe depois de três séries seguidas sem erros nem dicas, até ao 3', () => {
  const j = J({}); assert.deepEqual(serie(j, [0, 0], [0, 0], [0, 0]), [false, false, true]); assert.deepEqual([j.l, j.up], [2, 0]);
  serie(j, [0, 0], [0, 0], [0, 1], [0, 0], [0, 0]); assert.equal(j.l, 2, 'uma dica recomeça a conta');
  assert.deepEqual(serie(j, [0, 0], [0, 0], [0, 0], [0, 0]), [true, false, false, false]); assert.equal(j.l, 3);
});
test('nível: desce depois de duas séries seguidas com muitos erros, muitas dicas ou os dois juntos', () => {
  for (const x of [[4, 0], [0, 4], [2, 2], [1, 3]]) { const j = J({ l: 3 }); assert.deepEqual(serie(j, x), [false]); assert.equal(j.l, 3); assert.deepEqual(serie(j, x), [false]); assert.deepEqual([j.l, j.dn, j.up], [2, 0, 0], String(x)); }
});
test('nível: não desce com pouca ajuda, com uma série boa pelo meio, nem abaixo do 1', () => {
  for (const xs of [[[0, 3], [3, 0], [1, 2], [2, 1]], [[0, 4], [0, 1], [0, 4]]]) { const j = J({ l: 2 }); serie(j, ...xs); assert.equal(j.l, 2); }
  const j = J({}); serie(j, [9, 9], [9, 9], [9, 9]); assert.equal(j.l, 1);
});
