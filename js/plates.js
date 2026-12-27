import * as THREE from 'three';
import { RARE } from './data.js';
import { seeded, TAU } from './util.js';
// 盤子：形狀、圖案、髒污、材質。山上的、手上的、機器裡的全部用同一套。
// 假的天空倒影：不用環境貼圖，看反射方向朝上還是朝下
export const shine = (k, f) => `{ vec3 vd = normalize(vViewPosition), rf = reflect(-vd, normal), up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; float u = dot(rf, up), fr = pow(1. - max(0., dot(vd, normal)), 4.); vec3 ev = mix(vec3(.34, .31, .29), mix(vec3(.93, .97, 1.), vec3(.38, .66, .96), smoothstep(.05, .8, u)), smoothstep(-.06, .06, u)); outgoingLight = mix(outgoingLight, ev, clamp(${k} + fr * ${f}, 0., .85)); }\n`;
export const PR = 0.17, PITCH = 0.0235;      // 半徑、疊起來一個多高（公尺）
const SZ = 512;
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

// 剖面：盤心 → 斜邊 → 盤緣 → 背面
const FULL = [[0, 0.035], [0.60, 0.035], [0.70, 0.075], [0.985, 0.165], [1.0, 0.15], [0.97, 0.13], [0.62, 0.0], [0.0, 0.0]];
const LITE = [[0, 0.035], [0.64, 0.035], [1.0, 0.16], [0.62, 0.0]];
export function plateGeo(seg = 20, lite = false) {
  const PROFILE = lite ? LITE : FULL, p = [], n = [], u = [], top = [], idx = [], L = PROFILE.length; // 平滑的斜邊、盤心是平的
  const nr = PROFILE.map((a, i) => { const b = PROFILE[Math.max(0, i - 1)], c = PROFILE[Math.min(L - 1, i + 1)], dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }); nr[0] = [0, 1]; if (lite) { nr[1] = [-0.2, 0.98]; nr[2] = [-0.1, 1]; nr[3] = [0.5, -0.85]; } else { nr[1] = [-0.25, 0.97]; nr[3] = [0.1, 1]; nr[4] = [1, 0]; nr[5] = [0.6, -0.8]; nr[6] = [0.4, -0.9]; nr[7] = [0, -1]; }
  for (let j = 0; j < L; j++) for (let i = 0; i <= seg; i++) { const a = (i / seg) * TAU, [r, y] = PROFILE[j], [nx, ny] = nr[j], c = Math.cos(a), s = Math.sin(a), l = Math.hypot(nx, ny); p.push(r * c, y, r * s); n.push((nx / l) * c, ny / l, (nx / l) * s); u.push(0.5 + r * c * 0.49, 0.5 + r * s * 0.49); top.push(j < (lite ? 3 : 5) ? 1 : 0); }
  for (let j = 0; j < L - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; if (PROFILE[j][0] > 0) idx.push(a, a + 1, b); if (PROFILE[j + 1][0] > 0) idx.push(a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(top, 1)); g.setIndex(idx); return g;
}

// ───────── 圖案 ─────────
const ring = (x, r, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(256, 256, r, 0, TAU); x.stroke(); };
const dots = (x, r, n, s, c) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; x.beginPath(); x.arc(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, s, 0, TAU); x.fill(); } };
const DESIGN = [
  (x) => { ring(x, 226, 16, '#2f6fd0'); ring(x, 204, 4, '#2f6fd0'); },
  (x) => { ring(x, 228, 22, '#d8352f'); },
  (x) => { ring(x, 218, 8, '#1f9e8f'); ring(x, 236, 8, '#1f9e8f'); },
  (x) => { dots(x, 213, 22, 9, '#e8862a'); ring(x, 240, 5, '#e8862a'); },
  (x) => { ring(x, 230, 10, '#444b5c'); ring(x, 170, 3, '#c9c4b8'); },
  (x) => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; x.save(); x.translate(256 + Math.cos(a) * 212, 256 + Math.sin(a) * 212); x.rotate(a); x.fillStyle = i % 2 ? '#4aa3df' : '#f0b429'; x.beginPath(); x.ellipse(0, 0, 18, 8, 0, 0, TAU); x.fill(); x.restore(); } },
  (x) => { for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; x.fillStyle = i % 2 ? '#222836' : '#fff'; x.beginPath(); x.arc(256, 256, 244, a, a + TAU / 40); x.arc(256, 256, 206, a + TAU / 40, a, true); x.fill(); } },
  (x) => { ring(x, 222, 26, '#f2c4cf'); ring(x, 205, 3, '#d97b92'); },
];
const base = (x) => { const g = x.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, '#fffdf6'); g.addColorStop(0.62, '#fdf9ee'); g.addColorStop(0.69, '#e9e3d4'); g.addColorStop(0.76, '#fbf7ec'); g.addColorStop(1, '#fffdf6'); x.fillStyle = '#fbf7ec'; x.fillRect(0, 0, SZ, SZ); x.fillStyle = g; x.fillRect(0, 0, SZ, SZ); };
const star = (x, cx, cy, r, c, n = 5, k = 0.45) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * k : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); };
const ell = (x, c, cx, cy, a, b, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, a, b, r, 0, TAU); x.fill(); };
// 稀有盤的圖
const RAREART = {
  gold(x) { const g = x.createLinearGradient(60, 40, 460, 470); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.35, '#f2b92c'); g.addColorStop(0.6, '#ffe58a'); g.addColorStop(1, '#c98912'); x.fillStyle = g; x.fillRect(0, 0, SZ, SZ); ring(x, 232, 10, '#fff0a8'); ring(x, 160, 6, '#c98912'); for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; star(x, 256 + Math.cos(a) * 198, 256 + Math.sin(a) * 198, 13, '#fff6cf'); } star(x, 256, 262, 96, '#fff2b5'); star(x, 256, 262, 66, '#e0a01c'); },
  cat(x) { ring(x, 228, 14, '#e8862a'); x.fillStyle = '#f39a3d'; x.beginPath(); x.moveTo(142, 236); x.lineTo(150, 124); x.lineTo(224, 176); x.lineTo(288, 176); x.lineTo(362, 124); x.lineTo(370, 236); x.fill(); ell(x, '#f39a3d', 256, 272, 122, 104); ell(x, '#fff4e2', 256, 316, 62, 48); for (const s of [-1, 1]) { ell(x, '#26303f', 256 + s * 50, 254, 15, 21); ell(x, '#fff', 256 + s * 50 + 5, 246, 5, 6); x.strokeStyle = '#7c4a16'; x.lineWidth = 5; for (const k of [-10, 8, 26]) { x.beginPath(); x.moveTo(256 + s * 62, 306 + k * 0.5); x.lineTo(256 + s * 138, 298 + k); x.stroke(); } } ell(x, '#d9546c', 256, 294, 11, 8); x.strokeStyle = '#7c4a16'; x.lineWidth = 5; x.beginPath(); x.arc(242, 308, 14, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(270, 308, 14, 0, Math.PI); x.stroke(); },
  ufo(x) { x.fillStyle = '#24305c'; x.fillRect(0, 0, SZ, SZ); ring(x, 232, 14, '#8fe8c8'); for (let i = 0; i < 26; i++) star(x, 80 + ((i * 97) % 352), 70 + ((i * 61) % 372), 4 + (i % 3) * 2, '#f7f0c6', 4, 0.35); x.fillStyle = 'rgba(158,255,205,.55)'; x.beginPath(); x.moveTo(214, 236); x.lineTo(298, 236); x.lineTo(352, 402); x.lineTo(160, 402); x.fill(); ell(x, '#c9f2ff', 256, 190, 52, 44); ell(x, '#aeb9cf', 256, 218, 128, 36); ell(x, '#e8edf7', 256, 208, 128, 27); for (let i = -2; i <= 2; i++) ell(x, i % 2 ? '#ffd257' : '#ff6b5e', 256 + i * 46, 214 + Math.abs(i) * -2, 9, 8); ell(x, '#fff', 256, 356, 34, 9); ring(x, 0, 0, '#fff'); },
  face(x) { x.fillStyle = '#ffd43d'; x.fillRect(0, 0, SZ, SZ); ring(x, 234, 12, '#e09a12'); ell(x, '#3a2a12', 196, 208, 21, 36); ell(x, '#3a2a12', 316, 208, 21, 36); x.strokeStyle = '#3a2a12'; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath(); x.arc(256, 244, 116, 0.3, Math.PI - 0.3); x.stroke(); ell(x, 'rgba(255,120,90,.55)', 138, 282, 28, 18); ell(x, 'rgba(255,120,90,.55)', 374, 282, 28, 18); },
  wed(x) { ring(x, 226, 20, '#e6b8c6'); dots(x, 226, 30, 6, '#fff'); for (const [s, c, h] of [[-1, '#2c3447', 0], [1, '#fffaf4', 1]]) { ell(x, '#f0c39a', 256 + s * 52, 200, 36, 40); x.fillStyle = c; x.beginPath(); x.moveTo(256 + s * 52 - (h ? 72 : 48), 372); x.quadraticCurveTo(256 + s * 52, 190, 256 + s * 52 + (h ? 72 : 48), 372); x.fill(); if (h) { x.strokeStyle = '#d9b9c4'; x.lineWidth = 4; x.stroke(); ell(x, 'rgba(255,255,255,.9)', 308, 176, 46, 28); ell(x, '#8a5a34', 308, 188, 36, 22); } else { ell(x, '#3a2a1c', 204, 172, 38, 20); ell(x, '#3a2a1c', 204, 219, 24, 7); star(x, 204, 262, 12, '#d8352f', 4, 0.6); } } x.fillStyle = '#d8405c'; x.beginPath(); x.moveTo(256, 142); x.bezierCurveTo(226, 108, 206, 146, 256, 176); x.bezierCurveTo(306, 146, 286, 108, 256, 142); x.fill(); },
  pizza(x) { ell(x, '#c97f35', 256, 256, 206, 206); ell(x, '#d8412b', 256, 256, 184, 184); ell(x, '#ffd467', 256, 256, 172, 172); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 38 + i * 11; ell(x, '#a82a1d', 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 25, 25); ell(x, '#d1452f', 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 20, 20); } x.fillStyle = '#3e8c3a'; for (let i = 0; i < 14; i++) { const a = i * 1.7 + 0.6, r = 54 + ((i * 37) % 104); x.save(); x.translate(256 + Math.cos(a) * r, 256 + Math.sin(a) * r); x.rotate(a * 3); x.beginPath(); x.ellipse(0, 0, 15, 6, 0, 0, TAU); x.fill(); x.restore(); } x.strokeStyle = 'rgba(150,70,20,.6)'; x.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; x.beginPath(); x.moveTo(256 - Math.cos(a) * 204, 256 - Math.sin(a) * 204); x.lineTo(256 + Math.cos(a) * 204, 256 + Math.sin(a) * 204); x.stroke(); } },
  moon(x) { x.fillStyle = '#10162e'; x.fillRect(0, 0, SZ, SZ); for (let i = 0; i < 40; i++) ell(x, '#fff', 40 + ((i * 131) % 430), 40 + ((i * 83) % 240), 2 + (i % 3), 2 + (i % 3)); ell(x, '#d9d7ce', 256, 520, 300, 210); ell(x, '#bdbab0', 160, 380, 40, 14); ell(x, '#bdbab0', 372, 408, 54, 16); x.fillStyle = '#cfd3dc'; x.fillRect(316, 182, 7, 168); x.fillStyle = '#f04f4a'; x.fillRect(323, 184, 92, 58); ell(x, '#fbfbf7', 369, 213, 21, 21); ell(x, '#f3f4f6', 210, 236, 42, 42); ell(x, '#39466e', 216, 238, 29, 25); ell(x, '#9fc3ff', 206, 230, 9, 7); x.fillStyle = '#f3f4f6'; x.beginPath(); x.roundRect(166, 268, 88, 78, 24); x.fill(); x.fillRect(172, 330, 30, 38); x.fillRect(218, 330, 30, 38); x.fillStyle = '#e8862a'; x.fillRect(186, 296, 48, 24); ell(x, '#4a90d9', 118, 122, 38, 38); ell(x, '#6dbb5a', 108, 114, 18, 13, 0.5); ring(x, 234, 10, '#f2c94c'); },
  fish(x) { ring(x, 226, 18, '#2c7fb8'); ring(x, 196, 5, '#8fd0ea'); x.fillStyle = '#ff7a4d'; x.beginPath(); x.moveTo(338, 256); x.lineTo(414, 194); x.lineTo(398, 256); x.lineTo(414, 318); x.fill(); ell(x, '#ff7a4d', 242, 256, 114, 68); x.fillStyle = '#fff'; for (const a of [208, 278]) { x.beginPath(); x.ellipse(a, 256, 13, 60, 0, 0, TAU); x.fill(); } x.fillStyle = '#e65b32'; x.beginPath(); x.moveTo(210, 192); x.quadraticCurveTo(256, 138, 296, 200); x.fill(); ell(x, '#fff', 166, 240, 18, 18); ell(x, '#222', 162, 240, 9, 9); for (const [a, b, r] of [[112, 200, 11], [98, 168, 8], [120, 146, 6]]) { x.strokeStyle = '#62b9e0'; x.lineWidth = 5; x.beginPath(); x.arc(a, b, r, 0, TAU); x.stroke(); } },
  target(x) { [[246, '#fff'], [206, '#d8352f'], [160, '#fff'], [114, '#d8352f'], [66, '#fff'], [28, '#d8352f']].forEach(([r, c]) => ell(x, c, 256, 256, r, r)); },
  heart(x) { x.fillStyle = '#ffe3ea'; x.fillRect(0, 0, SZ, SZ); ring(x, 230, 16, '#e8597a'); x.fillStyle = '#e63c62'; x.beginPath(); x.moveTo(256, 384); x.bezierCurveTo(70, 262, 134, 120, 256, 204); x.bezierCurveTo(378, 120, 442, 262, 256, 384); x.fill(); ell(x, 'rgba(255,255,255,.55)', 190, 214, 26, 16, -0.7); },
  egg(x) { ring(x, 232, 12, '#444b5c'); x.fillStyle = '#fff'; x.strokeStyle = '#e5dccb'; x.lineWidth = 8; x.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, r = 146 + Math.sin(a * 3 + 1) * 18 + Math.sin(a * 5) * 10; x.lineTo(256 + Math.cos(a) * r, 262 + Math.sin(a) * r * 0.92); } x.closePath(); x.fill(); x.stroke(); ell(x, '#f29a1c', 262, 250, 66, 64); ell(x, '#ffc23a', 260, 246, 60, 58); ell(x, 'rgba(255,255,255,.75)', 240, 222, 17, 11, -0.6); },
  wallet(x) { ring(x, 228, 14, '#7a4a2a'); x.fillStyle = '#5fae6a'; x.save(); x.translate(256, 206); x.rotate(-0.1); x.fillRect(-96, -46, 192, 92); x.fillStyle = '#3d8548'; ell(x, '#cfe9cf', 0, 0, 26, 30); x.restore(); x.fillStyle = '#8a5230'; x.beginPath(); x.roundRect(132, 196, 248, 170, 24); x.fill(); x.fillStyle = '#74421f'; x.beginPath(); x.roundRect(132, 196, 248, 56, 24); x.fill(); x.strokeStyle = '#d9a66f'; x.lineWidth = 4; x.setLineDash([12, 9]); x.beginPath(); x.roundRect(146, 210, 220, 142, 16); x.stroke(); x.setLineDash([]); x.fillStyle = '#74421f'; x.beginPath(); x.roundRect(318, 262, 74, 46, 20); x.fill(); ell(x, '#f2c94c', 344, 285, 11, 11); },
};
// 髒污：每種一張，透明的地方就是乾淨的
const blob = (x, R, c, cx, cy, r, k = 0.28, n = 40) => { x.fillStyle = c; x.beginPath(); const a1 = R() * 9, a2 = R() * 9; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = r * (1 + k * (Math.sin(a * 2 + a1) * 0.5 + Math.sin(a * 5 + a2) * 0.3 + Math.sin(a * 9 + a1 * 2) * 0.16)); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); };
const smear = (x, R, c, n, w) => { x.strokeStyle = c; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = R() * TAU, r = 30 + R() * 130, b = a + 0.5 + R() * 1.1; x.lineWidth = w * (0.5 + R()); x.beginPath(); x.arc(256 + (R() - 0.5) * 50, 256 + (R() - 0.5) * 50, r, a, b); x.stroke(); } };
const crumbs = (x, R, c, n) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 215; ell(x, c[i % c.length], 256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 3 + R() * 8, 3 + R() * 6, R() * 3); } };
const SAUCE = [['#c8281a', '#e2452c', '#8c1a10'], ['#7a4218', '#9c5a24', '#4f2a0e'], ['#f0b41e', '#ffd24a', '#c98a10'], ['#6f8f2a', '#93b43c', '#4c6a18'], ['#4a2413', '#6d3920', '#2e150a'], ['#b5301c', '#e8652e', '#74190d'], ['#e07b1c', '#f59c3c', '#a9540c'], ['#a3222e', '#c74450', '#6f121c']];
function dirt(x, i) {
  const R = seeded(977 + i * 131), [a, b, c] = SAUCE[i]; x.globalAlpha = 0.16; blob(x, R, b, 256, 256, 214, 0.12); x.globalAlpha = 0.8; blob(x, R, b, 246 + R() * 30, 250 + R() * 30, 146, 0.24); x.globalAlpha = 1; blob(x, R, a, 232 + R() * 50, 236 + R() * 50, 118, 0.34); blob(x, R, a, 150 + R() * 210, 140 + R() * 60, 46, 0.4); blob(x, R, a, 140 + R() * 220, 330 + R() * 60, 52, 0.4); smear(x, R, a, 5, 22); x.globalAlpha = 0.75; smear(x, R, c, 5, 10); blob(x, R, c, 240 + R() * 40, 240 + R() * 40, 58, 0.4); x.globalAlpha = 0.5; for (let k = 0; k < 6; k++) ell(x, '#fff', 180 + R() * 150, 180 + R() * 150, 5 + R() * 13, 3 + R() * 5, R() * 3); x.globalAlpha = 1; crumbs(x, R, ['#d9a25a', '#7b4a22', '#f3dca6', c], 46); for (let k = 0; k < 9; k++) { const t = R() * TAU, r = 190 + R() * 40; blob(x, R, k % 2 ? a : b, 256 + Math.cos(t) * r, 256 + Math.sin(t) * r, 9 + R() * 14, 0.4, 16); }
}
const texOf = (c, r) => { const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = !!r; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.flipY = false; return t; };
export class PlateArt {
  constructor() {
    const [a, xa] = cv(2048, 1024), [b, xb] = cv(2048, 1024), [s, xs] = cv(SZ); this.cans = []; this.dirts = []; this.rares = {};
    for (let i = 0; i < 8; i++) { base(xs); DESIGN[i](xs); xa.drawImage(s, (i % 4) * SZ, (i >> 2) * SZ); const [k, xk] = cv(SZ); xk.drawImage(s, 0, 0); this.cans.push(k); const [d, xd] = cv(SZ); dirt(xd, i); this.dirts.push(d); xb.drawImage(d, (i % 4) * SZ, (i >> 2) * SZ); }
    for (const [id] of RARE) { const [k, xk] = cv(SZ); base(xk); xk.save(); RAREART[id](xk); xk.restore(); this.rares[id] = k; }
    this.clean = texOf(a); this.dirty = texOf(b, 1); this.one = this.cans.map((c) => texOf(c)); this.oneD = this.dirts.map((c) => texOf(c, 1)); this.oneR = Object.fromEntries(Object.entries(this.rares).map(([k, c]) => [k, texOf(c)]));
  }
  url(id) { return (this.urls ||= {})[id] || (this.urls[id] = (() => { const [c, x] = cv(160); x.beginPath(); x.arc(80, 80, 78, 0, TAU); x.clip(); x.drawImage(this.rares[id], 6, 6, 500, 500, 0, 0, 160, 160); return c.toDataURL('image/png'); })()); }
}

