import { iso, mais, seg } from './calendario.js';
import { IDS } from './jogos/indice.js';
/**
 * Progresso guardado no navegador.
 * jogos[id]: l nível, ok séries feitas, lim séries limpas, up/dn séries seguidas boas/más, t última alteração,
 *   seg séries limpas seguidas até agora, rec o máximo a que seg já chegou,
 *   max o nível mais alto a que já se jogou (l pode descer)
 * nt: hora em que o nome mudou, para se poder também apagar
 * dias[data]: desafios feitos (0 a 3); sem[segunda]: fechaduras abertas da arca (0 a 3)
 */
const CHAVE = 'serra';
export const novo = () => ({ v: 1, t: 0, r: 0, nome: '', nt: 0, jogos: {}, dias: {}, sem: {} });

export const num = (x, min, max) => Math.min(max, Math.max(min, Math.floor(Number(x)) || min));
const DATA = /^\d{4}-\d\d-\d\d$/,
  GRANDE = Number.MAX_SAFE_INTEGER;
/** Uma hora mais de um dia no futuro vem de um relógio errado: não pode ganhar às certas. */
export const hora = (x) => {
  const t = num(x, 0, GRANDE);
  return t > Date.now() + 864e5 ? 0 : t;
};
/** Reconstrói o progresso só com o que reconhece: serve para dados colados ou estragados. */
export const valida = (x) => {
  if (x?.v !== 1) return null;
  const s = novo();
  s.t = num(x.t, 0, GRANDE);
  s.r = num(x.r, 0, GRANDE);
  s.nome = String(x.nome ?? '').slice(0, 20);
  s.nt = hora(x.nt);
  for (const [k, j] of Object.entries(x.jogos ?? {}))
    if (/^[a-z]{2,12}$/.test(k) && j)
      s.jogos[k] = {
        l: num(j.l, 1, 3),
        ok: num(j.ok, 0, GRANDE),
        lim: num(j.lim, 0, GRANDE),
        up: num(j.up, 0, 9),
        dn: num(j.dn, 0, 9),
        t: hora(j.t),
        seg: num(j.seg, 0, GRANDE),
        rec: num(j.rec, 0, GRANDE),
        max: Math.max(num(j.max, 1, 3), num(j.l, 1, 3)),
      };
  for (const [k, a] of Object.entries(x.dias ?? {}))
    if (DATA.test(k) && Array.isArray(a)) s.dias[k] = [...new Set(a.map((i) => num(i, 0, 3)))];
  for (const [k, n] of Object.entries(x.sem ?? {})) if (DATA.test(k)) s.sem[k] = num(n, 0, 3);
  return s;
};
/**
 * O que se fez depois da limpeza `r`. No dia e na semana dela não se sabe o que é de antes: só contam
 * se tudo o que há neste progresso for posterior.
 */
const depoisDe = (p, r) => {
  if (p.t <= r) return { ...novo(), t: p.t, r };
  const d = iso(new Date(r)),
    w = seg(d),
    feitos = Object.values(p.jogos).filter((j) => j.ok || j.t),
    tudo = feitos.length > 0 && feitos.every((j) => j.t > r) && Object.keys(p.dias).every((k) => k >= d) && Object.keys(p.sem).every((k) => k >= w);
  const so = (o, f) => Object.fromEntries(Object.entries(o).filter(f));
  return {
    ...p,
    r,
    ...(tudo || p.nt > r ? {} : { nome: '', nt: 0 }),
    jogos: so(p.jogos, ([, j]) => j.t > r),
    dias: so(p.dias, ([k]) => tudo || k > d),
    sem: so(p.sem, ([k]) => tudo || k > w),
  };
};
/** Junta dois progressos. Um «apagar tudo» mais recente ganha ao que é anterior a ele; o resto nunca se perde. */
export const junta = (a, b) => {
  const r = Math.max(a.r || 0, b.r || 0);
  if ((a.r || 0) < r) a = depoisDe(a, r);
  if ((b.r || 0) < r) b = depoisDe(b, r);
  const n = a.t >= b.t ? a : b,
    o = n === a ? b : a,
    m = JSON.parse(JSON.stringify(n));
  // ganha a última mudança de nome; sem hora (progresso antigo ou aparelho novo), fica o que houver
  if ((n.nt || 0) < (o.nt || 0)) m.nome = o.nome;
  else if ((n.nt || 0) == (o.nt || 0)) m.nome ||= o.nome;
  m.nt = Math.max(n.nt || 0, o.nt || 0);
  for (const k in o.jogos) {
    const x = m.jogos[k],
      y = o.jogos[k];
    m.jogos[k] = {
      ...(!x || x.t < y.t ? y : x),
      rec: Math.max(x?.rec || 0, y.rec || 0),
      max: Math.max(x?.max || 1, x?.l || 1, y.max || 1, y.l || 1),
    };
  }
  for (const k in o.dias) m.dias[k] = [...new Set([...(m.dias[k] || []), ...o.dias[k]])];
  for (const k in o.sem) m.sem[k] = Math.max(m.sem[k] || 0, o.sem[k]);
  return m;
};

