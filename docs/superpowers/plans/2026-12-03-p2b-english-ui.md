# P2 PR B：英文介面 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 每個頁面都有英文版（`/en/...`），中文網址不變，兩種語言都維持預先產生；示範站的範例資料也有英文版。

**Architecture:** 所有頁面移進 `src/app/[lang]/`（`lang` = `zh-TW` | `en`），`next.config.ts` 的 `rewrites().beforeFiles` 把無前綴的中文網址在內部重寫到 `/zh-TW/...`。字典是有型別的 TS 物件；Server Components 用 `next/root-params` 取得語言，Client Components 用 `I18nProvider` 拿一份只含字串的字典子集。Server Actions 回傳訊息代碼，由畫面翻成文字。

**Tech Stack:** Next.js 16.4.6（Cache Components、`next/root-params`、`global-not-found`）、React 19.3、TypeScript、Vitest、Playwright 1.65.1。不新增依賴。

**Spec:** `docs/superpowers/specs/2026-12-03-p2-design.md` 第 2 節。前置：PR A 已合併（`<Analytics>` 在 root layout，`/_vercel/*` 要排除在重寫之外）。

**參考：** `node_modules/next/dist/docs/01-app/` 下的 `02-guides/internationalization.md`、`03-api-reference/04-functions/next-root-params.md`、`03-api-reference/03-file-conventions/not-found.md`（global-not-found）、`03-api-reference/05-config/01-next-config-js/rewrites.md`、`03-api-reference/04-functions/generate-metadata.md`（第 114 行：檔案式 metadata 優先；第 1346 行：巢狀欄位淺層合併）。

## Global Constraints

- 語言值固定為 `"zh-TW"` 與 `"en"`；預設 `"zh-TW"`。`<html lang>`：`zh-Hant-TW`／`en`。
- 中文網址不加前綴；`/zh-TW/...` 一律 308 轉到無前綴網址。英文在 `/en`、`/en/...`。
- 不依 `Accept-Language` 或 cookie 選語言；語言只由網址決定。
- 字典的值只能是字串，或 `{ one: string; other: string }`（複數）。不放函式：Client Components 的 props 必須可序列化。變數用 `{name}` 佔位，經 `fmt()` 代入。
- 英文字典與英文範例資料不得含 CJK 字元，唯一例外是語言切換的「中文」。
- 不新增 npm 依賴（不用 next-intl）。
- 每個 task 結束時 `npm run lint && npm run typecheck && npm test && npm run test:e2e` 全綠，`npm run build` 的路由符號除了新增的 `[lang]` 層外不出現新的 `ƒ`。
- 範例資料的 `[方括號]` 佔位字保留括號、只翻譯括號內文字，不可換成編造的真實值。
- 文件同步（全域鐵律）：README 專案結構樹與功能表（docs-freshness 測試會檢查）、README.en.md、CHANGELOG [Unreleased]、被改檔案的檔頭註解。
- 提交訊息結尾 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。

## Review Focus

1. **舊連結失效**：無前綴中文網址（`/`、`/t/101`、`/c/jobs?place=remote`）、19 條 v1 轉址（例如 `/jobs` → `/c/jobs`）都要照舊 → Task 2 e2e。
2. **重寫吃掉靜態檔或 metadata 路由**：`/robots.txt`、`/sitemap.xml`、`/icon.svg`、`/build-info.json`、`/og-image.png`、`/_next/*`、`/_vercel/*`、`/api/auth/login` 都要回原本的內容 → Task 2 e2e 逐一請求並檢查 content-type。
3. **在英文頁送出表單**：`/en/t/101` 回覆、`/en/new` 發文、`/en/c/rumors` 投票，Server Action 經過重寫後仍能執行，並顯示英文訊息 → Task 7 e2e。
4. **登入來回保留語言**：從 `/en/t/101` 點登入，`returnTo=/en/t/101` 要被接受；callback 出錯時導到 `/en/login?error=...` → Task 7 單元測試。
5. **查詢字串在英文頁保留**：`/en/search?q=react`、`/en/c/jobs?place=remote&type=full` 的結果與中文版相同 → Task 5 e2e。

---

### Task 1: i18n 核心（語言、路徑、格式化、字典骨架）

