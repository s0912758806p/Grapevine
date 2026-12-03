> ⚠ 已被實作紀錄推翻：`.mobile-only` 的斷點維持 768px（不是 1024px）；示範站也部署在 Vercel，分析在兩站都會載入；`<Analytics>` 由 client 元件 `SiteAnalytics.tsx` 包裝（2026-12-03）

# P2 PR A：手機頂欄對齊、Lighthouse、流量分析 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修好手機頂欄圖示對齊、量 Lighthouse 並修低風險扣分項、加上不用 cookie 的 Vercel Web Analytics。

**Architecture:** 對齊問題是 CSS 層疊造成的：`.mobile-only { display: revert }` 把 `<a class="icon-btn">` 的 `inline-flex` 蓋回 `inline`。改成只在桌面隱藏，不再在手機重設 display。分析用 `@vercel/analytics` 的 `<Analytics />` 放在 root layout，`beforeSend` 去掉 query string。Lighthouse 只在本機量正式站，結果記在 README，不進 CI。

**Tech Stack:** Next.js 16.4、CSS、Playwright 1.65.1、`@vercel/analytics` 2.0.1、`lighthouse` 13.6.0（npx，不進 package.json）

**Spec:** `docs/superpowers/specs/2026-12-03-p2-design.md` 第 1 節

## Global Constraints

- 新依賴鎖精確版本，而且要發佈超過兩週：`@vercel/analytics@2.0.1`（2026-03-12）、`lighthouse@13.6.0`（2026-10-27）。不用 13.7.0，它才發佈一天。
- CSP（`next.config.ts`）不放寬。分析腳本和上報都必須走同網域 `/_vercel/insights/*`。
- 截圖、Lighthouse 報告不可含個人資料：用未登入的 headless Chrome，不用內建瀏覽器。
- 改行為就同步改文件：README（中、英）、被改檔案的檔頭註解、CHANGELOG [Unreleased]。
- 提交訊息結尾 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`。

## Review Focus

1. **桌面寬度（≥1024px）下 `.mobile-only` 元素仍要隱藏**，首頁的看板橫向捲動列（`src/app/page.tsx:38`）在手機要顯示成區塊。→ Task 1 的 e2e 兩個寬度都量。
2. **分析腳本被 CSP 擋掉**，console 出現 CSP 錯誤卻沒有人發現。→ Task 2 用 e2e 監聽 console 的 CSP 違規。
3. **搜尋關鍵字經由網址進到分析資料**（`/search?q=...`）。→ Task 2 單元測試 `beforeSend`。
4. **範例資料模式（示範站、CI）沒有 Vercel 環境**，`<Analytics />` 不可讓頁面報錯或打外部網域。→ Task 2 e2e 在本機 production build 下沒有 console error。
5. **Lighthouse 修改讓頁面從預先產生變成動態**。→ Task 3 比對 build 輸出的路由符號。

---

### Task 1: 修好手機頂欄圖示對齊

**Files:**
- Modify: `src/app/globals.css:191-203`（`.mobile-only` 規則）
- Test: `e2e/smoke.spec.ts`（新增一個 test）

**Interfaces:**
- Produces: `.mobile-only` 的新語意：只有 `@media (min-width: 1024px)` 時 `display: none !important`；其他寬度不改元素原本的 display。

- [ ] **Step 1: 寫失敗的 e2e**

```ts
test("mobile header icons line up", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const search = await page.getByRole("link", { name: "搜尋" }).boundingBox();
  const theme = await page.getByRole("button", { name: /切換為/ }).boundingBox();
  expect(search && theme).toBeTruthy();
  expect(Math.abs(search!.y - theme!.y)).toBeLessThanOrEqual(0.5);
  expect(Math.abs(search!.height - theme!.height)).toBeLessThanOrEqual(0.5);
});

test("mobile-only elements are hidden on desktop and shown on phones", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "搜尋" })).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole("link", { name: "搜尋" })).toBeVisible();
  await expect(page.locator('nav.mobile-only[aria-label="看板"]')).toBeVisible();
});
```

- [ ] **Step 2: 跑一次，確認第一個 test 失敗**

Run: `npm run test:e2e -- -g "mobile header icons"`
Expected: FAIL，y 或 height 的差距大於 0.5

- [ ] **Step 3: 改 `globals.css`**

刪掉第 191 行的 `.mobile-only { display: none; }` 和手機 media query 裡的 `.mobile-only { display: revert; }`，改成：

```css
@media (min-width: 1024px) {
  .mobile-only { display: none !important; }
}
```

- [ ] **Step 4: 跑全部 e2e**

Run: `npm run test:e2e`
Expected: 9 passed

- [ ] **Step 5: 用 headless Chrome 截 375px 的頂欄，目視確認對齊**（截圖放 scratchpad，不進 repo）

- [ ] **Step 6: Commit**

```bash
git add src/app/globals.css e2e/smoke.spec.ts
git commit -m "fix: align mobile header icons (mobile-only no longer resets display)"
```

---

### Task 2: Vercel Web Analytics

**Files:**
- Modify: `package.json`、`package-lock.json`（`"@vercel/analytics": "2.0.1"`，dependencies）
- Create: `src/lib/analytics.ts`
- Modify: `src/app/layout.tsx`（`<body>` 最後放 `<Analytics beforeSend={stripQuery} />`）
- Test: `test/analytics.test.ts`、`e2e/smoke.spec.ts`
- Docs: `README.md`（安全一節加「隱私」一條；專案結構樹加 `analytics.ts`）、`README.en.md`（Security 加一條）、`DEPLOY.md`（新增「流量分析」小節：在 Vercel 兩個專案各按 Analytics → Enable）、`CHANGELOG.md` [Unreleased]

**Interfaces:**
- Produces: `stripQuery(event: BeforeSendEvent): BeforeSendEvent`，從 `src/lib/analytics.ts` 匯出。`BeforeSendEvent` 型別從 `@vercel/analytics` 取得（若 2.0.1 的匯出名稱不同，以套件型別為準並在檔頭註解寫明）。

- [ ] **Step 1: 安裝**

Run: `npm install --save-exact @vercel/analytics@2.0.1`
Expected: package.json 出現 `"@vercel/analytics": "2.0.1"`。讀 `node_modules/@vercel/analytics` 的 README 和型別，確認 Next.js App Router 的匯入路徑（預期 `@vercel/analytics/next`）和 `beforeSend` 的型別。

- [ ] **Step 2: 寫失敗的單元測試 `test/analytics.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { stripQuery } from "@/lib/analytics";

