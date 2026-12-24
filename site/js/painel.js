import { $, J } from './util.js';
import { ver } from './casa.js';
import { dt, hoje, mais } from './calendario.js';
import { G } from './jogos/indice.js';
import { duracao, resume } from './indicadores.js';
import { ORDEM, PALAVRAS } from './ingles/conteudo.js';
import * as I from './ingles/progresso.js';
import { novo, valida } from './progresso.js';
import * as nuvem from './nuvem.js';

let conta = null, // { familia, semSessao, mudaUso }
  dias = 7,
  vez = 0;

const data = (s) => dt(s).toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
const curta = (s) => dt(s).toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'numeric' });
const semana = (s) => ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][dt(s).getDay()];
const minutos = (s) => (s && s < 60 ? '<1' : String(Math.floor(s / 60)));
const numero = (n) => n.toLocaleString('pt-PT', { maximumFractionDigits: 1 });
// o que vem da conta nunca entra como HTML
const limpa = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

const barras = (porDia) => {
  const max = Math.max(...porDia.map((d) => d.ativo)),
    muitas = porDia.length > 7,
    maior = porDia.findLastIndex((d) => d.ativo == max);
  $('pbar').className = muitas ? 'muitas' : '';
  $('pbar').innerHTML = J(porDia, (d, i) => {
    const rotulo = !muitas || i == maior ? minutos(d.ativo) : '';
    const eixo = !muitas ? semana(d.dia) : (porDia.length - 1 - i) % 7 ? '' : `${dt(d.dia).getDate()}/${dt(d.dia).getMonth() + 1}`;
    return `<div data-i="${i}"><span class="v">${rotulo}</span><i style="height:${max ? (d.ativo / max) * 100 : 0}%"></i><span class="d">${eixo}</span></div>`;
  });
  const diz = (e) => {
    const b = e.target.closest('[data-i]');
    if (b) $('pdia').textContent = `${curta(porDia[b.dataset.i].dia)}: ${duracao(porDia[b.dataset.i].ativo)}`;
  };
  $('pbar').onpointerover = $('pbar').onclick = diz;
  $('pdia').textContent = muitas ? 'Toca numa barra para ver o dia.' : '';
  $('ptab').innerHTML = `<tr><th>Dia</th><th>Tempo</th></tr>${J([...porDia].reverse(), (d) => `<tr><td>${curta(d.dia)}</td><td>${duracao(d.ativo)}</td></tr>`)}`;
};
const caixa = (nome, v) => `<div><dt>${nome}</dt><dd>${limpa(v)}</dd></div>`;
/** Os cartões dos jogos. O progresso vem da conta, por isso só entra depois de validado. */
export const cartoes = (lista, progresso) => {
  const p = valida(progresso);
  return J(lista, (j) => {
    const nivel = p?.jogos[j.id]?.l;
    return `<li><h3>${limpa(G[j.id]?.nome ?? j.id)} <b>${duracao(j.ativo)}</b></h3><p>${G[j.id]?.treina ?? 'Este jogo já não existe'}</p>${j.ajuda ? '<p class="ajuda">⚑ A precisar de ajuda</p>' : ''}<dl>${caixa('Nível', nivel ? numero(nivel) : '–')}${caixa('Séries', j.series)}${caixa('Sem ajuda', `${j.semAjuda} %`)}${caixa('Erros por série', numero(j.erros))}${caixa('Desistências', j.desistencias)}</dl></li>`;
  });
};
/** A secção do inglês: o tempo é o do período escolhido, o resto é o progresso de agora. Só conta o que existe nas lições. */
export const ingles = (progresso, ativo) => {
  const p = I.valida(progresso) ?? I.novo(),
    feitas = ORDEM.filter((l) => p.licoes[l]?.n > 0).length,
    conta = (f) => f(p).filter((id) => Object.hasOwn(PALAVRAS, id)),
    palavras = (l) => `${l.length} palavra${l.length == 1 ? '' : 's'}`,
    custam = conta(I.custa);
  const tempo = `<h3>Ouvir e descobrir <b>${duracao(ativo)}</b></h3>`;
  if (!feitas && !I.descobertas(p)) return `<li>${tempo}<p>Ainda não começou.</p></li>`;
  return `<li>${tempo}<dl>${caixa('Lições feitas', `${feitas} de ${ORDEM.length}`)}${caixa('Já sabe', palavras(conta(I.sabe)))}${caixa('A aprender', palavras(conta(I.aprender)))}</dl>${custam.length ? `<p class="ajuda">⚑ A custar: ${custam.map((id) => `<span lang="en">${id}</span> (${PALAVRAS[id].pt})`).join(', ')}</p>` : ''}</li>`;
};
/** Mostra um aviso no lugar dos números; com `outra`, também o botão para repetir. */
const aviso = (t, outra = false) => {
  $('pmsg').textContent = t;
  $('pmsg').hidden = !t;
  $('poutra').hidden = !outra;
};
const falha = (e) => {
  if (e.code == 'sem-sessao') return conta.semSessao();
  if (e.code == 'sem-rede') return aviso('O painel precisa de internet.', true);
  if (e.code == 'recusada') return aviso('Esta conta não pode ver os indicadores. Sai e entra com a conta do pai ou da mãe.');
  aviso('Não foi possível ler os indicadores.', true);
};
const carrega = async () => {
  const esta = ++vez;
  $('pdados').hidden = true;
  aviso('A carregar…');
  for (const b of $('pper').children) b.setAttribute('aria-pressed', b.dataset.p == (dias ?? ''));
  try {
    const h = hoje();
    const [registos, desde, progresso, doIngles] = await Promise.all([
      nuvem.leRegistos(conta.familia, dias ? mais(h, 1 - dias) : ''),
      nuvem.primeiroDia(conta.familia),
      nuvem.leProgresso(conta.familia, 'jogos'),
      nuvem.leProgresso(conta.familia, 'ingles'),
    ]);
    if (esta != vez) return; // já se escolheu outro período
    const r = resume(registos, { hoje: h, dias });
    $('pdesde').textContent = desde ? `Registo desde ${data(desde)}.` : '';
    if (!registos.length) return aviso('Ainda não há nada registado neste período.');
    aviso('');
    $('ptot').textContent = duracao(r.ativo);
    $('pmod').textContent = `Jogos: ${duracao(r.modulos.jogos)}. Inglês: ${duracao(r.modulos.ingles)}.`;
    $('pdiario').hidden = !dias;
    if (dias) barras(r.porDia);
    $('pjogos').hidden = !r.jogos.length;
    $('pjog').innerHTML = cartoes(r.jogos, progresso);
    $('ping').innerHTML = ingles(doIngles, r.modulos.ingles);
    $('pdados').hidden = false;
  } catch (e) {
    if (esta == vez) falha(e);
  }
};
/** O progresso limpo de cada módulo, para «Apagar tudo da conta». */
export const vazios = (t) => ({ jogos: { ...novo(), t, r: t }, ingles: { ...I.novo(), t, r: t } });
/** Abre o painel do pai. */
export const mostraPainel = (c) => {
  conta = c;
  ver('painel');
  carrega();
};

