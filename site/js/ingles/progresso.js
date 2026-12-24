import { hora, num } from '../progresso.js';
/**
 * Progresso do inglês guardado no navegador. Funciona como o dos jogos, numa chave à parte.
 * licoes[id]: n vezes feita, t última vez
 * palavras[id]: f força (0 a 3), d dia em que a força subiu pela última vez, v vezes perguntada,
 *   e vezes errada à primeira, t última alteração
 */
const CHAVE = 'serra-ingles',
  LICAO = /^[a-z]{2,12}-\d{1,2}$/,
  PALAVRA = /^[a-z]{2,12}$/,
  DATA = /^\d{4}-\d\d-\d\d$/,
  GRANDE = Number.MAX_SAFE_INTEGER;
export const novo = () => ({ v: 1, t: 0, r: 0, licoes: {}, palavras: {} });

/** Reconstrói o progresso só com o que reconhece. */
export const valida = (x) => {
  if (x?.v !== 1) return null;
  const s = novo();
  s.t = num(x.t, 0, GRANDE);
  s.r = num(x.r, 0, GRANDE);
  for (const [k, l] of Object.entries(x.licoes ?? {})) if (LICAO.test(k) && l) s.licoes[k] = { n: num(l.n, 0, GRANDE), t: hora(l.t) };
  for (const [k, p] of Object.entries(x.palavras ?? {}))
    if (PALAVRA.test(k) && p)
      s.palavras[k] = { f: num(p.f, 0, 3), d: DATA.test(p.d) ? p.d : '', v: num(p.v, 0, GRANDE), e: num(p.e, 0, GRANDE), t: hora(p.t) };
  return s;
};
const depoisDe = (p, r) => {
  const so = (o) => Object.fromEntries(Object.entries(o).filter(([, x]) => x.t > r));
  return { ...p, r, licoes: so(p.licoes), palavras: so(p.palavras) };
};
/** Junta dois progressos. Uma limpeza mais recente ganha ao que é anterior a ela; o resto nunca se perde. */
export const junta = (a, b) => {
  const r = Math.max(a.r, b.r);
  if (a.r < r) a = depoisDe(a, r);
  if (b.r < r) b = depoisDe(b, r);
  const m = JSON.parse(JSON.stringify({ ...a, t: Math.max(a.t, b.t) }));
  for (const [k, y] of Object.entries(b.licoes)) {
    const x = m.licoes[k];
    m.licoes[k] = { n: Math.max(x?.n ?? 0, y.n), t: Math.max(x?.t ?? 0, y.t) };
  }
  for (const [k, y] of Object.entries(b.palavras)) {
    const x = m.palavras[k];
    // na mesma hora, desempata-se pelo resto, para a ordem não interessar
    if (!x || (y.t - x.t || y.v - x.v || y.f - x.f || y.e - x.e) > 0) m.palavras[k] = { ...y };
  }
  return m;
};

/** Ouviu a palavra pela primeira vez. */
export const ouviu = (p, id, agora) => (p.palavras[id] ??= { f: 0, d: '', v: 0, e: 0, t: agora });
/** Primeira resposta a uma palavra: 'certa', 'ajudada' (com dica) ou 'errada'. A força só sobe uma vez por dia. */
export const respondeu = (p, id, resultado, { dia, agora }) => {
  const x = ouviu(p, id, agora);
  x.v++;
  x.t = agora;
  if (resultado == 'errada') {
    x.e++;
    x.f = Math.max(0, x.f - 1);
  } else if (resultado == 'certa' && x.d != dia) {
    x.f = Math.min(3, x.f + 1);
    x.d = dia;
  }
};
export const acabou = (p, licao, agora) => {
  p.licoes[licao] = { n: (p.licoes[licao]?.n ?? 0) + 1, t: agora };
};
const feita = (p, licao) => p.licoes[licao]?.n > 0;
/** Uma lição abre quando a anterior acaba. `ordem` são todas as lições. */
export const aberta = (p, ordem, licao) => {
  const i = ordem.indexOf(licao);
  return i == 0 || (i > 0 && (feita(p, ordem[i - 1]) || feita(p, licao)));
};
export const seguinte = (p, ordem) => ordem.find((l) => !feita(p, l)) ?? null;
const quais = (p, f) => Object.keys(p.palavras).filter((k) => f(p.palavras[k]));
export const descobertas = (p) => Object.keys(p.palavras).length;
/** Acertou à primeira em pelo menos dois dias. */
export const sabe = (p) => quais(p, (x) => x.f >= 2);
export const aprender = (p) => quais(p, (x) => x.f < 2);
export const custa = (p) => quais(p, (x) => x.v >= 4 && x.e / x.v >= 0.5);

const guardado = () => {
  try {
    return valida(JSON.parse(localStorage.getItem(CHAVE)));
  } catch {
    return null; // sem armazenamento: aprende-se na mesma
  }
};
const escreve = (p) => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    /* idem */
  }
};
/** O progresso deste aparelho. */
export let I = guardado() ?? novo();
let soExperimenta = false;
/** Junta primeiro o que outra janela possa ter gravado entretanto. */
const grava = () => {
  if (soExperimenta) return;
  const g = guardado();
  if (g) I = junta(I, g);
  escreve(I);
};
export const guarda = () => {
  I.t = Date.now();
  grava();
};
/** Troca o progresso pelo que veio da junção, sem o marcar como alterado agora. */
export const substitui = (p) => {
  const x = valida(p);
  if (!x) return;
  I = x;
  grava();
};
/** Junta o que vem no código de outro aparelho. Só acrescenta: nenhuma limpeza, daqui ou de lá, apaga nada. */
export const acrescenta = (p) => {
  const x = valida(p);
  if (!x) return;
  I = junta(I, { ...x, r: I.r });
  guarda();
};
/** Daqui em diante usa-se um progresso vazio que não fica guardado. */
export const experimenta = () => {
  soExperimenta = true;
  I = novo();
};
export const apaga = () => {
  I = { ...novo(), r: Date.now() };
  guarda();
};
/** Ao entrar numa conta: a limpeza feita antes neste aparelho não pode apagar o que está nela. */
export const esqueceLimpeza = () => {
  if (soExperimenta) return;
  const g = guardado();
  if (g) escreve({ ...g, r: 0 });
  I.r = 0;
};
