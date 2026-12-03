/**
 * Data access for pages. Every read goes through a `use cache` function so
 * Next.js can prerender and revalidate it; pages never talk to an adapter
 * directly.
 *
 * Adapter selection: GitHub Discussions when GITHUB_FORUM_REPO and
 * GITHUB_READ_TOKEN are set (src/lib/forum/github.ts), otherwise built-in
 * sample data (src/lib/forum/fixtures/) with a visible banner.
 *
 * Language: reads that return words take the page's locale as their last
 * argument (default zh-TW). Only the sample data has an English version, so
 * the exported functions are uncached wrappers that key the cache by
 * cacheLocale(): per language for sample data, a single shared entry for
 * GitHub (same content in both languages, no doubled GitHub requests).
 *
 * Cache tags: "threads" for every list, `thread-<n>` per discussion; Server
 * Actions call updateTag() on them after a write.
 */
import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { githubForum } from "../config";
import { DEFAULT_LOCALE, type Locale } from "../i18n/locales";
import { cacheLocale } from "./cache-locale";
import { fixtureAdapterFor } from "./fixtures";
import { createGithubAdapter } from "./github";
import type { ForumAdapter, ThreadQuery } from "./types";

let github: ForumAdapter | null | undefined;
function adapter(locale: Locale = DEFAULT_LOCALE): ForumAdapter {
  if (github === undefined) {
    const gh = githubForum();
    github = gh ? createGithubAdapter(gh.repo, gh.readToken) : null;
  }
  return github ?? fixtureAdapterFor(locale);
}

export function dataSource(): ForumAdapter["source"] {
  return adapter().source;
}

export function forumRepoUrl(): string | undefined {
  return adapter().repoUrl;
}

const key = (locale: Locale) => cacheLocale(locale, dataSource());

export async function listThreads(query: ThreadQuery, locale: Locale = DEFAULT_LOCALE) {
  return cachedListThreads(query, key(locale));
}
async function cachedListThreads(query: ThreadQuery, locale: Locale) {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads");
  return adapter(locale).listThreads(query);
}

export async function getThread(number: number, locale: Locale = DEFAULT_LOCALE) {
  return cachedGetThread(number, key(locale));
}
async function cachedGetThread(number: number, locale: Locale) {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads", `thread-${number}`);
  return adapter(locale).getThread(number);
}

/** Mirrored issues are not translated; sample data has none. */
export async function getMirrorThread(board: string, number: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(`mirror-${board}`);
  return adapter().getMirrorThread(board, number);
}

/** Which boards exist; no words, so no locale. */
export async function getBoardStatus() {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories");
  return adapter().boardStatus();
}

export async function getProfile(login: string, locale: Locale = DEFAULT_LOCALE) {
  return cachedGetProfile(login, key(locale));
}
async function cachedGetProfile(login: string, locale: Locale) {
  "use cache";
  cacheLife("hours");
  cacheTag(`member-${login}`);
  return adapter(locale).getProfile(login);
}

export async function getLeaderboard(locale: Locale = DEFAULT_LOCALE) {
  return cachedGetLeaderboard(key(locale));
}
async function cachedGetLeaderboard(locale: Locale) {
  "use cache";
  cacheLife("hours");
  return adapter(locale).leaderboard();
}

export async function getHotTags(locale: Locale = DEFAULT_LOCALE) {
  return cachedGetHotTags(key(locale));
}
async function cachedGetHotTags(locale: Locale) {
  "use cache";
  cacheLife("hours");
  return adapter(locale).hotTags();
}

export async function getStats(locale: Locale = DEFAULT_LOCALE) {
  return cachedGetStats(key(locale));
}
async function cachedGetStats(locale: Locale) {
  "use cache";
  cacheLife("hours");
  return adapter(locale).stats();
}
