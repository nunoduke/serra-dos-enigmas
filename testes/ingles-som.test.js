import test from 'node:test';
import assert from 'node:assert/strict';
import { leitor } from '../site/js/ingles/som.js';

const espera = (ms = 5) => new Promise((r) => setTimeout(r, ms));
/** Um elemento de áudio a fingir: `acaba()`, `estraga()` e `interrompe()` são o que o navegador faria. */
const monta = ({ rede = () => true, recusa = false, limite = 1000 } = {}) => {
  const pedidos = [], tocados = [];
  const audio = {
    paused: true, ended: false, playbackRate: 1, defaultPlaybackRate: 1,
    // como no navegador: um endereço novo volta à velocidade por omissão
    set src(u) { this.url = u; this.ended = false; this.playbackRate = this.defaultPlaybackRate; },
    play() { if (recusa) return Promise.reject(new Error('NotAllowedError')); this.paused = false; tocados.push([this.url, this.playbackRate]); return Promise.resolve(); },
    pause() { if (this.paused) return; this.paused = true; setTimeout(() => this.onpause?.()); },
    acaba() { this.paused = this.ended = true; this.onpause?.(); this.onended?.(); }, estraga() { this.onerror?.(); }, interrompe() { this.paused = true; this.onpause?.(); },
  };
  const busca = async (u) => { pedidos.push(u); const r = await rede(u); if (r == null) throw new TypeError('sem rede'); return { ok: r, arrayBuffer: async () => new ArrayBuffer(4) }; };
  return { audio, pedidos, tocados, l: leitor({ audio, busca, ficheiros: { cat: 'cat-1.mp3', dog: 'dog-1.mp3' }, limite }) };
};

test('som: toca até ao fim, e o ficheiro só se vai buscar uma vez', async () => {
  const s = monta();
  for (let i = 0; i < 2; i++) { let fim; const p = s.l.toca('cat').then((x) => (fim = x)); await espera(); assert.equal(fim, undefined, 'ainda a tocar'); s.audio.acaba(); assert.equal(await p, true); }
  assert.deepEqual(s.pedidos, ['sons/cat-1.mp3']); assert.match(s.tocados[0][0], /^blob:/); assert.equal(s.tocados.length, 2);
});
test('som: depois de preparado, começa no próprio toque, como o iPhone exige', async () => {
  const s = monta(); await s.l.prepara(['cat', 'dog', 'xpto']); assert.equal(s.tocados.length, 0);
  const p = s.l.toca('cat'); assert.equal(s.tocados.length, 1); s.audio.acaba(); assert.equal(await p, true); assert.equal(s.pedidos.length, 2);
});
test('som: o que corre mal devolve false e nunca lança', async () => {
  for (const o of [{ rede: () => null }, { rede: () => false }, { recusa: true }]) assert.equal(await monta(o).l.toca('cat'), false);
  for (const id of ['xpto', 'toString', undefined]) assert.equal(await monta().l.toca(id), false);
  for (const que of ['estraga', 'interrompe']) { const s = monta(), p = s.l.toca('cat'); await espera(); s.audio[que](); assert.equal(await p, false, que); }
  await assert.doesNotReject(monta({ rede: () => null }).l.prepara(['cat']));
});
test('som: se a rede falhar, o toque seguinte tenta outra vez', async () => {
  let ha = false; const s = monta({ rede: () => (ha ? true : null) }); assert.equal(await s.l.toca('cat'), false);
  ha = true; const p = s.l.toca('cat'); await espera(); s.audio.acaba(); assert.equal(await p, true);
});
test('som: com a rede pendurada desiste ao fim do limite', async () => {
  const s = monta({ rede: () => new Promise(() => {}), limite: 20 }); assert.equal(await s.l.toca('cat'), false); assert.equal(s.tocados.length, 0);
});
test('som: outro som substitui o que estava a tocar ou a chegar', async () => {
  const s = monta(); await s.l.prepara(['cat', 'dog']);
  const a = s.l.toca('cat'), b = s.l.toca('dog'); assert.equal(await a, false); await espera(); s.audio.acaba(); assert.equal(await b, true, 'a pausa do primeiro não pára o segundo');
  let larga; const t = monta({ rede: (u) => (u.includes('cat') ? new Promise((r) => (larga = r)) : true) });
  const c = t.l.toca('cat'), d = t.l.toca('dog'); assert.equal(await c, false); await espera(); larga(true); await espera(); assert.equal(t.tocados.length, 1); t.audio.acaba(); assert.equal(await d, true);
});
test('som: parar', async () => {
  const s = monta(), p = s.l.toca('cat'); await espera(); s.l.para(); assert.equal(await p, false); assert.equal(s.audio.paused, true); assert.doesNotThrow(() => s.l.para());
});
test('som: devagar não muda o tom nem fica para o seguinte', async () => {
  const s = monta(); for (const o of [{ devagar: true }, undefined]) { const p = s.l.toca('cat', o); await espera(); s.audio.acaba(); await p; }
  assert.deepEqual(s.tocados.map((x) => x[1]), [0.75, 1]); assert.equal(s.audio.preservesPitch, true);
});
