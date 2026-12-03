/**
 * URL scheme for the two languages: Chinese pages stay unprefixed, English
 * pages live under /en, /zh-TW/... redirects to the unprefixed URL, and static
 * files and metadata routes are never rewritten.
 */
import { expect, test } from "@playwright/test";

for (const path of ["/", "/t/101", "/c/jobs?place=remote", "/boards", "/en", "/en/t/101", "/en/c/jobs?place=remote"]) {
  test(`serves ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(200);
  });
}

test("html lang follows the URL", async ({ page }) => {
  await page.goto("/t/101");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-TW");
  await page.goto("/en/t/101");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

for (const [from, to] of [
  ["/zh-TW/t/101", "/t/101"],
  ["/zh-TW", "/"],
] as const) {
  test(`${from} redirects to ${to}`, async ({ request }) => {
    const res = await request.get(from, { maxRedirects: 0 });
    expect([307, 308]).toContain(res.status());
    expect(res.headers()["location"]).toBe(to);
  });
}

test("v1 redirect still works", async ({ request }) => {
  const res = await request.get("/jobs", { maxRedirects: 0 });
  expect([307, 308]).toContain(res.status());
  expect(res.headers()["location"]).toBe("/c/jobs");
});

for (const [path, type] of [
  ["/robots.txt", "text/plain"],
  ["/sitemap.xml", "xml"],
  ["/icon.svg", "svg"],
  ["/build-info.json", "json"],
] as const) {
  test(`static ${path} is not rewritten`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain(type);
  });
}

test("sign-in route is not rewritten", async ({ request }) => {
  // Sample-data mode has no GitHub App, so the route answers with a redirect to /login.
  const res = await request.get("/api/auth/login", { maxRedirects: 0 });
  expect([302, 303, 307, 308]).toContain(res.status());
  expect(res.headers()["location"]).toContain("/login");
});

for (const path of ["/no-such-page", "/en/no-such-page", "/t/not-a-number/x"]) {
  test(`unknown path ${path} is a 404`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status()).toBe(404);
  });
}
