// Renderer, shared light and air for every material, and the film look put on top.
import * as THREE from 'three';
import { fbm, noise, clamp } from './util.js'; import { Judge } from './pace.js';

// ---- values every shader shares
const noiseTex = (() => { const N = 256, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = fbm(x / 32, y / 32, 5, 8) * 255; d[i + 1] = fbm(x / 16 + 40, y / 16 + 9, 4, 16) * 255; d[i + 2] = noise(x / 2, y / 2, 128) * 255; d[i + 3] = fbm(x / 64 + 3, y / 64 + 5, 3, 4) * 255; } const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
const c = (h) => new THREE.Color(h);
export const U = {
  uTime: { value: 0 }, uNoise: { value: noiseTex }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: c('#fff') }, uFogCol: { value: c('#aab') }, uFogSun: { value: c('#fda') }, uFog: { value: new THREE.Vector4(.008, .06, .4, 0) },
  uZen: { value: c('#357') }, uHor: { value: c('#acd') }, uCloud: { value: c('#fff') }, uCloudD: { value: c('#889') }, uSky: { value: new THREE.Vector4(.5, 0, 0, 1) }, uWind: { value: new THREE.Vector4(1, .3, 1, 0) }, uHero: { value: new THREE.Vector3() }, uShade: { value: .4 }, uRim: { value: c('#abc') }, uSnow: { value: 0 }, uWet: { value: 0 }, uFlash: { value: 0 },
};
export const SKY = `
uniform float uTime; uniform sampler2D uNoise; uniform vec3 uSun, uSunCol, uFogCol, uFogSun, uZen, uHor, uCloud, uCloudD; uniform vec4 uFog, uSky; uniform float uFlash;
vec3 haze(vec3 dir) { float s = max(dot(dir, uSun), 0.); return mix(uFogCol, uFogSun, pow(s, 9.) * .7) + uFlash * .25; }
vec3 skyAt(vec3 dir, float disc) {
  float y = max(dir.y, 0.), s = max(dot(dir, uSun), 0.); vec3 col = mix(uHor, uZen, 1. - pow(1. - y, 2.6));
  col += uFogSun * (pow(s, 8.) * .2 + pow(s, 60.) * .4) * (1. - uSky.z);
  if (uSky.y > 0. && y > 0.) { vec2 q = dir.xz / (dir.y + .35) * 3.2; vec4 n = texture2D(uNoise, q * .37); float st = smoothstep(.86, .99, n.b) * smoothstep(.45, .7, texture2D(uNoise, q * 2.3).b); col += st * uSky.y * (.6 + .4 * sin(uTime * 2. + n.r * 60.)) * vec3(.8, .9, 1.1); }
  vec2 p = dir.xz / (y + .16); vec2 w = vec2(uTime * .0035, uTime * .0012); float a = texture2D(uNoise, p * .055 + w).r, b = texture2D(uNoise, p * .19 + w * 2.3).g; float cl = smoothstep(1. - uSky.x, 1. - uSky.x + .3, a * .72 + b * .32) * smoothstep(.015, .16, y);
  float edge = texture2D(uNoise, (p + uSun.xz * .9) * .055 + w).r; vec3 cc = mix(uCloudD, uCloud, clamp(.55 + (a - edge) * 3.2 + b * .3, 0., 1.)); cc += uFogSun * pow(s, 10.) * .8 * (1. - cl * .6);
  if (disc > 0.) { float r = acos(min(dot(dir, uSun), 1.)); float d = smoothstep(uSky.w, uSky.w * .93, r); vec3 face = uSunCol * (uSky.z > .5 ? 1.15 - .35 * smoothstep(.35, .7, texture2D(uNoise, dir.xy * 3.).r) : 5.); col = mix(col, face, d * disc); cl *= 1. - d * .25; }
  col = mix(col, cc, cl * .92); return mix(haze(dir), col, smoothstep(-.02, .2 + uFog.x * 4., dir.y)) + uFlash * .5 * cl;
}`;
const AIR = `
vec3 airOn(vec3 col, vec3 wp) { vec3 v = wp - cameraPosition; float d = length(v); vec3 dir = v / d; float low = exp(-max(wp.y - uFog.w, 0.) * uFog.y); float f = 1. - exp(-d * uFog.x * mix(uFog.z, 1., low)); return mix(col, haze(dir), clamp(f, 0., 1.)); }`;
// Every lit material goes through here: wind, drifting cloud shadows, rim light and air.
export function patch(mat, o = {}) {
  mat.fog = false; const u = o.uniforms || {};
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime; uniform vec4 uWind; uniform vec3 uHero; uniform sampler2D uNoise;
vec3 gust(vec3 w) { float n = texture2D(uNoise, w.xz * .018 - uWind.xy * uTime * .055).r, m = texture2D(uNoise, w.xz * .09 - uWind.xy * uTime * .16).g; float k = (n * 1.7 - .55 + (m - .5) * .55) * uWind.z; return vec3(uWind.x * k, -abs(k) * .22, uWind.y * k); }\n${o.vpars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <project_vertex>', `${o.late || ''}\nvec4 wpp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwpp = instanceMatrix * wpp;\n#endif\nwpp = modelMatrix * wpp; ${o.world || ''} vWP = wpp.xyz; vec4 mvPosition = viewMatrix * wpp; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', '#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0\nvec4 worldPosition = vec4(vWP, 1.);\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; ${SKY}${AIR}\nuniform float uShade, uSnow, uWet; uniform vec3 uRim; ${o.fpars || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.snow ? `if (uSnow > 0.) { vec3 sn = inverseTransformDirection(normal, viewMatrix); float k = smoothstep(.25, .7, sn.y + (texture2D(uNoise, vWP.xz * .11).g - .5) * .5) * uSnow * ${o.snow.toFixed(2)}; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .84, .94), k); } diffuseColor.rgb *= 1. - uWet * .3;` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.color || ''}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough || ''}`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${o.metal || ''}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${o.emit || ''}`)
      .replace('#include <opaque_fragment>', `float cs = smoothstep(.32, .68, texture2D(uNoise, vWP.xz * .0065 + uTime * .006 * vec2(1., .4)).r); outgoingLight *= mix(1. - uShade, 1.08, cs); ${o.lit || ''}
${o.rim ? `{ vec3 vd = normalize(cameraPosition - vWP); vec3 wn = inverseTransformDirection(normal, viewMatrix); float r = pow(1. - max(dot(vd, wn), 0.), 3.); outgoingLight += r * uRim * ${o.rim.toFixed(2)} * (.45 + .55 * max(wn.y, 0.)) * (.4 + diffuseColor.rgb); outgoingLight += pow(max(dot(-vd, uSun), 0.), 4.) * r * uSunCol * ${(o.rim * .5).toFixed(2)}; }` : ''}
outgoingLight = airOn(outgoingLight, vWP);\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => o.key || JSON.stringify([o.vert, o.world, o.color, o.rim, o.lit, o.late, o.emit]); return mat;
}
export const lambert = (p = {}, o = {}) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, ...p }), o);
// shadows of things that sway use the same movement
export function depthMat(o = {}, p = {}) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, ...p }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U, o.uniforms || {}); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; uniform vec4 uWind; uniform vec3 uHero; uniform sampler2D uNoise;\nvec3 gust(vec3 w) { float n = texture2D(uNoise, w.xz * .018 - uWind.xy * uTime * .055).r, m = texture2D(uNoise, w.xz * .09 - uWind.xy * uTime * .16).g; float k = (n * 1.7 - .55 + (m - .5) * .55) * uWind.z; return vec3(uWind.x * k, -abs(k) * .22, uWind.y * k); }\n${o.vpars || ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`).replace('#include <project_vertex>', `${o.late || ''}\nvec4 wpp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwpp = instanceMatrix * wpp;\n#endif\nwpp = modelMatrix * wpp; ${o.world || ''} vec4 mvPosition = viewMatrix * wpp; gl_Position = projectionMatrix * mvPosition;`); }; m.customProgramCacheKey = () => 'd' + JSON.stringify([o.vert, o.world, o.late]); return m; }

