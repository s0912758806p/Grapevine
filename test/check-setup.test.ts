import { describe, expect, it } from "vitest";
import { BOARDS } from "@/lib/boards";
import { zhTW } from "@/lib/i18n/dict/zh-TW";
import { CATEGORIES } from "../scripts/check-setup.mjs";

describe("check-setup script", () => {
  it("knows exactly the Discussions categories the boards use", () => {
    expect(CATEGORIES).toEqual(BOARDS.map((b) => [zhTW.boards[b.slug as keyof typeof zhTW.boards].name, b.discussionCategory]));
  });
});
