// 自己玩一整場，看節奏：node bot.mjs [幾個人] [印不印]。走路、刷盤子的時間用估的，數字和規則是真的。
import { Sim } from '../js/sim.js'; import { UP, TOTAL, CARRY, PGUN, SOAK, WASHER, RARE, fmt, big } from '../js/data.js';
export function play(N = 1, seed = 1, o = {}) {
  let s0 = seed * 7919; const rnd = () => ((s0 = (s0 * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), s = new Sim(null, rnd), B = [], log = [], hist = [], waits = []; for (let i = 0; i < N; i++) { s.join('p' + i, 'P' + i); B.push({ id: 'p' + i, q: [], w: i * 0.7 }); }
  const L = (k) => s.L(k), dt = 0.1; let t = 0, lastBuy = 0, nextM = 0;
  const spd = () => 6 * (1 + 0.15 * L('shoes')), hauling = () => (L('cart') ? 'haul' : L('tub') ? 'haul' : 'hand'), hold = () => (hauling() === 'haul' ? s.cap('haul') : L('grip') ? 10 : 7), wt = () => [2.1, 1.6, 1.2, 1.0][Math.min(3, L('sponge'))];
  const go = (b, d, a) => b.q.push([d, a]), A = (b, a) => s.act(b.id, a);
  const walk = (m) => m / spd();
  const jobs = {
    haul(b) { const c = hold(); A(b, { k: 'gear', g: hauling() }); go(b, walk(12), null); for (let i = 0; i < 5; i++) go(b, 0.28, () => A(b, { k: 'grab', n: Math.ceil(c / 5) })); go(b, walk(12), () => A(b, { k: 'drop' })); },
    fork(b) { go(b, 1.5, () => { A(b, { k: 'gear', g: 'hand' }); A(b, { k: 'ride', v: 'fork' }); }); go(b, 7, () => A(b, { k: 'grab', n: 9e3 })); go(b, 7, () => A(b, { k: 'drop' })); go(b, 0.5, () => A(b, { k: 'ride', v: '' })); },
    sink(b) { go(b, 0.6, null); for (let i = 0; i < 6; i++) go(b, wt(), () => { const left = RARE.filter((r) => !s.rare.includes(r[0])); A(b, { k: 'wash', r: left.length && rnd() < 0.09 ? left[0][0] : '' }); }); },
    dish(b) { go(b, 1.4, () => A(b, { k: 'dish' })); },
    out(b) { const c = hold(); A(b, { k: 'gear', g: hauling() }); go(b, 0.4, null); for (let i = 0; i < 4; i++) go(b, 0.22, () => A(b, { k: 'take' })); go(b, walk(10), () => A(b, { k: 'serve' })); go(b, walk(10), null); },
    pgun(b) { go(b, 0.5, () => { A(b, { k: 'gear', g: 'pgun' }); A(b, { k: 'take' }); }); const n = Math.ceil(s.cap('pgun') / PGUN.shot[L('pgun') - 1]); for (let i = 0; i < n; i++) go(b, 0.15, () => { if (A(b, { k: 'throw', v: [] })) { const id = s.aid - 1; A(b, { k: 'land', id, to: rnd() < 0.85 ? 'hatch' : 'x' }); } }); },
    soak(b) { const c = hold(), r = SOAK.gun[L('gun') - 1], T = Math.min(8, (c * 1.05) / r); A(b, { k: 'gear', g: 'gun' }); go(b, walk(10), null); for (let i = 0; i < T / 0.25; i++) go(b, 0.25, () => A(b, { k: 'soak', t: 0.25 })); go(b, 0.2, () => A(b, { k: 'gear', g: hauling() })); for (let i = 0; i < 5; i++) go(b, 0.28, () => A(b, { k: 'grab', w: 1, n: Math.ceil(c / 5) })); go(b, walk(23), () => A(b, { k: 'serve' })); go(b, walk(6), null); },
    fire(b) { go(b, 1.5, () => { A(b, { k: 'gear', g: 'hand' }); A(b, { k: 'ride', v: 'fire' }); }); for (let i = 0; i < 60; i++) go(b, 0.25, () => A(b, { k: 'soak', t: 0.25 })); go(b, 0.5, () => A(b, { k: 'ride', v: '' })); },
  };
  const est = () => { const c = hold(), S = spd(), W = L('gun') ? SOAK.gun[L('gun') - 1] : 0, e = {}; // 每種工作一秒大約能推進幾個
    e.haul = c / (1.4 + 24 / S); e.sink = 1 / wt(); e.out = c / (1.3 + 20 / S); if (L('washer') === 1 && !s.wm.n) e.dish = WASHER.n[0] / 1.4; if (L('pgun')) e.pgun = (s.cap('pgun') * 0.85) / (0.5 + 0.15 * (s.cap('pgun') / PGUN.shot[L('pgun') - 1])); if (W) e.soak = c / (Math.min(8, c / W) + 1.6 + 35 / S); if (L('fork')) e.fork = CARRY.fork[L('fork') - 1] / 16; if (L('fire')) e.fire = SOAK.fire[L('fire') - 1]; return e; };
  const pick = (b) => { const e = est(), n = s.neck(), busy = B.filter((x) => x !== b).map((x) => x.j), free = (j) => !busy.includes(j), r = { c: s.rate('c'), w: s.rate('w'), s: s.rate('s') };
    if (s.clean > 0 && (n === 's' || s.clean >= hold() || (s.dirty < 1 && s.clean >= 3)) && r.s < Math.max(e.out, e.pgun || 0) * 3) { if ((e.pgun || 0) > e.out && free('pgun')) return 'pgun'; return 'out'; }
    if (e.fire && free('fire') && s.soak < s.room('c') * 3 && r.w < e.fire * 3) return 'fire'; if (e.dish && s.dirty >= 100) return 'dish'; if (e.soak && e.soak > e.sink && r.w < e.soak * 2) return 'soak';
    if (s.dirty >= 3 && r.w < e.sink * 3 && free('sink')) return 'sink'; if (e.fork && free('fork') && r.c < e.fork * 4 && s.dirty < s.room('d') / 2) return 'fork'; if (r.c < e.haul * 4 && s.dirty < s.room('d') * 0.7) return 'haul'; return L('sponge') > 3 && s.dirty > 9 && free('sink') ? 'sink' : 'idle'; };
  jobs.idle = (b) => go(b, 1, null);
  while (s.fin !== 2 && t < (o.max || 14400)) {
    t += dt; s.tick(dt); if (s.en >= 1 && s.rate('s') > 0) s.act('p0', { k: 'wave2' }); if (s.evt && s.evt.id === 'gold' && s.evt.t < 12 && rnd() < 0.015) s.act('p0', { k: 'coon' }); if (s.evt && s.evt.id === 'pipe' && s.evt.t < 48) s.act('p0', { k: 'fix' }); if (s.evt && s.evt.id === 'coon' && s.evt.t < 12 && rnd() < 0.02) s.act('p0', { k: 'coon' });
    for (const b of B) { if (s.fin === 1) { b.q = []; if (s.act(b.id, { k: 'last' })) { s.act(b.id, { k: 'wash' }); s.act(b.id, { k: 'serve' }); } else { const p = s.players[b.id]; if (p.ride) s.act(b.id, { k: 'ride', v: '' }); s._back(p); } continue; } b.w -= dt; let g = 0; while (b.w <= 0 && g++ < 9) { if (!b.q.length) { if (rnd() < 0.25) go(b, 2.5, null); b.j = pick(b); jobs[b.j](b); if (s.players[b.id].n && b.j !== 'out') { const p = s.players[b.id]; if (p.ride) A(b, { k: 'ride', v: '' }); else s._back(p); } } const x = b.q.shift(); if (!x) break; b.w += x[0]; if (x[1]) x[1](); } }
    // 買東西：先補卡住的那一步，再買最便宜的
    if (t % 1 < dt) for (let g = 0; g < 3; g++) { const can = Object.keys(UP).filter((k) => L(k) < UP[k].cost.length && s.served >= UP[k].need && !(k === 'tub' && L('cart')) && (!UP[k].dig || s.dug.includes(k))).map((k) => ({ k, c: UP[k].cost[L(k)], p: UP[k].part })), n = s.neck(), w = can.filter((u) => u.p === n || u.p === 'm').sort((a, b) => a.c - b.c)[0], ch = can.sort((a, b) => a.c - b.c)[0]; let hit = 0; for (const u of [w, ch]) if (u && s.act('p0', { k: 'buy', id: u.k })) { log.push([t, u.k + (UP[u.k].cost.length > 1 ? ' ' + L(u.k) : ''), s.served, u.c]); waits.push(t - lastBuy); lastBuy = t; hit = 1; break; } if (!hit) break; }
    if (t >= nextM) { hist.push([t / 60, s.served, s.fl.s, s.neck(), s.quest && s.q]); nextM += 300; }
  }
  const all = Object.values(UP).reduce((a, u) => a + u.cost.length, 0); return { t, s, log, hist, wait: Math.max(...waits), B, tail: t - lastBuy, n: log.length, all };
}
if (process.argv[1].endsWith('bot.mjs')) { const N = +(process.argv[2] || 1), r = play(N, 3); for (const l of r.log) console.log((l[0] / 60).toFixed(1).padStart(6), '分', l[1].padEnd(12), '$' + big(l[3]).padEnd(10), '已送', big(l[2])); console.log(r.hist.map((h) => `${h[0].toFixed(0)}分:${big(h[1])}(${big(h[2])}/s ${h[3]})`).join('  ')); console.log(`${N} 人：${(r.t / 60).toFixed(1)} 分鐘，買了 ${r.n}／${r.all} 樣，最久 ${(r.wait / 60).toFixed(1)} 分鐘沒東西買，買完最後一樣到結束 ${(r.tail / 60).toFixed(1)} 分鐘，海嘯 ${r.s.st.wave} 次、訂單 ${r.s.st.order} 張，任務做到第 ${r.s.q} 件，稀有盤 ${r.s.rare.length}，狀態 ${r.s.fin}`); }
