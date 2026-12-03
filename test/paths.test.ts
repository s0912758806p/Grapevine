import { describe, expect, it } from "vitest";
import { threadPath } from "@/lib/forum/paths";

describe("threadPath", () => {
  it("links a mirrored issue to its board page, not to a discussion", () => {
    // Weekly and Jobs mirror issues from other repos; /t/<n> would be a 404.
    expect(threadPath({ number: 14204, href: "/c/weekly/14204" })).toBe("/c/weekly/14204");
  });

  it("links a discussion to /t/<number>", () => {
    expect(threadPath({ number: 101 })).toBe("/t/101");
  });
});
