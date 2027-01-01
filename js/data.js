// 所有數值都在這裡。改完跑 node tests/sim.mjs 和 node tests/bot.mjs（看整場要多久）。
export const TOTAL = 1e9;
export const NET = { PREFIX: 'billion-dishes-v2-', MAX: 3 };   // PeerJS 房號前綴、最多幾個訪客（加房主共四人）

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
  rocket: { x: -37, z: -22 },
  hole: { x: 15, z: -44 },
  volcano: { x: 0, z: -40 },
};
export const WALL = 16;                      // 餐館後牆的 z

// ───────── 搬、洗、送 ─────────
export const HAND = 12, SAFE = 5;            // 徒手最多疊幾個、幾個以內不太會倒
export const VAL = 1;

// 價錢從 a 漲到 b，一共 n 級
const geo = (a, b, n) => Array.from({ length: n }, (_, i) => { const v = a * (b / a) ** (i / (n - 1)), k = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / k) * k; });
// 裝備。part：c 收、w 洗、s 送、m 其他。cost 是一串（買一次升一級）。need：要先送出這麼多才看得到。dig：埋在山裡，挖到才修得了
// mach：自動機器，5 級掛燈泡、10 級變純金。more：desc 寫完以後每一級的說明
export const UP = {
  sponge: { part: 'w', name: '好一點的菜瓜布', desc: ['刷一下的範圍變大', '再大一號', '鋼絲絨，一抹就乾淨', '黃金菜瓜布。手刷一個，多賺機器 1 秒的錢', '手刷一個，多賺機器 2 秒的錢', '手刷一個，多賺機器 3 秒的錢', '手刷一個，多賺機器 4 秒的錢', '手刷一個，多賺機器 6 秒的錢'], cost: [5, 28, 160, 6e4, 9e5, 1.2e7, 9e7, 4e8], need: 0 },
  grip: { part: 'c', name: '防滑手套', desc: ['疊高一點也不會倒', '疊到 12 個都很穩'], cost: [8, 60], need: 4 },
  tub: { part: 'c', name: '收碗籃', desc: ['一次搬 40 個，不會倒'], cost: [18], need: 12 },
  shoes: { part: 'm', name: '止滑鞋', desc: ['走快 15%'], more: '再快 15%', cost: [15, 140, 1800, 2.4e5, 1.5e7], need: 12 },
  gun: { part: 'w', name: '高壓水槍', desc: ['對著山噴。噴白的盤子撿起來就能送', '水壓加倍再加倍', '噴一下白一片'], more: '水壓再大 6 倍', cost: [70, 900, 9000, 1.6e5, 2.8e6, 4e7, 3e8], need: 40 },
  slide: { part: 's', mach: 1, name: '滾輪滑道', desc: ['乾淨架上的盤子自己滑去出餐口'], cost: geo(150, 1.2e8, 10), need: 100 },
  cart: { part: 'c', name: '三層餐車', desc: ['推一趟 220 個', '推一趟 900 個', '推一趟 5,000 個', '推一趟 3 萬個', '推一趟 20 萬個'], cost: [180, 5200, 1.4e5, 4e6, 9e7], need: 120 },
  washer: { part: 'w', name: '掀門洗碗機', desc: ['拉下來，一次洗 150 個', '一次 600 個，而且會自己開', '一次 4,000 個', '一次 3 萬個', '一次 20 萬個', '一次 100 萬個'], cost: [320, 3600, 7e4, 1.1e6, 1.8e7, 1.6e8], need: 200 },
  belt: { part: 'c', mach: 1, name: '輸送帶', desc: ['從山腳自己送到髒盤區'], cost: geo(1100, 1.5e8, 10), need: 500 },
  pgun: { part: 's', name: '盤子槍', desc: ['在乾淨架裝彈，對著出餐口射。射進去的 1.5 倍價錢', '一發變成一疊', '一發 400 個', '一發 3,000 個', '一發 2 萬個', '一發 10 萬個'], cost: [1500, 26000, 4.5e5, 7e6, 8e7, 3.5e8], need: 700 },
  tip: { part: 'm', name: '小費罐', desc: ['每個盤子多 15%'], more: '再多 15%', cost: geo(120, 5.5e8, 16), need: 60 },
  wave: { part: 'm', name: '泡泡海嘯', desc: ['動手做事會集氣，集滿按 R：整座山沖白，機器全部快 4 倍', '快 5 倍，而且更久', '快 6 倍，而且更久', '快 7 倍，而且更久', '快 8 倍，而且更久', '快 10 倍，而且更久'], cost: [1200, 5.5e4, 1.3e6, 2.2e7, 1.4e8, 5e8], need: 600 },
  soap: { part: 'w', name: '濃縮洗碗精', desc: ['所有機器洗快 14%'], more: '再快 14%', cost: geo(2600, 6e8, 14), need: 1500 },
  motor: { part: 'c', name: '換大馬達', desc: ['自動收的都快 14%'], more: '再快 14%', cost: geo(2600, 6e8, 14), need: 1500 },
  oil: { part: 's', name: '食用油潤滑', desc: ['自動送的都快 14%'], more: '再快 14%', cost: geo(2600, 6e8, 14), need: 1500 },
  carwash: { part: 'w', mach: 1, name: '修好洗車場', desc: ['盤子排隊進去，亮晶晶出來'], cost: geo(5200, 1.8e8, 10), need: 2500, dig: 1 },
  fork: { part: 'c', name: '堆高機', desc: ['開進山裡，一叉 9,000 個', '一叉 4 萬個，車也變大台', '一叉 20 萬個', '一叉 100 萬個', '一叉 400 萬個', '一叉 1,500 萬個'], cost: [16000, 2.4e5, 3.6e6, 4e7, 1.6e8, 5e8], need: 6000 },
  sushi: { part: 's', mach: 1, name: '迴轉壽司軌道', desc: ['繞一圈直接進廚房'], cost: geo(24000, 2.2e8, 10), need: 9000 },
  fire: { part: 'w', name: '修好消防車', desc: ['爬上去，用水砲洗整座山', '水砲再大四倍'], more: '水砲再大一倍半', cost: [88000, 2.6e6, 2.4e7, 9e7, 2.6e8, 6e8], need: 30000, dig: 1 },
  crane: { part: 'c', mach: 1, name: '吸盤吊車', desc: ['一次吸走一大片'], cost: geo(2.6e5, 3e8, 10), need: 1e5 },
  pool: { part: 'w', mach: 1, name: '把游泳池放滿水', desc: ['全部丟進去泡'], cost: geo(5.5e5, 3.4e8, 10), need: 2.5e5, dig: 1 },
  cannon: { part: 's', mach: 1, name: '盤子加農砲', desc: ['整疊射進屋頂的大漏斗'], cost: geo(9e5, 3.8e8, 10), need: 4e5 },
  factory: { part: 'w', mach: 1, name: '洗碗工廠', desc: ['冒煙的那種，24 小時不停'], cost: geo(5e6, 5e8, 10), need: 2.4e6 },
  train: { part: 's', mach: 1, name: '運盤火車', desc: ['送去全國的分店'], cost: geo(7e6, 5.5e8, 10), need: 3.5e6 },
  ufo: { part: 'c', mach: 1, name: '敲敲那個特別大的盤子', desc: ['它好像……會飛'], cost: geo(1.3e7, 6e8, 10), need: 7e6, dig: 1 },
  tower: { part: 'w', mach: 1, name: '打開水塔', desc: ['整座山沖一遍'], cost: geo(2.6e7, 6e8, 10), need: 1.6e7 },
  volcano: { part: 'w', mach: 1, name: '泡泡火山', desc: ['山頂會噴泡泡。不要問裡面是什麼'], cost: geo(5e7, 9e8, 10), need: 4e7 },
  rocket: { part: 's', mach: 1, name: '盤子火箭', desc: ['送去月球分店'], cost: geo(6.5e7, 9e8, 10), need: 6e7 },
  hole: { part: 'c', mach: 1, name: '老喬的黑洞', desc: ['車庫拍賣買的，說明書不見了'], cost: geo(8e7, 9e8, 10), need: 9e7 },
};
export const PART = { c: '收', w: '洗', s: '送', m: '其他' };
export const DIG = [['carwash', '挖到一座洗車場！'], ['fire', '挖到一台消防車！'], ['pool', '挖到一座游泳池！'], ['ufo', '挖到一個……特別大的盤子？']];

