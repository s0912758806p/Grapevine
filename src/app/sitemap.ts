/**
 * Every public page in both languages. Each URL appears once per language and
 * both entries list the pair as hreflang alternates, so search engines treat
 * them as translations rather than duplicates.
 */
import type { MetadataRoute } from "next";
import { BOARDS } from "@/lib/boards";
import { listThreads } from "@/lib/forum";
import { DEFAULT_LOCALE, LOCALES, localePath } from "@/lib/i18n/locales";

const SITE_URL = process.env.SITE_URL ?? "https://grapevine-six-gr925.vercel.app";

type Entry = MetadataRoute.Sitemap[number];

function both(path: string, extra: Omit<Entry, "url" | "alternates">): Entry[] {
  const url = (p: string) => (p === "/" ? `${SITE_URL}/` : `${SITE_URL}${p}`);
  const languages = { "zh-Hant-TW": url(path), en: url(localePath("en", path)) };
  return LOCALES.map((locale) => ({ url: url(localePath(locale, path)), alternates: { languages }, ...extra }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Thread numbers and dates are the same in both languages.
  const threads = await listThreads({ sort: "new" }, DEFAULT_LOCALE);
  return [
    ...both("/", { changeFrequency: "hourly", priority: 1 }),
    ...BOARDS.flatMap((b) => both(`/c/${b.slug}`, { changeFrequency: "hourly", priority: 0.8 })),
    ...threads.flatMap((t) => both(`/t/${t.number}`, { lastModified: t.lastActivityAt, priority: 0.6 })),
    ...both("/meetups", { priority: 0.5 }),
    ...both("/stats", { priority: 0.3 }),
  ];
}