describe("stripQuery", () => {
  it("drops the query string and hash", () => {
    const out = stripQuery({ type: "pageview", url: "https://x.test/search?q=secret#top" });
    expect(out.url).toBe("https://x.test/search");
  });
  it("keeps the path", () => {
    expect(stripQuery({ type: "pageview", url: "https://x.test/t/101" }).url).toBe("https://x.test/t/101");
  });
});
```

- [ ] **Step 3: 跑測試，確認失敗**

Run: `npx vitest run test/analytics.test.ts`
Expected: FAIL，找不到 `@/lib/analytics`

- [ ] **Step 4: 實作 `src/lib/analytics.ts` 並接上 layout**

`stripQuery` 用 `new URL(event.url)`，清掉 `search` 和 `hash` 後回傳新物件。檔頭註解寫：只收頁面瀏覽、不用 cookie、為什麼去掉 query。`src/app/layout.tsx` 檔頭或元件旁一行註解說明分析在 Vercel 以外（本機、CI）不會送資料。

- [ ] **Step 5: 加 e2e：頁面沒有 CSP 違規或 console error**

```ts
test("no console errors or CSP violations on load", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of ["/", "/t/101", "/search?q=react"]) await page.goto(path);
  expect(errors).toEqual([]);
});
```

- [ ] **Step 6: 跑全部檢查**

Run: `npm run lint && npm run typecheck && npm test && npm run test:e2e`
Expected: 全部通過；e2e 10 passed

- [ ] **Step 7: 更新文件**（README 隱私一句：「流量分析用 Vercel Web Analytics，只收頁面瀏覽統計，不用 cookie，網址的查詢字串在送出前去掉。」；英文版同義；DEPLOY.md 寫要按的開關；CHANGELOG）

- [ ] **Step 8: `npm test` 再跑一次**（docs-freshness 會檢查 README 樹裡的 `analytics.ts` 存在）

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json src/lib/analytics.ts src/app/layout.tsx test/analytics.test.ts e2e/smoke.spec.ts README.md README.en.md DEPLOY.md CHANGELOG.md
git commit -m "feat: add cookie-free Vercel Web Analytics with query strings stripped"
```

---

### Task 3: Lighthouse 量測與低風險修正

**Files:**
- Modify: 依報告而定（只限低風險：缺 label、對比、圖片尺寸、`<meta>`、字型 display 等）
- Modify: `README.md`、`README.en.md`（新增「Lighthouse 分數（快照，YYYY-MM-DD）」表格）、`CHANGELOG.md`

**Interfaces:**
- Consumes: Task 1、2 已合併的程式碼

- [ ] **Step 1: 本機 production build 量第一次**（正式站要等 PR 合併才有新程式碼，所以先量本機，合併後再量正式站寫進 README）

Run:
```bash
npm run build && (npm run start -- -p 3400 &) && sleep 5
npx -y lighthouse@13.6.0 http://localhost:3400/ --chrome-flags="--headless=new" --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=<scratchpad>/lh-home-mobile.json --quiet
```
`/t/101` 再跑一次；桌面加 `--preset=desktop`。用 `python3 -I` 讀 json 列出四個分數，以及每個分類裡沒過的 audit id。

- [ ] **Step 2: 列出扣分項並分類**：低風險（直接修）與「改設計」（只列在 PR 說明，不修）。`robots.txt` 在範例資料模式是 Disallow，SEO 的 `is-crawlable` 扣分屬預期，不修，寫進 PR 說明。

- [ ] **Step 3: 逐項修低風險扣分項**，每修一類就跑 `npm run lint && npm run typecheck && npm run test:e2e`

- [ ] **Step 4: 確認沒有頁面變成動態**

Run: `npm run build 2>&1 | grep -E "^[├└┌]" `
Expected: 和 `main` 的 build 輸出相比，路由符號（`○`／`◐`／`ƒ`）完全相同

- [ ] **Step 5: 重量一次本機分數，記在 PR 說明**（README 的數字等合併後量正式站再寫，見 Step 7）

- [ ] **Step 6: Commit 修正**

```bash
git commit -am "perf/a11y: fix low-risk Lighthouse findings"
```

- [ ] **Step 7: PR 合併、正式站部署後**，對正式站 `/` 與 `/c/weekly` 量手機和桌面（正式站目前沒有主題，`/t/101` 不存在），把四個分數和日期寫進 README 與 README.en.md，標成快照，開一個小的 docs PR。
