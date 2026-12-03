/**
 * The site's two languages and the URL rules between them. Chinese pages keep
 * unprefixed URLs (`/t/101`); English pages live under `/en` (`/en/t/101`).
 * next.config.ts rewrites unprefixed URLs to `/zh-TW/...` internally, so the
 * app's `[lang]` segment always has a value. Safe to import from client code.
 */

export type Locale = "zh-TW" | "en";

export const LOCALES: readonly Locale[] = ["zh-TW", "en"];
export const DEFAULT_LOCALE: Locale = "zh-TW";

export function isLocale(value: unknown): value is Locale {
  return value === "zh-TW" || value === "en";
}

/** Value for `<html lang>` and hreflang. */
export function htmlLang(locale: Locale): "zh-Hant-TW" | "en" {
  return locale === "en" ? "en" : "zh-Hant-TW";
}

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "zh-TW" : "en";
}

/**
 * Site path for a locale. Only for internal paths starting with "/"; query
 * strings and hashes are kept. `/` becomes `/en` (not `/en/`).
 */
export function localePath(locale: Locale, path: string): string {
  if (locale !== "en") return path;
  if (path === "/") return "/en";
  if (path.startsWith("/?") || path.startsWith("/#")) return `/en${path.slice(1)}`;
  return `/en${path}`;
}

/**
 * Splits the locale off a pathname. Handles the browser URL (`/t/1`, `/en/t/1`)
 * and the rewritten one seen while prerendering (`/zh-TW/t/1`) alike.
 */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  for (const locale of LOCALES) {
    const prefix = `/${locale}`;
    if (pathname === prefix) return { locale, path: "/" };
    if (pathname.startsWith(`${prefix}/`)) return { locale, path: pathname.slice(prefix.length) };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}
