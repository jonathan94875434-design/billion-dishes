// 所有數值都在這裡。改完跑 node tests/sim.mjs 和 node tests/bot.mjs（看整場要多久）。
export const TOTAL = 1e9;
export const NET = { PREFIX: 'billion-dishes-v1-', MAX: 3 };   // PeerJS 房號前綴、最多幾個訪客（加房主共四人）

// ───────── 場地（公尺；+z 是餐館那邊，-z 是盤子山）─────────
export const HEAP = { x: 0, z: -37, R: 31, H: 20 };
export const POS = {
  start: { x: 5.4, z: 3.6 },
  intake: { x: -9.6, z: 6.2, r: 2.3 },      // 髒盤區
  sink: { x: -6.2, z: 6.4, r: 1.9 },        // 水槽（站在南邊，看著山刷）
  washer: { x: -3.1, z: 6.4, r: 1.7 },      // 掀門洗碗機
  rack: { x: 0.2, z: 6.4, r: 2.1 },         // 乾淨架
  hatch: { x: 6, z: 15.4, r: 2.5 },         // 出餐口
  door: { x: -3, z: 16 },                   // 鎖著的後門
  fork: { x: 14.5, z: 7 },                  // 堆高機停的地方
  carwash: { x: -21.5, z: -12 },
  fire: { x: 19.5, z: -12.5 },
  pool: { x: 28, z: 1 },
  crane: { x: -14.5, z: -3.5 },
  cannon: { x: 11.5, z: 3 },
  factory: { x: -29, z: 6 },
  tower: { x: 38, z: -26 },
  train: { x: 41, z: 8 },
  pipe: { x: -11.6, z: 11.8 },              // 會爆的水管
  ufo: { x: -7, z: -31 },
};
export const WALL = 16;                      // 餐館後牆的 z

// ───────── 搬、洗、送 ─────────
export const HAND = 12, SAFE = 5;            // 徒手最多疊幾個、幾個以內不太會倒
export const VAL = 1;

// 裝備。part：c 收、w 洗、s 送、m 其他。cost 可以是一串（買一次升一級）。need：要先送出這麼多才看得到。dig：埋在山裡，挖到才修得了
export const UP = {
  sponge: { part: 'w', name: '好一點的菜瓜布', desc: ['刷一下的範圍變大', '再大一號', '鋼絲絨，一抹就乾淨'], cost: [5, 28, 160], need: 0 },
  grip: { part: 'c', name: '防滑手套', desc: ['疊高一點也不會倒', '疊到 12 個都很穩'], cost: [8, 60], need: 4 },
  tub: { part: 'c', name: '收碗籃', desc: ['一次搬 40 個，不會倒'], cost: [18], need: 12 },
  shoes: { part: 'm', name: '止滑鞋', desc: ['走快 15%', '再快 15%', '再快 15%'], cost: [15, 140, 1800], need: 12 },
  gun: { part: 'w', name: '高壓水槍', desc: ['對著山噴。噴白的盤子撿起來就能送', '水壓加倍再加倍', '噴一下白一片'], cost: [70, 900, 9000], need: 40 },
  slide: { part: 's', name: '滾輪滑道', desc: ['乾淨架上的盤子自己滑去出餐口'], cost: [150], need: 100 },
  cart: { part: 'c', name: '三層餐車', desc: ['推一趟 220 個'], cost: [180], need: 120 },
  washer: { part: 'w', name: '掀門洗碗機', desc: ['拉下來，一次洗 150 個', '一次 600 個，而且會自己開'], cost: [320, 3600], need: 200 },
  belt: { part: 'c', name: '輸送帶', desc: ['從山腳自己送到髒盤區'], cost: [1100], need: 500 },
  pgun: { part: 's', name: '盤子槍', desc: ['在乾淨架裝彈，對著出餐口射。射進去的 1.5 倍價錢', '一發變成一疊'], cost: [1500, 26000], need: 700 },
  tip: { part: 'm', name: '小費罐', desc: ['每個盤子多 15%', '再多 15%', '再多 15%', '再多 15%', '再多 15%', '再多 15%'], cost: [120, 2400, 48e3, 9.5e5, 1.2e7, 7e7], need: 60 },
  soap: { part: 'w', name: '濃縮洗碗精', desc: ['所有機器洗快 30%', '再快 30%', '再快 30%', '再快 30%', '再快 30%'], cost: [2600, 42e3, 8e5, 1.1e7, 6e7], need: 1500 },
  motor: { part: 'c', name: '換大馬達', desc: ['自動收的都快 30%', '再快 30%', '再快 30%', '再快 30%', '再快 30%'], cost: [2600, 42e3, 8e5, 1.1e7, 6e7], need: 1500 },
  oil: { part: 's', name: '食用油潤滑', desc: ['自動送的都快 30%', '再快 30%', '再快 30%', '再快 30%', '再快 30%'], cost: [2600, 42e3, 8e5, 1.1e7, 6e7], need: 1500 },
  carwash: { part: 'w', name: '修好洗車場', desc: ['盤子排隊進去，亮晶晶出來'], cost: [5200], need: 2500, dig: 1 },
  fork: { part: 'c', name: '堆高機', desc: ['開進山裡，一叉 9,000 個'], cost: [16000], need: 6000 },
  sushi: { part: 's', name: '迴轉壽司軌道', desc: ['繞一圈直接進廚房'], cost: [24000], need: 9000 },
  fire: { part: 'w', name: '修好消防車', desc: ['爬上去，用水砲洗整座山', '水砲再大四倍'], cost: [88000, 4.2e6], need: 30000, dig: 1 },
  crane: { part: 'c', name: '吸盤吊車', desc: ['一次吸走一大片'], cost: [2.6e5], need: 1e5 },
  pool: { part: 'w', name: '把游泳池放滿水', desc: ['全部丟進去泡'], cost: [5.5e5], need: 2.5e5, dig: 1 },
  cannon: { part: 's', name: '盤子加農砲', desc: ['整疊射進屋頂的大漏斗'], cost: [9e5], need: 4e5 },
  factory: { part: 'w', name: '洗碗工廠', desc: ['冒煙的那種，24 小時不停'], cost: [6.5e6], need: 3e6 },
  train: { part: 's', name: '運盤火車', desc: ['送去全國的分店'], cost: [9e6], need: 4.5e6 },
  ufo: { part: 'c', name: '敲敲那個特別大的盤子', desc: ['它好像……會飛'], cost: [2.4e7], need: 1.2e7, dig: 1 },
  tower: { part: 'w', name: '打開水塔', desc: ['整座山沖一遍'], cost: [6e7], need: 3e7 },
};
export const PART = { c: '收', w: '洗', s: '送', m: '其他' };
export const DIG = [['carwash', '挖到一座洗車場！'], ['fire', '挖到一台消防車！'], ['pool', '挖到一座游泳池！'], ['ufo', '挖到一個……特別大的盤子？']];

