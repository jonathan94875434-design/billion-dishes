import * as THREE from 'three';
// 拼模型的工具：每一塊自己有顏色，最後併成一個形狀（一個模型只要畫一次）。
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
const col = new Map(), C = (c) => { if (typeof c !== 'number') return c; let k = col.get(c); if (!k) col.set(c, (k = new THREE.Color(c))); return k; };
const cache = new Map(), memo = (k, f) => { let g = cache.get(k); if (!g) cache.set(k, (g = f())); return g; };

// 圓角方塊：玩具感的關鍵
export function rbox(w, h, d, r = 0.05, s = 1) {
  r = Math.min(r, w / 2, h / 2, d / 2); const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), P = g.attributes.position, N = g.attributes.normal, k = 0.5 / n;
  for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); _n.copy(_v); _n.x -= Math.sign(_n.x) * k; _n.y -= Math.sign(_n.y) * k; _n.z -= Math.sign(_n.z) * k; const ax = Math.abs(_v.x) > 0.4999 ? 0 : Math.abs(_v.y) > 0.4999 ? 1 : 2; _n.normalize(); P.setXYZ(i, Math.sign(_v.x) * (w / 2 - r) + _n.x * r, Math.sign(_v.y) * (h / 2 - r) + _n.y * r, Math.sign(_v.z) * (d / 2 - r) + _n.z * r); N.setXYZ(i, _n.x, _n.y, _n.z); void ax; }
  return g;
}
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.stack = []; this.m = new THREE.Matrix4(); }
  // 整組一起搬動、旋轉：at(…, () => { … })
  at(x, y, z, ry, f, rx = 0, rz = 0) { const o = this.m.clone(); this.m.multiply(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry || 0, rz)), _s.set(1, 1, 1))); f(this); this.m.copy(o); return this; }
  put(g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const src = g.index ? memo(g, () => g.toNonIndexed()) : g, P = src.attributes.position, N = src.attributes.normal, k = C(c), M = new THREE.Matrix4().compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.m), nm = new THREE.Matrix3().getNormalMatrix(M);
    for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(M); _n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z); this.c.push(k.r, k.g, k.b); } return this;
  }
  box(c, x, y, z, w, h, d, r = 0.04, rx = 0, ry = 0, rz = 0) { return this.put(r > 0 ? rbox(w, h, d, r) : memo('b', () => new THREE.BoxGeometry(1, 1, 1)), c, x, y, z, rx, ry, rz, ...(r > 0 ? [1] : [w, h, d])); }
  // 圓柱：軸 y；r2 是上面的半徑
  cyl(c, x, y, z, r, h, seg = 16, r2 = r, rx = 0, rz = 0, open = false) { return this.put(new THREE.CylinderGeometry(r2, r, h, seg, 1, open), c, x, y, z, rx, 0, rz); }
  rod(c, a, b, r, seg = 8, r2 = r) { const d = new THREE.Vector3().subVectors(b, a), l = d.length(), g = new THREE.CylinderGeometry(r2, r, l, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, d.normalize())); return this.put(g, c, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); }
  ball(c, x, y, z, r, sx = 1, sy = sx, sz = sx, a = 16, b = 12) { return this.put(memo(`s${a},${b}`, () => new THREE.SphereGeometry(1, a, b)), c, x, y, z, 0, 0, 0, r * sx, r * sy, r * sz); }
  cap(c, a, b, r, seg = 10) { this.rod(c, a, b, r, seg); this.ball(c, a.x, a.y, a.z, r, 1, 1, 1, seg, 8); return this.ball(c, b.x, b.y, b.z, r, 1, 1, 1, seg, 8); }
  lathe(c, pts, x = 0, y = 0, z = 0, seg = 24, rx = 0, rz = 0, s = 1) { return this.put(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(Math.max(1e-4, p[0]), p[1])), seg), c, x, y, z, rx, 0, rz, s); }
  tube(c, pts, r, seg = 20, rad = 8, closed = false) { return this.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, rad, closed), c); }
  torus(c, x, y, z, R, r, rx = 0, ry = 0, rz = 0, a = 24, b = 8, arc = Math.PI * 2) { return this.put(new THREE.TorusGeometry(R, r, b, a, arc), c, x, y, z, rx, ry, rz); }
  // 平面輪廓拉出厚度：pts 是 [x, y]，厚度往 z
  slab(c, pts, d, x = 0, y = 0, z = 0, ry = 0, bev = 0.03, rx = 0) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))), { depth: Math.max(0.001, d - bev * 2), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelOffset: -bev, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -d / 2 + bev); return this.put(g, c, x, y, z, rx, ry, 0); }
  // 靠近地面的地方暗一點，東西才會站在地上
  ground(y0 = 0, h = 0.9, k = 0.62) { for (let i = 0; i < this.p.length; i += 3) { const t = Math.min(1, Math.max(0, (this.p[i + 1] - y0) / h)), a = k + (1 - k) * Math.sqrt(t); this.c[i] *= a; this.c[i + 1] *= a; this.c[i + 2] *= a; } return this; }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}
// 做一個模型：mk(材質, (g) => { … })
export const mk = (mat, f, cast = true, recv = true) => { const g = new Geo(); f(g); const m = new THREE.Mesh(g.build(), mat); m.castShadow = cast; m.receiveShadow = recv; return m; };
export const noise2 = (() => { const h = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }, S = (t) => t * t * (3 - 2 * t); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = S(x - i), v = S(y - j), a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; })();