// 自動機器：[一級每秒幾個, 每升一級變幾倍]
export const RATE = { belt: [45, 1.8], crane: [3500, 1.38], ufo: [1.5e4, 1.28], hole: [4.5e4, 1.24], carwash: [300, 1.62], pool: [5e3, 1.36], factory: [1.2e4, 1.3], volcano: [4e4, 1.25], slide: [14, 2], sushi: [700, 1.5], cannon: [5e3, 1.36], train: [1.3e4, 1.3], rocket: [4.5e4, 1.24], tower: [3e4, 1.25] };
export const rateOf = (k, l) => (l ? RATE[k][0] * RATE[k][1] ** (l - 1) : 0);
export const SOAK = { gun: [14, 75, 420, 2600, 16e3, 9e4, 4e5], fire: [22e3, 1e5, 2.4e5, 5e5, 1.1e6, 2.4e6] };
export const SPEED = 1.14;                   // 洗碗精、馬達、潤滑油每一級
export const CARRY = { hand: HAND, tub: 40, cart: [220, 900, 5e3, 3e4, 2e5], fork: [9e3, 4e4, 2e5, 1e6, 4e6, 1.5e7] };
export const WASHER = { n: [150, 600, 4e3, 3e4, 2e5, 1e6], t: 4 };
export const PGUN = { cap: [90, 1500, 12e3, 9e4, 6e5, 3e6], shot: [3, 50, 400, 3e3, 2e4, 1e5], gap: 0.13, bonus: 1.5 };
export const HANDPAY = [0, 0, 0, 0, 1, 2, 3, 4, 6];   // 手刷一個，多給機器幾秒的收入
// 泡泡海嘯：快幾倍、幾秒。集氣：自己慢慢來要 T 秒，動手做事快很多
export const WAVE = { mul: [4, 5, 6, 7, 8, 10], dur: [12, 13, 14, 15, 17, 20], T: 260, gain: { wash: 0.02, fly: 0.025, trip: 0.035, shot: 0.003, dish: 0.02, soak: 0.02, prize: 0.3 } };
export const FLY = { hatch: 2, mate: 1 };     // 徒手飛進出餐口的倍數

