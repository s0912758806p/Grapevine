/**
 * Smoke tests for the visitor-facing flows on sample data. They guard the
 * things a first-time visitor (or interviewer) would hit within a minute:
 * pages render, write flows answer, the composer preview works, and the
 * security headers are sent.
 */
import { expect, test } from "@playwright/test";

test("home feed lists threads and the sample-data banner", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "動態牆" })).toBeVisible();
  await expect(page.getByRole("note")).toContainText("範例資料");
  expect(await page.locator('main a[href^="/t/"]').count()).toBeGreaterThan(3);
});

test("thread page renders and a reply is validated but not saved", async ({ page }) => {
  await page.goto("/t/101");
  await expect(page.locator("h1")).toBeVisible();
  const box = page.locator('textarea[name="body"]');
  await box.fill("錯誤邊界放在 Suspense 外層，載入失敗時整塊一起換成錯誤畫面。");
  await page.getByRole("button", { name: "送出回覆" }).click();
  await expect(page.getByRole("status")).toContainText("不會被儲存");
});

test("composer preview hides the editor and renders Markdown", async ({ page }) => {
  await page.goto("/new?board=qa");
  const editor = page.locator("#t-body");
  await editor.fill("清單：\n\n- 第一項\n- 第二項");
  await page.getByRole("tab", { name: "預覽" }).click();
  await expect(editor).toBeHidden();
  await expect(page.locator(".prose li")).toHaveCount(2);
  await page.getByRole("tab", { name: "撰寫" }).click();
  await expect(editor).toBeVisible();
});

test("rumor wall credibility vote toggles", async ({ page }) => {
  await page.goto("/c/rumors");
  const believe = page.getByRole("button", { name: /可信/ }).first();
  await expect(believe).toHaveAttribute("aria-pressed", "false");
  await believe.click();
  await expect(believe).toHaveAttribute("aria-pressed", "true");
});

test("security headers are sent", async ({ request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-powered-by"]).toBeUndefined();
});

test("sample-data deployments are not indexed", async ({ request }) => {
  const body = await (await request.get("/robots.txt")).text();
  expect(body).toMatch(/Disallow: \/\s*$/m);
});

test("no horizontal scroll at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/", "/boards", "/t/101", "/c/rumors"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
