"use client";

/**
 * Gives client components the current locale and their slice of the
 * dictionary. The root layout renders <I18nProvider> with values computed on
 * the server, so nothing is fetched or detected in the browser.
 */
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { ClientDictionary } from "./dict";
import { localePath, type Locale } from "./locales";

type I18nValue = { locale: Locale; t: ClientDictionary; href: (path: string) => string };

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: ClientDictionary; children: ReactNode }) {
  const value = useMemo<I18nValue>(() => ({ locale, t: dict, href: (path) => localePath(locale, path) }), [locale, dict]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>");
  return value;
}
