// The war around the field you fight on: two armies, their flags, fire arrows, smoke and blasts. All of it moves on the graphics card.
import * as THREE from 'three'; import { U, lambert } from './gfx.js'; import { Mold } from './mold.js'; import { rng, TAU } from './util.js';
const MEN = 340, FLAGS = 46, ARROWS = 150, PUFFS = 150, EMBERS = 130, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = (x, y, z) => new THREE.Vector3(x, y, z);
const quad = (n) => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n; return g; };
const attr = (g, n, a, k) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k));

// ---- a soldier in about a hundred triangles. aP = [part, how much of the army's colour]; part 1 and 2 legs, 3 the weapon arm
function soldier() {
  const m = new Mold(9), P = []; m.vary = .03; const part = (k, t, fn) => { fn(); while (P.length < m.p.length / 3 * 2) P.push(k, t); };
  part(1, 0, () => m.box(.19, .86, .22, -.13, 0, 0, '#3a322c')); part(2, 0, () => m.box(.19, .86, .22, .13, 0, 0, '#3a322c'));
  part(0, 1, () => { m.box(.56, .36, .38, 0, .62, 0, '#d8d0c4', 0, .8); m.box(.5, .56, .32, 0, .94, 0, '#ffffff', 0, .92); }); part(0, 0, () => m.box(.2, .24, .2, 0, 1.5, 0, '#c99b77'));
  part(0, .35, () => m.post([[1.66, .29], [1.76, .19], [1.96, .02]], 7, '#8d8478')); part(3, 1, () => { m.box(.15, .15, .5, .32, 1.28, .2, '#f4ecdf'); });
  part(3, 0, () => { m.beam(V(.32, 1.34, .34), V(.32, 3.05, .62), .03, '#6a4e38', 4); m.beam(V(.32, 3.05, .62), V(.32, 3.42, .68), .065, '#dfe6ee', 4, .004); });
  const g = m.geo(); g.setAttribute('aP', new THREE.Float32BufferAttribute(P, 2)); return g;
}
// aS = [phase, army, pace, fighting or marching]
const CLOTH = 'mix(vec3(.05, .13, .3), vec3(.42, .06, .035), aS.y)';
const menMat = () => lambert({}, { key: 'men', vpars: 'attribute vec2 aP; attribute vec4 aS; vec3 rx(vec3 p, float y, float z, float a) { float c = cos(a), s = sin(a); p.y -= y; p.z -= z; return vec3(p.x, p.y * c - p.z * s + y, p.y * s + p.z * c + z); }',
  vert: `float ph = aS.x * 6.283, tt = uTime * aS.z, sw = pow(.5 + .5 * sin(tt * 2.3 + ph), 4.), wk = sin(tt * 6. + ph);
if (aP.x > 2.5) transformed = rx(transformed, 1.34, 0., mix(.12 + .06 * wk, mix(-.55, 1.45, sw), aS.w)); else if (aP.x > .5) transformed = rx(transformed, .86, 0., wk * mix(.6, .32, aS.w) * (aP.x > 1.5 ? 1. : -1.));
transformed.z += aS.w * (sw * .7 + .45 * sin(tt * .7 + ph * 2.)); transformed.x += aS.w * .4 * sin(tt * .53 + ph * 3.); transformed.y += abs(wk) * .06; vColor.rgb = mix(vColor.rgb, vColor.rgb * ${CLOTH} * 1.5, aP.y);` });

