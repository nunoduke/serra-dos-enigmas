/**
 * Progresso guardado no navegador.
 * jogos[id]: l nível, ok séries feitas, lim séries limpas, up/dn séries seguidas boas/más, t última alteração
 * dias[data]: desafios feitos (0 a 3); sem[segunda]: fechaduras abertas da arca (0 a 3)
 */
const CHAVE = 'serra';
export const novo = () => ({ v: 1, t: 0, r: 0, nome: '', jogos: {}, dias: {}, sem: {} });

const num = (x, min, max) => Math.min(max, Math.max(min, Math.floor(Number(x)) || min));
const DATA = /^\d{4}-\d\d-\d\d$/,
  GRANDE = Number.MAX_SAFE_INTEGER;
/** Reconstrói o progresso só com o que reconhece: serve para dados colados ou estragados. */
export const valida = (x) => {
  if (x?.v !== 1) return null;
  const s = novo();
  s.t = num(x.t, 0, GRANDE);
  s.r = num(x.r, 0, GRANDE);
  s.nome = String(x.nome ?? '').slice(0, 20);
  for (const [k, j] of Object.entries(x.jogos ?? {}))
    if (/^[a-z]{2,12}$/.test(k) && j)
      s.jogos[k] = {
        l: num(j.l, 1, 3),
        ok: num(j.ok, 0, GRANDE),
        lim: num(j.lim, 0, GRANDE),
        up: num(j.up, 0, 9),
        dn: num(j.dn, 0, 9),
        t: num(j.t, 0, GRANDE),
      };
  for (const [k, a] of Object.entries(x.dias ?? {}))
    if (DATA.test(k) && Array.isArray(a)) s.dias[k] = [...new Set(a.map((i) => num(i, 0, 3)))];
  for (const [k, n] of Object.entries(x.sem ?? {})) if (DATA.test(k)) s.sem[k] = num(n, 0, 3);
  return s;
};
/** Junta dois progressos sem perder nada; um «apagar tudo» mais recente ganha. */
export const junta = (a, b) => {
  if ((a.r || 0) != (b.r || 0)) return (a.r || 0) > (b.r || 0) ? a : b;
  const n = a.t >= b.t ? a : b,
    o = n === a ? b : a,
    m = JSON.parse(JSON.stringify(n));
  for (const k in o.jogos) if (!m.jogos[k] || m.jogos[k].t < o.jogos[k].t) m.jogos[k] = o.jogos[k];
  for (const k in o.dias) m.dias[k] = [...new Set([...(m.dias[k] || []), ...o.dias[k]])];
  for (const k in o.sem) m.sem[k] = Math.max(m.sem[k] || 0, o.sem[k]);
  return m;
};

export let S = novo();
try {
  S = valida(JSON.parse(localStorage.getItem(CHAVE))) ?? S;
} catch {
  /* sem armazenamento: joga-se na mesma */
}
export const guarda = () => {
  S.t = Date.now();
  try {
    localStorage.setItem(CHAVE, JSON.stringify(S));
  } catch {
    /* idem */
  }
};
export const jogo = (id) => (S.jogos[id] ??= { l: 1, ok: 0, lim: 0, up: 0, dn: 0, t: 0 });
export const apaga = () => {
  const nome = S.nome;
  S = novo();
  S.nome = nome;
  S.r = Date.now();
  guarda();
};

export const exporta = (s = S) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))));
export const le = (codigo) => {
  try {
    return valida(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(codigo.trim()), (c) => c.charCodeAt(0)))));
  } catch {
    return null;
  }
};
export const importa = (codigo) => {
  const x = le(codigo);
  if (!x) return false;
  S = junta(S, x);
  guarda();
  return true;
};
