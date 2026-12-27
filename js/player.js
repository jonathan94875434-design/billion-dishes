import { clamp, lerp } from './util.js';
// 自己的移動：走、跑、跳、爬盤子山、撞到東西會停。
const R = 0.32, STEP = 0.42;
export class Player {
  constructor(heap, solids) { this.heap = heap; this.solids = solids; this.x = 0; this.y = 0; this.z = 9; this.vx = this.vy = this.vz = 0; this.yaw = 0; this.pitch = 0; this.ground = true; this.eye = 1.62; this.dip = 0; this.land = 0; this.ax = this.az = 0; this.walk = 0; }
  // 腳下多高、會不會撞到
  at(x, z, y) { let h = this.heap.h(x, z); if (h > y + 1.1) return [h, true]; for (const s of this.solids) { if (!s.on || x + R < s.x0 || x - R > s.x1 || z + R < s.z0 || z - R > s.z1) continue; if (s.h <= y + STEP) h = Math.max(h, s.h); else if (s.y < y + 1.7) return [h, true]; } return [h, false]; }
  update(dt, ix, iz, sprint, jump, mul = 1) {
    const l = Math.hypot(ix, iz), c = Math.cos(this.yaw), s = Math.sin(this.yaw), wx = l ? (ix * c + iz * s) / l : 0, wz = l ? (-ix * s + iz * c) / l : 0; let sp = (sprint ? 7.4 : 5) * mul; const h0 = this.heap.h(this.x, this.z); if (l && h0 > 0.05) { const k = (this.heap.h(this.x + wx * 0.5, this.z + wz * 0.5) - h0) / 0.5; sp *= k > 0 ? 1 / (1 + k * 0.75) : 1; }
    const k = 1 - Math.exp(-dt * (this.ground ? 13 : 4)), ox = this.vx, oz = this.vz; this.vx = lerp(this.vx, wx * sp, k); this.vz = lerp(this.vz, wz * sp, k); this.ax = (this.vx - ox) / Math.max(dt, 0.004); this.az = (this.vz - oz) / Math.max(dt, 0.004); if (jump && this.ground) { this.vy = 6.2; this.ground = false; } this.vy -= 17 * dt;
    let nx = clamp(this.x + this.vx * dt, -43.5, 43.5), nz = clamp(this.z + this.vz * dt, -82, 15.7); if (this.at(nx, this.z, this.y)[1]) { nx = this.x; this.vx *= 0.2; } this.x = nx; if (this.at(this.x, nz, this.y)[1]) { nz = this.z; this.vz *= 0.2; } this.z = nz;
    const [h] = this.at(this.x, this.z, this.y); this.y += this.vy * dt; const was = this.ground; if (this.y <= h || (was && this.vy <= 0 && this.y - h < 0.38)) { if (!was && this.vy < -3) { this.land = Math.min(1, -this.vy / 12); this.dip = this.land * 0.22; } const d = h - this.y; this.y = d > 0.05 ? lerp(this.y, h, 1 - Math.exp(-dt * 22)) : h; if (h - this.y > 0.6) this.y = h - 0.6; this.vy = 0; this.ground = true; } else this.ground = false;
    this.dip = lerp(this.dip, 0, 1 - Math.exp(-dt * 9)); const v = Math.hypot(this.vx, this.vz); this.v = v; if (this.ground && v > 0.6) { const w = this.walk; this.walk += v * dt; return Math.floor(w / 2.1) !== Math.floor(this.walk / 2.1); } return false;
  }
}
