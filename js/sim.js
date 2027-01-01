import { TOTAL, UP, SOAK, CARRY, WASHER, PGUN, FLY, VAL, EVT, QUEST, RARE, RMAX, HAND, HANDPAY, WAVE, SPEED, rateOf } from './data.js';

// 規則。只在房主那邊跑；訪客送動作（act），這裡算完把事件放進 ev、狀態放進 snap()。
// 盤子的總數永遠守恆：山上的 ＝ 全部 － 送出的 － 髒盤區 － 乾淨架 － 機器裡 － 手上 － 空中。
const int = (v, a, b) => Math.min(b, Math.max(a, Math.floor(+v || 0)));
const MACH = Object.keys(UP).filter((k) => UP[k].mach);
// 看現在狀態就知道做到哪的任務
const QS = { mlv: (s) => Math.max(0, ...MACH.map((k) => s.L(k))), mgold: (s) => MACH.filter((k) => s.L(k) >= 10).length, own: (s, q) => (s.L(q[1]) ? 1 : 0), star: (s) => RARE.filter((r) => s.rare.filter((x) => x === r[0]).length >= RMAX).length, wave: (s) => s.st.wave, order: (s) => s.st.order, gold: (s) => s.st.gold };
export class Sim {
  constructor(s, rnd = Math.random, now = 0, stars = 0) {
    this.rnd = rnd; this.ev = []; this.air = new Map(); this.aid = 1; this.fl = { c: 0, w: 0, s: 0 }; this.acc = { c: 0, w: 0, s: 0, k: 0 };
    this.served = 0; this.money = 0; this.earned = 0; this.soak = 0; this.dirty = 0; this.clean = 0; this.wm = { n: 0, t: 0 }; this.broke = 0; this.lv = {}; this.dug = []; this.rare = []; this.players = {}; this.evt = null; this.evT = 70; this.t = 0; this.fin = 0; this.stars = stars; this.q = 0; this.qn = 0; this.best = 0; this.en = 0; this.wv = 0; this.st = { coon: 0, fly: 0, serve: 0, washed: 0, wave: 0, order: 0, gold: 0 }; this.off = null;
    if (s) this.load(s, now);
  }
  load(s, now) {
    for (const k of ['served', 'money', 'earned', 'soak', 'dirty', 'clean', 'broke', 't', 'fin', 'stars', 'q', 'qn', 'best', 'en']) if (Number.isFinite(s[k])) this[k] = s[k]; if (s.v !== 2) this.q = this._oldq(this.q);
    this.lv = { ...s.lv }; this.dug = [...(s.dug || [])]; this.rare = [...(s.rare || [])]; this.st = { ...this.st, ...s.st }; for (const k in this.lv) if (!UP[k]) delete this.lv[k]; else this.lv[k] = Math.min(this.lv[k] | 0, UP[k].cost.length); for (const k in s.players || {}) this.players[k] = { ...s.players[k], on: false, k: '', n: 0, ride: '' };
    if (this.fin === 1) this.fin = 0;
    if (s.v !== 2 && this.served > 0 && !this.fin) this._grow();
    const away = Math.min(1800, (now - (s.at || now)) / 1000), r = Math.min(this.rate('c'), this.rate('w'), this.rate('s')) * 0.4;
    if (away > 60 && r > 0 && !this.fin) { const n = Math.min(Math.floor(away * r), Math.max(0, this.pile - 1000)); if (n > 0) { this.served += n; const m = n * this.val(); this.money += m; this.earned += m; this.off = { t: away, n, m }; } }
    this.soak = Math.min(this.soak, this.pile);
  }
  save(now = Date.now()) { const o = { v: 2, at: now }; for (const k of ['served', 'money', 'earned', 'soak', 'dirty', 'clean', 'broke', 'lv', 'dug', 'rare', 't', 'fin', 'stars', 'q', 'qn', 'best', 'st', 'en']) o[k] = this[k]; o.dirty += this.wm.n; o.players = {}; for (const k in this.players) { const p = this.players[k]; o.players[k] = { name: p.name, w: p.w, s: p.s, b: p.b }; } return JSON.parse(JSON.stringify(o)); }