// 稀有盤：刷乾淨才看得到圖案。每找到一種，之後每個盤子多 5%
export const RARE = [
  ['gold', '純金盤', '老闆說是鍍的'], ['cat', '貓咪盤', '阿嬤最喜歡的那個'], ['ufo', '目擊者紀念盤', '上面寫著「我看到了」'], ['face', '笑臉盤', '一直看著你'],
  ['wed', '老闆的結婚盤', '他找了十年'], ['pizza', '畫著披薩的盤子', '比真的披薩好吃'], ['moon', '登月紀念盤', '背面寫著「道具組」'], ['fish', '會游的魚', '沾到水就活過來了'],
  ['target', '靶心盤', '建議不要丟'], ['heart', '愛心盤', '洗碗的人才看得到'], ['egg', '永遠的荷包蛋', '刷不掉，它是畫的'], ['wallet', '錢包盤', '好像在暗示什麼'],
];

export const RMAX = 3;                       // 同一種可以找到三次，升到三顆星

// 突發事件
export const EVT = {
  rush: { name: '尖峰時間', desc: '每個盤子三倍價錢', T: 26, good: 1 },
  foam: { name: '泡泡派對', desc: '洗碗精倒太多，洗的速度兩倍', T: 30, good: 1 },
  order: { name: '大訂單', desc: '時間內多送一點，有大賞', T: 45, good: 1 },
  gold: { name: '金盤子滾出來了', desc: '追上它、噴它，或用盤子丟它', T: 24, good: 1 },
  coon: { name: '浣熊偷盤子', desc: '用水噴、用盤子丟，或直接追上牠', T: 24, good: 0 },
  pipe: { name: '水管爆了', desc: '機器都沒水。去水管那邊按住 E', T: 60, good: 0 },
};