**Files:**
- Create: `src/lib/i18n/locales.ts`（client 安全，不 import root-params）
- Create: `src/lib/i18n/format.ts`（`fmt`、`plural`）
- Create: `src/lib/i18n/dict/zh-TW.ts`、`src/lib/i18n/dict/en.ts`、`src/lib/i18n/dict/types.ts`
- Create: `src/lib/i18n/server.ts`（`getLocale`、`getDictionary`）
- Create: `src/lib/i18n/client.tsx`（`I18nProvider`、`useI18n`）
- Create: `test/stubs/next-root-params.ts`；Modify: `vitest.config.ts`（alias `next/root-params`）
- Test: `test/i18n.test.ts`

**Interfaces（Produces）:**
- `type Locale = "zh-TW" | "en"`；`LOCALES: readonly Locale[]`；`DEFAULT_LOCALE: Locale`；`isLocale(v: unknown): v is Locale`；`htmlLang(l: Locale): "zh-Hant-TW" | "en"`；`otherLocale(l: Locale): Locale`
- `localePath(locale: Locale, path: string): string` — 只處理以 `/` 開頭的站內路徑；`en` 時加 `/en`（`"/"` → `"/en"`），保留 `?query` 與 `#hash`；`zh-TW` 原樣回傳。
- `stripLocale(pathname: string): { locale: Locale; path: string }` — `/en/x`→`en`,`/x`；`/en`→`en`,`/`；`/zh-TW/x`→`zh-TW`,`/x`；其他→`zh-TW`,原路徑。
- `fmt(template: string, vars?: Record<string, string | number>): string`；`plural(locale: Locale, n: number, forms: { one: string; other: string }): string`（`Intl.PluralRules`，結果再經 `fmt` 代入 `{n}`）
- `type Dictionary`：由 `zhTW` 推導、把字串字面值放寬成 `string` 的深層型別；`en: Dictionary`。
- `type ClientDictionary = Pick<Dictionary, "nav" | "search" | "theme" | "interactive" | "composer" | "bookmarks" | "actions" | "error" | "boardNames" | "common">`；`clientDictionary(d: Dictionary): ClientDictionary`
- `getLocale(): Promise<Locale>`（`lang()` + `isLocale`，否則 `notFound()`）；`getDictionary(): Promise<Dictionary>`
- `I18nProvider({ locale, dict, children })`；`useI18n(): { locale: Locale; t: ClientDictionary; href: (path: string) => string }`

字典分組（之後各 task 往裡面加 key）：`common`、`meta`、`nav`、`shell`、`search`、`theme`、`feed`、`thread`、`board`、`boards`（依 slug）、`boardNames`（slug → name，給 client）、`jobs`、`cities`、`levels`、`badges`、`profile`、`stats`、`meetups`、`bookmarks`、`login`、`composer`、`interactive`、`actions`（訊息代碼）、`error`、`notFound`、`lang`。本 task 只建立 `common` 與 `lang`，其餘群組由負責的 task 加入。

- [ ] **Step 1: 寫失敗的測試 `test/i18n.test.ts`**

```ts
it("localePath", () => {
  expect(localePath("zh-TW", "/t/1")).toBe("/t/1");
  expect(localePath("en", "/")).toBe("/en");
  expect(localePath("en", "/c/jobs?place=remote#x")).toBe("/en/c/jobs?place=remote#x");
});
it("stripLocale", () => {
  expect(stripLocale("/en/t/1")).toEqual({ locale: "en", path: "/t/1" });
  expect(stripLocale("/en")).toEqual({ locale: "en", path: "/" });
  expect(stripLocale("/zh-TW/c/qa")).toEqual({ locale: "zh-TW", path: "/c/qa" });
  expect(stripLocale("/english")).toEqual({ locale: "zh-TW", path: "/english" });
});
it("fmt and plural", () => {
  expect(fmt("{n} votes", { n: 3 })).toBe("3 votes");
  expect(plural("en", 1, { one: "{n} reply", other: "{n} replies" })).toBe("1 reply");
  expect(plural("en", 2, { one: "{n} reply", other: "{n} replies" })).toBe("2 replies");
});
it("en and zh-TW dictionaries have the same keys", () => {
  expect(deepKeys(en)).toEqual(deepKeys(zhTW));
});
it("en dictionary has no CJK except the language switch", () => {
  const offenders = deepStrings(en).filter(([k, v]) => k !== "lang.switchToZh" && /[぀-ヿ㐀-鿿＀-￯]/.test(v));
  expect(offenders).toEqual([]);
});
```
（`deepKeys`／`deepStrings` 寫在測試檔內；`deepKeys` 不足 1 個時測試要失敗，fail-closed。）

