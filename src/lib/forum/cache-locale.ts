/**
 * Which locale a cached forum read is keyed by. Only the sample data has an
 * English translation; GitHub content is the same in both languages, so in
 * GitHub mode every read shares the default-locale cache entry instead of
 * doubling the requests to GitHub.
 */
import { DEFAULT_LOCALE, type Locale } from "../i18n/locales";
import type { ForumAdapter } from "./types";

export function cacheLocale(locale: Locale, source: ForumAdapter["source"]): Locale {
  return source === "fixtures" ? locale : DEFAULT_LOCALE;
}
