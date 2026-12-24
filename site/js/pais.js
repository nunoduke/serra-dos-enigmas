import { $, J } from './util.js';
import { ri } from './acaso.js';
import { G, IDS } from './jogos/indice.js';
import * as ingles from './ingles/progresso.js';
import { ORDEM } from './ingles/conteudo.js';
import { S, apaga, exporta, guarda, importa, jogo, mudaNome } from './progresso.js';
import { ver } from './casa.js';
import { mundo } from './mundo.js';
import { ecra, leConta, textoEstado } from './conta.js';
import { mensagem } from './entrada.js';
import { agoraSincroniza, entraOutraVez, passaAConta, saiDaConta, sinc } from './app.js';

let cta = 0;
const porta = () => {
  const a = ri(Math.random, 6, 9),
    b = ri(Math.random, 6, 9);
  cta = a * b;
  $('pq').textContent = `Só para adultos: quanto é ${a} × ${b}?`;
  $('conta').value = '';
};
$('toPais').onclick = $('mpais').onclick = () => {
  // no aparelho do pai, isto é só para experimentar
  if (ecra(leConta()) == 'painel') return ver('painel');
  ver('pais');
  $('porta').hidden = false;
  $('dentro').hidden = true;
  $('pm').textContent = '';
  porta();
  $('conta').focus();
};
$('volta').onclick = () => mundo();
$('porta').onsubmit = (e) => {
  e.preventDefault();
  if (+$('conta').value != cta || !$('conta').value) {
    $('pm').textContent = 'Não está certo. Tenta esta.';
    return porta();
  }
  $('porta').hidden = true;
  $('dentro').hidden = false;
  relat();
  estado();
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
  $('ring').textContent = `Lições de inglês feitas: ${ORDEM.filter((l) => ingles.I.licoes[l]?.n > 0).length} de ${ORDEM.length}.`;
  $('nome').value = S.nome;
  $('apaga').textContent = 'Apagar todo o progresso, jogos e inglês';
};
/** Guarda na conta, diz como ficou e devolve-o. Se a rede estiver lenta, não fica à espera para sempre. */
const estado = async () => {
  if (leConta()?.papel == 'local') return ($('cest').textContent = 'O progresso está guardado só neste aparelho.');
  $('cest').textContent = 'A guardar…';
  $('centra').hidden = true;
  $('csai').textContent = SAIR;
  const lento = await Promise.race([agoraSincroniza(), new Promise((r) => setTimeout(r, 8000, true))]);
  const e = { ...(sinc?.estado() ?? { porEnviar: 0, problema: 'sem-sessao' }) };
  // ainda não acabou: não se pode dizer que está guardado
  if (lento) e.problema ??= 'sem-rede';
  $('cest').textContent = textoEstado(e);
  $('centra').hidden = e.problema != 'sem-sessao';
  return e;
};
const SAIR = 'Sair da conta';
$('centra').onclick = async () => {
  try {
    await entraOutraVez();
    relat();
    estado();
  } catch (e) {
    $('cest').textContent = mensagem(e) || 'Entra outra vez para guardar o progresso.';
  }
};
const sai = async (aviso) => {
  try {
    await saiDaConta();
  } catch {
    aviso.textContent = 'Precisas de internet para sair da conta.';
  }
};
$('csai').onclick = async (e) => {
  const b = e.currentTarget;
  if (/certeza/.test(b.textContent)) return sai($('cest'));
  b.disabled = true;
  const x = await estado();
  b.disabled = false;
  if (x.porEnviar || x.problema) return (b.textContent = 'Tens a certeza? Há progresso por enviar. Toca outra vez para sair');
  sai($('cest'));
};
$('exper').onclick = () => {
  mundo();
  $('toPais').textContent = $('mpais').textContent = 'Voltar aos indicadores';
};
$('cpassa').onclick = () => passaAConta(); // app.js ainda não correu quando isto é lido
$('psai').onclick = () => sai($('pest'));
$('rel').onchange = (e) => {
  const j = jogo(e.target.dataset.g);
  j.l = +e.target.value;
  j.up = j.dn = 0;
  j.t = Date.now();
  guarda();
  estado();
};
$('nome').onchange = (e) => {
  mudaNome(e.target.value.trim());
  estado();
};
$('apaga').onclick = (e) => {
  if (!/certeza/.test(e.target.textContent)) return (e.target.textContent = 'Tens a certeza? Toca outra vez para apagar');
  apaga();
  ingles.apaga();
  relat();
  estado();
};
$('copia').onclick = async () => {
  const c = exporta(S, ingles.I);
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
    ingles.acrescenta(ok.ingles);
    $('codigo').value = '';
    relat();
    estado();
  }
  $('onde').textContent = ok ? 'Progresso juntado.' : 'Este código não é válido. Copia-o outra vez do outro aparelho.';
};
