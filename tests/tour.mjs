// 拍一輪主要畫面：node multi.mjs tour.mjs（圖放 shots/）
export const cfg = { ql: 'medium', size: [1512, 860], dpr: 1 };
const T = (x, z, yaw, pitch) => `Object.assign(g.p, { x: ${x}, z: ${z}, y: 0, vy: 0, vx: 0, vz: 0, yaw: ${yaw}, pitch: ${pitch} });`, ALL = "['tub','cart','gun','pgun','slide','belt','washer','sushi','carwash','fork','fire','pool','crane','cannon','factory','train','tower']";
export default [
 ['menu', '', 300],
 ['start', "localStorage.setItem('bd.seen', '1'); g.begin(null, 0)", 700],
 ['scrub', "g.sim.dirty = 40; g.pump();" + T(-6.2, 7.9, 0, -0.4) + " await sleep(400); g.down(); await sleep(350); for (let i = 0; i < 9; i++) { g.scrub.move(i % 2 ? 260 : -260, 26); await sleep(28); }", 60],
 ['-late', `g.up(); for (const k of ${ALL}) g.sim.lv[k] = 1; g.sim.dug.push('carwash', 'fire', 'pool', 'ufo'); g.sim.served = 3.2e8; g.sim.dirty = g.sim.clean = 9e5; g.sim.money = 1e12; g.enter({ ...g.sim.full(), rid: 'x', you: g.my })`, 3000],
 ['late', T(5, 13.5, 0.35, 0.12), 900],
 ['ufo', "g.do({ k: 'buy', id: 'ufo' }); " + T(6, 1, 0.25, 0.3), 6000],
 ['fire', "g.do({ k: 'ride', v: 'fire' }); await sleep(200); g.p.yaw = 0.5; g.p.pitch = 0.02; g.down()", 1600],
];
