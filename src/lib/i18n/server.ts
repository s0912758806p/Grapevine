/**
 * Locale and dictionary for Server Components, read from the `[lang]` root
 * segment via next/root-params (so callers needn't pass it down). Not usable in
 * Server Actions or Route Handlers — those get the locale explicitly.
 */
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { DICTIONARIES, type Dictionary } from "./dict";
import { isLocale, type Locale } from "./locales";

export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

export async function getDictionary(): Promise<Dictionary> {
  return DICTIONARIES[await getLocale()];
}