  // 第一版的存檔：機器現在有很多級，照賺過的錢補升，才不會一改版就變慢
  _grow() { for (const id of ['carwash', 'fire', 'pool', 'ufo']) if (!this.dug.includes(id) && this.served >= UP[id].need) this.dug.push(id); let b = this.earned - this.money; for (const k in this.lv) for (let i = 0; i < this.lv[k]; i++) b -= UP[k].cost[i]; for (let i = 0; i < 300; i++) { const id = Object.keys(UP).filter((k) => this.can(k, Infinity)).sort((x, y) => UP[x].cost[this.L(x)] - UP[y].cost[this.L(y)])[0]; if (!id || UP[id].cost[this.L(id)] > b) break; b -= UP[id].cost[this.L(id)]; this.lv[id] = this.L(id) + 1; } this.up2 = 1; }
  // 第一版存檔的任務編號 → 現在的
  _oldq(n) { let i = 0; for (; i < QUEST.length; i++) if (!QUEST[i][4] && n-- <= 0) return i; return QUEST.findIndex((q, j) => j > 0 && q[4] && !QUEST.slice(j).some((x) => !x[4])); }

  // ───────── 算出來的數字 ─────────
  L(id) { return this.lv[id] | 0; }
  get out() { let n = this.dirty + this.clean + this.wm.n; for (const k in this.players) n += this.players[k].n; for (const a of this.air.values()) n += a.n; return n; }
  get pile() { return TOTAL - this.served - this.out; }
  get free() { return this.fin ? 0 : Math.max(0, this.pile - 1); }        // 最後一個要留給人親手洗
  val() { return VAL * (1 + 0.05 * this.rare.length) * (1 + 0.15 * this.L('tip')) * (1 + 0.25 * this.stars) * (this.evt && this.evt.id === 'rush' ? 3 : 1); }
  // 泡泡海嘯沖下來的時候，所有機器快幾倍
  get boost() { return this.wv > 0 ? WAVE.mul[this.L('wave') - 1] || 1 : 1; }
  rate(p) {
    const R = (k) => rateOf(k, this.L(k)), B = this.boost;
    if (p === 'c') return (R('belt') + R('crane') + R('ufo') + R('hole')) * SPEED ** this.L('motor') * B;
    if (p === 'w') return (R('carwash') + R('pool') + R('factory') + R('volcano')) * SPEED ** this.L('soap') * B * (this.evt ? (this.evt.id === 'foam' ? 2 : this.evt.id === 'pipe' ? 0.15 : 1) : 1);
    return (R('slide') + R('sushi') + R('cannon') + R('train') + R('rocket')) * SPEED ** this.L('oil') * B;
  }
  // 機器一秒賺多少（獎金都照這個算，後期才不會變成零錢）
  get inc() { return this.fl.s * VAL * (1 + 0.05 * this.rare.length) * (1 + 0.15 * this.L('tip')) * (1 + 0.25 * this.stars) / this.boost; }
  cap(p) { if (p === 'hand') return HAND; if (p === 'haul') return this.L('cart') ? CARRY.cart[this.L('cart') - 1] : CARRY.tub; if (p === 'fork') return CARRY.fork[Math.max(1, this.L('fork')) - 1]; return this.L('pgun') ? PGUN.cap[this.L('pgun') - 1] : 0; }
  get kinds() { return new Set(this.rare).size; }
  // 髒盤區、乾淨架放得下多少：跟著裝備自動變大，不用另外管
  room(p) { const c = Math.max(this.L('tub') || this.L('cart') ? this.cap('haul') : HAND, this.L('fork') ? this.cap('fork') : 0), w = this.L('washer') ? WASHER.n[this.L('washer') - 1] : 0; return p === 'd' ? Math.ceil(Math.max(60, c * 4, w * 3, this.rate('c') * 6, this.rate('w') * 5)) : Math.ceil(Math.max(60, c * 3, w * 3, this.rate('w') * 6, this.rate('s') * 5, this.rate('c') * 4)); }

