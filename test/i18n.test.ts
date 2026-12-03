import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/dict/en";
import { zhTW } from "@/lib/i18n/dict/zh-TW";
import { fmt, plural } from "@/lib/i18n/format";
import { htmlLang, isLocale, localePath, otherLocale, stripLocale } from "@/lib/i18n/locales";

const CJK = /[぀-ヿ㐀-鿿＀-￯]/;

/** Every leaf path in a dictionary, e.g. "lang.switchToZh" or "feed.replies.one". */
function deepKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj !== "object" || obj === null) return [prefix];
  if (Array.isArray(obj)) return [`${prefix}[${obj.length}]`];
  return Object.entries(obj).flatMap(([k, v]) => deepKeys(v, prefix ? `${prefix}.${k}` : k));
}

function deepStrings(obj: unknown, prefix = ""): [string, string][] {
  if (typeof obj === "string") return [[prefix, obj]];
  if (typeof obj !== "object" || obj === null) return [];
  return Object.entries(obj).flatMap(([k, v]) => deepStrings(v, prefix ? `${prefix}.${k}` : k));
}

describe("locales", () => {
  it("recognises only the two locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("zh-TW")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("maps locales to html lang and to each other", () => {
    expect(htmlLang("zh-TW")).toBe("zh-Hant-TW");
    expect(htmlLang("en")).toBe("en");
    expect(otherLocale("en")).toBe("zh-TW");
    expect(otherLocale("zh-TW")).toBe("en");
  });

  it("localePath prefixes English paths only", () => {
    expect(localePath("zh-TW", "/t/1")).toBe("/t/1");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("en", "/t/1")).toBe("/en/t/1");
    expect(localePath("en", "/c/jobs?place=remote#x")).toBe("/en/c/jobs?place=remote#x");
    expect(localePath("en", "/?sort=new")).toBe("/en?sort=new");
  });

  it("stripLocale splits the locale off a pathname", () => {
    expect(stripLocale("/en/t/1")).toEqual({ locale: "en", path: "/t/1" });
    expect(stripLocale("/en")).toEqual({ locale: "en", path: "/" });
    expect(stripLocale("/zh-TW/c/qa")).toEqual({ locale: "zh-TW", path: "/c/qa" });
    expect(stripLocale("/zh-TW")).toEqual({ locale: "zh-TW", path: "/" });
    expect(stripLocale("/english")).toEqual({ locale: "zh-TW", path: "/english" });
    expect(stripLocale("/")).toEqual({ locale: "zh-TW", path: "/" });
  });
});

describe("format", () => {
  it("fills placeholders", () => {
    expect(fmt("{n} votes", { n: 3 })).toBe("3 votes");
    expect(fmt("{a} and {a}", { a: "x" })).toBe("x and x");
    expect(fmt("no vars")).toBe("no vars");
  });

  it("picks plural forms by locale", () => {
    const forms = { one: "{n} reply", other: "{n} replies" };
    expect(plural("en", 1, forms)).toBe("1 reply");
    expect(plural("en", 2, forms)).toBe("2 replies");
    expect(plural("en", 0, forms)).toBe("0 replies");
    expect(plural("zh-TW", 1, { one: "{n} 則回覆", other: "{n} 則回覆" })).toBe("1 則回覆");
  });
});

describe("dictionaries", () => {
  it("en and zh-TW have the same keys", () => {
    const keys = deepKeys(zhTW);
    expect(keys.length, "dictionary looks empty").toBeGreaterThan(2);
    expect(deepKeys(en)).toEqual(keys);
  });

  it("en has no CJK except the language switch", () => {
    const strings = deepStrings(en);
    expect(strings.length).toBeGreaterThan(2);
    const offenders = strings.filter(([k, v]) => k !== "lang.switchToZh" && CJK.test(v));
    expect(offenders).toEqual([]);
  });
});
