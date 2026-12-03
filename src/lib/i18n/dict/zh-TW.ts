/**
 * Traditional Chinese UI strings — the source dictionary. Its shape defines the
 * `Dictionary` type, so en.ts fails type-checking if it misses or adds a key.
 * Values are strings with `{name}` placeholders, or `{ one, other }` plurals.
 */
export const zhTW = {
  common: {
    siteName: "Grapevine",
  },
  lang: {
    switchToEn: "EN",
    switchToZh: "中文",
    switchLabel: "切換語言",
  },
} as const;
