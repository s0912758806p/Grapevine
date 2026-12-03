import type { Locale } from "../locales";
import { en } from "./en";
import type { Dictionary } from "./types";
import { zhTW } from "./zh-TW";

export type { Dictionary } from "./types";

export const DICTIONARIES: Record<Locale, Dictionary> = { "zh-TW": zhTW, en };

/** The part of a dictionary that client components receive (strings only). */
export type ClientDictionary = Pick<Dictionary, "common" | "lang" | "nav" | "search" | "theme" | "boardNames">;

export function clientDictionary(dict: Dictionary): ClientDictionary {
  const { common, lang, nav, search, theme, boardNames } = dict;
  return { common, lang, nav, search, theme, boardNames };
}
