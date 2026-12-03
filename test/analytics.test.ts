import { describe, expect, it } from "vitest";
import { stripQuery } from "@/lib/analytics";

describe("stripQuery", () => {
  it("drops the query string and hash", () => {
    const out = stripQuery({ type: "pageview", url: "https://x.test/search?q=secret#top" });
    expect(out.url).toBe("https://x.test/search");
  });
  it("keeps the path", () => {
    expect(stripQuery({ type: "pageview", url: "https://x.test/t/101" }).url).toBe("https://x.test/t/101");
  });
  it("keeps the event type", () => {
    expect(stripQuery({ type: "event", url: "https://x.test/?a=1" })).toEqual({ type: "event", url: "https://x.test/" });
  });
});
