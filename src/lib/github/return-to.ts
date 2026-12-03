/**
 * Only same-site relative paths are allowed as post-login destinations, so the
 * sign-in flow can't be turned into an open redirect.
 *
 * Prefix checks on the raw string are not enough: URL parsers drop tab/CR/LF
 * before parsing, so "/\t/evil.com" would pass "doesn't start with //" and then
 * resolve to //evil.com. We reject control characters and backslashes outright,
 * then resolve the value against a placeholder origin and keep it only if it
 * stays on that origin. The sign-in page itself is refused in every language
 * (/login, /en/login, /zh-TW/login) so sign-in never loops back to it.
 *
 * Every refused or missing value falls back to the caller's home page, so a
 * member who signs in from an English page comes back to English (and sign-in
 * errors, which follow the return path's language, land on /en/login).
 */
import { DEFAULT_LOCALE, localePath, stripLocale, type Locale } from "@/lib/i18n/locales";

const PLACEHOLDER = "https://grapevine.invalid";

export function safeReturnTo(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(value)) return fallback;
  let url: URL;
  try {
    url = new URL(value, PLACEHOLDER);
  } catch {
    return fallback;
  }
  if (url.origin !== PLACEHOLDER) return fallback;
  if (url.pathname.startsWith("/api/") || stripLocale(url.pathname).path === "/login") return fallback;
  return url.pathname + url.search + url.hash;
}

/** Where the login page sends a member after sign-in: the requested page, else this language's home. */
export function loginReturnTo(locale: Locale, requested: string | null | undefined): string {
  return safeReturnTo(requested, localePath(locale, "/"));
}

/** Where the composer's sign-in prompt sends a member back to, in the page's language. */
export function newThreadReturnTo(locale: Locale, board: string): string {
  return localePath(locale, board ? `/new?board=${encodeURIComponent(board)}` : "/new");
}

/** The language a return path belongs to, so sign-in errors land on the right login page. */
export function localeFromReturnTo(value: string | null | undefined): Locale {
  if (!value || !value.startsWith("/")) return DEFAULT_LOCALE;
  return stripLocale(value.split(/[?#]/)[0]).locale;
}