  ch(k, n = 1) { if (this.L('wave') && this.wv <= 0) this.en = Math.min(1, this.en + WAVE.gain[k] * n); }

  // ───────── 進出 ─────────
  join(pid, name) { const p = this.players[pid] || (this.players[pid] = { w: 0, s: 0, b: 0 }); Object.assign(p, { name, on: true, k: '', n: 0, gear: 'hand', ride: '' }); this.ev.push(['join', pid, name]); }
  leave(pid) { const p = this.players[pid]; if (!p) return; if (p.last) { p.last = false; this.ev.push(['lastback']); } p.on = false; p.n = 0; p.k = ''; p.ride = ''; this.ev.push(['leave', pid]); }

  pay(n, mul = 1, pid = '') { const m = n * this.val() * mul; this.served += n; this.money += m; this.earned += m; if (pid && this.players[pid]) this.players[pid].s += n; this.quest('serve', n); return m; }
  smash(n, pid) { this.broke += n; const p = this.players[pid]; if (p) p.b += n; const q = QUEST[this.q], f = q && q[0] === 'smash' ? 0 : Math.min(this.money, n * 0.5); this.money -= f; this.quest('smash', n); return f; }
  quest(k, n = 1) {
    const q = QUEST[this.q]; if (!q) return; if (q[0] !== k) return;
    if (k === 'serve') this.qn = q[1] > 100 ? this.served : this.qn + n; else if (k === 'rare') this.qn = this.kinds; else if (QS[k]) this.qn = QS[k](this, q); else if (k === 'stack' || k === 'load') this.qn = Math.max(this.qn, n); else this.qn += n;
    if (this.qn >= (k === 'own' ? 1 : q[1])) { this.money += q[3]; this.earned += q[3]; this.ev.push(['quest', this.q, q[3]]); this.q++; this.qn = 0; this._qskip(); }
  }
  // 早就做到的直接跳過
  _qskip() { for (let q; (q = QUEST[this.q]);) { const k = q[0], done = k === 'serve' && q[1] > 100 ? this.served >= q[1] : k === 'rare' ? this.kinds >= q[1] : QS[k] ? QS[k](this, q) >= (k === 'own' ? 1 : q[1]) : k === 'dig' ? this.L('carwash') : k === 'buy' ? Object.keys(this.lv).length : k === 'coon' ? this.st.coon >= q[1] : 0; if (!done) return; this.money += q[3]; this.earned += q[3]; this.ev.push(['quest', this.q, q[3]]); this.q++; } }

