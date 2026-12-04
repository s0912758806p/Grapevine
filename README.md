# Grapevine

[![CI](https://github.com/s0912758806p/Grapevine/actions/workflows/ci.yml/badge.svg)](https://github.com/s0912758806p/Grapevine/actions/workflows/ci.yml)
繁體中文｜[English](./README.en.md)

建立在 **GitHub Discussions** 上的開發者論壇：技術問答、作者專欄、週刊共讀、職缺、匿名八卦牆與在地聚會。
以 **Next.js 16（App Router）** 打造，主題頁與看板頁在伺服器端渲染，方便搜尋引擎收錄。

**網站入口：<https://grapevine-six-gr925.vercel.app/>**（English: <https://grapevine-six-gr925.vercel.app/en>）

**示範站：<https://grapevine-demo-two.vercel.app/>**（範例資料，不用登入就能發文、回覆、投票，內容不會儲存；English: <https://grapevine-demo-two.vercel.app/en>）

![動態牆（桌面版）](docs/screenshots/home.png)

## 目前狀態

> 以下是 2026-12-03 的快照。

- 正式站讀取論壇 repo 的 GitHub Discussions，會員用 GitHub 登入後可以發文、回覆、按反應、投票，
  問答看板的提問者可以採納解答。
- 8 個看板對應的 Discussions 分類都已建立；週刊共讀與職缺另外同步顯示來源 repo 的內容。
- 匿名八卦牆目前**只能投票、不能發文**，要等設定代發用的 bot 帳號。
- 論壇還沒有主題時，動態牆會先顯示從週刊共讀與職缺同步過來的最新內容。
- 示範站是另一個 Vercel 部署，沒有設定 GitHub，用範例資料展示完整的寫入流程（設定方式見 [DEPLOY.md](./DEPLOY.md)）。
- 本機或 CI 沒有設定 GitHub 時，會改用內建的**範例資料**（頁面頂端有提示條），寫入動作只做檢查、不會儲存。
- 介面有繁體中文與英文：中文網址不變，英文版在 `/en` 底下，頂欄的「EN／中文」切換同一頁的另一種語言。
  正式站的文章維持作者寫的語言；示範站的範例資料有英文版。

## 畫面

示範站操作：瀏覽 → 回覆 → 發文與 Markdown 預覽 → 八卦牆可信度投票。

![示範站操作流程](docs/screenshots/demo-walkthrough.gif)

| 所有看板 | 深色模式 |
|---|---|
| ![所有看板](docs/screenshots/boards.png) | ![深色模式的所有看板](docs/screenshots/boards-dark.png) |

| 登入 | 手機版動態牆 | 手機版看板 |
|---|---|---|
| ![用 GitHub 登入](docs/screenshots/login.png) | ![手機版動態牆](docs/screenshots/mobile-home.png) | ![手機版所有看板](docs/screenshots/mobile-boards.png) |

截圖取自正式站，用未登入的瀏覽器擷取；刻意避開會顯示其他使用者名稱或頭像的頁面。

## 功能

| 頁面 | 路徑 | 說明 |
|---|---|---|
| 動態牆 | `/` | 所有看板的主題，可依熱門／最新／精華／未回覆排序；右欄有本週活躍、熱門標籤、週刊共讀、下一場聚會 |
| 看板 | `/c/[slug]` | 8 個看板，各對應一個 Discussions 分類；職缺看板有地點與類型篩選，八卦牆有可信度投票（👍／👎），在地聚會連到地圖 |
| 同步文章 | `/c/[slug]/[number]` | 週刊共讀（ruanyf/weekly）與職缺（f2etw/jobs）同步過來的唯讀內容，留言在 GitHub 原文 |
| 主題 | `/t/[number]` | Markdown 內文、反應、投票、巢狀回覆（可直接回覆某則留言、對留言按推）、相關主題；問答看板的提問者可以採納或取消採納解答；含 JSON-LD 與 Open Graph |
| 發表主題 | `/new` | 選看板、Markdown 編輯與預覽、標籤，聚會可填城市／時間／地點；草稿存在本機。需要先登入（GitHub API 不能建立投票，所以沒有投票選項） |
| 個人頁 | `/u/[login]` | 等級與進度、統計、近半年參與熱度圖、徽章（全部由真實活動計算） |
| 搜尋 | `/search` | 關鍵字或 `?tag=` 標籤搜尋；任何頁面按 ⌘K／Ctrl+K 會聚焦搜尋框 |
| 收藏 | `/bookmarks` | 只存在這台裝置的瀏覽器（localStorage） |
| 聚會地圖 | `/meetups` | Leaflet 地圖與聚會列表 |
| 論壇數據 | `/stats` | 每週新主題、回覆、首次回覆時間、問答解決率 |
| 所有看板 | `/boards` | 看板總覽（手機底部分頁的「看板」） |
| 登入 | `/login` | 用 GitHub App 登入；已登入時顯示帳號與登出 |

另外：深色模式（跟隨系統，可手動切換且不閃爍）、手機版底部分頁列、`sitemap.xml`、`robots.txt`，
以及 v1 舊網址的永久轉址（設定在 `next.config.ts`）。

**英文介面**：上表每個頁面在 `/en` 底下都有英文版（例如 `/en/t/101`、`/en/c/jobs`），頂欄可切換語言；
兩種語言的頁面用 `hreflang` 互相標示，`sitemap.xml` 兩種都列，分享標題與說明也跟著語言。

## 快速開始

需要 Node.js 20.9 以上。

```bash
npm install
npm run dev
```

打開 http://localhost:3000 。不需要任何密鑰，沒有設定 GitHub 時會自動使用範例資料。
要接上真實資料與登入，把 `.env.example` 複製成 `.env.local` 並照 [DEPLOY.md](./DEPLOY.md) 的步驟填值。

| 指令 | 用途 |
|---|---|
| `npm run dev` | 開發伺服器 |
| `npm run build` | 正式建置（CI 的硬性關卡） |
| `npm run lint` | ESLint |
| `npm run typecheck` | 產生路由型別（`next typegen`）後做 TypeScript 型別檢查 |
| `npm test` | Vitest 單元測試（含本 README 的結構檢查） |
| `npm run test:e2e` | Playwright 冒煙測試：建置後用範例資料啟動，測首頁、回覆、發文預覽、投票、安全標頭、手機寬度（本機用已安裝的 Chrome） |
| `npm run check:setup` | 檢查 `.env.local`、GitHub 連線與 Discussions 分類是否就緒（不會印出密鑰） |

環境變數範本在 `.env.example`，各變數的用途與取得方式見 [DEPLOY.md](./DEPLOY.md)。

## 專案結構

```
src/
├── app/                       # 路由（App Router）
│   ├── [lang]/                # 每個頁面都在語言區段下：中文網址不加前綴（重寫到 zh-TW），英文在 /en
│   │   ├── layout.tsx         # 根版面：html lang、頂欄、範例資料提示、頁尾、手機分頁列、流量分析
│   │   ├── error.tsx          # 頁面錯誤畫面（例如 GitHub 暫時無回應）
│   │   ├── not-found.tsx      # 頁面內的 404（例如主題不存在）
│   │   ├── page.tsx           # 動態牆
│   │   ├── c/[slug]/page.tsx  # 看板（含職缺篩選、八卦牆、聚會列表）
│   │   ├── c/[slug]/[number]/page.tsx # 同步文章（週刊、職缺）
│   │   ├── t/[number]/page.tsx # 主題頁
│   │   ├── u/[login]/page.tsx # 個人頁
│   │   ├── new/page.tsx       # 發表主題
│   │   ├── search/page.tsx    # 搜尋
│   │   ├── bookmarks/page.tsx # 本機收藏
│   │   ├── meetups/page.tsx   # 聚會地圖
│   │   ├── stats/page.tsx     # 論壇數據
│   │   ├── boards/page.tsx    # 所有看板
│   │   └── login/page.tsx     # 登入頁
│   ├── global-not-found.tsx   # 完全沒有對應路由的網址（雙語 404）
│   ├── fonts.ts               # 字型與防閃爍的主題腳本（版面與全域 404 共用）
│   ├── globals.css            # 設計系統 token（淺色／深色）與共用元件樣式
│   ├── actions.ts             # Server Actions：發文、回覆、反應、投票、採納解答、登出（匿名發文尚未開放）
│   ├── api/auth/login/route.ts    # 開始 GitHub App 登入（state 防 CSRF）
│   ├── api/auth/callback/route.ts # GitHub 回呼：換 token、建立加密 session
│   ├── sitemap.ts             # sitemap.xml（每個網址中英各一筆，互列 hreflang）
│   └── robots.ts              # robots.txt
├── components/
│   ├── Icon.tsx               # 線條圖示與 Logo
│   ├── layout/                # 頂欄、側邊看板導覽、手機分頁列、三欄版型、深色模式切換、語言切換、搜尋框、流量分析
│   └── forum/                 # 主題卡片、動態牆、側欄小工具、互動元件、發文表單、聚會地圖
└── lib/
    ├── config.ts              # 伺服器端環境變數（論壇 repo、GitHub App）
    ├── session.ts             # 加密的 session cookie（jose JWE）與 token 自動續期
    ├── boards.ts              # 看板設定（對應 Discussions 分類）
    ├── levels.ts              # 等級與徽章計算
    ├── format.ts              # 日期與頭像格式化
    ├── bookmarks.ts           # 本機收藏
    ├── analytics.ts           # 流量分析：送出前去掉網址的查詢字串
    ├── i18n/
    │   ├── locales.ts         # 語言與網址規則（localePath、stripLocale）
    │   ├── format.ts          # 字典字串的佔位與複數
    │   ├── dict/              # 字典：zh-TW 是來源，en 的型別由它推導
    │   ├── labels.ts          # 看板、職缺、城市等資料鍵對應到字典文字
    │   ├── rich.ts            # 字典句子裡嵌連結（{link} 換成 React 節點）
    │   ├── metadata.ts        # 每頁的標題、canonical、hreflang、分享預覽（pageMetadata）
    │   ├── server.ts          # Server Components 取得語言、字典與加語言前綴的 href（next/root-params）
    │   └── client.tsx         # Client Components 用的 I18nProvider／useI18n
    ├── github/
    │   ├── graphql.ts         # GitHub GraphQL／REST 請求
    │   ├── oauth.ts           # GitHub App 使用者授權與 token 續期
    │   └── return-to.ts       # 登入後導回的路徑檢查（防 open redirect）與它的語言
    └── forum/
        ├── index.ts           # 頁面唯一的資料入口（"use cache" + cacheLife，依語言分快取）
        ├── cache-locale.ts    # 快取的語言鍵：範例資料分語言，GitHub 共用一份
        ├── types.ts           # 論壇資料模型與 adapter 介面
        ├── query.ts           # 排序與篩選（熱門分數等）
        ├── paths.ts           # 主題的頁面網址（同步文章用自己的 /c/<看板>/<號碼>）
        ├── github.ts          # GitHub Discussions adapter（讀取）
        ├── github-write.ts    # GitHub Discussions 寫入（用會員自己的 token）
        ├── meta.ts            # 藏在內文裡的標籤／聚會資訊、摘要
        ├── mirror.ts          # 同步看板（週刊、職缺）的 issue 轉換
        └── fixtures/
            ├── index.ts       # 範例資料 adapter（fixtureAdapterFor(locale)）
            ├── structure.ts   # 與語言無關的部分：號碼、看板、作者、時間、票數、回覆樹
            ├── text.zh-TW.ts  # 中文文字
            └── text.en.ts     # 英文文字（示範站 /en 使用）
public/
└── og-image.png               # 分享預覽圖（兩種語言共用，pageMetadata 引用）
scripts/
├── check-setup.mjs            # npm run check:setup
└── update-build-info.mjs      # 每日部署更新 public/build-info.json
test/                          # Vitest 單元測試
e2e/                           # Playwright 冒煙測試
docs/
└── screenshots/               # README 用的正式站截圖
```

## 資料架構

```mermaid
flowchart LR
  V[瀏覽器] -->|頁面請求| N[Next.js 16<br>Vercel]
  V -->|Server Actions 寫入| N
  N -->|讀取：use cache + 伺服器唯讀 token| D[(GitHub Discussions<br>論壇 repo)]
  N -->|寫入：會員自己的 GitHub App token| D
  N -->|同步：唯讀| M[(ruanyf/weekly<br>f2etw/jobs Issues)]
  V -->|登入| G[GitHub App 授權] -->|callback| N
  N -.->|加密 session cookie| V
```

頁面只透過 `src/lib/forum/index.ts` 讀資料。那裡的每個函式都用 `"use cache"` 加上 `cacheLife`，
由 Next.js 負責預先渲染與重新驗證，再交給 adapter（`ForumAdapter`，定義在 `types.ts`）。

- **GitHub Discussions adapter**（`github.ts`）：設定 `GITHUB_FORUM_REPO` 與 `GITHUB_READ_TOKEN` 時啟用。
  看板對應 Discussions 分類（`boards.ts` 的 `discussionCategory`），分類不存在的看板會顯示提示並暫停發文。
  推＝upvote、有幫助＝🎉、感謝＝❤️；八卦牆的可信／存疑＝👍／👎，且一律不顯示作者；精華＝5 個以上 upvote。
  標籤與聚會資訊存在內文結尾的 HTML 註解（`meta.ts`），因為一般會員沒有權限替 Discussions 加 label。
- **寫入**（`github-write.ts` + `app/actions.ts`）：一律用登入會員自己的 GitHub App token，所以在 GitHub 上顯示為本人；
  寫入後用 `updateTag` 讓相關快取立即更新。
- **範例資料 adapter**（`fixtures/`）：沒有設定 GitHub 時使用，時間以固定時刻計算，排序結果穩定。
  結構與文字分開存放，中英文描述同一個論壇（主題號碼、回覆 id 不一致時型別檢查會失敗），`/en` 顯示英文版。
  正式站（GitHub 模式）的內容只有一種語言，所以快取不分語言，不會多打一倍 GitHub 請求。
- **登入**：GitHub App 的使用者授權。token 只能操作安裝了 App 的論壇 repo，存在用 `SESSION_SECRET` 加密的 httpOnly cookie，
  過期前自動續期。

## 設計決策與取捨

| 決策 | 為什麼 | 代價 |
|---|---|---|
| **用 GitHub Discussions 當資料庫** | 不用維護資料庫；會員發文在 GitHub 上就是本人；網站關掉內容也還在 | 受 GitHub API 速率限制；資料欄位只能用 Discussions 有的 |
| **GitHub App，而不是 OAuth App** | 使用者 token 不需要任何 OAuth scope，只能操作安裝了 App 的論壇 repo | 要另外安裝 App、設定 Discussions 權限 |
| **所有讀取都經過 `"use cache"`** | 頁面可以預先渲染、對 GitHub 的請求大幅減少；寫入後用 `updateTag` 立即更新 | 快取失效要靠 tag 管理，資料最多晚幾分鐘 |
| **標籤存在內文的 HTML 註解** | 一般會員沒有權限替 Discussion 加 label | 寫入時要清掉使用者自己寫的註解，避免偽造 |
| **先不加資料庫** | 目前功能都不需要 | 匿名發文、跨裝置收藏、站內通知要等加了資料庫或 bot 帳號才能做 |
| **示範站用同一份程式、換成範例資料 adapter** | 不想授權的訪客也能試完整的寫入流程；不用維護第二套程式 | 範例資料要跟著功能更新 |
| **英文介面用 `/en` 子路徑，中文網址不加前綴** | 中文網址與既有連結、搜尋收錄完全不變；英文頁面可被收錄，不靠 cookie 或瀏覽器語言判斷 | 每個頁面在 build 時產生兩份；正式站的文章不翻譯，英文頁的內容仍是原文 |
| **CSP 用靜態設定，不用 nonce** | nonce 會讓每個頁面都變成動態渲染，失去預先渲染 | `script-src` 必須允許 inline script |

**接下來想做的**：用 bot 帳號代發的匿名八卦、在網站上編輯／刪除自己的文章、站內通知。

## 安全

- **密鑰只在伺服器端**：所有環境變數都沒有 `NEXT_PUBLIC_` 前綴，不會進入瀏覽器的程式碼；
  `src/lib/config.ts` 與 `session.ts` 標記為 `server-only`。
- **最小權限**：會員登入不要求任何 OAuth scope，token 只能在安裝了 GitHub App 的論壇 repo 讀寫 Discussions；
  伺服器的讀取 token 只需要公開 repo 的唯讀權限。
- **Session**：token 用 `SESSION_SECRET` 加密（JWE）後存在 httpOnly、SameSite=Lax 的 cookie
  （正式環境另加 Secure，並用 `__Host-` 前綴防止子網域覆寫）；登出時會向 GitHub 撤銷 access token。
  登入流程用 `state` 防 CSRF，登入後的導回路徑先解析網址、確認仍在站內才採用（`return-to.ts`）。
- **安全標頭**：`next.config.ts` 對所有頁面加上 Content-Security-Policy（禁止被嵌入 iframe、腳本只能來自本站）、
  X-Frame-Options、X-Content-Type-Options、Referrer-Policy、Permissions-Policy。
- **輸入檢查**：Server Actions 在伺服器端檢查每個參數的格式與長度；搜尋會移除 `repo:` 等 GitHub 搜尋語法，
  只回傳論壇 repo 的結果；標籤與聚會資訊只取自表單欄位，內文裡自行寫的隱藏註解會被移除。
- **內容**：Markdown 經過 `rehype-sanitize` 過濾後才渲染；八卦牆不顯示作者，版規要求勿指名道姓、勿洩漏個資。
- **檢查工具**：`npm run check:setup` 只回報每個設定是否就緒，不會印出密鑰的值。
- **隱私**：流量分析用 Vercel Web Analytics，只收頁面瀏覽統計，不用 cookie；頁面網址的查詢字串（例如搜尋關鍵字）在送出前就去掉。

請勿把 `.env.local` 或任何 token、client secret 提交進 repo（`.gitignore` 已排除 `.env*`）。
發現安全問題時，請不要在公開的 issue 或討論中貼出細節，請照 [SECURITY.md](./SECURITY.md) 私下回報。

## Lighthouse 分數

> 以下是 2026-12-04 對正式站量的快照（Lighthouse 13.6.0，未登入，手機為模擬的中階手機與網路）。
> 手機版每頁量兩次，列出兩次的範圍。

| 頁面 | 效能 | 無障礙 | 最佳做法 | SEO |
|---|---|---|---|---|
| `/` 手機 | 95–97 | 100 | 100 | 100 |
| `/` 桌面 | 100 | 100 | 100 | 100 |
| `/c/weekly` 手機 | 91–93 | 100 | 100 | 100 |
| `/c/weekly` 桌面 | 100 | 100 | 100 | 100 |
| `/c/jobs` 手機 | 96–97 | 100 | 100 | 100 |
| `/c/jobs` 桌面 | 100 | 100 | 100 | 100 |
| `/en` 手機 | 96–97 | 100 | 100 | 100 |
| `/en` 桌面 | 100 | 100 | 100 | 100 |

每一頁的版面位移（CLS）都是 0。手機版最慢的是 `/c/weekly`，最大內容繪製（LCP）約 3.0–3.3 秒，其他頁約 2.3–2.7 秒。
正式站目前還沒有論壇主題，所以沒有量主題頁。

### 2026-12-03 快照

> ⚠ 已被 [#26](https://github.com/s0912758806p/Grapevine/pull/26)、[#27](https://github.com/s0912758806p/Grapevine/pull/27) 推翻：「手機版效能主要扣在版面位移」不再成立，載入骨架改成預留一個畫面高後 CLS 為 0（2026-12-04）。

> 以下是 2026-12-03 對正式站量的快照（Lighthouse 13.6.0，未登入，手機為模擬的中階手機與網路）。

| 頁面 | 效能 | 無障礙 | 最佳做法 | SEO |
|---|---|---|---|---|
| `/` 手機 | 79 | 100 | 100 | 100 |
| `/` 桌面 | 99 | 100 | 100 | 100 |
| `/c/weekly` 手機 | 86 | 100 | 100 | 100 |
| `/c/weekly` 桌面 | 98 | 100 | 100 | 100 |
| `/en` 手機 | 79 | 100 | 100 | 100 |
| `/en` 桌面 | 99 | 100 | 100 | 100 |

手機版的效能分數主要扣在版面位移（CLS 約 0.38–0.41）：動態牆是串流載入的，載入後把下方的側欄往下推。
正式站目前還沒有論壇主題，所以沒有量主題頁。

## 技術

Next.js 16（App Router、Cache Components、Partial Prefetching）· React 19 · TypeScript ·
CSS Modules + CSS 變數 · jose（session 加密）· react-markdown（remark-gfm、rehype-sanitize）· Leaflet / react-leaflet · Vitest · Vercel

## 部署

見 [DEPLOY.md](./DEPLOY.md)。

## 授權

MIT，見 [LICENSE](./LICENSE)。
