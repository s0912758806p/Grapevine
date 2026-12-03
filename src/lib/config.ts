import "server-only";

/**
 * Server-side configuration read from environment variables. Nothing here is
 * ever exposed to the browser (no NEXT_PUBLIC_ prefix).
 */

import { localePath, type Locale } from "@/lib/i18n/locales";

export const SITE_URL = (process.env.SITE_URL ?? "https://grapevine-six-gr925.vercel.app").replace(/\/$/, "");

/**
 * Optional cross-links between the production site and a demo deployment that
 * runs on sample data (no GitHub variables). Neither is a secret.
 * - `DEMO_SITE_URL` (set on production): login page offers "try the demo first".
 * - `MAIN_SITE_URL` (set on the demo): banner and login page link back to production.
 */
export function siteLinks(): { demoUrl?: string; mainUrl?: string } {
  const clean = (v?: string) => v?.trim().replace(/\/$/, "") || undefined;
  return { demoUrl: clean(process.env.DEMO_SITE_URL), mainUrl: clean(process.env.MAIN_SITE_URL) };
}

/**
 * A link to the same page on the other deployment (demo ↔ production), in the
 * same language. The Chinese home page is the bare origin, as before.
 */
export function crossSiteUrl(origin: string, locale: Locale, path = "/"): string {
  const target = localePath(locale, path);
  return target === "/" ? origin : origin + target;
}

export interface ForumRepo {
  owner: string;
  name: string;
}

/** `GITHUB_FORUM_REPO=owner/name` + `GITHUB_READ_TOKEN` switch the forum from sample data to GitHub Discussions. */
export function githubForum(): { repo: ForumRepo; readToken: string } | null {
  const repo = process.env.GITHUB_FORUM_REPO?.trim();
  const readToken = process.env.GITHUB_READ_TOKEN?.trim();
  if (!repo || !readToken) return null;
  const [owner, name] = repo.split("/");
  if (!owner || !name) throw new Error(`GITHUB_FORUM_REPO must look like owner/name, got "${repo}"`);
  return { repo: { owner, name }, readToken };
}

/** GitHub App credentials for member sign-in (user-to-server tokens). */
export function githubApp(): { clientId: string; clientSecret: string; sessionSecret: string } | null {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (!clientId || !clientSecret || !sessionSecret) return null;
  if (sessionSecret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters");
  return { clientId, clientSecret, sessionSecret };
}

/** Names of the sign-in variables that are still empty (for setup hints; never their values). */
export function missingSignInEnv(): string[] {
  return (["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET", "SESSION_SECRET"] as const).filter((k) => !process.env[k]?.trim());
}
