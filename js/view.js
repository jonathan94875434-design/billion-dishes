import * as THREE from 'three';
import { mk } from './geo.js';
import { PR, PITCH } from './plates.js';
import { K } from './world.js';
import { V, TAU, clamp, lerp, rnd, ss } from './util.js';
// 第一人稱看到的：黃色橡膠手套、手上的盤子、收碗籃、餐車、水槍、盤子槍。
const YG = 0xffc928, YD = 0xe8a413, SKIN = 0xf0b98d;
// 手套。flat = 手掌朝上托著；grip = 握著
export function glove(q, side, pose, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, arm = SKIN) {
  q.at(x, y, z, ry, () => {
    if (pose === 'flat') { q.ball(YG, 0, 0, 0, 0.062, 0.95, 0.42, 1.05); for (let i = 0; i < 4; i++) { const fx = -0.042 + i * 0.028, l = [0.07, 0.085, 0.082, 0.066][i]; q.cap(YG, V(fx, 0.002, -0.045), V(fx * 1.12, 0.006, -0.05 - l * 0.6), 0.0155, 8); q.cap(YG, V(fx * 1.12, 0.006, -0.05 - l * 0.6), V(fx * 1.15, 0.026, -0.05 - l), 0.0145, 8); } q.cap(YG, V(side * -0.045, 0.004, 0.012), V(side * -0.088, 0.03, -0.028), 0.0175, 8); } else { q.ball(YG, 0, 0, 0.004, 0.056, 0.8, 1.02, 1.08); for (let i = 0; i < 4; i++) { const fy = 0.040 - i * 0.027; q.cap(YG, V(side * 0.026, fy, -0.03), V(side * 0.012, fy, -0.066), 0.0155, 8); q.cap(YG, V(side * 0.012, fy, -0.066), V(side * -0.028, fy, -0.062), 0.015, 8); } q.cap(YG, V(side * -0.02, 0.045, 0), V(side * -0.036, 0.052, -0.045), 0.0175, 8); }
    q.lathe(YG, [[0.036, 0], [0.046, 0.06], [0.055, 0.13], [0.064, 0.165], [0.06, 0.172], [0.045, 0.165]], 0, 0, 0.03, 14, Math.PI / 2); q.torus(YD, 0, 0, 0.196, 0.058, 0.008, 0, 0, 0, 16, 6); q.cyl(arm, 0, 0, 0.36, 0.044, 0.34, 12, 0.054, Math.PI / 2);
  }, rx, rz);
}
const BLUE = 0x2f7fd0;
export const GUNMODEL = (q) => { q.rod(K.dark, V(0, 0, 0.12), V(0, 0, -0.52), 0.022, 10); q.rod(K.steel, V(0, 0, -0.5), V(0, 0, -0.78), 0.014, 10); q.cyl(K.or, 0, 0, -0.8, 0.026, 0.07, 12, 0.018, Math.PI / 2); q.box(BLUE, 0, 0.005, -0.02, 0.058, 0.075, 0.26, 0.02); q.box(BLUE, 0, -0.075, 0.07, 0.042, 0.13, 0.055, 0.016, 0.28); q.box(K.or, 0, -0.045, 0.012, 0.012, 0.055, 0.02, 0.004, -0.2); q.torus(BLUE, 0, -0.05, 0.02, 0.036, 0.007, 0, Math.PI / 2); q.cyl(K.dark, 0, -0.012, -0.34, 0.034, 0.12, 12, 0.034, Math.PI / 2); q.box(0xffffff, 0.031, 0.01, -0.02, 0.003, 0.025, 0.16, 0); q.cyl(K.steel, 0, 0.055, -0.04, 0.02, 0.035, 12); q.tube(0x20242c, [V(0, -0.14, 0.09), V(0.02, -0.24, 0.14), V(0.1, -0.36, 0.34), V(0.2, -0.42, 0.7)], 0.014, 16, 7); };
export const PGUNMODEL = (q) => { q.box(K.red, 0, 0, -0.02, 0.11, 0.075, 0.42, 0.025); q.box(K.dark, 0, 0.018, -0.36, 0.25, 0.018, 0.34, 0.006); for (const s of [-1, 1]) { q.rod(K.steel, V(s * 0.125, 0.034, -0.18), V(s * 0.125, 0.034, -0.55), 0.011, 8); q.cyl(K.yel, s * 0.15, 0.03, -0.24, 0.045, 0.036, 18); q.cyl(K.dark, s * 0.15, 0.03, -0.24, 0.018, 0.042, 10); } for (const y of [0.04, 0.11, 0.18]) q.torus(K.yel, 0, y, -0.03, 0.108, 0.007, Math.PI / 2, 0, 0, 24, 6); for (let i = 0; i < 6; i++) q.rod(K.steel, V(Math.cos(i * 1.047) * 0.108, 0.03, -0.03 + Math.sin(i * 1.047) * 0.108), V(Math.cos(i * 1.047) * 0.108, 0.185, -0.03 + Math.sin(i * 1.047) * 0.108), 0.006, 5); q.box(K.dark, 0, -0.095, 0.1, 0.044, 0.15, 0.06, 0.016, 0.3); q.box(K.dark, 0, -0.06, -0.2, 0.05, 0.05, 0.12, 0.018); q.box(K.steel, 0, 0.005, 0.22, 0.06, 0.05, 0.08, 0.012); q.box(0xffffff, 0.057, 0, -0.02, 0.003, 0.03, 0.3, 0); };
export const TUBMODEL = (q) => { const w = 0.62, d = 0.44, h = 0.17; q.box(0xd7352c, 0, 0.008, 0, w, 0.016, d, 0.005); for (const s of [-1, 1]) { q.box(0xe03a2f, s * w / 2, h / 2, 0, 0.018, h, d, 0.006); q.box(0xe03a2f, 0, h / 2, s * d / 2, w, h, 0.018, 0.006); q.box(0xb3261f, s * w / 2, h, 0, 0.04, 0.022, d + 0.03, 0.008); q.box(0xb3261f, 0, h, s * d / 2, w + 0.03, 0.022, 0.04, 0.008); } };
export const CARTMODEL = (q) => { for (const y of [0.22, 0.56, 0.9]) { q.box(K.steel, 0, y, 0, 0.62, 0.025, 1, 0.01); for (const s of [-1, 1]) { q.rod(K.steel, V(s * 0.3, y + 0.06, -0.48), V(s * 0.3, y + 0.06, 0.48), 0.009, 6); } } for (const x of [-0.3, 0.3]) for (const z of [-0.48, 0.48]) { q.cyl(K.dsteel, x, 0.56, z, 0.015, 0.9, 8); q.cyl(K.rub, x, 0.06, z, 0.06, 0.035, 14, 0.06, 0, Math.PI / 2); } q.tube(K.red, [V(-0.3, 0.98, 0.48), V(-0.29, 1.03, 0.6), V(0, 1.04, 0.63), V(0.29, 1.03, 0.6), V(0.3, 0.98, 0.48)], 0.02, 20, 8); };