const guardado = () => {
  try {
    return valida(JSON.parse(localStorage.getItem(CHAVE)));
  } catch {
    return null; // sem armazenamento: joga-se na mesma
  }
};
const escreve = (p) => {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    /* idem */
  }
};
export let S = guardado() ?? novo();
let soExperimenta = false;
/** Junta primeiro o que outra janela possa ter gravado entretanto. */
const grava = () => {
  if (soExperimenta) return;
  const g = guardado();
  if (g) S = junta(S, g);
  escreve(S);
};
export const guarda = () => {
  S.t = Date.now();
  grava();
};
export const mudaNome = (nome) => {
  S.nome = nome;
  // sempre depois da mudança anterior, mesmo no mesmo instante ou com o relógio atrasado
  S.nt = Math.max(Date.now(), (S.nt || 0) + 1);
  guarda();
};
/** Troca o progresso pelo que veio da junção, sem o marcar como alterado agora. */
export const substitui = (p) => {
  const x = valida(p);
  if (!x) return;
  S = x;
  grava();
};
/** Daqui em diante joga-se com um progresso vazio que não fica guardado. */
export const experimenta = () => {
  soExperimenta = true;
  S = novo();
};
/** Regista se a série foi limpa: a sequência recomeça, o recorde e o nível mais alto nunca descem. */
export const anota = (j, limpo) => {
  j.seg = limpo ? (j.seg || 0) + 1 : 0;
  j.rec = Math.max(j.rec || 0, j.seg);
  j.max = Math.max(j.max || 1, j.l);
};
/** Quantos erros e dicas, somados, fazem de uma série uma série difícil. */
const MUITA_AJUDA = 4;
/** Acerta o nível no fim de uma série: sobe com três seguidas limpas, desce com duas seguidas difíceis. Diz se subiu. */
export const ajusta = (j, { erros, dicas }) => {
  j.up = erros || dicas ? 0 : j.up + 1;
  j.dn = erros + dicas >= MUITA_AJUDA ? j.dn + 1 : 0;
  if (j.up > 2 && j.l < 3) {
    j.l++;
    j.up = 0;
    return true;
  }
  if (j.dn > 1 && j.l > 1) {
    j.l--;
    j.dn = j.up = 0;
  }
  return false;
};
const PARA_ARCA = 20;
/** A arca da semana que começa em `w`: abre com 20 dos 28 desafios, para se poder falhar dias. Se já foi começada, fica aberta. */
export const arca = (p, w) => {
  const feitos = [0, 1, 2, 3, 4, 5, 6].reduce((n, i) => n + (p.dias[mais(w, i)]?.length ?? 0), 0);
  return { aberta: feitos >= PARA_ARCA || p.sem[w] > 0, feitos, faltam: Math.max(0, PARA_ARCA - feitos) };
};
/** O que a criança vê na caderneta: só o melhor de cada jogo, nunca a sequência atual nem descidas. */
export const conquistas = (p) =>
  IDS.filter((id) => p.jogos[id]?.ok).map((id) => {
    const j = p.jogos[id];
    return { id, nivel: Math.max(j.max || 1, j.l), rec: j.rec };
  });
export const jogo = (id) => (S.jogos[id] ??= { l: 1, ok: 0, lim: 0, up: 0, dn: 0, t: 0, seg: 0, rec: 0, max: 1 });
export const apaga = () => {
  const { nome, nt } = S;
  S = { ...novo(), nome, nt };
  S.r = Date.now();
  guarda();
};
/** Ao entrar numa conta: a limpeza feita antes neste aparelho não pode apagar o que está nela. */
export const esqueceLimpeza = () => {
  const g = guardado();
  if (g) escreve({ ...g, r: 0 });
  if (!soExperimenta) S.r = 0;
};

/** O código para outro aparelho: os jogos, com o inglês num campo que as versões antigas ignoram. */
export const exporta = (s = S, ingles) => {
  const b = new TextEncoder().encode(JSON.stringify({ ...s, ingles }));
  return btoa(Array.from(b, (x) => String.fromCharCode(x)).join(''));
};
const abre = (codigo) => {
  try {
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(codigo.trim()), (c) => c.charCodeAt(0))));
  } catch {
    return null;
  }
};
export const le = (codigo) => valida(abre(codigo));
/** Junta os jogos do código e devolve o resto, por validar, para quem tratar dele; `null` se não for um código. */
export const importa = (codigo) => {
  const c = abre(codigo),
    x = valida(c);
  if (!x) return null;
  // um código serve para acrescentar: a limpeza que ele traga não apaga nada aqui, nem a daqui o que ele traz
  S = junta(S, { ...x, r: S.r });
  guarda();
  return { ingles: c.ingles };
};