- [ ] **Step 2: 跑測試確認失敗**：`npx vitest run test/i18n.test.ts` → FAIL（模組不存在）
- [ ] **Step 3: 實作上述檔案**；`test/stubs/next-root-params.ts` 匯出 `lang = async () => "zh-TW"`。
- [ ] **Step 4: 跑測試確認通過**，再跑 `npm run typecheck`
- [ ] **Step 5: Commit** `feat(i18n): add locale helpers, typed dictionaries and providers`

---

### Task 2: 路由移進 `[lang]`、重寫與轉址、全域 404

**Files:**
- Move（`git mv`）：`src/app/{layout.tsx,page.tsx,error.tsx,not-found.tsx}` 與 `boards bookmarks c login meetups new search stats t u` 進 `src/app/[lang]/`。`api/`、`robots.ts`、`sitemap.ts`、`icon.svg`、`globals.css`、`actions.ts` 留在 `src/app/`。
- Create: `src/app/global-not-found.tsx`（雙語、匯入 `./globals.css` 與字型、包含主題腳本，回傳完整 `<html>`）
- Modify: `src/app/[lang]/layout.tsx`（`generateStaticParams` 回傳 `LOCALES`；`<html lang={htmlLang(locale)}>`；包 `I18nProvider`）
- Modify: 所有 `PageProps<"/...">`／`LayoutProps<"/">` 改成 `"/[lang]/..."`
- Modify: `next.config.ts`（`rewrites`、`redirects` 新增兩條、`experimental.globalNotFound: true`）
- Modify: `test/docs-freshness.test.ts:48`（`src/app/[lang]`）、`README.md` 專案結構樹（重新巢狀，加 `global-not-found.tsx`、`src/lib/i18n/`）
- Test: `e2e/routing.spec.ts`（新）

**Interfaces:**
- Consumes: Task 1 的 `LOCALES`、`htmlLang`、`getLocale`、`getDictionary`、`clientDictionary`、`I18nProvider`
- Produces: 每個頁面都在 `/[lang]/...`；`/` 與 `/en` 都能預先產生

重寫規則（實作時以 e2e 驗證，正則語法照 `rewrites.md` 第 208 行）：
- `{ source: "/", destination: "/zh-TW" }`
- `{ source: "/:path((?!en(?:/|$)|zh-TW(?:/|$)|api/|_next/|_vercel/|robots\\.txt$|sitemap\\.xml$|icon\\.svg$|og-image\\.png$|build-info\\.json$).*)", destination: "/zh-TW/:path" }`
- 轉址新增：`/zh-TW` → `/`、`/zh-TW/:path*` → `/:path*`（permanent）。v1 的 19 條轉址不變。

- [ ] **Step 1: 寫失敗的 e2e `e2e/routing.spec.ts`**

