/**
 * Server Actions return message codes, and the UI looks them up in the
 * dictionaries. This scans actions.ts for every code it can return and checks
 * both dictionaries have text for it. Fails closed: finding no codes is a
 * failure, so a refactor that hides the codes from the scan can't pass silently.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { en } from "@/lib/i18n/dict/en";
import { zhTW } from "@/lib/i18n/dict/zh-TW";

const source = readFileSync(new URL("../src/app/actions.ts", import.meta.url), "utf8");
const CODE_RE = /(?:code: |fieldErrors\.\w+ = |fieldErrors: \{ \w+: )"([A-Z][A-Z0-9_]+)"/g;
const codes = [...new Set([...source.matchAll(CODE_RE)].map((m) => m[1]))];

describe("action message codes", () => {
  it("finds the codes in actions.ts", () => {
    expect(codes.length).toBeGreaterThan(20);
  });

  it("has dictionary text for every code in both languages", () => {
    const actions = (d: { actions?: Record<string, string> }) => d.actions ?? {};
    expect(codes.filter((c) => !(c in actions(zhTW as never)))).toEqual([]);
    expect(codes.filter((c) => !(c in actions(en as never)))).toEqual([]);
  });

  it("has no message strings left in actions.ts", () => {
    expect(source.match(/message: "/g)).toBeNull();
  });
});