// ---- tall flags on poles
function flag() { const m = new Mold(4), P = []; m.vary = .02; m.beam(V(0, 0, 0), V(0, 5.6, 0), .045, '#3b2c22', 5); m.beam(V(0, 5.45, 0), V(.95, 5.45, 0), .03, '#3b2c22', 4); while (P.length < m.p.length / 3 * 2) P.push(0, 0); m.sheet(4, 10, (u, v, o) => { P.push(v, 1); return o.set(.06 + u * .86, 5.4 - v * 3.7, 0); }, (u, v) => (v > .1 && v < .2) || v > .93 ? '#e6cf9a' : '#ffffff'); while (P.length < m.p.length / 3 * 2) P.push(0, 0); const g = m.geo(); g.setAttribute('aP', new THREE.Float32BufferAttribute(P.slice(0, m.p.length / 3 * 2), 2)); return g; }
const flagMat = () => lambert({ side: THREE.DoubleSide }, { key: 'warflag', vpars: 'attribute vec2 aP; attribute vec4 aS;', vert: `float ph = aS.x * 6.283; transformed.z += aP.y * sin(aP.x * 6. + transformed.x * 3. - uTime * (4. + uWind.z) + ph) * (.06 + .2 * aP.x) * (.5 + .5 * uWind.z); transformed.x += aP.y * aP.x * aP.x * .35 * uWind.z; transformed.x += sin(uTime * 1.1 + ph) * transformed.y * .012; vColor.rgb = mix(vColor.rgb, vColor.rgb * ${CLOTH} * 1.9, aP.y);` });

// ---- volleys of burning arrows. aA from, aE to, aB = [phase, seconds between, height, size]
const arrowMat = () => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `attribute vec3 aA, aE; attribute vec4 aB; uniform float uTime; varying vec2 q; varying float vF; void main() { q = position.xy; float k = fract(uTime / aB.y + aB.x) * 2.6; vF = step(k, 1.) * smoothstep(0., .06, k); vec3 p = mix(aA, aE, k); p.y += 4. * aB.z * k * (1. - k); vec3 d = aE - aA; d.y += 4. * aB.z * (1. - 2. * k); d = normalize(d); vec4 c = viewMatrix * vec4(p, 1.); vec2 e = (viewMatrix * vec4(d, 0.)).xy; e /= length(e) + .001; float w = max(.05, -c.z * .0016) * aB.w; c.xy += e * (position.y - .6) * 1.5 * aB.w + vec2(-e.y, e.x) * position.x * w; gl_Position = projectionMatrix * c; if (vF < .01) gl_Position = vec4(2., 2., 2., 1.); }`,
  fragmentShader: 'varying vec2 q; varying float vF; void main() { float h = q.y * .5 + .5; float a = (1. - abs(q.x)) * h * h * vF; gl_FragColor = vec4(mix(vec3(1.6, .32, .05), vec3(4., 2.1, .8), h * h) * a, 1.); }' });

// ---- smoke that climbs, and blasts that throw earth. aA place, aB = [phase, seconds, size, 0 smoke or 1 blast], aC = [seed, seed, height, lean]
const puffMat = () => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uWind: U.uWind, uFogCol: U.uFogCol, uNoise: U.uNoise }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  vertexShader: `attribute vec3 aA; attribute vec4 aB, aC; uniform float uTime; uniform vec4 uWind; varying vec2 q; varying vec4 vC; varying float vS; void main() { q = position.xy; vS = aC.x; float k = fract(uTime / aB.y + aB.x), s, a, hot; vec3 p = aA; float an = aC.x * 6.283;
if (aB.w < .5) { p.y += k * aC.z; p.xz += uWind.xy * k * k * aC.z * .55 * (.4 + .5 * uWind.z); p.xz += vec2(cos(an), sin(an)) * (.5 + k * 3.); s = aB.z * (.35 + 1.5 * k); a = smoothstep(0., .08, k) * smoothstep(1., .45, k) * .5; hot = smoothstep(.16, 0., k); }
else { float t = k * aB.y; float g = 1. - exp(-t * 3.4); p.y += g * aC.z * aC.y - t * t * .25; p.xz += vec2(cos(an), sin(an)) * g * aB.z * .8; s = aB.z * (.3 + .9 * g); a = smoothstep(0., .03, t) * smoothstep(2.6, .5, t); hot = smoothstep(.5, 0., t); }
vC = vec4(hot, a, k, aB.w); vec4 c = viewMatrix * vec4(p, 1.); float ca = cos(an + k), sa = sin(an + k); c.xy += vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca) * s; gl_Position = projectionMatrix * c; if (a < .004) gl_Position = vec4(2., 2., 2., 1.); }`,
  fragmentShader: 'uniform vec3 uFogCol; uniform sampler2D uNoise; varying vec2 q; varying vec4 vC; varying float vS; void main() { float r = length(q), n = texture2D(uNoise, q * .16 + vS * 7.).r; float a = smoothstep(1., .25, r + (n - .5) * .9) * vC.y; if (a < .004) discard; vec3 c = mix(vec3(.045, .04, .042), uFogCol, .3 + .25 * n); vec3 f = vec3(3.2, 1.05, .22) * vC.x * (1.3 - r); gl_FragColor = vec4(c * a + f * a, a * (1. - vC.x * .6)); }' });

