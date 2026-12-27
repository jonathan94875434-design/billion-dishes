import * as THREE from 'three';
export const q = new URLSearchParams(location.search), NOLOCK = q.has('nolock');
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rnd = (a, b) => a + Math.random() * (b - a), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
export const esc = (s) => String(s).replace(/[<>&"]/g, '');
export const $ = (id) => document.getElementById(id);
// 固定的亂數：每個人看到的世界要一樣
export const seeded = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
