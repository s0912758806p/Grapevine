/**
 * One place that builds a page's metadata for either language: title,
 * description, canonical URL, hreflang alternates, Open Graph and Twitter.
 *
 * Every page returns the full set. Next.js merges metadata shallowly, so a page
 * that set only `openGraph.title` would drop the layout's image and siteName;
 * building everything here avoids that. The share image is a static file
 * (public/og-image.png) because file-based opengraph-image files override
 * generateMetadata and can't vary by language.
 */
import type { Metadata } from "next";
import type { Dictionary } from "./dict";
import { localePath, type Locale } from "./locales";

const OG_IMAGE = "/og-image.png";
const OG_LOCALE: Record<Locale, string> = { "zh-TW": "zh_TW", en: "en_US" };

export interface PageMetadataOptions {
  locale: Locale;
  dict: Dictionary;
  /** The unprefixed path, e.g. "/t/101" (the Chinese URL). */
  path: string;
  title?: string;
  description?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
}

export function pageMetadata({ locale, dict, path, title, description, type = "website", publishedTime, noindex }: PageMetadataOptions): Metadata {
  const desc = description ?? dict.meta.description;
  return {
    ...(title ? { title } : {}),
    description: desc,
    alternates: {
      canonical: localePath(locale, path),
      languages: { "zh-Hant-TW": path, en: localePath("en", path), "x-default": path },
    },
    openGraph: {
      type,
      siteName: dict.common.siteName,
      locale: OG_LOCALE[locale],
      title: title ?? dict.meta.siteTitle,
      description: desc,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: dict.meta.ogAlt }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", images: [OG_IMAGE] },
    ...(noindex ? { robots: { index: false } } : {}),
  };
}
