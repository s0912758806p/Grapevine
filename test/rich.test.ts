import { createElement, isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { rich } from "@/lib/i18n/rich";

describe("rich", () => {
  it("puts nodes where the placeholders are, keeping the text around them", () => {
    const link = createElement("a", { href: "/x" }, "here");
    const out = rich("Go {link} now", { link });
    expect(out.map((p) => (isValidElement(p) ? "<node>" : p))).toEqual(["Go ", "<node>", " now"]);
  });

  it("keys every node so React can render the array", () => {
    const out = rich("{a}{b}", { a: createElement("b", null, "1"), b: createElement("i", null, "2") });
    expect(out.every((p) => isValidElement(p) && p.key !== null)).toBe(true);
  });

  it("leaves unknown placeholders as written", () => {
    expect(rich("a {missing} b", {})).toEqual(["a {missing} b"]);
  });
});
