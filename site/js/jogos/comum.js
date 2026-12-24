import { sh } from '../acaso.js';
/** Peças comuns aos jogos de escolha múltipla. */
export const it = (h, q) => `<div class="it${q ? ' q' : ''}">${q ? '?' : h}</div>`;
export const ops = (r, ans, pool, n) => {
  const u = [...new Set(pool)].filter((x) => x !== ans);
  const o = sh(r, [ans, ...sh(r, u).slice(0, n - 1)]);
  return { o, a: o.indexOf(ans) };
};
export const numOps = (r, a, ex = []) => {
  const s = new Set(ex.filter((x) => x > 0 && x !== a));
  for (let d = 1; s.size < 5; d++) {
    s.add(a + d);
    if (a - d > 0) s.add(a - d);
  }
  return ops(r, a, [...s].slice(0, 5), 4);
};