// 自動機器每秒幾個
export const RATE = { belt: 45, crane: 14e3, ufo: 1.7e6, carwash: 420, pool: 26e3, factory: 3.6e5, slide: 14, sushi: 1500, cannon: 34e3, train: 5.2e5, soakGun: [14, 75, 420], soakFire: [22e3, 1.6e5], soakTower: 1.6e6 };
export const CARRY = { hand: HAND, tub: 40, cart: 220, fork: 9000 };
export const WASHER = { n: [150, 600], t: 4 };
export const PGUN = { cap: [90, 1500], shot: [3, 50], gap: 0.13, bonus: 1.5 };
export const FLY = { hatch: 2, mate: 1 };     // 徒手飛進出餐口的倍數

// 稀有盤：刷乾淨才看得到圖案。每找到一種，之後每個盤子多 5%
export const RARE = [
  ['gold', '純金盤', '老闆說是鍍的'], ['cat', '貓咪盤', '阿嬤最喜歡的那個'], ['ufo', '目擊者紀念盤', '上面寫著「我看到了」'], ['face', '笑臉盤', '一直看著你'],
  ['wed', '老闆的結婚盤', '他找了十年'], ['pizza', '畫著披薩的盤子', '比真的披薩好吃'], ['moon', '登月紀念盤', '背面寫著「道具組」'], ['fish', '會游的魚', '沾到水就活過來了'],
  ['target', '靶心盤', '建議不要丟'], ['heart', '愛心盤', '洗碗的人才看得到'], ['egg', '永遠的荷包蛋', '刷不掉，它是畫的'], ['wallet', '錢包盤', '好像在暗示什麼'],
];

// 突發事件
export const EVT = {
  rush: { name: '尖峰時間', desc: '每個盤子三倍價錢', T: 26, good: 1 },
  foam: { name: '泡泡派對', desc: '洗碗精倒太多，洗的速度兩倍', T: 30, good: 1 },
  coon: { name: '浣熊偷盤子', desc: '用水噴、用盤子丟，或直接追上牠', T: 24, good: 0 },
  pipe: { name: '水管爆了', desc: '機器都沒水。去水管那邊按住 E', T: 60, good: 0 },
};

// 老闆交代的事：一件一件來，順便當教學
export const QUEST = [
  ['pick', 3, '從山上拿 3 個髒盤子', 0], ['drop', 3, '放到水槽左邊的髒盤區', 0], ['wash', 3, '在水槽按住左鍵，用滑鼠刷乾淨 3 個', 2], ['serve', 3, '從乾淨架拿盤子，送到出餐口', 3],
  ['buy', 1, '按 B，買第一樣東西', 2], ['stack', 9, '一次抱著 9 個盤子送到，不要倒', 12], ['fly', 3, '按住 Q 瞄準，把 3 個乾淨盤子飛進出餐口', 25], ['serve', 150, '送出 150 個', 40],
  ['soak', 300, '用水槍噴白 300 個', 80], ['rare', 2, '刷出 2 種稀有盤', 150], ['smash', 10, '打破 10 個盤子（老闆在開玩笑，但他會給錢）', 200], ['serve', 5000, '送出 5,000 個', 1200],
  ['dig', 1, '把洗車場修好', 2500], ['load', 9000, '堆高機一次叉滿 9,000 個', 9000], ['rare', 6, '刷出 6 種稀有盤', 40000], ['serve', 1e6, '送出一百萬個', 2e5], ['coon', 2, '抓到浣熊 2 次', 1e6], ['serve', 1e8, '送出一億個', 5e6], ['rare', 12, '收集全部 12 種稀有盤', 1e7],
];

export const fmt = (n) => Math.floor(n).toLocaleString('en-US');
// 大數字縮短：12.3 萬、4.56 億
export const big = (n) => { n = Math.floor(n); if (n < 1e4) return n.toLocaleString('en-US'); const [d, u] = n >= 1e8 ? [1e8, '億'] : [1e4, '萬'], v = n / d; return (v >= 1000 ? Math.floor(v).toLocaleString('en-US') : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u; };
export const usd = (n) => '$' + big(n);

// 山看起來剩多少（0–1）。照真的比例的話前一個小時根本看不出變小，所以一半照比例、一半照「做到第幾位數」
export const seen = (served) => { const a = served / TOTAL, l = Math.log(1 + served / 900) / Math.log(1 + TOTAL / 900); return Math.max(0, 1 - 0.55 * a - 0.45 * l * (1 - 0.25 * (1 - a))); };
