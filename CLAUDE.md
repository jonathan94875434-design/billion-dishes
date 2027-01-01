# 給之後改這個專案的人（和 Claude）

瀏覽器遊戲，沒有建置步驟：`index.html` → `js/main.js`（ES modules，Three.js r170 在 `vendor/`）。GitHub Pages 直接出 main 分支的根目錄。姊妹作是 million-bangs，連線層和測試工具從那邊來。

風格是**明亮的卡通美式餐館**：奶油色、番茄紅、湖水綠、黑白格子條。髒的盤子變亮晶晶要療癒。品牌一律虛構。

## 架構

- `js/data.js` 所有數值；`js/sim.js` 規則。**規則只在房主那邊跑**，訪客只送動作（`act`），房主播事件（`ev`）和快照（`sn`）。
- 盤子守恆：`served + pile + out === TOTAL` 隨時要成立，改規則後跑 `node tests/sim.mjs`（含亂按兩萬下）。改價錢或速度後跑 `node tests/bot.mjs 1`、`2` 看節奏（目前理想打法 57／43 分鐘，最久 1.4 分鐘沒東西買，**一路買到結束都還買不完**。他嫌第一版後期全部買完沒事做，改數值時要守住這點）。
- `heap.js` 盤子山：144×144 的高度圖，電腦每格算幾排，顯示卡照著擺盤子。山的大小由 `data.js` 的 `seen()` 決定。`white` 是被噴乾淨的地方。
- 升級：`UP` 裡 `mach: 1` 的是自動機器，一律 10 級，速度是 `RATE[k] = [一級每秒幾個, 每級幾倍]`。獎金都用 `sim.inc`（機器一秒賺多少）算，後期才不會變零錢。手刷的錢是 `HANDPAY`。
- 泡泡海嘯：`en` 集氣、`wv` 剩幾秒、`boost` 幾倍；動作名稱是 `wave2`（`wave` 是揮手）。快照裡是 `u: [集氣, 剩幾秒]`。
- `late.js` 黑洞、火山、火箭、海嘯、等級招牌、純金材質。泡泡團共用一個 `InstancedMesh`（`put()` 每一格重新填）。
- 存檔 v1 → v2：`_grow()` 照賺過的錢補升機器，`_oldq()` 換任務編號（`QUEST` 第五欄是 1 的是第二版才加的，再加任務要記得標）。稀有盤 `rare` 可以重複，同一種最多三次。
- `plates.js` 盤子的形狀、圖案、髒污；`Batch` 一次畫幾千個盤子，每一格重新填。手上的盤子用另一個比較細緻的 `hands`。
- `machines.js` 買得到的機器（只管看起來，數字在 `sim.js`）；`world.js` 餐館和周圍；`chars.js` 隊友、老闆、浣熊；`view.js` 第一人稱的手和工具；`scrub.js` 刷盤子；`fx.js` 水、泡泡、碎片；`photos.js` 開機時把真的模型拍成菜單照片。
- `act.js` 輸入和「站在這裡按左鍵會做什麼」（`context()`）、飛盤、堆高機；`film.js` 開場和結局；`hud.js` 介面。`act.js`、`film.js` 的方法用 `Object.defineProperties` 掛在 `Game.prototype` 上。
- 飛出去的盤子落點由丟的人那台回報（`land`），規則只認「這個盤子是不是他丟的」。

## 容易踩到的

- **順暢比畫質重要**（他之前嫌另一款卡）。預設「流暢」解析度 1.5 倍；`js/pace.js` 盯著格數自動調。沒有後製，直接畫到畫布。改畫面後跑 `node smooth.mjs medium`（M3 Pro 全部機器開著約 280–350 格）。
- 第一次畫到的東西會卡（顯示卡要現場編譯）。`Game.warm()` 開場把每樣東西畫一次；新增模型或材質後跑 `node hitch.mjs`，要印「過」。
- 顏色是 `main.js` 開頭改 `CustomToneMapping` 調出來的，一定要在建立渲染器之前做。
- 連線層自己用掉了 `full`、`bye`、`ping`、`pong`、`slot`、`cut` 這幾個訊息名稱。PeerJS 一次最多 16 KB，`net.js` 會自動切段；改過連線或進場資料後要跑 `node two.mjs rtc`。
- `readRenderTargetPixels` 會把畫布換成沒有抗鋸齒的那一張，連拍時每張都要重新 `setRenderTarget`（`photos.js`）。
- 視窗在背景時畫面會停，`bg()` 讓規則和連線繼續跑。測試時要看哪個分頁就先 `bringToFront()`。
- 很多行很長，不要在行中間加 `//` 註解，後面的程式會一起被註解掉。著色器裡的 `#include` 要自己一行。
- 只能用左鍵和鍵盤（Magic Mouse 沒有好按的右鍵）；預設按鍵不要用 Ctrl。
- 同時開兩個測試瀏覽器會讓 WebGL 斷線，所以瀏覽器測試一個一個跑。
- 這個 repo 是公開的：用匿名的 git 身分提交，不要放真名、信箱、金鑰。介面、註解、提交訊息用繁體中文。