// ---- embers on the wind, always near the eye
const emberMat = () => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uWind: U.uWind }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute vec4 aB; uniform float uTime; uniform vec4 uWind; varying vec2 q; varying float vA; void main() { q = position.xy; vec3 S = vec3(30., 12., 30.), c = cameraPosition, o = aB.xyz * S; float t = uTime; o.y += t * (.5 + aB.w); o.xz += uWind.xy * uWind.z * t * (1.2 + aB.w * 1.4) + vec2(sin(t * 1.4 + aB.w * 40.), cos(t * 1.7 + aB.w * 31.)) * .6; vec3 p = mod(o - c + S * .5, S) - S * .5 + c; vec4 v = viewMatrix * vec4(p, 1.); vA = smoothstep(1.2, 4., -v.z) * smoothstep(15., 9., length(p - c)) * (.45 + .55 * sin(t * (3. + aB.w * 5.) + aB.x * 50.)); v.xy += position.xy * (.012 + .02 * aB.w); gl_Position = projectionMatrix * v; }`,
  fragmentShader: 'varying vec2 q; varying float vA; void main() { float a = smoothstep(1., .1, length(q)) * max(vA, 0.); gl_FragColor = vec4(vec3(4.2, 1.35, .28) * a, 1.); }' });

export class War {
  constructor(scene, land) {
    this.land = land; const inst = (g, m, n) => { const e = new THREE.InstancedMesh(g, m, n); e.frustumCulled = false; e.count = 0; e.castShadow = e.receiveShadow = false; e.s = new Float32Array(n * 4); attr(g, 'aS', e.s, 4); scene.add(e); return e; }; this.men = inst(soldier(), menMat(), MEN); this.flags = inst(flag(), flagMat(), FLAGS);
    const cloud = (n, m, order, A) => { const g = quad(0), e = new THREE.Mesh(g, m); for (const [k, w] of A) attr(g, k, new Float32Array(n * w), w); e.frustumCulled = false; e.renderOrder = order; scene.add(e); return e; };
    this.arrows = cloud(ARROWS, arrowMat(), 17, [['aA', 3], ['aE', 3], ['aB', 4]]); this.puffs = cloud(PUFFS, puffMat(), 9, [['aA', 3], ['aB', 4], ['aC', 4]]); this.embers = cloud(EMBERS, emberMat(), 16, [['aB', 4]]); const e = this.embers.geometry.attributes.aB.array, r = rng(8); for (let i = 0; i < e.length; i++) e[i] = r(); this.q = 1;
  }
  quality(k) { this.q = .45 + k * .55; this.fit(); }
  fit() { const n = this.n; if (!n) return; for (const e of [this.men, this.flags, this.arrows, this.puffs, this.embers]) e.visible = !!(n.men || n.puffs); this.men.count = Math.floor(n.men * this.q); this.flags.count = n.flags; this.arrows.geometry.instanceCount = Math.floor(n.arrows * this.q); this.puffs.geometry.instanceCount = n.puffs; this.embers.geometry.instanceCount = n.wet ? 0 : Math.floor(EMBERS * this.q); }
  set(place, seed) {
    const r = rng(seed * 7 + 5), L = this.land, d = place.def, home = place.key === 'home', sea = !!d.noland, wet = d.water && !sea ? d.water.y - .25 : -99, n = (this.n = { men: 0, flags: 0, arrows: 0, puffs: 0, wet: sea || home }), R0 = (place.radius ?? 20) + 11; if (home) return this.fit(); // the war has not come to your own hill
    const men = d.men, dry = (x, z) => (!men || men(x, z)) && Math.abs(x) < 70 && Math.abs(z) < 70 && L.h(x, z) > wet, man = [], flg = []; const put = (x, z, yaw, army, pace, fight, s = 1) => { if (dry(x, z)) man.push([x, z, yaw, army, pace, fight, s]); }, pole = (x, z, army) => { if (dry(x, z)) flg.push([x, z, army]); };
    if (!sea) {
      // where the lines have met: pairs of men along an uneven front ahead of you and round the sides
      for (let k = 0; k < 11; k++) { const a = Math.PI + (k / 10 - .5) * 4.2 + r.r(-.1, .1), D = R0 + r.r(0, 15), cx = Math.sin(a) * D, cz = Math.cos(a) * D, f = r.r(0, TAU); for (let i = 0; i < 13; i++) { const x = cx + r.r(-7, 7), z = cz + r.r(-4.5, 4.500), y = f + r.r(-.5, .5), g = .95; put(x - Math.sin(y) * g, z - Math.cos(y) * g, y, 0, r.r(.8, 1.35), 1); put(x + Math.sin(y) * g, z + Math.cos(y) * g, y + Math.PI, 1, r.r(.8, 1.35), 1); } pole(cx + r.r(-4, 4), cz + 3, 0); pole(cx + r.r(-4, 4), cz - 3, 1); }
      // more of them coming, in blocks
      for (let k = 0; k < 5; k++) { const a = Math.PI + (k / 4 - .5) * 2 + r.r(-.12, .12), D = R0 + r.r(20, 27), cx = Math.sin(a) * D, cz = Math.cos(a) * D, y = Math.atan2(-cx, -cz), s = Math.sin(y), c = Math.cos(y); for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const u = (i - 2.5) * 1.25 + r.r(-.15, .15), v = j * -1.5 + r.r(-.2, .2); put(cx + c * u + s * v, cz - s * u + c * v, y, 1, r.r(.95, 1.1), 0); } pole(cx + c * 4.4, cz - s * 4.4, 1); pole(cx - c * 4.4, cz + s * 4.4, 1); }
    }
    r.mix(man).slice(0, MEN).forEach(([x, z, y, a, p, f, s], i) => { this.men.setMatrixAt(i, M4.compose(V(x, L.h(x, z) - .05, z), Q.setFromAxisAngle(UP, y), V(s, s, s))); this.men.s.set([r(), a, p, f], i * 4); n.men = i + 1; });
    flg.slice(0, FLAGS).forEach(([x, z, a], i) => { this.flags.setMatrixAt(i, M4.compose(V(x, L.h(x, z) - .1, z), Q.setFromAxisAngle(UP, r.r(-.5, .5)), V(1, r.r(.9, 1.2), 1))); this.flags.s.set([r(), a, 1, 0], i * 4); n.flags = i + 1; });
    for (const e of [this.men, this.flags]) { e.instanceMatrix.needsUpdate = true; e.geometry.attributes.aS.needsUpdate = true; }
    const g = (x, z) => (sea || Math.abs(x) > 70 || Math.abs(z) > 70 ? (d.water?.y ?? 0) : Math.max(L.h(x, z), wet)), A = this.arrows.geometry.attributes, P = this.puffs.geometry.attributes;
    // six companies of archers loosing over the field
    for (let k = 0; k < 6; k++) { const s = k % 2 ? 1 : -1, x0 = s * r.r(44, 62), z0 = r.r(-58, -22), x1 = -s * r.r(16, 46), z1 = r.r(-62, -R0 + 2), ph = r(), T = r.r(8, 13), H = r.r(15, 25); for (let i = 0; i < 25; i++) { const j = n.arrows++, a = x0 + r.r(-7, 7), b = z0 + r.r(-5, 5), c = x1 + r.r(-10, 10), e = z1 + r.r(-7, 7); A.aA.array.set([a, g(a, b) + 1.5, b], j * 3); A.aE.array.set([c, g(c, e), e], j * 3); A.aB.array.set([ph + r.r(0, .035), T, H * r.r(.9, 1.1), r.r(.8, 1.2)], j * 4); } }
    const puff = (x, y, z, ph, T, s, kind, h) => { if (n.puffs >= PUFFS) return; const j = n.puffs++; P.aA.array.set([x, y, z], j * 3); P.aB.array.set([ph, T, s, kind], j * 4); P.aC.array.set([r(), r.r(.3, 1), h, 0], j * 4); };
    for (let k = 0; k < 7; k++) { const a = Math.PI + (k / 6 - .5) * 3.4 + r.r(-.12, .12), D = R0 + r.r(14, 34), x = Math.sin(a) * D, z = Math.cos(a) * D, h = r.r(24, 40), T = r.r(15, 21), s = r.r(3, 4.6); for (let i = 0; i < 12; i++) puff(x, g(x, z), z, i / 12 + r.r(-.03, .03), T, s, 0, h); }
    for (let k = 0; k < 7; k++) { const a = Math.PI + r.r(-1.5, 1.5), D = R0 + r.r(5, 28), x = Math.sin(a) * D, z = Math.cos(a) * D, ph = r(), T = r.r(9, 17), y = g(x, z); for (let i = 0; i < 9; i++) puff(x, y + .3, z, ph, T, r.r(1.1, 2), 1, r.r(3, 7)); }
    for (const e of [...Object.values(A), ...Object.values(P)]) e.needsUpdate = true; this.fit();
  }
}
// what a battle leaves on the ground: arrows, broken spears, shields, planted swords
export function wreck(m, L, r, R, clear) {
  const spot = (a, b) => { for (let i = 0; i < 8; i++) { const t = r() * TAU, d = r.r(a, b), x = Math.sin(t) * d, z = Math.cos(t) * d; if (!clear(x, z)) return [x, L.h(x, z), z]; } return [0, -50, 0]; };
  for (let i = 0; i < 46; i++) { const [x, y, z] = spot(3, R + 7), a = r.r(-.5, .5), b = r.r(-.5, .5), t = V(x + a * .7, y + .62, z + b * .7); m.beam(V(x, y - .05, z), t, .014, '#6b4a30', 3); m.beam(V(x + a * .5, y + .44, z + b * .5), t, .05, i % 3 ? '#e8e0d0' : '#b8402c', 3, .03); }
  for (let i = 0; i < 9; i++) { const [x, y, z] = spot(5, R + 5), a = r() * TAU, l = r.r(.9, 1.7), k = r.r(.25, .8); m.beam(V(x, y - .1, z), V(x + Math.sin(a) * l * k, y + l, z + Math.cos(a) * l * k), .026, '#5d4432', 5); }
  for (let i = 0; i < 7; i++) { const [x, y, z] = spot(5, R + 4); m.push(x, y + .07, z, r() * TAU, 1, r.r(-.3, .3), r.r(-.3, .3)); m.cyl(.44, .05, 0, 0, 0, i % 2 ? '#6d2f24' : '#77593c', 12, .4); m.cyl(.13, .1, 0, .04, 0, '#b08a45', 8, .06); m.pop(); }
  for (let i = 0; i < 6; i++) { const [x, y, z] = spot(4, R + 3); m.push(x, y - .12, z, r() * TAU, 1, r.r(-.3, .3), r.r(-.2, .2)); m.box(.012, .72, .036, 0, 0, 0, '#cfd8e2'); m.cyl(.055, .02, 0, .72, 0, '#4d3b24', 8); m.box(.028, .26, .036, 0, .74, 0, '#23262f'); m.pop(); }
}
