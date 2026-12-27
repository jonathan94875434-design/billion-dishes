import { POS, WALL } from './data.js';
import { $, clamp, lerp, ss } from './util.js';
// 開場的小故事和結局。鏡頭直接在場景裡飛，字打在下面。按空白鍵跳過。
const H = POS.hatch;
// [秒, 字, 從哪裡, 看哪裡, 到哪裡, 看哪裡]
export const INTRO = [
  [3.0, '吃到飽，一個人 $38.5。你們吃得很飽。', [-9, 5.2, 3], [-3.5, 7.4, 18.6], [-5.5, 5.6, 5.5], [-3.5, 7.8, 18.6]],
  [2.6, '結帳的時候，你摸了摸口袋。', [H.x - 2.6, 1.7, 11.2], [H.x, 1.75, WALL + 1], [H.x - 1.2, 1.7, 12.6], [H.x + 0.1, 1.75, WALL + 1]],
  [2.4, '朋友也摸了摸口袋。', [H.x + 1.6, 1.7, 13], [H.x + 0.1, 1.72, WALL + 1], [H.x + 0.6, 1.72, 13.9], [H.x + 0.15, 1.75, WALL + 1]],
  [2.8, '老喬：「沒帶錢？那就洗碗。」', [H.x + 0.1, 1.74, 14.3], [H.x + 0.15, 1.78, WALL + 1], [H.x + 0.15, 1.76, 14.6], [H.x + 0.15, 1.78, WALL + 1], 1],
  [4.4, '「也沒有很多。大概十億個。」', [2, 1.6, 13], [0, 3, -20], [6, 7.5, 12.5], [0, 7, -34], 1],
];
export const END = [
  [3.2, '老喬：「咦，你的錢包？」', [H.x - 1.4, 1.7, 13.2], [H.x + 0.1, 1.75, WALL + 1], [H.x - 0.6, 1.72, 13.9], [H.x + 0.1, 1.76, WALL + 1], 1],
  [3.0, '「早說你有帶錢嘛。」', [H.x + 0.5, 1.72, 14.1], [H.x + 0.15, 1.78, WALL + 1], [H.x + 0.3, 1.74, 14.4], [H.x + 0.15, 1.78, WALL + 1], 1],
  [3.6, '門開了。', [-6.5, 2, 9.5], [-3, 1.5, WALL], [-3.4, 1.6, 12.4], [-3, 1.4, WALL], 2],
  [5.0, '十億個盤子，全部洗完。', [2, 3, 12], [0, 2, -20], [9, 14, 14], [0, 0, -26]],
];
export const Film = {
  play(list, end) { this.film = { l: list, i: -1, t: 0, end }; document.body.classList.add('film'); this._next(); },
  _next() { const f = this.film; f.i++; f.t = 0; const s = f.l[f.i]; if (!s) return this.skipFilm(); $('cap').textContent = s[1]; $('film').hidden = false; if (s[6] === 1) { this.audio.talk(s[1].length); this.boss.say_ = 1.4; } if (s[6] === 2) this.openDoor(); if (f.i === 0 && this.audio.c) this.audio.play('ding', 0.4); },
  skipFilm() { const f = this.film; if (!f) return; if (f.l === END) this.openDoor(); this.film = null; document.body.classList.remove('film'); $('film').hidden = true; f.end && f.end(); },
  filmCam(dt) { const f = this.film, s = f.l[f.i]; f.t += dt; const u = ss(0, 1, clamp(f.t / s[0], 0, 1)) * 0.7 + clamp(f.t / s[0], 0, 1) * 0.3, m = (a, b) => a.map((v, i) => lerp(v, b[i], u)), p = m(s[2], s[4]), q = m(s[3], s[5]), c = this.cam; c.position.set(...p); c.up.set(0, 1, 0); c.lookAt(...q); if (f.t >= s[0]) this._next(); },
  openDoor() { if (this.doorOn) return; this.doorOn = true; this.world.lock.visible = false; this.audio.play('clunk', 0.6, 0.8); this.audio.play('fan', 0.5); },
};