$('pper').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  dias = +b.dataset.p || null;
  carrega();
};
// se foi o SDK que não chegou a carregar, só uma página nova o volta a pedir em todos os navegadores
$('poutra').onclick = () => location.reload();
$('puso').onclick = () => conta.mudaUso();
$('pdesc').onclick = async () => {
  $('pest').textContent = 'A preparar o ficheiro…';
  try {
    const u = URL.createObjectURL(new Blob([JSON.stringify(await nuvem.leTudo(conta.familia), null, 1)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: u, download: `serra-dados-${hoje()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    $('pest').textContent = 'Ficheiro descarregado.';
  } catch (e) {
    $('pest').textContent = e.code == 'sem-rede' ? 'É preciso internet para descarregar os dados.' : 'Não foi possível descarregar os dados.';
  }
};
$('papag').onsubmit = async (e) => {
  e.preventDefault();
  if ($('ppal').value.trim() != 'APAGAR') return ($('pest').textContent = 'Para apagar, escreve APAGAR em maiúsculas.');
  const b = $('papag').querySelector('button'),
    t = Date.now();
  b.disabled = true;
  $('pest').textContent = 'A apagar…';
  try {
    await nuvem.apagaTudo(conta.familia, vazios(t), t);
    $('ppal').value = '';
    $('pest').textContent = 'Tudo apagado da conta.';
    carrega();
  } catch {
    $('pest').textContent = 'Não ficou tudo apagado. Tenta outra vez, com internet.';
  }
  b.disabled = false;
};