  // ───────── 動作：回傳有沒有做成 ─────────
  act(pid, a) {
    const p = this.players[pid]; if (!p || !p.on || !a || typeof a !== 'object') return false; const f = this['a_' + String(a.k).replace(/\W/g, '')]; return f ? !!f.call(this, p, a, pid) : false;
  }
  a_gear(p, a) { if (!['hand', 'haul', 'gun', 'pgun'].includes(a.g) || p.ride) return 0; if (a.g === 'haul' && !this.L('tub') && !this.L('cart')) return 0; if ((a.g === 'gun' || a.g === 'pgun') && !this.L(a.g)) return 0; if (p.last) return 0; if (p.n > (a.g === 'gun' ? 0 : this.cap(a.g)) || (p.n && a.g === 'pgun' && p.k === 'd')) this._back(p); p.gear = a.g; return 1; }
  _back(p) { if (p.k === 'c') this.clean += p.n; p.n = 0; p.k = ''; }
  mode(p) { return p.ride === 'fork' ? 'fork' : p.gear; }
  a_grab(p, a, pid) {
    const m = this.mode(p); if (m === 'gun' || m === 'pgun' || p.ride === 'fire' || p.last) return 0; const c = this.cap(m), want = a.w ? 'c' : 'd'; if (p.n && p.k !== want) { if (!a.w || p.k === 'c') return 0; }
    let n = Math.min(m === 'fork' ? c : int(a.n, 1, Math.ceil(c / 5)), c - p.n, this.free); const k = p.n ? p.k : want; if (k === 'c') n = Math.min(n, this.soak); if (n <= 0) return 0; if (k === 'c') this.soak -= n; else this.soak = Math.min(this.soak, this.pile - n);
    p.k = k; p.n += n; this.quest('pick', n); if (p.n >= c) this.quest('load', p.n); this.ev.push(['grab', pid, n, k, +(+a.x || 0).toFixed(1), +(+a.z || 0).toFixed(1)]); return 1;
  }
  a_drop(p, a, pid) { if (!p.n || p.k !== 'd' || p.last) return 0; const n = Math.min(p.n, this.room('d') - this.dirty); if (n <= 0) { this.ev.push(['full', pid, 'd']); return 0; } p.n -= n; this.dirty += n; if (!p.n) p.k = ''; if (n >= 5) this.ch('trip', p.ride ? 1.6 : 1); this.quest('drop', n); this.ev.push(['drop', pid, n]); return 1; }
  a_put(p, a, pid) { if (!p.n || p.k !== 'c' || p.last) return 0; const n = Math.min(p.n, Math.max(0, this.room('c') - this.clean)); if (n <= 0) { this.ev.push(['full', pid, 'c']); return 0; } p.n -= n; this.clean += n; if (!p.n) p.k = ''; this.ev.push(['put', pid, n]); return 1; }
  a_wash(p, a, pid) {
    if (p.last) { p.k = 'c'; this.ev.push(['lastclean', pid]); return 1; } if (this.dirty < 1) return 0; const sp = this.L('sponge'), n = Math.min(this.dirty, sp >= 3 ? 2 : 1); this.dirty -= n; this.clean += n; p.w += n; this.st.washed += n; this.ch('wash'); this.quest('wash', n); const m = Math.floor((HANDPAY[sp] || 0) * this.inc); this.money += m; this.earned += m;
    if (a.r && RARE.some((r) => r[0] === a.r) && this.rare.filter((x) => x === a.r).length < RMAX) { this.rare.push(a.r); this.ev.push(['rare', pid, a.r]); this.quest('rare'); this.quest('star'); } this.ev.push(['wash', pid, n, m]); return 1;
  }
  a_soak(p, a, pid) { const m = p.ride === 'fire' ? SOAK.fire[this.L('fire') - 1] : p.gear === 'gun' ? SOAK.gun[this.L('gun') - 1] : 0; if (!m) return 0; const n = Math.min(int(m * Math.min(0.5, +a.t || 0) + this.rnd(), 0, 1e7), this.pile - 1 - this.soak); if (n <= 0) return 0; this.soak += n; p.w += n; this.ch('soak', Math.min(0.5, +a.t || 0)); this.quest('soak', n); return 1; }
  a_dish(p, a, pid) { if (!this.L('washer') || this.wm.n || this.dirty < 1) return 0; this._dish(); this.ch('dish'); this.ev.push(['dish', pid]); return 1; }
  _dish() { const n = Math.min(this.dirty, WASHER.n[this.L('washer') - 1]); this.dirty -= n; this.wm = { n, t: Math.max(1, WASHER.t / SPEED ** this.L('soap')) }; }
  a_take(p, a, pid) { const m = this.mode(p); if (m === 'gun' || p.ride === 'fire' || p.last || (p.n && p.k !== 'c')) return 0; const q = Math.max(1, Math.ceil(this.cap(m) / 4)), n = Math.min(m === 'pgun' || m === 'fork' ? 1e9 : a.n ? int(a.n, 1, q) : q, this.cap(m) - p.n, this.clean); if (n <= 0) return 0; this.clean -= n; p.n += n; p.k = 'c'; this.ev.push(['take', pid, n]); return 1; }
  a_serve(p, a, pid) {
    if (p.last) { if (p.k !== 'c') return 0; p.last = false; p.n = 0; this.pay(1, 1, pid); this.fin = 2; this.evt = null; this.ev.push(['done', pid]); return 1; }
    if (!p.n || p.k !== 'c') return 0; const n = p.n; if (p.gear === 'hand' && !p.ride) this.quest('stack', n); p.n = 0; p.k = ''; if (n >= 5) this.ch('trip', p.ride ? 1.6 : 1); const m = this.pay(n, 1, pid); this.ev.push(['serve', pid, n, m]); return 1;
  }
  // 飛盤、盤子槍：先離手，落點由丟的人回報
  a_throw(p, a, pid) { const g = p.gear === 'pgun', n = Math.min(p.n, g ? PGUN.shot[this.L('pgun') - 1] : 1); if (n <= 0 || p.ride || p.last) return 0; p.n -= n; const id = this.aid++, k = p.k; if (!p.n) p.k = ''; this.air.set(id, { n, k, pid, t: 6, g }); const v = (Array.isArray(a.v) ? a.v : []).slice(0, 6).map((x) => +(+x || 0).toFixed(2)); this.ev.push(['throw', pid, id, n, k, v, g ? 1 : 0, a.c | 0]); return 1; }
  a_land(p, a, pid) {
    const s = this.air.get(a.id); if (!s || s.pid !== pid) return 0; this.air.delete(a.id);
    if (a.to === 'hatch' && s.k === 'c') { const m = this.pay(s.n, s.g ? PGUN.bonus : FLY.hatch, pid); this.ch(s.g ? 'shot' : 'fly'); if (!s.g) { this.st.fly++; this.quest('fly'); } this.ev.push(['fly', pid, a.id, s.n, m, s.g ? 1 : 0]); return 1; }
    if (a.to === 'sink' && s.k === 'd' && this.dirty + s.n <= this.room('d')) { this.dirty += s.n; this.ev.push(['in', pid, a.id, 'd']); return 1; }
    if (a.to === 'rack' && s.k === 'c') { this.clean += s.n; this.ev.push(['in', pid, a.id, 'c']); return 1; }
    if (a.to === 'coon' && this._coon(pid)) { this.ev.push(['in', pid, a.id, 'x']); return 1; }
    const o = this.players[a.to]; if (o && o.on && o !== p && !o.ride && !o.last && o.gear !== 'gun' && (!o.n || o.k === s.k) && o.n + s.n <= this.cap(o.gear)) { o.n += s.n; o.k = s.k; this.ev.push(['catch', a.to, a.id, pid]); return 1; }
    this.smash(s.n, pid); this.ev.push(['smash', pid, a.id, s.n]); return 1;
  }
  a_spill(p, a, pid) { const n = int(a.n, 1, p.n); if (!p.n || p.last || this.mode(p) !== 'hand') return 0; p.n -= n; if (!p.n) p.k = ''; const f = this.smash(n, pid); this.ev.push(['spill', pid, n, f]); return 1; }
  can(id, m = this.money) { const u = UP[id], l = this.L(id); return !!u && l < u.cost.length && this.served >= u.need && !(u.dig && !this.dug.includes(id)) && !(id === 'tub' && this.L('cart')) && m >= u.cost[l]; }
  _buy(id) { const l = this.L(id); this.money -= UP[id].cost[l]; this.lv[id] = l + 1; this.quest('buy'); if (id === 'carwash' && !l) this.quest('dig'); for (const k of ['mlv', 'mgold', 'own']) this.quest(k); return l + 1; }
  a_buy(p, a, pid) { if (typeof a.id !== 'string' || !Object.hasOwn(UP, a.id) || !this.can(a.id)) return 0; this.ev.push(['buy', pid, a.id, this._buy(a.id)]); return 1; }
  // 買得起的全部買，從便宜的開始
  a_buyall(p, a, pid) { const l = []; for (let i = 0; i < 80; i++) { const id = Object.keys(UP).filter((k) => this.can(k)).sort((x, y) => UP[x].cost[this.L(x)] - UP[y].cost[this.L(y)])[0]; if (!id) break; l.push([id, this._buy(id)]); } if (!l.length) return 0; this.ev.push(['buys', pid, l]); return 1; }
  // 泡泡海嘯
  a_wave2(p, a, pid) { const L = this.L('wave'); if (!L || this.en < 1 || this.wv > 0 || this.fin) return 0; this.en = 0; this.wv = WAVE.dur[L - 1]; const n = Math.floor(Math.min(this.pile - 1 - this.soak, Math.max(400 * L, this.rate('c') * this.wv * 0.5))); if (n > 0) this.soak += n; this.st.wave++; this.quest('wave'); this.ev.push(['tsunami', pid, this.wv, WAVE.mul[L - 1]]); return 1; }
  a_ride(p, a, pid) { const v = a.v === 'fork' || a.v === 'fire' ? a.v : ''; if (p.last) return 0; if (v) { if (!this.L(v) || p.ride) return 0; for (const k in this.players) if (this.players[k].on && this.players[k].ride === v) return 0; } if (p.n) this._back(p); p.ride = v; this.ev.push(['ride', pid, v]); return 1; }
  a_fix(p, a, pid) { if (!this.evt || this.evt.id !== 'pipe') return 0; const m = this._prize(8); this.ch('prize', 0.6); this.evt = null; this.evT = this._gap(); this.ev.push(['fixed', pid, m]); return 1; }
  a_coon(p, a, pid) { return this._coon(pid); }
  _coon(pid) { const g = this.evt && this.evt.id === 'gold'; if (!this.evt || (this.evt.id !== 'coon' && !g)) return 0; const m = this._prize(g ? 35 : 20); this.ch('prize', g ? 1.6 : 1); this.evt = null; this.evT = this._gap(); const k = g ? 'gold' : 'coon'; this.st[k]++; this.quest(k); this.ev.push([k, pid, m]); return 1; }
  _prize(sec) { const m = Math.ceil(Math.max(12, Math.min(this.earned * 0.01, this.inc * sec), Math.min(this.earned * 0.004, this.inc * sec * 3))); this.money += m; this.earned += m; return m; }
  a_last(p, a, pid) { if (this.fin !== 1 || p.n || p.ride) return 0; for (const k in this.players) if (this.players[k].last) return 0; p.last = true; this.soak = 0; p.n = 1; p.k = 'd'; p.gear = 'hand'; this.ev.push(['last', pid]); return 1; }
  a_wave(p, a, pid) { this.ev.push(['wave', pid]); return 1; }