// 老闆交代的事：一件一件來，順便當教學。最後面的 1：第二版才加的（舊存檔用它對位置）
export const QUEST = [
  ['pick', 3, '從山上拿 3 個髒盤子', 0], ['drop', 3, '放到水槽左邊的髒盤區', 0], ['wash', 3, '在水槽按住左鍵，用滑鼠刷乾淨 3 個', 2], ['serve', 3, '從乾淨架拿盤子，送到出餐口', 3],
  ['buy', 1, '按 B，買第一樣東西', 2], ['stack', 9, '一次抱著 9 個盤子送到，不要倒', 12], ['fly', 3, '按住 Q 瞄準，把 3 個乾淨盤子飛進出餐口', 25], ['serve', 150, '送出 150 個', 40],
  ['soak', 300, '用水槍噴白 300 個', 80], ['rare', 2, '刷出 2 種稀有盤', 150], ['smash', 10, '打破 10 個盤子（老闆在開玩笑，但他會給錢）', 200], ['wave', 1, '買泡泡海嘯，集滿氣以後按 R', 900, 1], ['serve', 5000, '送出 5,000 個', 1200],
  ['dig', 1, '把洗車場修好', 2500], ['mlv', 3, '把一台機器升到 3 級', 4000, 1], ['load', 9000, '堆高機一次叉滿', 9000], ['order', 1, '完成 1 張大訂單', 2e4, 1], ['rare', 6, '刷出 6 種稀有盤', 40000], ['mlv', 5, '把一台機器升到 5 級，它會掛滿燈泡', 1e5, 1],
  ['serve', 1e6, '送出一百萬個', 2e5], ['gold', 1, '攔下一個金盤子', 6e5, 1], ['coon', 2, '抓到浣熊 2 次', 1e6], ['wave', 4, '放 4 次泡泡海嘯', 2e6, 1], ['serve', 2e7, '送出兩千萬個', 5e6, 1], ['order', 4, '完成 4 張大訂單', 8e6, 1], ['own', 'volcano', '讓山頂噴泡泡', 1e7, 1],
  ['serve', 1e8, '送出一億個', 2e7], ['own', 'rocket', '發射第一枚盤子火箭', 2e7, 1], ['mlv', 10, '把一台機器升到 10 級，它會變成純金', 4e7, 1], ['own', 'hole', '把老喬的黑洞打開', 3e7, 1], ['rare', 12, '收集全部 12 種稀有盤', 4e7], ['mgold', 4, '4 台純金的機器', 8e7, 1], ['serve', 5e8, '送出五億個', 8e7, 1], ['star', 2, '2 種稀有盤刷到三顆星', 1e8, 1], ['mgold', 8, '8 台純金的機器', 2e8, 1],
];

export const fmt = (n) => Math.floor(n).toLocaleString('en-US');
// 大數字縮短：12.3 萬、4.56 億
export const big = (n) => { n = Math.floor(n); if (n < 1e4) return n.toLocaleString('en-US'); const [d, u] = n >= 1e8 ? [1e8, '億'] : [1e4, '萬'], v = n / d; return (v >= 1000 ? Math.floor(v).toLocaleString('en-US') : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u; };
export const usd = (n) => '$' + big(n);

// 山看起來剩多少（0–1）。照真的比例的話前一個小時根本看不出變小，所以一半照比例、一半照「做到第幾位數」
export const seen = (served) => { const a = served / TOTAL, l = Math.log(1 + served / 900) / Math.log(1 + TOTAL / 900); return Math.max(0, 1 - 0.55 * a - 0.45 * l * (1 - 0.25 * (1 - a))); };
