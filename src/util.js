// Small maths helpers and a seeded random generator, so a day can be replayed exactly.
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const turn = (a, b, max) => a + clamp(wrap(b - a), -max, max);
export const rng = (seed) => { let s = seed >>> 0 || 1; const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.i = (n) => Math.floor(f() * n); f.pick = (l) => l[Math.floor(f() * l.length)]; f.mix = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return f; };
const P = (() => { const r = rng(77), p = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = r.i(i + 1); [p[i], p[j]] = [p[j], p[i]]; } return Uint8Array.from([...p, ...p]); })();
// value noise, 0 to 1; `per` makes it repeat
export function noise(x, y, per = 256) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, m = (k) => ((k % per) + per) % per, h = (a, b) => P[P[m(a) & 255] + (m(b) & 255)] / 255, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(h(xi, yi), h(xi + 1, yi), s), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), s), t); }
export const fbm = (x, y, o = 4, per = 256) => { let a = .5, s = 0, n = 0; for (let i = 0; i < o; i++) { s += a * noise(x, y, per); n += a; x *= 2; y *= 2; per *= 2; a *= .5; } return s / n; };
