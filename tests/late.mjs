// 後期的畫面：node multi.mjs late.mjs（圖放 shots/）
export const cfg = { ql: 'medium', size: [1512, 860], dpr: 1 };
const T = (x, z, yaw, pitch) => `Object.assign(g.p, { x: ${x}, z: ${z}, y: 0, vy: 0, vx: 0, vz: 0, yaw: ${yaw}, pitch: ${pitch} });`;
const SET = (l, v) => `for (const k in UP) g.sim.lv[k] = Math.min(UP[k].cost.length, ${l}); g.sim.dug = ['carwash', 'fire', 'pool', 'ufo']; g.sim.served = ${v}; g.sim.dirty = g.sim.clean = 9e5; g.sim.money = 3e7; g.sim.q = 17; g.sim.rare = ['cat', 'cat', 'cat', 'moon', 'egg', 'egg']; g.enter({ ...g.sim.full(), rid: 'x', you: g.my });`;
export default [
 ['-go', "localStorage.setItem('bd.seen', '1'); window.UP = (await import(new URL('js/data.js', document.baseURI).href)).UP; g.begin(null, 0); " + SET(4, 1.2e8), 7000],
 ['l-far', T(3, 13.5, 0.12, 0.16), 900],
 ['l-rocket', T(-22, -6, 0.75, 0.16), 2500],
 ['l-rocket2', '', 2600],
 ['l-sky', T(8, -3, -0.1, 0.42), 1200],
 ['l-wave1', T(3, 13, 0, 0.12) + "g.sim.en = 1; g.do({ k: 'wave2' });", 1750],
 ['l-wave2', '', 750],
 ['l-wave3', '', 900],
 ['l-gold', SET(10, 5e8) + T(3, 13.5, 0.12, 0.12), 3500],
 ['l-gold2', T(-4, -2, 1.1, 0.14), 900],
 ['l-gold3', T(20, 8, -0.9, 0.1), 900],
 ['l-plate', "g.sim.start('gold'); g.pump();" + T(4, 10, 0.9, -0.1), 3300],
 ['l-order', "g.sim.evt = null; g.sim.start('order'); g.pump();" + T(0, 13, 0.3, 0), 900],
 ['l-shop', SET(6, 2e8) + "g.sim.money = 4e8; await sleep(300); g.shop()", 500],
 ['l-shop2', "document.querySelector('.scroll').scrollTop = 900", 300],
 ['l-info', "g.shop(); return { plates: g.batch.n, foam: g.mach.late.n, fx: g.fx.n, calls: g.r.info.render.calls, tri: g.r.info.render.triangles }", 50],
];
