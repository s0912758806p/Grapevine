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

// Pages whose body is mostly sample data stay fixme until the English fixtures land (Task 9).
const DATA_PAGES = new Set(["/en", "/en/c/qa", "/en/t/101", "/en/u/ruo_yun", "/en/search?q=react", "/en/meetups"]);
const EN_PAGES = ["/en/new?board=qa", "/en", "/en/boards", "/en/c/qa", "/en/t/101", "/en/u/ruo_yun", "/en/stats", "/en/meetups", "/en/search?q=react", "/en/login", "/en/bookmarks"];
for (const p of EN_PAGES) {
  test(`English page ${p} has no CJK in the UI`, async ({ page }) => {
    test.fixme(DATA_PAGES.has(p), "sample data is still Chinese until Task 9");
    await page.goto(p);
    const text = await page.locator("body").innerText();
    const cjk = text.replace("中文", "").match(CJK);
    expect(cjk, p).toBeNull();
  });

  test(`English page ${p} links stay in English`, async ({ page }) => {
    await page.goto(p);
    // The language switch (hreflang) points at the Chinese page; /api/ routes aren't pages.
    const hrefs = await page.locator('a[href^="/"]:not([hreflang])').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    expect(hrefs.filter((h) => !h.startsWith("/en") && !h.startsWith("/api/"))).toEqual([]);
  });
}

test("query strings survive on English pages", async ({ page }) => {
  await page.goto("/en/search?q=react");
  await expect(page.locator('main a[href^="/en/t/"]').first()).toBeVisible();
  await page.goto("/en/c/jobs?place=remote");
  await expect(page.locator('main a[href^="/en/"]').first()).toBeVisible();
});

test("English composer tabs switch and preview Markdown", async ({ page }) => {
  await page.goto("/en/new?board=qa");
  const editor = page.locator("#t-body");
  await editor.fill("List:\n\n- one\n- two");
  await page.getByRole("tab", { name: "Preview" }).click();
  await expect(editor).toBeHidden();
  await expect(page.locator(".prose li")).toHaveCount(2);
  await page.getByRole("tab", { name: "Write" }).click();
  await expect(editor).toBeVisible();
});

test("English credibility vote toggles", async ({ page }) => {
  await page.goto("/en/c/rumors");
  const believe = page.getByRole("button", { name: /^Credible/ }).first();
  await expect(believe).toHaveAttribute("aria-pressed", "false");
  await believe.click();
  await expect(believe).toHaveAttribute("aria-pressed", "true");
});

test("English dates are relative and in English", async ({ page }) => {
  await page.goto("/en/c/qa");
  const times = page.locator("main time");
  await expect(times.first()).toHaveText(/ago|just now|yesterday|last |in /);
  expect((await times.allInnerTexts()).join(" ").match(CJK)).toBeNull();
});

test("reply on an English page shows an English status", async ({ page }) => {
  await page.goto("/en/t/101");
  await page.locator('textarea[name="body"]').first().fill("Put the error boundary outside Suspense so the whole block swaps.");
  await page.getByRole("button", { name: /Post reply/ }).first().click();
  await expect(page.getByRole("status").first()).toContainText(/not (be )?saved/i);
});

test("composer validation is English on /en", async ({ page }) => {
  await page.goto("/en/new?board=qa");
  await page.getByRole("button", { name: /Publish/ }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.getByRole("status")).not.toContainText(CJK);
  await expect(page.locator("main")).not.toContainText(/[㐀-鿿]{2,}/);
});

test("sign-in errors land on the login page in the return path's language", async ({ request }) => {
  // Sample-data mode has no GitHub App, so the route answers with the not-configured error.
  const en = await request.get("/api/auth/login?returnTo=%2Fen%2Ft%2F101", { maxRedirects: 0 });
  expect(en.headers()["location"]).toMatch(/\/en\/login\?error=not-configured$/);
  const zh = await request.get("/api/auth/login?returnTo=%2Ft%2F101", { maxRedirects: 0 });
  expect(zh.headers()["location"]).toMatch(/[^n]\/login\?error=not-configured$/);
});

test("English pages link their Chinese twin with hreflang", async ({ page }) => {
  await page.goto("/en/t/101");
  await expect(page.locator('link[rel="alternate"][hreflang="zh-Hant-TW"]')).toHaveAttribute("href", /\/t\/101$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/t\/101$/);
});

test("English page titles are English", async ({ page }) => {
  for (const p of ["/en", "/en/stats", "/en/boards", "/en/c/jobs"]) {
    await page.goto(p);
    expect(await page.title(), p).not.toMatch(CJK);
  }
});

test("share image is a static file referenced by og:image", async ({ page, request }) => {
  const img = await request.get("/og-image.png");
  expect(img.status()).toBe(200);
  expect(img.headers()["content-type"]).toContain("image/png");
  await page.goto("/");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/og-image\.png$/);
});

test("sitemap lists both languages with hreflang alternates", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toMatch(/<loc>[^<]*\/en\/t\/101<\/loc>/);
  expect(xml).toMatch(/<loc>[^<]*\/t\/101<\/loc>/);
  expect(xml).toMatch(/hreflang="zh-Hant-TW"/);
  expect(xml).toMatch(/hreflang="en"/);
});
