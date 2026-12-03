import type { Locale } from "../locales";
import { en } from "./en";
import type { Dictionary } from "./types";
import { zhTW } from "./zh-TW";

export type { Dictionary } from "./types";

export const DICTIONARIES: Record<Locale, Dictionary> = { "zh-TW": zhTW, en };

/** The part of a dictionary that client components receive (strings only). */
export type BoardSlug = keyof Dictionary["boards"];

export type ClientDictionary = Pick<Dictionary, "common" | "lang" | "nav" | "search" | "theme" | "bookmarks" | "interactive" | "composer" | "error" | "actions"> & {
  /** Board names only (the full board texts stay on the server). */
  boardNames: Record<BoardSlug, string>;
};

export function clientDictionary(dict: Dictionary): ClientDictionary {
  const { common, lang, nav, search, theme, bookmarks, interactive, composer, error, actions } = dict;
  const boardNames = Object.fromEntries(Object.entries(dict.boards).map(([slug, b]) => [slug, b.name])) as Record<BoardSlug, string>;
  return { common, lang, nav, search, theme, bookmarks, interactive, composer, error, actions, boardNames };
}

/** A message a Server Action can return; the UI shows `dict.actions[code]`. */
export type MessageCode = keyof Dictionary["actions"];