// ---- the film look
const FS = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: `varying vec2 vUv; ${frag}`, uniforms, depthTest: false, depthWrite: false });
const V2 = () => ({ value: new THREE.Vector2() }), T = () => ({ value: null }), F = (v) => ({ value: v }), C = (h) => ({ value: c(h) });
export const LEVELS = [{ px: 1, msaa: 0, shadow: 1024, grass: .35, name: 'Light' }, { px: 1.35, msaa: 4, shadow: 1536, grass: .65, name: 'Balanced' }, { px: 1.8, msaa: 4, shadow: 2048, grass: 1, name: 'Beautiful' }];
export class Film {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false })); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping; r.setPixelRatio(1);
    this.level = 1; this.scale = 1; this.auto = true; this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))); this.quad.frustumCulled = false; this.cam = new THREE.OrthographicCamera();
    this.down = pass('uniform sampler2D t; uniform vec2 px; uniform float cut; void main() { vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.); c += min(texture2D(t, vUv + o * px).rgb, 12.); } c *= .25; float l = max(c.r, max(c.g, c.b)); c *= cut > 0. ? smoothstep(cut, cut * 2.2, l) : 1.; gl_FragColor = vec4(c, 1.); }', { t: T(), px: V2(), cut: F(0) });
    this.up = pass('uniform sampler2D t, u; uniform vec2 px; uniform float k; void main() { vec3 c = texture2D(t, vUv).rgb * 4.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1. : 1., (i == 0 || i == 2) ? -1. : 1.); c += texture2D(t, vUv + o * px).rgb * 2.; c += texture2D(t, vUv + vec2(o.x * (i < 2 ? 1. : 0.) * 1.8 + (i == 3 ? 1.8 : 0.), (i > 0 ? o.y : 0.) * 1.4) * px).rgb; } gl_FragColor = vec4(texture2D(u, vUv).rgb + c / 16. * k, 1.); }', { t: T(), u: T(), px: V2(), k: F(1) });
    this.rays = pass('uniform sampler2D t; uniform vec2 sun; uniform float pw; void main() { vec2 d = (sun - vUv) / 18.; vec2 p = vUv + d * fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.2))) * 43758.5); vec3 c = vec3(0.); float w = 1.; for (int i = 0; i < 16; i++) { c += min(texture2D(t, p).rgb, 1.6) * w; w *= .93; p += d; } gl_FragColor = vec4(c / 11. * pw, 1.); }', { t: T(), sun: V2(), pw: F(0) });
    this.mix = pass(`uniform sampler2D t, b, g; uniform vec3 lo, hi; uniform vec4 gr, fx; uniform float time, bloom, blurry, red; uniform vec2 mid, px;
vec3 film(vec3 x) { x *= .72; return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() { vec2 q = vUv - .5; vec2 uv = vUv; vec3 c = texture2D(t, uv).rgb;
  if (fx.w > .001) { vec2 d = (uv - mid) * fx.w * .06; c = c * .34 + texture2D(t, uv - d).rgb * .26 + texture2D(t, uv - d * 2.).rgb * .22 + texture2D(t, uv - d * 3.).rgb * .18; }
  if (blurry > .001) { vec3 s = vec3(0.); for (int i = 0; i < 8; i++) { float a = float(i) * .785; s += texture2D(b, uv + vec2(cos(a), sin(a)) * px * 3.).rgb; } }
  c += texture2D(b, uv).rgb * bloom + texture2D(g, uv).rgb; c *= gr.x; c = film(c); float l = dot(c, vec3(.25, .62, .13)); c += (1. - smoothstep(0., .55, l)) * lo * .14; c = mix(c, c * hi, smoothstep(.25, 1., l)); c = mix(vec3(dot(c, vec3(.25, .62, .13))), c, gr.y * mix(.72, .97, smoothstep(0., .3, l)) * (1. - fx.y * .75)); c = mix(vec3(.42), c, gr.z + fx.y * .12);
  if (red > .001) { float r = dot(c, vec3(.3, .58, .12)); r = r * r * (2.6 - 1.6 * r); vec3 k = mix(vec3(.012, 0., .003), vec3(.82, .035, .018), smoothstep(.0, .55, r)) + smoothstep(.5, 1., r) * vec3(.5, .5, .36); c = mix(c, k, red * .93); } float vg = dot(q, q); c *= 1. - vg * (.75 + fx.y * .8); c = mix(c, vec3(.42, .03, .02) * (l + .15), smoothstep(.12, .55, vg) * fx.x); c += fx.z; c = pow(max(c, 0.), vec3(1. / 2.2)); c += (fract(sin(dot(gl_FragCoord.xy + time, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .022; gl_FragColor = vec4(c, 1.); }`,
      { t: T(), b: T(), g: T(), lo: C('#000'), hi: C('#fff'), gr: { value: new THREE.Vector4(1, 1.08, 1.06, 0) }, fx: { value: new THREE.Vector4(0, 0, 0, 0) }, time: F(0), bloom: F(.5), blurry: F(0), red: F(0), mid: { value: new THREE.Vector2(.5, .5) }, px: V2() });
    this.sunP = new THREE.Vector3(); this.resize();
  }
  get grade() { return this.mix.uniforms; }
  setLevel(l) { if (l !== this.level && !this.trial) { this.scale = 1; this.judge.reset(); this.work = 0; } this.trial = false; this.level = l; this.resize(); }
  resize() {
    const L = LEVELS[this.level], W = innerWidth, H = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, L.px * (W < 1000 ? 1.25 : 1)), k = dpr * this.scale, w = Math.max(2, Math.round(W * k)), h = Math.max(2, Math.round(H * k)); if (w === this.w && h === this.h && this.msaa === L.msaa) return; this.w = w; this.h = h; this.msaa = L.msaa;
    this.r.setSize(w, h, false); this.main?.dispose(); this.pyr?.forEach((p) => p.dispose()); this.pyrU?.forEach((p) => p.dispose()); this.ray?.dispose(); const o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }; const R = (n) => new THREE.WebGLRenderTarget(Math.max(2, w >> n), Math.max(2, h >> n), o);
    this.main = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples: L.msaa }); this.pyr = [2, 3, 4, 5].map(R); this.pyrU = [2, 3, 4].map(R); this.ray = R(2);
  }
  draw(mat, to) { this.quad.material = mat; this.r.setRenderTarget(to); this.r.render(this.quad, this.cam); }
  render(scene, camera, time) {
    const r = this.r, done = this.timing ? this.timed() : null; r.info.reset(); r.setRenderTarget(this.main); r.clear(); r.render(scene, camera); this.calls = r.info.render.calls; this.tris = r.info.render.triangles; r.autoClear = false; r.shadowMap.autoUpdate = false;
    const d = this.down.uniforms; let src = this.main; this.pyr.forEach((p, i) => { d.t.value = src.texture; d.px.value.set(1 / src.width, 1 / src.height); d.cut.value = i ? 0 : .95; this.draw(this.down, p); src = p; });
    const s = this.sunP.copy(U.uSun.value).multiplyScalar(500).add(camera.position).project(camera), on = s.z < 1 ? clamp(1.5 - Math.max(Math.abs(s.x), Math.abs(s.y))) : 0, y = this.rays.uniforms; y.pw.value = on * (this.rayPower ?? .5); y.t.value = this.pyr[1].texture; y.sun.value.set(s.x * .5 + .5, s.y * .5 + .5); this.draw(this.rays, this.ray);
    const q = this.up.uniforms; let lo = this.pyr[3]; for (let i = 2; i >= 0; i--) { q.t.value = lo.texture; q.u.value = this.pyr[i].texture; q.px.value.set(1 / lo.width, 1 / lo.height); this.draw(this.up, this.pyrU[i]); lo = this.pyrU[i]; }
    const m = this.mix.uniforms; m.t.value = this.main.texture; m.b.value = this.pyrU[0].texture; m.g.value = this.ray.texture; m.time.value = time % 10; m.px.value.set(1 / this.pyrU[0].width, 1 / this.pyrU[0].height); this.draw(this.mix, null); done?.(); r.autoClear = true; r.shadowMap.autoUpdate = true;
  }
  // Keeps it smooth: when frames run late the picture gets a little softer, never slower.
  // How to tell a slow machine from a frame limiter: see Judge in pace.js. Returns -1 or 1 when the quality level should change.
  judge = new Judge(); pace(ms, limit, canDrop) { if (!this.auto) return 0; const a = this.judge.step(ms, this.scale, limit, this.work, canDrop); if (!a) return 0; if (a.scale || a.level) { this.scale = a.scale ?? this.scale; this.trial = !!a.level && !!(this.judge.from || a.level > 0); if (!a.level) this.resize(); } return a.level ?? 0; }
  // graphics time in ms of every picture: `chips` are the ones done since the last look, `work` the average. Only asked for in the desktop app, where the answer can be trusted.
  work = 0; chips = []; asked = []; timed() {
    const gl = this.r.getContext(), x = (this.tq ??= gl.getExtension('EXT_disjoint_timer_query_webgl2') ?? 0), A = this.asked; if (!x) return null;
    while (A.length && (gl.getQueryParameter(A[0].q, gl.QUERY_RESULT_AVAILABLE) || performance.now() - A[0].t > 2000)) { const { q, t } = A.shift(), old = performance.now() - t > 2000, ms = old ? 0 : gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; if (old) this.work = 0; if (!gl.getParameter(x.GPU_DISJOINT_EXT) && ms > .2 && ms < 500) { this.chips.push(ms); if (this.chips.length > 24) this.chips.shift(); this.work = this.work ? this.work * .95 + ms * .05 : ms; } gl.deleteQuery(q); }
    if (A.length > 7) return null; const q = gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT, q); return () => { gl.endQuery(x.TIME_ELAPSED_EXT); A.push({ q, t: performance.now() }); };
  }
}