  // ───────── 每一格 ─────────
  _gap() { return 55 + this.rnd() * 45; }
  tick(dt) {
    if (this.fin === 2) return; this.t += dt; if (this.L('wave')) { if (this.wv > 0) { this.wv = Math.max(0, this.wv - dt); if (!this.wv) this.ev.push(['waveend']); } else this.en = Math.min(1, this.en + dt / WAVE.T); } const A = this.acc, F = this.fl, k = 1 - Math.exp(-dt / 2.5); let c = 0, w = 0, s = 0; const s0 = this.served;
    // 送 → 洗 → 收（先把後面清空，前面才進得來）
    A.s = Math.min(A.s + this.rate('s') * dt, this.rate('s') + 1); s = Math.min(Math.floor(A.s), this.clean); if (s > 0) { A.s -= s; this.clean -= s; this.pay(s); }
    if (this.wm.n) { this.wm.t -= dt; if (this.wm.t <= 0 && this.clean + this.wm.n <= Math.max(this.room('c'), this.wm.n)) { this.clean += this.wm.n; w += this.wm.n; this.wm = { n: 0, t: 0 }; this.ev.push(['dishdone']); } } else if (this.L('washer') > 1 && this.dirty >= 30 && this.clean < this.room('c')) this._dish();
    A.w = Math.min(A.w + this.rate('w') * dt, this.rate('w') + 1); { const n = Math.min(Math.floor(A.w), this.dirty, Math.max(0, this.room('c') - this.clean)); if (n > 0) { A.w -= n; this.dirty -= n; this.clean += n; w += n; } }
    A.c = Math.min(A.c + this.rate('c') * dt, this.rate('c') + 1); { let n = Math.min(Math.floor(A.c), this.free); if (n > 0) { const q = Math.min(n, this.soak, Math.max(0, this.room('c') - this.clean)), d = Math.min(n - q, Math.max(0, this.room('d') - this.dirty), Math.max(0, this.pile - this.soak)); this.soak -= q; this.clean += q; this.dirty += d; c = q + d; A.c -= c; } }
    if (this.L('tower') && !this.fin) { A.k += rateOf('tower', this.L('tower')) * SPEED ** this.L('soap') * this.boost * dt; const n = Math.max(0, Math.min(Math.floor(A.k), this.pile - 1 - this.soak, Math.floor(Math.max(6e6, this.rate('c') * 8)) - this.soak)); A.k = 0; this.soak += n; }
    F.c += (c / dt - F.c) * k; F.w += (w / dt - F.w) * k; F.s += ((this.served - (this._ls ?? s0)) / dt - F.s) * k; this._ls = this.served;
    for (const [id, o] of this.air) if ((o.t -= dt) <= 0) { this.air.delete(id); this.smash(o.n, o.pid); this.ev.push(['smash', o.pid, id, o.n]); }
    for (const id of ['carwash', 'fire', 'pool', 'ufo']) if (!this.dug.includes(id) && this.served >= UP[id].need) { this.dug.push(id); this.ev.push(['dug', id]); }
    if (this.evt) { const e = this.evt; if (e.id === 'order' && this.served - e.s0 >= e.n) { const m = this._prize(50); this.ch('prize', 1.3); this.st.order++; this.evt = null; this.evT = this._gap(); this.quest('order'); this.ev.push(['order', m]); } else if ((e.t -= dt) <= 0) { this.evt = null; this.evT = this._gap(); this.ev.push(['evtend', e.id]); } }
    else if (this.served > 60 && !this.fin && (this.evT -= dt) <= 0) { const w = this.rate('w') > 0, l = ['rush', 'coon', ...(this.served > 400 ? ['order', 'gold'] : []), ...(w ? ['foam', 'pipe'] : [])].filter((e) => e !== this.lastE); this.start(l[Math.floor(this.rnd() * l.length)] || 'rush'); }
    // 只剩最後一個：機器都停，等人去拿
    if (!this.fin && this.served >= TOTAL - 1 - 0 && this.out === 0) { this.fin = 1; this.evt = null; this.ev.push(['fin']); }
    if (!this.fin && this.pile <= 1 && this.rate('s') === 0) { /* 沒有機器也能靠手送完 */ }
  }
  start(id) { this.evt = { id, t: EVT[id].T }; if (id === 'order') { this.evt.s0 = this.served; const n = Math.min(Math.max(20, (this.fl.s / this.boost) * EVT.order.T * 1.3), Math.max(1, this.pile * 0.5)), k = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); this.evt.n = Math.ceil(n / k) * k; } this.lastE = id; this.ev.push(['evt', id, Math.floor(this.rnd() * 1000)]); }
  // 現在卡在哪一步
  neck() { const d = this.dirty / this.room('d'), c = this.clean / this.room('c'); return c > 0.75 ? 's' : d > 0.6 ? 'w' : 'c'; }
  snap() { const P = {}; for (const k in this.players) { const p = this.players[k]; if (p.on) P[k] = [p.k, p.n, p.gear, p.ride, p.last ? 1 : 0]; } const F = this.fl; return { v: this.served, m: Math.floor(this.money), k: this.soak, d: this.dirty, c: this.clean, D: this.room('d'), C: this.room('c'), w: this.wm.n ? +this.wm.t.toFixed(1) : 0, f: [Math.round(F.c), Math.round(F.w), Math.round(F.s)], e: this.evt ? [this.evt.id, Math.ceil(this.evt.t), ...(this.evt.n ? [this.served - this.evt.s0, this.evt.n] : [])] : 0, u: this.L('wave') ? [+this.en.toFixed(3), +this.wv.toFixed(1)] : 0, q: [this.q, this.qn], n: this.neck(), z: this.fin, P, b: this.broke, p: +this.val().toFixed(3) }; }
  full() { const P = {}; for (const k in this.players) { const p = this.players[k]; P[k] = { ...p }; } return JSON.parse(JSON.stringify({ snap: this.snap(), lv: this.lv, dug: this.dug, rare: this.rare, players: P, stars: this.stars, t: this.t, evt: this.evt })); }
}
