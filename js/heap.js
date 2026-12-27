import * as THREE from 'three';
import { HEAP, POS, seen, TOTAL } from './data.js';
import { plateGeo, plateMat, PR, PITCH } from './plates.js';
import { Geo } from './geo.js';
import { clamp, ss, seeded, TAU, lerp } from './util.js';
// 盤子山。高度是一張 144×144 的表：處理器算高度（走路、判斷有沒有碰到用同一份），顯示卡讀這張表擺盤子。
// 每個盤子的水平位置固定，只有高低跟著表變；表裡沒有高度的地方盤子就縮成 0。
const N = 144, X0 = -43, Z0 = -80, S = 86, CELL = S / N;
// 埋著東西的小丘：挖到之後塌掉
export const SITES = [['carwash', 8.5, 5.6], ['fire', 7.6, 4.6], ['pool', 7, 3.4]];
export class Heap {
  constructor(scene, art, r) {
    this.v = 1; this.goal = 1; this.k = {}; for (const [id] of SITES) this.k[id] = 0; this.H = new Float32Array(N * N); this.dig = new Float32Array(N * N); this.mask = new Float32Array(N * N); this.data = new Uint16Array(N * N * 2); this.row = 0; this.all = 0; this.hot = 1;
    const t = (this.tex = new THREE.DataTexture(this.data, N, N, THREE.RGFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    this.uni = { uH: { value: t }, uHB: { value: new THREE.Vector4(X0, Z0, 1 / S, CELL) } }; this.full(1); this.build(scene, art, r);
  }
  // 山的外形
  shape(x, z, v = this.v) {
    const R = HEAP.R * Math.pow(v, 0.42), H = HEAP.H * Math.pow(v, 0.5), cz = HEAP.z + (HEAP.R - R) * 0.5, dx = x - HEAP.x, dz = z - cz, a = Math.atan2(dz, dx), rr = R * (1 + 0.06 * Math.sin(a * 3 + 1.2) + 0.04 * Math.sin(a * 5 + 0.4)); let h = 0; const d = Math.hypot(dx, dz) / Math.max(0.01, rr);
    if (d < 1) { const k = 1 - d; h = H * (0.62 * Math.pow(k, 0.86) + 0.38 * k * k * (3 - 2 * k)); h *= 1 + 0.07 * Math.sin(x * 0.42 + 1) * Math.cos(z * 0.37) + 0.05 * Math.sin(x * 0.9 - z * 0.7); } else h = Math.max(-1.2, (1 - d) * rr * 0.8);
    for (const [id, r, mh] of SITES) { const p = POS[id], q = Math.hypot(x - p.x, z - p.z), u = this.k[id]; if (u < 1 && q < r + 2) { const k = 1 - q / r, m = k > 0 ? mh * (1 - u) * (0.6 * Math.pow(k, 0.7) + 0.4 * k * k * (3 - 2 * k)) : k * r * 0.8; h = Math.max(h, m) + (h > 0 && m > 0 ? Math.min(h, m) * 0.25 : 0); } if (u > 0 && q < r) h = lerp(h, Math.min(h, -0.8), u * (1 - ss(r * 0.72, r, q))); }
    if (this.wal) { h = -1; } return h;
  }
  _cell(i, j) { const c = j * N + i, x = X0 + (i + 0.5) * CELL, z = Z0 + (j + 0.5) * CELL, h = (this.H[c] = this.shape(x, z)), y = h > 0 ? h - Math.min(this.dig[c], h * 0.8) : h; this.data[c * 2] = THREE.DataUtils.toHalfFloat(y); this.data[c * 2 + 1] = THREE.DataUtils.toHalfFloat(this.mask[c]); }
  full(v) { this.v = v; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) this._cell(i, j); this.tex.needsUpdate = true; }
  // 高度（公尺）
  h(x, z) { const u = (x - X0) / CELL - 0.5, w = (z - Z0) / CELL - 0.5, i = Math.floor(u), j = Math.floor(w); if (i < 0 || j < 0 || i >= N - 1 || j >= N - 1) return 0; const a = u - i, b = w - j, g = (c) => { const h = this.H[c]; return h > 0 ? h - Math.min(this.dig[c], h * 0.8) : h; }, c = j * N + i; return Math.max(0, (g(c) * (1 - a) + g(c + 1) * a) * (1 - b) + (g(c + N) * (1 - a) + g(c + N + 1) * a) * b); }
  white(x, z) { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 0 : this.mask[j * N + i]; }
  _brush(x, z, r, f) { const i0 = Math.max(0, Math.floor((x - r - X0) / CELL)), i1 = Math.min(N - 1, Math.ceil((x + r - X0) / CELL)), j0 = Math.max(0, Math.floor((z - r - Z0) / CELL)), j1 = Math.min(N - 1, Math.ceil((z + r - Z0) / CELL)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(X0 + (i + 0.5) * CELL - x, Z0 + (j + 0.5) * CELL - z) / r; if (q < 1) { f(j * N + i, 1 - q * q); this._cell(i, j); } } this.tex.needsUpdate = true; this.hot = 1; }
  // 挖一個凹洞、噴白一片
  scoop(x, z, r, d) { this._brush(x, z, r, (c, k) => { this.dig[c] = Math.min(this.dig[c] + d * k, 3.2); this.mask[c] *= 1 - k * 0.55; }); }
  wash(x, z, r, d) { this._brush(x, z, r, (c, k) => { this.mask[c] = Math.min(1, this.mask[c] + d * k * 1.6); }); }
  // 山腳在哪裡（正面的 z）：輸送帶、指標用
  foot(x) { let z = -2; for (let i = 0; i < 90; i++, z -= 0.4) if (this.h(x, z) > 0.35) return z; return -36; }
  // 一格做幾列就好；洞會慢慢被旁邊的盤子填回去，噴白的地方盤子被收走後慢慢變髒
  update(dt, served, soak) {
    this.goal = served >= TOTAL - 1 ? 0 : Math.max(0.0008, seen(served)); this.v = lerp(this.v, this.goal, 1 - Math.exp(-dt * 0.8)); if (this.goal === 0 && this.v < 0.002) this.v = 0; const fade = soak > 0.5 ? 0.004 : 0.5;
    this.fd = (this.fd || 0) + dt; const rows = 9, k = this.fd * (N / rows); for (let n = 0; n < rows; n++) { const j = this.row; this.row = (this.row + 1) % N; for (let i = 0; i < N; i++) { const c = j * N + i; if (this.dig[c] > 0) this.dig[c] = Math.max(0, this.dig[c] - k * 0.06); if (this.mask[c] > 0) this.mask[c] = Math.max(0, this.mask[c] - k * fade); this._cell(i, j); } } this.fd = 0; this.tex.needsUpdate = true;
  }
  build(scene, art, r) {
    const glsl = 'uniform sampler2D uH; uniform vec4 uHB; vec2 hv(vec2 p) { return texture2D(uH, (p - uHB.xy) * uHB.z).rg; }', R = seeded(20261227);
    // 底下的山：貼一張「一堆盤子從上面看」的圖
    const tile = this._tile(r, art), g = new THREE.PlaneGeometry(S - CELL * 2, S - CELL * 2, N - 2, N - 2); g.rotateX(-Math.PI / 2); g.translate(X0 + S / 2, 0, Z0 + S / 2);
    const disp = (s) => { Object.assign(s.uniforms, this.uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${glsl}\nvarying vec3 vHp; varying float vHm;`).replace('#include <begin_vertex>', `vec3 transformed = position; { vec2 q = hv(position.xz); transformed.y = q.x - .06; vHp = transformed; vHm = q.y; }`).replace('#include <beginnormal_vertex>', `vec3 objectNormal; { float e = uHB.w; objectNormal = normalize(vec3(hv(position.xz - vec2(e, 0.)).x - hv(position.xz + vec2(e, 0.)).x, 2. * e, hv(position.xz - vec2(0., e)).x - hv(position.xz + vec2(0., e)).x)); }`); };
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); m.onBeforeCompile = (s) => { disp(s); s.uniforms.uA = { value: tile[0].texture }; s.uniforms.uB = { value: tile[1].texture }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uA; uniform sampler2D uB; varying vec3 vHp; varying float vHm;').replace('#include <map_fragment>', `if (vHp.y < -.12) discard;
{ vec2 q = vHp.xz / 3.4; mat2 ro = mat2(.8, .6, -.6, .8); float n = .5 + .5 * sin(vHp.x * .31 + 1.3 * sin(vHp.z * .23)); vec3 a = mix(texture2D(uA, q).rgb, texture2D(uA, ro * q * .83 + .37).rgb, smoothstep(.35, .65, n)), b = mix(texture2D(uB, q).rgb, texture2D(uB, ro * q * .83 + .37).rgb, smoothstep(.35, .65, n)); diffuseColor.rgb = mix(a, b, smoothstep(.1, .7, vHm)) * (.92 + .20 * smoothstep(-.9, 1.1, sin(vHp.x * .37 + vHp.y * .5) + sin(vHp.z * .43 - vHp.y * .7 + 2.))) * mix(.8, 1., smoothstep(0., 1.6, vHp.y)); }`); };
    this.base = new THREE.Mesh(g, m); this.base.frustumCulled = false; this.base.receiveShadow = this.base.castShadow = true; this.base.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); this.base.customDepthMaterial.onBeforeCompile = (s) => { disp(s); }; scene.add(this.base);
    // 表面一個一個的盤子、一疊一疊的、碗、杯子
    const vert = `vec2 hS = hv(iA.xy); float hMask = smoothstep(.15, .75, hS.y); vec3 hP, objectNormal; { float e = .6; vec3 sn = normalize(vec3(hv(iA.xy - vec2(e, 0.)).x - hv(iA.xy + vec2(e, 0.)).x, 2.4 * e, hv(iA.xy - vec2(0., e)).x - hv(iA.xy + vec2(0., e)).x));
  float yw = fract(iA.z) * 6.2832, tl = iA.w, sz = floor(iA.z) * .01 * smoothstep(.0, .22, hS.x); vec3 ax = normalize(vec3(cos(yw * 3.7), 0., sin(yw * 3.7))), up = normalize(mix(sn, vec3(0., 1., 0.), step(.0001, iB.w)) + cross(ax, vec3(0., 1., 0.)) * tl), t1 = normalize(cross(up, vec3(cos(yw), .01, sin(yw)))), t2 = cross(t1, up); mat3 M = mat3(t1, up, t2);
  hP = M * (position * sz + vec3(0., iB.w, 0.)) + vec3(iA.x, hS.x + (iB.w > 0. ? -.12 : .0), iA.y); objectNormal = M * normal; }`;
    this.glsl = glsl + ' attribute vec4 iA;'; this.vert = vert; const pick = (n, min) => { const l = []; for (let g2 = 0; l.length < n && g2 < n * 9; g2++) { const x = X0 + 3 + R() * (S - 6), z = Z0 + 6 + R() * (S - 14), h = this.shape(x, z, 1); if (h > min && R() < (z > -40 ? 1 : 0.45)) l.push([x, z]); } return l; };
    const inst = (geo, mat, list) => { const g3 = new THREE.InstancedBufferGeometry().copy(geo), a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4); list.forEach((v, i) => { a.set(v.slice(0, 4), i * 4); b.set(v.slice(4), i * 4); }); g3.setAttribute('iA', new THREE.InstancedBufferAttribute(a, 4)); g3.setAttribute('iB', new THREE.InstancedBufferAttribute(b, 4)); g3.instanceCount = list.length; const o = new THREE.Mesh(g3, mat); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 iB;\n${this.glsl}`).replace('#include <begin_vertex>', `${vert}\nvec3 transformed = hP;`); }; d.customProgramCacheKey = () => 'heapDepth'; o.customDepthMaterial = d; scene.add(o); return o; };
    const DK = [1, 1, 1, 4, 4, 0, 5, 7, 6, 2, 3, 1], dk = () => DK[Math.floor(R() * DK.length)], L = []; for (const [x, z] of pick(8200, 0.05)) { const s = 19 + Math.floor(R() * 9); L.push([x, z, s + R() * 0.999, R() < 0.2 ? 0.7 + R() * 1.6 : 0.1 + R() * 0.5, Math.floor(R() * 8), dk(), 0.75 + R() * 0.25, 0]); }
    for (const [x, z] of pick(90, 0.5)) { const n = 6 + Math.floor(R() * 13), s = 19 + Math.floor(R() * 6), y = R() * 0.999, tl = R() * 0.32; for (let i = 0; i < n; i++) L.push([x, z, s + y, tl, Math.floor(R() * 8), dk(), R() < 0.4 ? 0.9 : 0.35, 0.01 + i * PITCH * (s / 17)]); }
    this.plates = inst(plateGeo(12, true), plateMat(art, this), L);
    const ware = new THREE.MeshLambertMaterial({ vertexColors: true }); ware.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 iB;\n${this.glsl}\nvarying float vWd;`).replace('#include <beginnormal_vertex>', vert).replace('#include <begin_vertex>', 'vec3 transformed = hP; vWd = iB.z * (1. - hMask);').replace('#include <color_vertex>', '#include <color_vertex>\nvColor *= mix(vec3(1.), iB.x < 2. ? vec3(1.) : iB.x < 4. ? vec3(.45, .72, .95) : iB.x < 6. ? vec3(1., .62, .5) : vec3(.62, .85, .66), 1.);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWd;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, .45, .30), vWd * .8);'); }; ware.customProgramCacheKey = () => 'ware';
    const bowl = new Geo().lathe(0xfff8ea, [[0, 0.06], [0.45, 0.1], [0.8, 0.42], [0.98, 0.85], [1, 0.84], [0.84, 0.36], [0.5, 0], [0, 0]], 0, 0, 0, 14).build(), mug = new Geo().lathe(0xfff8ea, [[0, 0.1], [0.42, 0.1], [0.46, 1.15], [0.53, 1.15], [0.53, 0.04], [0.48, 0], [0, 0]], 0, 0, 0, 12).torus(0xfff8ea, 0.62, 0.58, 0, 0.3, 0.075, 0, 0, 0, 10, 6).build(), pan = new Geo().lathe(0x3b3f48, [[0, 0.03], [0.82, 0.03], [1, 0.28], [1.04, 0.28], [0.86, -0.03], [0, -0.03]], 0, 0, 0, 16).box(0x23262d, 1.75, 0.24, 0, 1.4, 0.09, 0.17, 0.04).build();
    const W = (n, s0, s1, dk) => pick(n, 0.3).map(([x, z]) => [x, z, Math.floor(s0 + R() * (s1 - s0)) + R() * 0.999, 0.3 + R() * 1.6, dk ? 0 : Math.floor(R() * 8), 0, 0.5 + R() * 0.5, 0]); this.ware = [inst(bowl, ware, W(420, 15, 22)), inst(mug, ware, W(300, 13, 17)), inst(pan, ware, W(70, 22, 30, 1))]; void PR; void clamp;
  }
  // 把 260 個盤子亂丟成一塊可以無縫接起來的貼圖（髒的、乾淨的各一張）
  _tile(r, art) {
    const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1.7, 1.7, 1.7, -1.7, 0.1, 10), R = seeded(5), g = plateGeo(22), n = 250, iB = new THREE.InstancedBufferAttribute(new Float32Array(n * 9 * 4), 4); g.setAttribute('iB', iB); const m = new THREE.InstancedMesh(g, plateMat(art), n * 9), o = new THREE.Object3D(); cam.position.y = 5; cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); let k = 0;
    for (let i = 0; i < n; i++) { const x = (R() - 0.5) * 3.4, z = (R() - 0.5) * 3.4, y = i * 0.006, a = R() * TAU, t = R() * 0.5, s = 0.2 + R() * 0.07, kd = Math.floor(R() * 8), dd = [1, 1, 1, 4, 4, 0, 5, 7, 6, 2, 3, 1][Math.floor(R() * 12)], am = 0.6 + R() * 0.4; for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) { o.position.set(x + u * 3.4, y, z + w * 3.4); o.rotation.set(Math.sin(a) * t, a * 3, Math.cos(a) * t); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(k, o.matrix); iB.setXYZW(k++, kd, dd, am, 0); } }
    m.frustumCulled = false; sc.add(m); sc.add(new THREE.HemisphereLight(0xffffff, 0x8a7f78, 2.1)); const l = new THREE.DirectionalLight(0xffffff, 1.5); l.position.set(3, 4, 2); sc.add(l); sc.background = new THREE.Color(0x8d7a6c);
    const out = [0, 1].map((c) => { if (c) for (let i = 0; i < k; i++) iB.setZ(i, 0); iB.needsUpdate = true; const t = new THREE.WebGLRenderTarget(1024, 1024, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8, type: THREE.HalfFloatType }); const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(t); r.render(sc, cam); r.setRenderTarget(null); r.toneMapping = tm; return t; }); m.dispose(); g.dispose(); return out;
  }
}
