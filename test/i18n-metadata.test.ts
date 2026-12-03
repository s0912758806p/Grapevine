import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/dict/en";
import { zhTW } from "@/lib/i18n/dict/zh-TW";
import { pageMetadata } from "@/lib/i18n/metadata";

const CJK = /[㐀-鿿]/;

describe("pageMetadata", () => {
  it("points canonical at the page's own language and lists both languages", () => {
    const zh = pageMetadata({ locale: "zh-TW", dict: zhTW, path: "/t/101", title: "x" });
    const english = pageMetadata({ locale: "en", dict: en, path: "/t/101", title: "x" });
    expect(zh.alternates?.canonical).toBe("/t/101");
    expect(english.alternates?.canonical).toBe("/en/t/101");
    const languages = { "zh-Hant-TW": "/t/101", en: "/en/t/101", "x-default": "/t/101" };
    expect(zh.alternates?.languages).toEqual(languages);
    expect(english.alternates?.languages).toEqual(languages);
  });

  it("maps the home page to /en without a trailing slash", () => {
    expect(pageMetadata({ locale: "en", dict: en, path: "/" }).alternates?.canonical).toBe("/en");
  });

  it("always carries the full Open Graph and Twitter fields, in the page's language", () => {
    const m = pageMetadata({ locale: "en", dict: en, path: "/t/101", title: "Hello", type: "article", publishedTime: "2026-11-23T00:00:00Z" });
    const og = m.openGraph as { locale: string; siteName: string; type: string; images: { url: string; alt: string }[] };
    expect(og.locale).toBe("en_US");
    expect(og.siteName).toBe("Grapevine");
    expect(og.type).toBe("article");
    expect(og.images[0].url).toBe("/og-image.png");
    expect(og.images[0].alt).not.toMatch(CJK);
    expect((m.twitter as { card: string }).card).toBe("summary_large_image");
    expect((pageMetadata({ locale: "zh-TW", dict: zhTW, path: "/" }).openGraph as { locale: string }).locale).toBe("zh_TW");
  });

  it("marks utility pages noindex", () => {
    expect(pageMetadata({ locale: "en", dict: en, path: "/search", noindex: true }).robots).toEqual({ index: false });
    expect(pageMetadata({ locale: "en", dict: en, path: "/t/1" }).robots).toBeUndefined();
  });
});