// 盤子的材質。iB = (圖案, 髒污種類, 髒的程度, 疊高)；山上的盤子另外有 iA，位置在著色器裡算（見 heap.js）
export function plateMat(art, heap = null) {
  const m = new THREE.MeshPhongMaterial({ color: 0xffffff, specular: 0x8a8f99, shininess: 70 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uClean = { value: art.clean }; s.uniforms.uDirt = { value: art.dirty }; if (heap) Object.assign(s.uniforms, heap.uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 iB; attribute float aTop; varying vec2 vPu; varying vec4 vPb; varying float vTop;
${heap ? heap.glsl : ''}`).replace('#include <beginnormal_vertex>', heap ? heap.vert : '#include <beginnormal_vertex>').replace('#include <begin_vertex>', `${heap ? 'vec3 transformed = hP;' : '#include <begin_vertex>'}
vPu = uv; vPb = iB; vTop = aTop; ${heap ? 'vPb.z = iB.z * (1. - hMask);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uClean; uniform sampler2D uDirt; varying vec2 vPu; varying vec4 vPb; varying float vTop;').replace('#include <map_fragment>', `
{ vec2 g = vec2(.25, .5), a = (vec2(mod(vPb.x, 4.), floor(vPb.x / 4.)) + clamp(vPu, .01, .99)) * g, b = (vec2(mod(vPb.y, 4.), floor(vPb.y / 4.)) + clamp(vPu, .01, .99)) * g;
  vec4 c = texture2D(uClean, a), d = texture2D(uDirt, b); float t = step(.5, vTop); diffuseColor.rgb = mix(vec3(.93, .90, .82), c.rgb, t); diffuseColor.rgb = diffuseColor.rgb * (1. - d.a * vPb.z * t) + d.rgb * vPb.z * t; diffuseColor.rgb *= mix(1., .86, vPb.z); }`).replace('#include <specularmap_fragment>', 'float specularStrength = mix(1., .25, vPb.z);');
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', shine('mix(.10, .0, vPb.z)', '.35') + '#include <opaque_fragment>');
  }; m.customProgramCacheKey = () => 'plate' + (heap ? 1 : 0); return m;
}

// 會動的盤子（手上、架上、機器、天上飛的）：每格重新排一次，一次畫完
const _o = new THREE.Object3D(), _m = new THREE.Matrix4();
export class Batch {
  constructor(scene, art, max = 2400, seg = 20) { const g = plateGeo(seg); this.iB = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.iB.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iB', this.iB); const m = (this.m = new THREE.InstancedMesh(g, plateMat(art), max)); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; this.max = max; this.n = 0; scene.add(m); }
  begin() { this.n = 0; }
  mat(M, k, d, a) { const i = this.n; if (i >= this.max) return; M.toArray(this.m.instanceMatrix.array, i * 16); const b = this.iB.array, j = i * 4; b[j] = k & 7; b[j + 1] = d & 7; b[j + 2] = a; b[j + 3] = 0; this.n++; }
  // 位置、旋轉（尤拉角）、大小、圖案、髒污種類、多髒
  add(x, y, z, rx, ry, rz, s, k, d, a) { _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); _o.scale.setScalar(s); _o.updateMatrix(); this.mat(_o.matrix, k, d, a); }
  // 一疊：從 (x,y,z) 往上疊 n 個；par 是父物件的矩陣；bend 是歪掉的方向（每往上一個多歪一點）
  stack(par, x, y, z, n, a, seed = 0, s = PR, bx = 0, bz = 0, wob = 0.004) { let px = 0, pz = 0; for (let i = 0; i < n; i++) { const h = (i * 7 + seed * 13) >>> 0, t = i / 12, q = t * t; px = bx * q; pz = bz * q; _o.position.set(x + px + ((h % 5) - 2) * wob, y + i * PITCH * (s / PR), z + pz + (((h * 3) % 5) - 2) * wob); _o.rotation.set(bz * t * 1.6, h * 1.7, -bx * t * 1.6); _o.scale.setScalar(s); _o.updateMatrix(); if (par) { _m.multiplyMatrices(par, _o.matrix); this.mat(_m, h, h >> 1, a); } else this.mat(_o.matrix, h, h >> 1, a); } }
  end() { const m = this.m, n = this.n; m.count = n; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; this.iB.clearUpdateRanges(); this.iB.addUpdateRange(0, n * 4); this.iB.needsUpdate = true; } }
}
