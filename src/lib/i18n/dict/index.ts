import type { Locale } from "../locales";
import { en } from "./en";
import type { Dictionary } from "./types";
import { zhTW } from "./zh-TW";

export type { Dictionary } from "./types";

export const DICTIONARIES: Record<Locale, Dictionary> = { "zh-TW": zhTW, en };

/** The part of a dictionary that client components receive (strings only). */
export type ClientDictionary = Pick<Dictionary, "common" | "lang">;

export function clientDictionary(dict: Dictionary): ClientDictionary {
  return { common: dict.common, lang: dict.lang };
}