```ts
for (const [path, status] of [["/", 200], ["/t/101", 200], ["/c/jobs?place=remote", 200], ["/en", 200], ["/en/t/101", 200]] as const) {
  test(`serves ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(status);
  });
}
test("html lang follows the URL", async ({ page }) => {
  await page.goto("/t/101"); await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-TW");
  await page.goto("/en/t/101"); await expect(page.locator("html")).toHaveAttribute("lang", "en");
});
test("/zh-TW prefix redirects to the unprefixed URL", async ({ request }) => {
  const res = await request.get("/zh-TW/t/101", { maxRedirects: 0 });
  expect([307, 308]).toContain(res.status());
  expect(res.headers()["location"]).toBe("/t/101");
});
test("v1 redirect still works", async ({ request }) => {
  const res = await request.get("/jobs", { maxRedirects: 0 });
  expect(res.headers()["location"]).toBe("/c/jobs");
});
for (const [path, type] of [["/robots.txt", "text/plain"], ["/sitemap.xml", "xml"], ["/icon.svg", "svg"], ["/build-info.json", "json"]] as const) {
  test(`static ${path} is not rewritten`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain(type);
  });
}
test("unknown paths get the 404 page in both languages", async ({ page }) => {
  for (const p of ["/no-such-page", "/en/no-such-page"]) {
    const res = await page.goto(p);
    expect(res?.status()).toBe(404);
  }
});
```
（`/og-image.png` 的檢查在 Task 8 加。）

- [ ] **Step 2: 跑 e2e 確認失敗**：`npx playwright test e2e/routing.spec.ts` → `/en` 等 404
- [ ] **Step 3: 搬檔、改型別、寫 `next.config.ts` 與 `global-not-found.tsx`**
- [ ] **Step 4: 跑全部檢查**；`npm run build` 輸出要看到 `/[lang]` 下的頁面仍是 `○`／`◐`
- [ ] **Step 5: 更新 README 專案結構樹，跑 `npm test`（docs-freshness）**
- [ ] **Step 6: Commit** `refactor(routing): move pages under [lang] with unprefixed zh-TW rewrite`

---

### Task 3: 外框（頂欄、側欄、底部分頁、頁尾、語言切換）

**Files:**
- Modify: `src/components/layout/Shell.tsx`、`Nav.tsx`、`SearchBox.tsx`、`ThemeToggle.tsx`、`Columns.tsx`、`src/app/[lang]/layout.tsx`（「跳到主要內容」）
- Create: `src/components/layout/LanguageSwitch.tsx`（client：`usePathname` → `stripLocale` → `localePath(otherLocale)`；連結文字「EN」／「中文」，`hrefLang` 與 `lang` 屬性，`aria-label` 取自字典）
- Modify: `src/lib/i18n/dict/*`（`nav`、`shell`、`search`、`theme`、`lang`、`boardNames`）
- Test: `e2e/i18n.spec.ts`（新）

**Interfaces:**
- Consumes: `useI18n()`、`getDictionary()`、`localePath`、`stripLocale`
- Produces: `LanguageSwitch()`；`Nav.tsx` 的 `isActive(pathname, href)` 改為先 `stripLocale(pathname).path` 再比對（預先產生時拿到 `/zh-TW/...`、瀏覽器是 `/...`，兩者正規化後一致）

- [ ] **Step 1: 寫失敗的 e2e**

```ts
test("language switch keeps the page", async ({ page }) => {
  await page.goto("/t/101");
  await page.getByRole("link", { name: /English|EN/ }).click();
  await expect(page).toHaveURL(/\/en\/t\/101$/);
  await page.getByRole("link", { name: /中文/ }).click();
  await expect(page).toHaveURL(/\/t\/101$/);
});
test("English chrome has no CJK", async ({ page }) => {
  await page.goto("/en");
  for (const sel of ["header", "footer", 'nav[aria-label]']) {
    const texts = await page.locator(sel).allInnerTexts();
    const cjk = texts.join("\n").replace("中文", "").match(/[㐀-鿿]/g);
    expect(cjk, sel).toBeNull();
  }
});
test("active nav item survives the rewrite", async ({ page }) => {
  await page.goto("/en/stats");
  await expect(page.locator('nav a[aria-current="page"]').first()).toHaveAttribute("href", "/en/stats");
});
```

- [ ] **Step 2: 跑 e2e 確認失敗**
- [ ] **Step 3: 實作**；所有內部連結改 `localePath(locale, ...)`（server）或 `href(...)`（client）。`signOut` 的表單此 task 先不動（Task 7）。
- [ ] **Step 4: 跑全部檢查**；hydration 警告：`page.on("console")` 不得出現 `Hydration`（加進 i18n.spec 的共用 `afterEach`）
- [ ] **Step 5: 更新檔頭註解（`Nav.tsx`、`Shell.tsx`、`ThemeToggle.tsx` 提到 `app/layout.tsx` 的路徑）**
- [ ] **Step 6: Commit** `feat(i18n): translate the app shell and add a language switch`

---

### Task 4: 看板、等級、排序、職缺標籤、城市、匿名名稱進字典

**Files:**
- Modify: `src/lib/boards.ts`（移除 `name`、`hint`、`description`、`rules`、`mirror.label`；保留 slug、tone、kind、discussionCategory、mirror owner/repo、maintainersOnly）
- Modify: `src/lib/levels.ts`（`LevelInfo` 只回傳 level 數字與門檻；`levelLabel` 改成 `levelLabel(dict, xp)`；`Badge` 只有 `id`、`earned`）
- Modify: `src/lib/forum/query.ts`（`SORTS` 只留 key）
- Modify: `src/lib/forum/mirror.ts`（不再產生 `placeLabel`；`company`／`pay` 抓不到時為 `null`，抓到「薪資」字樣時 `pay: "see-body"`）
- Modify: `src/lib/forum/types.ts`（`job.placeLabel` 刪除；`company: string | null`；`pay: string | "see-body" | null`）
- Modify: `src/lib/forum/github.ts:34`（`ANON = { login: "anonymous", name: "" }`），`fixtures.ts` 同步
- Modify: `src/lib/forum/meta.ts`（`MEETUP_CITIES` 的 key 不變，顯示名稱改查 `dict.cities[key]`）
- Modify: 所有讀這些欄位的元件；`bits.tsx` 的 `MemberLink` 在 `login === "anonymous"` 時顯示 `dict.common.anonymous`
- Modify: `scripts/check-setup.mjs`／`test/check-setup.test.ts`（看板中文名稱比對改成 `zhTW.boards[slug].name`）
- Modify: `test/github.test.ts:112-113`、`test/levels-format.test.ts`
- Modify: 字典 `boards`、`boardNames`、`levels`、`badges`、`feed.sort`、`jobs`、`cities`、`common.anonymous`

**Interfaces:**
- Produces: `dict.boards[slug]: { name; hint; description; rules: string[]; mirrorLabel?: string }`；`dict.jobs.place[Place]`、`dict.jobs.unspecified`、`dict.jobs.seeBody`；`dict.levels[1..7]`；`dict.badges[id]: { name; description }`；`dict.feed.sort[SortKey]`
- 英文看板名稱草案（實作者可改，PR 說明附對照表）：Announcements、General、Q&A、Columns、Weekly Reading、Jobs、Rumor Wall、Meetups。

- [ ] **Step 1: 改單元測試**：`github.test.ts` 期待 `company: null`、`pay: "see-body"`；`levels-format.test.ts` 改測 `levelLabel(zhTW, 0) === "Lv.1 種子"` 與 `levelLabel(en, 0)` 為英文；`check-setup.test.ts` 改比對字典。
- [ ] **Step 2: 跑 `npm test` 確認失敗**
- [ ] **Step 3: 實作資料層改動與元件改讀字典**
- [ ] **Step 4: 加 e2e**：`/en/boards` 列出 8 個英文看板名；`/en/c/jobs` 的地點篩選是英文；`/en/c/rumors` 作者顯示英文匿名名稱
- [ ] **Step 5: 跑全部檢查，Commit** `feat(i18n): move board, level, badge, job and city labels into dictionaries`

---

### Task 5: 頁面文字（Server Components）

**Files:**
- Modify: `src/app/[lang]/` 下所有 `page.tsx`、`not-found.tsx`；`src/components/forum/Feed.tsx`、`Sidebar.tsx`、`ThreadCard.tsx`、`bits.tsx`
- Modify: 字典 `feed`、`thread`、`board`、`profile`、`stats`、`meetups`、`login`、`notFound`、`common`

**Interfaces:**
- Consumes: `getDictionary()`、`getLocale()`、`localePath`、`fmt`、`plural`
- 內部連結：資料裡的 `thread.href`（`mirror.ts` 產生、存在快取裡）維持無前綴，只在 render 時 `localePath`。`SortTabs` 的 `basePath`、`c/[slug]` 的 `qs()`、`Sidebar` 的連結、`SearchBox`／`search/page.tsx` 的 `<form action>` 都要加語言前綴。

- [ ] **Step 1: 寫失敗的 e2e（加進 `e2e/i18n.spec.ts`）**

```ts
const EN_PAGES = ["/en", "/en/boards", "/en/c/qa", "/en/t/101", "/en/u/ruo_yun", "/en/stats", "/en/meetups", "/en/search?q=react", "/en/login", "/en/bookmarks"];
for (const p of EN_PAGES) test(`English page ${p} has no CJK in the UI`, async ({ page }) => {
  await page.goto(p);
  const text = await page.locator("body").innerText();
  const cjk = text.replace("中文", "").match(/[㐀-鿿]/g);
  expect(cjk, p).toBeNull();
});
test("query strings survive on English pages", async ({ page }) => {
  await page.goto("/en/search?q=react");
  await expect(page.locator('main a[href^="/en/t/"]').first()).toBeVisible();
  await page.goto("/en/c/jobs?place=remote");
  await expect(page.locator('main a[href^="/en/t/"]').first()).toBeVisible();
});
```
（這個「整頁無 CJK」檢查要等 Task 9 英文範例資料完成才會全綠；本 task 先用 `test.fixme` 標記 `/en`、`/en/c/qa`、`/en/t/101`、`/en/u/ruo_yun`、`/en/search?q=react`，Task 9 移除 `fixme`。其餘頁面本 task 就要綠。）

- [ ] **Step 2: 跑 e2e 確認失敗**
- [ ] **Step 3: 逐頁把中文換成字典**（中文 e2e 不得改動預期文字，確保中文版不變）
- [ ] **Step 4: 跑全部檢查，Commit** `feat(i18n): translate server-rendered pages`

---

### Task 6: Client Components 文字與日期格式

**Files:**
- Modify: `src/components/forum/Interactive.tsx`、`Composer.tsx`、`BookmarkButton.tsx`、`BookmarkList.tsx`、`RelativeTime.tsx`、`MeetupMapLoader.tsx`、`MeetupMap.tsx`、`src/app/[lang]/error.tsx`
- Modify: `src/lib/format.ts`（`formatRelative(iso, now, locale)`、`formatAbsolute(iso)` 不變；`Intl.RelativeTimeFormat` 依語言各建一個；「剛剛」／"just now" 用一個依語言的小常數表放在 `format.ts`，因為它不是 client 字典的一部分也不需要 server 字典——與 spec「放進字典」的寫法不同，理由寫在檔頭）
- Modify: `src/app/[lang]/new/page.tsx`（傳給 Composer 的 `disabledReason` 改用字典；`cities` 傳 `{ value, label }[]`）
- Modify: 字典 `interactive`、`composer`、`bookmarks`、`error`
- Modify: `test/levels-format.test.ts`（英文相對時間：`"just now"`、`"2 hours ago"`、`"3 days ago"`）

**Interfaces:**
- Consumes: `useI18n()`
- Produces: `Composer` props 改為 `cities: { value: string; label: string }[]`；`bookmarkHref` 維持無前綴（收藏的 key），`BookmarkList` render 時用 `href()` 加前綴

- [ ] **Step 1: 改單元測試（英文相對時間）與 e2e**：`/en/new?board=qa` 的 tab 是 "Write"／"Preview"，預覽能渲染 2 個 `.prose li`；`/en/c/rumors` 的 "Credible" 按鈕 `aria-pressed` 會切換
- [ ] **Step 2: 跑測試確認失敗**
- [ ] **Step 3: 實作**
- [ ] **Step 4: 跑全部檢查，Commit** `feat(i18n): translate client components and relative dates`

---

### Task 7: Server Actions 訊息代碼、登入流程保留語言

**Files:**
- Modify: `src/app/actions.ts`
- Modify: `src/components/forum/Interactive.tsx`、`Composer.tsx`（顯示代碼對應的字典文字）
- Modify: `src/components/layout/Shell.tsx:47`、`src/app/[lang]/login/page.tsx:46`（`signOut` 表單加 `<input type="hidden" name="lang">`）
- Modify: `src/app/api/auth/login/route.ts`、`src/app/api/auth/callback/route.ts`（錯誤導向依 `returnTo` 的語言）
- Modify: `src/lib/github/return-to.ts`（`/en/login`、`/zh-TW/login` 與 `/login` 同樣拒絕）
- Modify: `src/lib/config.ts`（新增 `crossSiteUrl(origin: string, locale: Locale, path?: string): string`），`DataBanner`、`login/page.tsx` 的跨站連結改用它
- Modify: 字典 `actions`
- Test: `test/actions-codes.test.ts`（新）、`test/github.test.ts`、`e2e/i18n.spec.ts`

**Interfaces:**
- Produces:
  - `type MessageCode = keyof Dictionary["actions"]`
  - `type ActionState = { ok: boolean; code: MessageCode | null; params?: Record<string, string | number>; fieldErrors?: Partial<Record<"board" | "title" | "body" | "tags" | "city" | "when" | "venue", MessageCode>>; needsLogin?: boolean }`
  - `signOut(formData: FormData): Promise<void>`；`createThread` 從 `formData.get("lang")` 取語言（`isLocale` 否則 `DEFAULT_LOCALE`）後 `redirect(localePath(lang, "/t/" + n))`
  - `localeFromReturnTo(returnTo: string | null): Locale`（放在 `return-to.ts`）
- 代碼命名用大寫底線，對應現有每一句訊息（例如 `NOT_SAVED_DEMO`、`NOT_SAVED_UNCONNECTED`、`LOGIN_REQUIRED`、`LOGIN_EXPIRED`、`TITLE_TOO_SHORT`、`TITLE_TOO_LONG`、`REPLY_SENT`、`GITHUB_FORBIDDEN`…），完整清單由實作者依 `actions.ts` 現有字串列出。

- [ ] **Step 1: 寫失敗的測試**

```ts
// test/github.test.ts
expect(safeReturnTo("/en/login")).toBe("/");
expect(safeReturnTo("/en/t/101")).toBe("/en/t/101");
expect(localeFromReturnTo("/en/t/101")).toBe("en");
expect(localeFromReturnTo("/t/101")).toBe("zh-TW");
expect(localeFromReturnTo(null)).toBe("zh-TW");
// test/actions-codes.test.ts：每個 actions.ts 會回傳的代碼都在兩份字典裡（掃 actions.ts 原始碼中的 code: "..." 字面值，抓不到任何代碼要失敗）
```

```ts
// e2e/i18n.spec.ts
test("reply on an English page shows an English status", async ({ page }) => {
  await page.goto("/en/t/101");
  await page.locator('textarea[name="body"]').fill("Put the error boundary outside Suspense so the whole block swaps.");
  await page.getByRole("button", { name: /Post reply/ }).click();
  await expect(page.getByRole("status")).toContainText(/not (be )?saved/i);
});
test("composer validation is English on /en", async ({ page }) => {
  await page.goto("/en/new?board=qa");
  await page.getByRole("button", { name: /Publish/ }).click();
  await expect(page.getByRole("status")).not.toContainText(/[㐀-鿿]/);
});
```
並把 `e2e/smoke.spec.ts:22` 的中文期待保留（中文版行為不變）。

- [ ] **Step 2: 跑測試確認失敗**
- [ ] **Step 3: 實作**
- [ ] **Step 4: 跑全部檢查，Commit** `feat(i18n): return message codes from Server Actions and keep the locale through sign-in`

---

### Task 8: Metadata、hreflang、OG 圖、sitemap、robots

**Files:**
- Create: `src/lib/i18n/metadata.ts`
- Move: `src/app/opengraph-image.png` → `public/og-image.png`；刪除 `opengraph-image.alt.txt`、`twitter-image.png`、`twitter-image.alt.txt`（檔案式 metadata 會蓋掉 `generateMetadata`，見 `generate-metadata.md:114`）
- Modify: `src/app/[lang]/layout.tsx` 與每個有 `metadata`／`generateMetadata` 的頁面
- Modify: `src/app/sitemap.ts`、`src/app/robots.ts`
- Modify: `README.md` 專案結構樹（OG 圖位置）
- Test: `test/i18n-metadata.test.ts`（新）、`e2e/routing.spec.ts`、`e2e/i18n.spec.ts`

**Interfaces:**
- Produces: `pageMetadata(opts: { locale: Locale; dict: Dictionary; path: string; title?: string; description?: string; type?: "website" | "article"; publishedTime?: string; noindex?: boolean }): Metadata` — 回傳 `title`、`description`、`alternates: { canonical: localePath(locale, path), languages: { "zh-Hant-TW": path, en: localePath("en", path), "x-default": path } }`、`openGraph`（`siteName`、`locale: "zh_TW" | "en_US"`、`images: [{ url: "/og-image.png", width: 1200, height: 630, alt: dict.meta.ogAlt }]`，加上 `type`／`publishedTime`）、`twitter: { card: "summary_large_image", images: ["/og-image.png"] }`、`robots`（`noindex` 時）。每個頁面都用它，避免淺層合併把 layout 的欄位蓋掉。
- `sitemap.ts`：每個網址一筆中文、一筆英文，各帶 `alternates.languages`；`listThreads` 明確傳 `DEFAULT_LOCALE`。
- `robots.ts`：範例資料模式維持 `Disallow: /`；否則 disallow 清單加上 `/en/new`、`/en/search`、`/en/bookmarks`、`/en/login`。

- [ ] **Step 1: 寫失敗的測試**：`pageMetadata` 對 `/t/101` 的 canonical 與三個 `languages` 值；英文 `openGraph.images[0].alt` 無 CJK。e2e：`/en/t/101` 的 `<link rel="alternate" hreflang="zh-Hant-TW" href$="/t/101">` 存在；`/og-image.png` 回 200 `image/png`；`/` 的 `og:image` 指向 `/og-image.png`。
- [ ] **Step 2: 跑測試確認失敗**
- [ ] **Step 3: 實作**
- [ ] **Step 4: 跑全部檢查，Commit** `feat(i18n): localized metadata with hreflang, sitemap alternates and OG alt text`

---

### Task 9: 英文範例資料

**Files:**
- Split: `src/lib/forum/fixtures.ts` → `src/lib/forum/fixtures/structure.ts`（號碼、看板、作者 login、時間、反應數、票數、座標、回覆樹形狀）、`fixtures/text.zh-TW.ts`、`fixtures/text.en.ts`（依主題號碼與回覆 id 的文字表）、`fixtures/index.ts`（`fixtureAdapterFor(locale)`，組合結構與文字）
- Modify: `src/lib/forum/index.ts`：每個讀取函式多一個最後參數 `locale: Locale = DEFAULT_LOCALE`；匯出的是不快取的外層函式，內部呼叫 `"use cache"` 的函式並傳 `cacheLocale(locale)`（GitHub 模式一律回傳 `DEFAULT_LOCALE`，避免正式站對 GitHub 多打一倍請求）
- Modify: 所有呼叫端傳入 `await getLocale()`
- Modify: `test/forum.test.ts`
- Modify: 檔頭註解（`fixtures/index.ts` 沿用原本的「[方括號] 佔位字」規則，並補上英文版同樣適用）

**Interfaces:**
- Consumes: `Locale`、`DEFAULT_LOCALE`、`dataSource()`
- Produces: `fixtureAdapterFor(locale: Locale): ForumAdapter`；`listThreads(query, locale?)`、`getThread(number, locale?)`、`getProfile(login, locale?)`、`getLeaderboard(locale?)`、`getHotTags(locale?)`、`getStats(locale?)`、`getBoardStatus()`（不含文字，不加參數）、`getMirrorThread(board, number)`（範例資料模式永遠回 null，不加參數）
- `type FixtureText` 讓 en 與 zh-TW 必須有相同的主題號碼和回覆 id（缺一個 typecheck 失敗）

- [ ] **Step 1: 寫失敗的測試（`test/forum.test.ts`）**

```ts
it("English fixtures mirror the Chinese ones", async () => {
  const zh = await fixtureAdapterFor("zh-TW").listThreads({ sort: "new", limit: 100 });
  const en = await fixtureAdapterFor("en").listThreads({ sort: "new", limit: 100 });
  expect(en.map((t) => [t.number, t.board, t.author.login])).toEqual(zh.map((t) => [t.number, t.board, t.author.login]));
});
it("English fixtures contain no CJK", () => {
  const strings = allFixtureStrings("en");
  expect(strings.length).toBeGreaterThan(100);
  expect(strings.filter((s) => /[㐀-鿿]/.test(s))).toEqual([]);
});
it("placeholders stay bracketed in both languages", () => {
  const count = (l: Locale) => allFixtureStrings(l).join("\n").match(/\[[^\]\n]+\]/g)?.length ?? 0;
  expect(count("en")).toBe(count("zh-TW"));
  expect(count("zh-TW")).toBeGreaterThan(20);
});
it("cache key ignores locale in GitHub mode", () => {
  expect(cacheLocale("en", "github")).toBe("zh-TW");
  expect(cacheLocale("en", "fixtures")).toBe("en");
});
```
既有測試（主題號碼唯一、`getThread(101)` 的解答與 `ruo_yun`、搜尋 `"SUSPENSE"` 包含 101、`author:"ruo_yun"`）在兩種語言都要過；英文搜尋用 `"suspense"`。

- [ ] **Step 2: 跑測試確認失敗**
- [ ] **Step 3: 拆檔與翻譯**（`[公司名稱]`→`[Company name]`、`[待填寫]`→`[To be filled]`、`[待公司填寫]`→`[To be filled by the company]`、`[日期]`→`[Date]`、`[場地]`→`[Venue]`；熱門標籤英文版用英文）
- [ ] **Step 4: 移除 Task 5 的 `test.fixme`**，跑全部檢查
- [ ] **Step 5: Commit** `feat(demo): English sample data for /en on the demo site`

---

### Task 10: 文件與最後驗證

**Files:**
- Modify: `README.md`（功能表加英文介面與語言切換；設計決策表加一列「英文介面用 `/en` 子路徑」；「接下來想做的」移除英文介面；示範站與正式站加 `/en` 連結）、`README.en.md`（同步；開頭說明 UI 有英文版）、`CHANGELOG.md` [Unreleased]、`DEPLOY.md`（若有路由說明）
- Modify: 仍寫著「全部輸出 zh-TW」等過時敘述的檔頭註解（`format.ts`、`levels.ts`、`RelativeTime.tsx` 等，`grep -rn "zh-TW\|繁體中文" src` 逐一確認）

- [ ] **Step 1: 更新文件**
- [ ] **Step 2: 全部檢查**：`npm run lint && npm run typecheck && npm test && npm run test:e2e && npm run build`
- [ ] **Step 3: 比對 build 輸出**：中、英兩種語言的頁面都是 `○`／`◐`，沒有新的 `ƒ`
- [ ] **Step 4: 用未登入的 headless Chrome 截 `/en`、`/en/t/101` 的桌面與 375px 畫面**（scratchpad，不進 repo），目視檢查英文換行與按鈕寬度
- [ ] **Step 5: Commit** `docs: document the English UI`，開 PR，PR 說明附英文看板名稱對照表與 build 路由輸出
