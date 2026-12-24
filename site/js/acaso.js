/** Acaso com semente: a mesma semente dá sempre o mesmo puzzle. */
export const rng = (s) => {
  let h = 1779033703;
  for (const c of s) ((h = Math.imul(h ^ c.charCodeAt(0), 3432918353)), (h = (h << 13) | (h >>> 19)));
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
export const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const pick = (r, a) => a[Math.floor(r() * a.length)];
export const sh = (r, a) => {
  a = [...a];
  for (let i = a.length; i > 1;) {
    const j = Math.floor(r() * i--);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
