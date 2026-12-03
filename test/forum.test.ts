import { describe, expect, it } from "vitest";
import { BOARDS, getBoard } from "@/lib/boards";
import { cacheLocale } from "@/lib/forum/cache-locale";
import { FIXTURE_NOW, THREADS, allFixtureStrings, fixtureAdapterFor } from "@/lib/forum/fixtures";
import { applyQuery, parseSort } from "@/lib/forum/query";
import { LOCALES, type Locale } from "@/lib/i18n/locales";

describe("boards", () => {
  it("have unique slugs and Discussion categories", () => {
    expect(new Set(BOARDS.map((b) => b.slug)).size).toBe(BOARDS.length);
    expect(new Set(BOARDS.map((b) => b.discussionCategory)).size).toBe(BOARDS.length);
  });
});

describe("fixtures", () => {
  it("only reference existing boards and use unique numbers", () => {
    for (const t of THREADS) expect(getBoard(t.board), `thread ${t.number}`).toBeDefined();
    expect(new Set(THREADS.map((t) => t.number)).size).toBe(THREADS.length);
  });

  it("keep board-specific fields on the right boards", () => {
    for (const t of THREADS) {
      if (t.job) expect(t.board).toBe("jobs");
      if (t.meetup) expect(t.board).toBe("meetups");
      if (t.credibility || t.anonymous) expect(t.board).toBe("rumors");
    }
  });

  it.each(LOCALES)("resolve thread detail with participants and related threads (%s)", async (locale) => {
    const adapter = fixtureAdapterFor(locale);
    const detail = await adapter.getThread(101);
    expect(detail?.answer?.isAnswer).toBe(true);
    expect(detail?.participants.map((p) => p.login)).toContain("ruo_yun");
    expect(detail?.related.every((r) => r.number !== 101)).toBe(true);
    expect(await adapter.getThread(999_999)).toBeNull();
  });

  it.each([
    ["zh-TW", "SUSPENSE"],
    ["en", "suspense"],
  ] as const)("search and author filters work on the %s sample data", async (locale, q) => {
    const adapter = fixtureAdapterFor(locale);
    const all = await adapter.listThreads({ sort: "new", limit: 100 });
    expect(new Set(all.map((t) => t.number)).size).toBe(all.length);
    expect((await adapter.listThreads({ q })).map((t) => t.number)).toContain(101);
    const mine = await adapter.listThreads({ author: "ruo_yun" });
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((t) => t.author.login === "ruo_yun")).toBe(true);
  });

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
});

describe("cacheLocale", () => {
  it("cache key ignores locale in GitHub mode", () => {
    expect(cacheLocale("en", "github")).toBe("zh-TW");
    expect(cacheLocale("en", "fixtures")).toBe("en");
  });
});

describe("applyQuery", () => {
  it("parses unknown sort values as hot", () => {
    expect(parseSort("new")).toBe("new");
    expect(parseSort(["open"])).toBe("open");
    expect(parseSort("bogus")).toBe("hot");
    expect(parseSort(undefined)).toBe("hot");
  });

  it("sorts newest first", () => {
    const list = applyQuery(THREADS, { sort: "new" }, FIXTURE_NOW);
    for (let i = 1; i < list.length; i++) {
      expect(Date.parse(list[i - 1].createdAt)).toBeGreaterThanOrEqual(Date.parse(list[i].createdAt));
    }
  });

  it("filters featured, unanswered, board, tag, author and text", () => {
    expect(applyQuery(THREADS, { sort: "top" }, FIXTURE_NOW).every((t) => t.featured)).toBe(true);
    expect(applyQuery(THREADS, { sort: "open" }, FIXTURE_NOW).every((t) => t.replyCount === 0)).toBe(true);
    expect(applyQuery(THREADS, { board: "jobs" }, FIXTURE_NOW).every((t) => t.board === "jobs")).toBe(true);
    expect(applyQuery(THREADS, { tag: "react" }, FIXTURE_NOW).every((t) => t.tags.includes("react"))).toBe(true);
    expect(applyQuery(THREADS, { author: "ruo_yun" }, FIXTURE_NOW).every((t) => t.author.login === "ruo_yun")).toBe(true);
    expect(applyQuery(THREADS, { q: "SUSPENSE" }, FIXTURE_NOW).map((t) => t.number)).toContain(101);
  });

  it("never attributes anonymous threads to an author", () => {
    expect(applyQuery(THREADS, { author: "anonymous" }, FIXTURE_NOW)).toHaveLength(0);
  });

  it("ranks a fresh, busy thread above an old one with the same engagement", () => {
    const base = THREADS.find((t) => t.number === 101)!;
    const fresh = { ...base, number: 1001, createdAt: new Date(FIXTURE_NOW - 3_600_000).toISOString() };
    const old = { ...base, number: 1002, createdAt: new Date(FIXTURE_NOW - 30 * 86_400_000).toISOString() };
    expect(applyQuery([old, fresh], { sort: "hot" }, FIXTURE_NOW).map((t) => t.number)).toEqual([1001, 1002]);
  });
});
