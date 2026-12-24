import { $, J } from './util.js';
import { ri } from './acaso.js';
import { G, IDS } from './jogos/indice.js';
import { S, apaga, exporta, guarda, importa, jogo } from './progresso.js';
import { home, ver } from './casa.js';

let cta = 0;
const porta = () => {
  const a = ri(Math.random, 6, 9),
    b = ri(Math.random, 6, 9);
  cta = a * b;
  $('pq').textContent = `Só para adultos: quanto é ${a} × ${b}?`;
  $('conta').value = '';
};
$('toPais').onclick = () => {
  ver('pais');
  $('porta').hidden = false;
  $('dentro').hidden = true;
  $('pm').textContent = '';
  porta();
  $('conta').focus();
};
$('volta').onclick = () => home();
$('porta').onsubmit = (e) => {
  e.preventDefault();
  if (+$('conta').value != cta || !$('conta').value) {
    $('pm').textContent = 'Não está certo. Tenta esta.';
    return porta();
  }
  $('porta').hidden = true;
  $('dentro').hidden = false;
  relat();
};
const relat = () => {
  const ds = Object.keys(S.dias).length,
    fs = Object.values(S.dias).reduce((s, a) => s + a.length, 0),
    ar = Object.values(S.sem).filter((x) => x > 2).length;
  $('res').textContent =
    fs || ar
      ? `${fs} desafios diários feitos em ${ds} ${ds == 1 ? 'dia' : 'dias'}, e ${ar} ${ar == 1 ? 'arca aberta' : 'arcas abertas'}.`
      : 'Ainda não há desafios feitos. Os resultados aparecem aqui à medida que ela joga.';
  $('rel').innerHTML = J(IDS, (id) => {
    const j = S.jogos[id] || { l: 1, ok: 0, lim: 0 };
    return `<div><div><b>${G[id].nome}</b><small>${G[id].treina}</small></div><div>${+j.ok ? `${+j.ok} ${j.ok == 1 ? 'série' : 'séries'}<small>${Math.round((j.lim / j.ok) * 100)}% sem ajuda</small>` : '<small>por jogar</small>'}</div><select id="nv-${id}" data-g="${id}" aria-label="Nível de ${G[id].nome}">${J([1, 2, 3], (n) => `<option value="${n}" ${n == j.l ? 'selected' : ''}>Nível ${n}</option>`)}</select></div>`;
  });
  $('nome').value = S.nome;
  $('apaga').textContent = 'Apagar todo o progresso';
};
$('rel').onchange = (e) => {
  const j = jogo(e.target.dataset.g);
  j.l = +e.target.value;
  j.up = j.dn = 0;
  j.t = Date.now();
  guarda();
};
$('nome').onchange = (e) => {
  S.nome = e.target.value.trim();
  guarda();
};
$('apaga').onclick = (e) => {
  if (!/certeza/.test(e.target.textContent)) return (e.target.textContent = 'Tens a certeza? Toca outra vez para apagar');
  apaga();
  relat();
};
$('copia').onclick = async () => {
  const c = exporta();
  try {
    await navigator.clipboard.writeText(c);
    $('onde').textContent = 'Código copiado.';
  } catch {
    $('codigo').value = c;
    $('codigo').select();
    $('onde').textContent = 'Copia o código que está na caixa.';
  }
};
$('cola').onclick = () => {
  const ok = importa($('codigo').value);
  if (ok) {
    $('codigo').value = '';
    relat();
  }
  $('onde').textContent = ok ? 'Progresso juntado.' : 'Este código não é válido. Copia-o outra vez do outro aparelho.';
};
