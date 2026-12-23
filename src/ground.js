// How ground is made: noise, paths, colours and where trees may stand. Every place uses these.
import * as THREE from 'three'; import { fbm, noise, smooth, lerp, clamp, rng } from './util.js';
export const C = (h) => new THREE.Color(h), n1 = (x, z, s, o = 0) => fbm(x * s + 50 + o, z * s + 50 + o, 3), len = Math.hypot;
export const hills = (h = 26, s = .011, o = 0) => (x, z, r) => { const n = fbm(x * s + 20 + o, z * s + 33 + o, 4); return smooth(72, 190, r) * (n * n * h * 2.6 + h * .1) + smooth(200, 460, r) * n * h * 1.9; };
export const blend = (o, a, b, t) => o.c.copy(a).lerp(b, clamp(t));
export const SOIL = C('#7d6549'), SOIL2 = C('#95795a'), G1 = C('#56713a'), G2 = C('#7e8f46'), G3 = C('#3f5c33'), STONE = C('#8f8b80'), SAND = C('#c9b48c'), SAND2 = C('#a8946f'), WET = C('#6b5d47'), ROCK = C('#77736c'), SNOW = C('#e6ecf6'), SNOW2 = C('#c4d0e4'), BLUE = C('#5b7a8c'), ASH = C('#4d443d'), MUD = C('#5c4a38');
export const path = (x, z, w = 2, bend = 5) => { const c = Math.sin(z * .055 + 1) * bend * smooth(4, 40, Math.abs(z)); return smooth(w + 1.1, w - .4, Math.abs(x - c) + (noise(x * .7, z * .7) - .5) * 1.2); };
export const ring = (r, a, b, n, seed, gap) => { const R = rng(seed), l = []; for (let i = 0; i < n; i++) { const t = R() * 6.283, d = lerp(a, b, Math.sqrt(R())), x = Math.cos(t) * d, z = Math.sin(t) * d; if (gap && gap(x, z)) continue; if (l.some((q) => len(q[0] - x, q[1] - z) < r)) continue; l.push([x, z, R.r(.8, 1.35)]); } return l; };
export const tintHills = (a, b) => (x, z, y, c, r) => { c.lerp(a, smooth(75, 130, r) * .8); c.lerp(b, smooth(8, 34, y) * smooth(80, 140, r) * .8); };
export const grassy = (x, z, o, a = G1, b = G2) => { const n = n1(x, z, .06); blend(o, a, b, n * 1.5 - .25); o.c.lerp(G3, smooth(.55, .8, n1(x, z, .15, 9)) * .5); o.g = .95; };
export const road = (x, z, o, w, bend) => { const p = path(x, z, w, bend); if (p > 0) { o.c.lerp(n1(x, z, .5) > .5 ? SOIL : SOIL2, p); o.g *= 1 - p * 1.15; } return p; };
export const C0 = { a: C('#94813f'), b: C('#b39a50'), c: C('#6d6a3c') }, C1 = { rice: C('#8aa04a'), pale: C('#b5ae9e'), gravel: C('#9d978a') };
