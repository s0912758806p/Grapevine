import type { zhTW } from "./zh-TW";

/** Turns the literal types of the zh-TW dictionary into plain strings. */
type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : { readonly [K in keyof T]: Widen<T[K]> };

/** Shape every dictionary must have; derived from zh-TW, the source language. */
export type Dictionary = Widen<typeof zhTW>;
