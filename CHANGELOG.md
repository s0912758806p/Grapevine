# Changelog

這份紀錄每個版本的重要變更，格式參考 [Keep a Changelog](https://keepachangelog.com/zh-TW/1.1.0/)。
每日自動部署（`public/build-info.json`）只更新建置時間，不列在這裡。

## [Unreleased]

- 修正手機版首頁（`/`、`/en`）載入時的版面位移：動態牆串流進來前，載入骨架先佔滿一個畫面高，
  右欄（手機版排在動態牆下方）不會在畫面裡被往下推。
- 修正週刊共讀、職缺兩個同步看板載入時頁尾被往下推的版面位移：這兩個看板的載入骨架也先佔滿一個畫面高。
  其他看板可能幾乎是空的，維持原本的骨架。
- 修正首頁右欄「週刊共讀」卡片的連結：在正式站會連到不存在的 `/t/<號碼>`（404），現在連到同步文章的頁面。
- 英文介面：每個頁面在 `/en` 底下都有英文版，中文網址不變；頂欄的「EN／中文」切換同一頁的另一種語言。
  兩種語言的頁面互相標示 `hreflang`，`sitemap.xml` 兩種都列，頁面標題與分享資訊跟著語言。
  示範站的範例資料也有英文版。正式站的文章維持作者寫的語言。
- 分享預覽圖改成靜態檔 `public/og-image.png`，兩種語言共用，替代文字依語言輸出。
- 流量分析：Vercel Web Analytics，不用 cookie，送出前去掉網址的查詢字串。
- 修正手機版頂欄的搜尋圖示偏在左上角，沒有和深色模式按鈕對齊。
- 這個 repo 的門面：OG 分享圖、`SECURITY.md`、這份 CHANGELOG、英文版 README、PR 的 CI 檢查與 Playwright 冒煙測試。

## [2.0.0] - 2026-12-03

把 v1 的「GitHub Issues 閱讀器」整個重寫成建立在 GitHub Discussions 上的論壇。

### 新增
- 用 Next.js 16（App Router、Cache Components）重寫：動態牆、8 個看板、主題頁、發文、個人頁、搜尋、收藏、
  聚會地圖、論壇數據、深色模式、手機版底部分頁列（#14）。
- 接上 GitHub Discussions 讀寫，以及 GitHub App 使用者登入；會員以本人身分發文、回覆、按反應、投票、採納解答（#15）。
- 示範站 <https://grapevine-demo-two.vercel.app/>：範例資料，不用登入就能試用寫入流程（#20）。
- 論壇還沒有主題時，動態牆先顯示週刊共讀與職缺的同步內容（#20）。
- README 的正式站截圖與操作示範 GIF（#16、#20）。

### 安全
- 修正登入後導回網址的 open redirect：含 tab、換行的路徑原本能繞過檢查導到外部網站（#18）。
- 全站安全標頭（CSP、X-Frame-Options 等）、Server Actions 參數檢查、搜尋語法過濾、
  登出時撤銷 GitHub token、`__Host-` 前綴的 session cookie（#18）。

### 變更
- 每日自動部署的提交改以 repo 擁有者為作者，並加一次備援排程（#17）。
- 八卦牆在正式站改為「匿名發文規劃中」說明，不再顯示一定會失敗的表單（#20）。

### 修正
- 發文頁切到「預覽」時，輸入框沒有隱藏（#20）。

## v1（2025-04-24 ~ 2026-11-23，沒有打版本標籤）

以 Vite + React 打造的 GitHub Issues 閱讀器：阮一峰週刊、F2E 職缺、作者 Issues、定位與分析頁。
所有寫入都是模擬的。v1 的舊網址在 v2 會永久轉址到對應的新頁面。

[Unreleased]: https://github.com/s0912758806p/Grapevine/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/s0912758806p/Grapevine/releases/tag/v2.0.0
