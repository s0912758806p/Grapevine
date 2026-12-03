/**
 * .mobile-only and .desktop-only must never be visible together. .desktop-only
 * hides at (max-width: 767px); .mobile-only must hide at exactly the opposite
 * condition, so fractional widths between 767 and 768px (browser zoom) can't
 * show both search controls at once.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(__dirname, "../src/app/globals.css"), "utf8");

function mediaBlockContaining(selector: string): string | undefined {
  const blocks = [...css.matchAll(/@media([^{]+)\{((?:[^{}]*\{[^}]*\})*[^{}]*)\}/g)];
  return blocks.find((m) => m[2].includes(selector))?.[1].trim();
}

describe("mobile/desktop breakpoints", () => {
  it("desktop-only hides at max-width 767px", () => {
    expect(mediaBlockContaining(".desktop-only")).toBe("(max-width: 767px)");
  });
  it("mobile-only hides at exactly the complement", () => {
    expect(mediaBlockContaining(".mobile-only {")).toBe("not all and (max-width: 767px)");
  });
});
