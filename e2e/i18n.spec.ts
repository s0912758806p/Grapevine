/**
 * English UI: language switch, English chrome, and no hydration warnings when
 * the rewritten Chinese URLs are hydrated.
 */
import { expect, test, type Page } from "@playwright/test";

const CJK = /[㐀-鿿]/g;
const hydrationWarnings = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (m) => {
    if (/hydrat/i.test(m.text())) warnings.push(m.text());
  });
  hydrationWarnings.set(page, warnings);
});

test.afterEach(async ({ page }) => {
  expect(hydrationWarnings.get(page)).toEqual([]);
});

test("language switch keeps the page", async ({ page }) => {
  await page.goto("/t/101");
  await page.getByRole("link", { name: "EN", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/t\/101$/);
  await page.getByRole("link", { name: "中文", exact: true }).click();
  await expect(page).toHaveURL(/\/t\/101$/);
  await expect(page).not.toHaveURL(/\/en\//);
});

test("English chrome has no CJK", async ({ page }) => {
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/en");
    for (const sel of ["header", "footer", 'nav[aria-label="Main menu"]', 'nav[aria-label="Main tabs"]', ".skip-link"]) {
      const loc = page.locator(sel);
      if ((await loc.count()) === 0) continue;
      const text = (await loc.allInnerTexts()).join("\n") + (await loc.first().getAttribute("aria-label") ?? "");
      expect(text.replace("中文", "").match(CJK), `${sel} at ${width}px`).toBeNull();
    }
  }
});

test("English shell links stay in English", async ({ page }) => {
  await page.goto("/en");
  const shell = 'header a[href^="/"], nav[aria-label="Main menu"] a[href^="/"], nav[aria-label="Main tabs"] a[href^="/"], footer a[href^="/"]';
  const hrefs = await page.locator(shell).evaluateAll((as) =>
    as.map((a) => a.getAttribute("href")!).filter((h) => h !== "/"),
  );
  expect(hrefs.length).toBeGreaterThan(5);
  expect(hrefs.filter((h) => !h.startsWith("/en"))).toEqual([]);
});

test("active nav item survives the rewrite", async ({ page }) => {
  await page.goto("/en/stats");
  await expect(page.locator('nav[aria-label="Main menu"] a[aria-current="page"]')).toHaveAttribute("href", "/en/stats");
  await page.goto("/stats");
  await expect(page.locator('nav[aria-label="主選單"] a[aria-current="page"]')).toHaveAttribute("href", "/stats");
});

test("header search submits to the English search page", async ({ page }) => {
  await page.goto("/en");
  await page.locator("#site-search").fill("react");
  await page.locator("#site-search").press("Enter");
  await expect(page).toHaveURL(/\/en\/search\?q=react/);
});

test("English board list uses English names", async ({ page }) => {
  await page.goto("/en/boards");
  for (const name of ["Announcements", "General", "Q&A", "Columns", "Weekly Reading", "Jobs", "Rumor Wall", "Meetups"]) {
    await expect(page.locator("main").getByText(name, { exact: true }).first()).toBeVisible();
  }
});

test("English job filters use English place labels", async ({ page }) => {
  await page.goto("/en/c/jobs");
  await expect(page.locator("main").getByRole("link", { name: "Remote", exact: true }).first()).toBeVisible();
});

test("English rumor wall shows the English anonymous name", async ({ page }) => {
  await page.goto("/en/c/rumors");
  await expect(page.locator("main").getByText("Anonymous Grape").first()).toBeVisible();
  await expect(page.locator("main article").getByText("匿名葡萄")).toHaveCount(0);
});
