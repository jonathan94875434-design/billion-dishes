# 洗碗

吃到飽忘了帶錢包，老闆說：「那就洗碗。」後門一開，十億個髒盤子。洗完才能走。

瀏覽器直接玩，不用安裝：<https://jonathan94875434-design.github.io/billion-dishes/>

- 一個人可以玩，也可以按「找朋友一起洗」，把連結傳給朋友（最多 4 人，Mac 和 Windows 都可以）。
- 拿髒盤子 → 放到髒盤區 → 按住左鍵用滑鼠刷乾淨 → 從乾淨架拿去出餐口，一個 $1。
- 盤子疊越高越晃，會倒會破。也可以按住 Q 把盤子當飛盤丟給朋友，丟進出餐口錢變兩倍。
- 賺到的錢買菜瓜布、餐車、高壓水槍、盤子槍、堆高機，挖出埋在山裡的洗車場和消防車，最後蓋洗碗工廠。
- 每台機器都能升到 10 級：5 級掛燈泡、10 級變純金。後期還有泡泡火山、盤子火箭和老喬的黑洞。
- 動手刷、噴、送會集氣，集滿按 R 放**泡泡海嘯**，整座山沖白、機器全部變快。
- 會自動存檔，關掉再開可以接著洗。

## 自己跑

任何靜態網頁伺服器都可以，例如 `python3 -m http.server`，再打開 `http://localhost:8000`。沒有建置步驟。

測試在 `tests/`（先 `npm install`）：`node sim.mjs` 規則、`node bot.mjs 2` 自動玩一整場看節奏、`node two.mjs [rtc]` 雙人、`node input.mjs` 真滑鼠鍵盤、`node smooth.mjs medium` 順暢度、`node hitch.mjs` 第一次用到會不會卡、`node multi.mjs tour.mjs`（後期用 `late.mjs`）拍主要畫面。

用到的東西：[Three.js](https://threejs.org)、[PeerJS](https://peerjs.com)（都是 MIT）、Google Fonts 的 Lilita One 和 Chiron GoRound TC（OFL）。模型、貼圖、音效都是程式畫出來的。
