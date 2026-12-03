import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright smoke tests (e2e/*.spec.ts) against a production build running on
 * sample data — no GitHub variables, so nothing is written anywhere.
 *
 * - CI: the workflow runs `npm run build` first, so the web server only starts it,
 *   and Playwright's own Chromium is installed.
 * - Locally: `npm run test:e2e` builds, then starts; it uses the installed
 *   Google Chrome so no browser download is needed.
 */
const PORT = Number(process.env.E2E_PORT ?? 3300);
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [["github"], ["list"]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    ...(isCI ? {} : { channel: "chrome" }),
  },
  webServer: {
    command: isCI ? `npm run start -- -p ${PORT}` : `npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 240_000,
    // Force sample data even if .env.local points at a real forum repo.
    env: { GITHUB_FORUM_REPO: "", GITHUB_READ_TOKEN: "", GITHUB_CLIENT_ID: "", GITHUB_CLIENT_SECRET: "" },
  },
});