export class View {
  constructor(cam, M, batch, art, fx) {
    this.cam = cam; this.b = batch; this.fx = fx; this.M = M; this.art = art; const S = (this.rig = new THREE.Group()); cam.add(S); this.g = {}; this.bob = 0; this.sx = this.sy = 0; this.kick = 0; this.sw = 1; this.gear = 'hand'; this.t = 0; this.grabT = 0; this.wob = { x: 0, z: 0, vx: 0, vz: 0 };
    const G = (id, f, m = M.gloss) => { const o = mk(m, f, false, false); const g = new THREE.Group(); g.add(o); S.add(g); this.g[id] = g; g.visible = false; return g; }, ml = M.matte;
    G('idle', (q) => { glove(q, -1, 'grip', -0.3, -0.34, -0.46, -0.25, -0.35); glove(q, 1, 'grip', 0.3, -0.34, -0.46, 0.25, -0.35); }, ml);
    G('hold', (q) => { glove(q, -1, 'flat', -0.125, -0.022, 0.03, -0.42, 0.1, -0.25); glove(q, 1, 'flat', 0.125, -0.022, 0.03, 0.42, 0.1, 0.25); }, ml);
    G('tub', (q) => { TUBMODEL(q); glove(q, -1, 'grip', -0.335, 0.13, 0.06, 0.1, 0.15); glove(q, 1, 'grip', 0.335, 0.13, 0.06, -0.1, 0.15); });
    G('cart', (q) => { CARTMODEL(q); glove(q, -1, 'grip', -0.2, 1.05, 0.62, 0.1, -0.2); glove(q, 1, 'grip', 0.2, 1.05, 0.62, -0.1, -0.2); });
    G('gun', (q) => { GUNMODEL(q); glove(q, 1, 'grip', 0, -0.075, 0.075, 0, 0.35); glove(q, -1, 'grip', -0.008, -0.03, -0.32, 0.55, 0.42, 0.5); });
    G('pgun', (q) => { PGUNMODEL(q); glove(q, 1, 'grip', 0, -0.1, 0.1, 0, 0.3); glove(q, -1, 'grip', -0.01, -0.075, -0.2, 0.5, 0.4, 0.4); });
    // 水柱
    const jm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u; varying vec3 n; void main() { u = uv; n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; varying vec3 n; uniform float t; void main() { float f = abs(normalize(n).z), s = .65 + .35 * sin(u.y * 46. + t * 60.) * sin(u.x * 25. + t * 13.); gl_FragColor = vec4(mix(vec3(.55, .84, 1.), vec3(1.), f * s), (.25 + .6 * f * s) * smoothstep(1., .9, 1. - u.y)); }' }); this.jet = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.35, 1, 12, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -0.5), jm); this.jet.visible = false; this.jet.frustumCulled = false; this.jet.renderOrder = 6; cam.parent.add(this.jet);
    this.V = V(); this.M4 = new THREE.Matrix4();
  }
  // 手上這疊會晃：速度變化、甩滑鼠都會推它。回傳要掉幾個
  shakeStack(dt, n, safe, ax, az, yawV) {
    const w = this.wob; if (n < 2) { w.x = w.z = w.vx = w.vz = 0; return 0; } const over = clamp((n - safe) / 7, 0, 1), tall = clamp(n / 12, 0.15, 1), k = lerp(70, 17, over), c = lerp(9, 2.3, over), g = tall * lerp(0.55, 0.85, over); w.vx += (-k * w.x - c * w.vx - ax * g - yawV * 3.4 * g + (over ? Math.sin(this.t * 2.3) * 0.7 * over : 0)) * dt; w.vz += (-k * w.z - c * w.vz - az * g) * dt; w.x += w.vx * dt; w.z += w.vz * dt; const m = Math.hypot(w.x, w.z), lim = over ? 1 : 0.42; if (m > lim) { if (over) { w.x *= 0.3; w.z *= 0.3; w.vx = w.vz = 0; return Math.max(1, Math.ceil(n * 0.55)); } w.x *= lim / m; w.z *= lim / m; w.vx *= 0.5; w.vz *= 0.5; } return 0;
  }
  // p：玩家、me：[k, n, gear, ride]
  update(dt, st) {
    this.t += dt; const { gear, n, k, moving, sprint, yv, pv, hide, spray, lv, aimT } = st, g = this.g; if (gear !== this.gear) { this.gear = gear; this.sw = 0; } this.sw = Math.min(1, this.sw + dt * 5); this.kick = Math.max(0, this.kick - dt * 7); this.grabT = Math.max(0, this.grabT - dt * 5); this.bob += dt * (moving ? (sprint ? 13 : 9.5) : 0); this.mv = lerp(this.mv || 0, moving ? 1 : 0, 1 - Math.exp(-dt * 8)); this.sx = lerp(this.sx, clamp(yv * 0.9, -0.09, 0.09), 1 - Math.exp(-dt * 12)); this.sy = lerp(this.sy, clamp(pv * 0.9, -0.07, 0.07), 1 - Math.exp(-dt * 12));
    const bx = Math.cos(this.bob * 0.5) * 0.012 * this.mv, by = Math.abs(Math.sin(this.bob * 0.5)) * -0.016 * this.mv, sw = (1 - ss(0, 1, this.sw)) * -0.35, show = hide ? '' : gear === 'haul' ? (lv.cart ? 'cart' : 'tub') : gear === 'gun' ? 'gun' : gear === 'pgun' ? 'pgun' : n ? 'hold' : 'idle'; for (const id in g) g[id].visible = id === show; if (!show) { this.jet.visible = false; return; } const o = g[show], b = this.b, d = k === 'c' ? 0 : 0.95, W = this.wob;
    if (show === 'idle') { o.position.set(bx + this.sx * 0.5, by + sw + this.grabT * 0.05 - 0.02, -this.grabT * 0.12); o.rotation.set(0, 0, 0); }
    if (show === 'hold') { const tall = Math.min(1, n / 12); o.position.set(0.02 + bx + this.sx, -0.30 - tall * 0.05 + by + sw + this.sy + aimT * 0.07, -0.52 + aimT * 0.12); o.rotation.set(0.12 + W.z * 0.12, this.sx * 0.6, -W.x * 0.12); o.updateMatrixWorld(true); b.stack(o.matrixWorld, 0, 0, 0, n, d, 3, 0.155, W.x * 0.21, W.z * 0.21, 0.003); }
    if (show === 'tub') { o.position.set(bx + this.sx, -0.47 + by * 1.3 + sw + this.sy, -0.68); o.rotation.set(0.16, this.sx * 0.5, 0); o.updateMatrixWorld(true); for (let i = 0; i < 6 && i < n; i++) b.stack(o.matrixWorld, -0.17 + (i % 3) * 0.17, 0.02, -0.09 + (i > 2 ? 0.18 : 0), Math.ceil((n - i) / 6), d, i, 0.105, 0, 0, 0.002); }
    if (show === 'cart') { const y = -1.55; o.position.set(this.sx * 0.6, y + by * 0.4 + sw, -1.12); this.level(o); o.updateMatrixWorld(true); const per = Math.ceil(n / 18); let left = n; for (const [ly, c] of [[0.92, 0], [0.58, 1], [0.24, 2]]) for (let i = 0; i < 6 && left > 0; i++) { const q = Math.min(13, per, left); b.stack(o.matrixWorld, -0.15 + (i % 2) * 0.3, ly, -0.31 + Math.floor(i / 2) * 0.31, q, d, i + c * 6, 0.145, 0, 0, 0.002); left -= q; } }
    if (show === 'gun') { o.position.set(0.2 + bx * 1.2 + this.sx, -0.2 + by + sw + this.sy, -0.36 + this.kick * 0.04); o.rotation.set(0.05 + (spray ? rnd(-0.006, 0.006) : 0), 0.1 + this.sx, 0); }
    if (show === 'pgun') { o.position.set(0.21 + bx * 1.2 + this.sx, -0.33 + by + sw + this.sy, -0.5 + this.kick * 0.07); o.rotation.set(0.06 + this.kick * 0.1, 0.06 + this.sx, 0); o.updateMatrixWorld(true); const q = Math.min(8, Math.ceil(n / 12)); b.stack(o.matrixWorld, 0, 0.04, -0.03, q, 0, 5, 0.1, 0, 0, 0); if (n && this.kick < 0.5) b.stack(o.matrixWorld, 0, 0.034, -0.36, 1, 0, 9, 0.1, 0, 0, 0); }
    this.jet.visible = !!spray; if (spray) { const m = this.nozzle(), j = this.jet; j.material.uniforms.t.value = this.t; j.position.copy(m); j.lookAt(spray.x, spray.y, spray.z); j.rotateY(Math.PI); const L = m.distanceTo(spray), r = 0.035 + (lv.gun || 1) * 0.022; j.scale.set(r, r, L); }
  }
  // 餐車在地上，不跟著抬頭低頭
  level(o) { const p = this.cam.rotation.x, { y, z } = o.position, c = Math.cos(p), n = Math.sin(p); o.rotation.set(-p, 0, 0); o.position.y = y * c + z * n; o.position.z = z * c - y * n; }
  nozzle() { return this.g.gun.localToWorld(this.V.set(0, 0, -0.84)).clone(); }
  muzzle() { return this.g.pgun.localToWorld(this.V.set(0, 0.03, -0.56)).clone(); }
}
void PR; void PITCH; void TAU;
